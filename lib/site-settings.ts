import { cache } from "react";
import { business } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export type SiteSettings = {
  name: string;
  tagline: string;
  email: string;
  phoneDisplay: string;
  whatsappNumber: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  twitter: string;
  youtube: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroImageSeed: string;
  aboutTitle: string;
  aboutBody: string;
};

function readValue(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "value" in value) {
    const inner = (value as { value: unknown }).value;
    return typeof inner === "string" ? inner : null;
  }
  return null;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = await createClient();
  const [{ data: websiteRows }, { data: businessRows }] = await Promise.all([
    supabase.from("website_settings").select("key, value"),
    supabase.from("business_settings").select("category, key, value").in("category", ["business", "social"]),
  ]);

  const website = new Map((websiteRows ?? []).map((row) => [row.key, row.value]));
  const businessMap = new Map((businessRows ?? []).map((row) => [`${row.category}:${row.key}`, row.value]));
  const w = (key: string, fallback: string) => readValue(website.get(key)) ?? fallback;
  const b = (category: string, key: string, fallback: string) => readValue(businessMap.get(`${category}:${key}`)) ?? fallback;

  const whatsappRaw = w("whatsapp", b("social", "whatsapp", `+${business.whatsappNumber}`));
  const whatsappNumber = whatsappRaw.replace(/[^\d]/g, "").replace(/^0/, "255") || business.whatsappNumber;

  return {
    name: b("business", "name", business.name),
    tagline: b("business", "tagline", business.tagline),
    email: b("business", "email", business.email),
    phoneDisplay: b("business", "phone", business.phoneDisplay),
    whatsappNumber,
    facebook: w("facebook", b("social", "facebook", business.facebook)),
    instagram: w("instagram", b("social", "instagram", business.instagram)),
    tiktok: w("tiktok", b("social", "tiktok", business.tiktok)),
    twitter: w("twitter", b("social", "twitter", "")),
    youtube: w("youtube", b("social", "youtube", "")),
    heroTitle: w("hero_title", "Discover Zanzibar, Your Way"),
    heroSubtitle: w("hero_subtitle", business.tagline),
    heroCta: w("cta_text", "Explore experiences"),
    heroImageSeed: w("hero_image_seed", "hero-dhow-sunset"),
    aboutTitle: w("about_title", `Why travel with ${business.guideName}`),
    aboutBody: w("about_body", business.guideBioShort),
  };
});
