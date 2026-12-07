"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, Star } from "lucide-react";
import { submitVerifiedReview } from "@/app/actions/reviews";
import { useLang } from "@/lib/i18n/context";

type Props = {
  token: string;
  tourTitle: string;
  customerName: string;
};

export default function InvitedReviewForm({ token, tourTitle, customerName }: Props) {
  const { t } = useLang();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="rounded-2xl border border-lagoon-200 bg-lagoon-50 p-6 text-center md:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lagoon-100 text-lagoon-700">
          <CheckCircle2 size={28} />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold text-lagoon-900">{t("reviewThankYouTitle")}</h2>
        <p className="mt-2 text-sm text-stone-600">{t("reviewThankYouBody")}</p>
        <p className="mt-3 text-sm font-medium text-stone-800">{tourTitle}</p>
        <Link href="/tours" className="mt-5 inline-flex rounded-full bg-clove-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-clove-700">
          {t("backToTours")}
        </Link>
      </div>
    );
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const formData = new FormData(e.currentTarget);
    formData.set("token", token);
    formData.set("rating", String(rating));
    startTransition(async () => {
      const result = await submitVerifiedReview(formData);
      if (result.ok) setDone(true);
      else setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-card md:p-8">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-clove-700">{t("verifiedTraveler")}</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-stone-900">{t("reviewInviteTitle")}</h1>
        <p className="mt-1 text-sm text-stone-600">{tourTitle} · {customerName}</p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-stone-700">{t("yourRating")} <span className="text-clove-600">*</span></p>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHover(value)}
              aria-label={`${value} stars`}
              className="rounded p-1 transition-transform hover:scale-110"
            >
              <Star size={30} className={(hover || rating) >= value ? "fill-saffron-400 text-saffron-500" : "text-stone-300"} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="review" className="mb-1.5 block text-sm font-medium text-stone-700">{t("writeReview")} <span className="text-clove-600">*</span></label>
        <textarea
          id="review"
          name="review"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder={t("reviewPlaceholder")}
          className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm outline-none focus:border-clove-500"
        />
      </div>

      <div>
        <label htmlFor="photo" className="mb-1.5 block text-sm font-medium text-stone-700">
          <span className="inline-flex items-center gap-2"><Camera size={15} /> {t("optionalPhoto")}</span>
        </label>
        <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm" />
      </div>

      {error && <p className="rounded-lg bg-clove-50 px-3 py-2 text-sm text-clove-700">{error}</p>}

      <button
        type="submit"
        disabled={pending || rating === 0}
        className="w-full rounded-full bg-clove-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-clove-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? t("sendingRequest") : t("submitReview")}
      </button>
    </form>
  );
}
