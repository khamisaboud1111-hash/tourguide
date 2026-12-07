"use server";

import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { reviewSchema } from "@/lib/validations";
import { authorizeStaff } from "@/lib/auth";
import { sendReviewInvitationEmail } from "@/lib/email";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

// Rate limiter: 5 reviews / 60s per IP (future bug: spam)
const _rate = new Map<string, number[]>();
function rateLimitOk(ip: string, limit = 5, windowMs = 60_000): boolean {
  const now = Date.now();
  const arr = (_rate.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) return false;
  arr.push(now);
  _rate.set(ip, arr);
  if (_rate.size > 500) _rate.clear();
  return true;
}

// Lightweight spam heuristics. Flags for admin moderation — never auto-publishes.
function detectSpam(text: string): string | null {
  const t = text.trim();
  const links = (t.match(/https?:\/\/|www\./gi) ?? []).length;
  if (links >= 2) return `auto-spam: ${links} links`;
  if (/(viagra|cialis|crypto|casino|loan|forex|bitcoin|free money|click here)/i.test(t))
    return "auto-spam: suspicious keywords";
  if (/(.)\1{9,}/.test(t)) return "auto-spam: repeated characters";
  if (t.length > 50 && t === t.toUpperCase()) return "auto-spam: all caps";
  const words = t.toLowerCase().split(/\s+/);
  if (words.length >= 8) {
    const uniq = new Set(words);
    if (uniq.size / words.length < 0.3) return "auto-spam: repetitive text";
  }
  return null;
}

export type SubmitReviewResult = { ok: true } | { ok: false; error: string };

export async function submitReview(formData: FormData): Promise<SubmitReviewResult> {
  try {
    const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || headers().get("x-real-ip") || "unknown";
    if (!rateLimitOk(ip)) return { ok: false, error: "Too many reviews — please wait a minute and try again." };
  } catch {}
  const parsed = reviewSchema.safeParse({
    tourId: formData.get("tourId") ?? "",
    tourTitle: formData.get("tourTitle") ?? "",
    customerName: formData.get("customerName") ?? "",
    email: formData.get("email") ?? "",
    country: formData.get("country") ?? "",
    rating: formData.get("rating") ?? "",
    review: formData.get("review") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const data = parsed.data;
  const { default: DOMPurify } = await import("isomorphic-dompurify");
  // Sanitize to prevent stored XSS (defense in depth — React escapes, but future dangerouslySetInnerHTML would not)
  const cleanName = DOMPurify.sanitize(data.customerName, { ALLOWED_TAGS: [] });
  const cleanReview = DOMPurify.sanitize(data.review, { ALLOWED_TAGS: [] });
  const cleanCountry = data.country ? DOMPurify.sanitize(data.country, { ALLOWED_TAGS: [] }) : data.country;
  const cleanTourTitle = data.tourTitle ? DOMPurify.sanitize(data.tourTitle, { ALLOWED_TAGS: [] }) : "";
  const supabase = await createClient();

  // Verify tour exists if provided; copy authoritative title (denormalized).
  let tourTitle: string | null = cleanTourTitle || null;
  if (data.tourId) {
    const { data: tour } = await supabase.from("tours").select("id, title").eq("id", data.tourId).maybeSingle();
    if (!tour) return { ok: false, error: "Tour not found." };
    tourTitle = (tour as { title: string }).title;
  }

  const spamReason = detectSpam(cleanReview);

  // NOTE: email is stored for admin contact only. It is NEVER selected
  // on any public fetch path — public queries use explicit column lists.
  const { error } = await supabase.from("reviews").insert({
    tour_id: data.tourId || null,
    tour_title: tourTitle,
    customer_name: cleanName,
    email: data.email || null,
    country: cleanCountry || null,
    rating: data.rating,
    review: cleanReview,
    published: false,
    is_verified: false,
    is_featured: false,
    is_spam: spamReason !== null,
    moderation_reason: spamReason,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/reviews");
  revalidatePath("/tours");
  if (data.tourId) revalidatePath(`/tours/${data.tourId}`);
  return { ok: true };
}

export type ReportReviewResult = { ok: true } | { ok: false; error: string };

// Visitor-reported review: unpublish pending re-moderation and flag the reason.
// Separate rate limit: 3 reports / 60s per IP.
export async function reportReview(reviewId: string): Promise<ReportReviewResult> {
  try {
    const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || headers().get("x-real-ip") || "unknown";
    if (!rateLimitOk(`report:${ip}`, 3)) return { ok: false, error: "Too many reports — please try again later." };
  } catch {}
  if (!reviewId || typeof reviewId !== "string") return { ok: false, error: "Invalid review." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("reviews")
    .update({ published: false, moderation_reason: "Reported by a visitor — needs re-moderation" })
    .eq("id", reviewId)
    .eq("published", true);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/reviews");
  return { ok: true };
}

export type SubmitVerifiedReviewResult = { ok: true } | { ok: false; error: string };

export async function submitVerifiedReview(formData: FormData): Promise<SubmitVerifiedReviewResult> {
  try {
    const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || headers().get("x-real-ip") || "unknown";
    if (!rateLimitOk(`verified:${ip}`)) return { ok: false, error: "Too many reviews — please wait a minute and try again." };
  } catch {}

  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) {
    return { ok: false, error: "Invalid review link." };
  }
  const rating = Number(formData.get("rating"));
  const reviewText = String(formData.get("review") ?? "");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: "Choose a rating from 1 to 5 stars." };
  if (reviewText.trim().length < 10 || reviewText.length > 2000) return { ok: false, error: "Please write between 10 and 2000 characters." };

  const supabase = await createClient();
  const { data: invites, error: inviteError } = await supabase.rpc("get_review_invitation", { p_token: token });
  const invite = Array.isArray(invites) ? invites[0] : null;
  if (inviteError || !invite) return { ok: false, error: "This review link is invalid or has expired." };

  const { default: DOMPurify } = await import("isomorphic-dompurify");
  const cleanReview = DOMPurify.sanitize(reviewText, { ALLOWED_TAGS: [] });
  const spamReason = detectSpam(cleanReview);
  let photoUrl: string | null = null;
  const photo = formData.get("photo") as File | null;
  if (photo && typeof photo !== "string" && photo.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) return { ok: false, error: "Use a JPG, PNG or WebP photo." };
    if (photo.size > 5 * 1024 * 1024) return { ok: false, error: "Photo must be under 5 MB." };
    try {
      const ext = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
      const path = `reviews/${invite.booking_id}-${randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, photo, { contentType: photo.type, upsert: false });
      if (!uploadError) photoUrl = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
    } catch (e) {
      console.error("Review photo upload failed:", e);
    }
  }

  const { error } = await supabase.from("reviews").insert({
    tour_id: invite.tour_id ?? null,
    tour_title: invite.tour_title,
    booking_id: invite.booking_id,
    invite_token: token,
    customer_name: invite.customer_name,
    rating,
    review: cleanReview,
    photo_url: photoUrl,
    published: false,
    is_verified: true,
    moderation_status: "pending",
    is_featured: false,
    is_spam: spamReason !== null,
    moderation_reason: spamReason,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, error: "A review has already been submitted for this booking." };
    return { ok: false, error: error.message };
  }

  await supabase.rpc("complete_review_invitation", { p_token: token });
  revalidatePath("/reviews");
  if (invite.tour_id) revalidatePath(`/tours/${invite.tour_id}`);
  return { ok: true };
}

export async function sendReviewInvitation(bookingId: string) {
  await authorizeStaff("send review invitation");
  if (!bookingId) throw new Error("Invalid booking");
  const supabase = await createClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, tour_id, tour_title_snapshot, customer_name, customer_contact, whatsapp")
    .eq("id", bookingId)
    .maybeSingle();
  if (!booking) throw new Error("Booking not found");

  const { data: existing } = await supabase.from("review_invitations").select("id").eq("booking_id", bookingId).maybeSingle();
  if (existing) return;

  const token = randomUUID();
  const email = booking.customer_contact?.includes("@") ? booking.customer_contact : null;
  const { error } = await supabase.from("review_invitations").insert({
    booking_id: bookingId,
    tour_id: (booking as { tour_id?: string | null }).tour_id ?? null,
    tour_title: booking.tour_title_snapshot,
    customer_name: booking.customer_name,
    customer_email: email,
    customer_phone: booking.whatsapp ?? booking.customer_contact ?? null,
    token,
  });
  if (error) throw new Error(`Couldn't create review invitation: ${error.message}`);
  if (email) {
    await sendReviewInvitationEmail({ customerName: booking.customer_name, email, tourTitle: booking.tour_title_snapshot, token });
    await supabase.from("review_invitations").update({ status: "sent", sent_at: new Date().toISOString() }).eq("booking_id", bookingId);
  }
  revalidatePath("/admin/bookings");
}
