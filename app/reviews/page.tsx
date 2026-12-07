import type { Metadata } from "next";
import { getLang, tServer } from "@/lib/i18n/server";
import Link from "next/link";
import ReviewsCarousel from "@/components/ReviewsCarousel";
import { business } from "@/lib/constants";
import { aggregateRating, getPublishedReviews, starDistribution } from "@/lib/reviews";

export const metadata: Metadata = {
  title: `Reviews — ${business.name}`,
  description: "What guests say about their Zanzibar tours — 5-star ratings, profiles, and stories from travelers around the world.",
};

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const lang = getLang();
  const list = await getPublishedReviews();
  const rating = aggregateRating(list);
  const distribution = starDistribution(list);

  return (
    <div className="container-page py-10 md:py-14">
      <p className="text-clove-700 text-xs uppercase tracking-[0.2em] font-medium mb-3">Reviews</p>
      <h1 className="font-display text-4xl md:text-5xl font-semibold max-w-2xl text-balance">What guests say</h1>
      <p className="mt-3 text-stone-600 max-w-xl">Real reviews from verified travelers who completed a tour with us.</p>

      {rating && (
        <div className="mt-6 flex flex-wrap items-center gap-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-card">
          <div className="text-center">
            <p className="font-display text-4xl font-semibold text-stone-900">{rating.average.toFixed(1)}</p>
            <p className="text-saffron-500">{"★".repeat(Math.round(rating.average))}</p>
            <p className="text-xs text-stone-500">{rating.count} reviews</p>
          </div>
          <div className="min-w-40 flex-1 space-y-1">
            {distribution.map((d) => (
              <div key={d.star} className="flex items-center gap-2 text-xs text-stone-600">
                <span className="w-8">{d.star}★</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                  <span className="block h-full rounded-full bg-saffron-400" style={{ width: `${rating.count ? (d.count / rating.count) * 100 : 0}%` }} />
                </span>
                <span className="w-6 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        <h2 className="font-display text-xl font-semibold mb-4">All reviews</h2>
        {list.length === 0 ? (
          <p className="text-sm text-stone-500 rounded-2xl bg-stone-50 border border-dashed border-stone-300 p-6">No reviews yet — be the first to share your Zanzibar story.</p>
        ) : (
          <ReviewsCarousel
            reviews={list}
            lang={lang}
            labels={{
              verified: tServer("reviewVerified", lang),
              featured: tServer("reviewFeatured", lang),
              adminResponse: tServer("reviewAdminResponse", lang),
            }}
          />
        )}
        <div className="mt-8 rounded-xl border border-lagoon-200 bg-lagoon-50 p-4">
          <p className="text-sm font-medium text-lagoon-900">Your review matters</p>
          <p className="text-sm text-stone-700 mt-1 leading-relaxed">After you submit, your review will be highlighted on this page once our team approves it. By submitting, you accept that your review (including your name, country and rating) may be displayed publicly to help future travelers discover Zanzibar through real experiences. Your email stays private — it is never shown publicly. Thank you for sharing your story — we appreciate your trust!</p>
          <p className="text-xs text-stone-500 mt-2">All reviews are moderated — only respectful, genuine experiences are published.</p>
        </div>
      </div>
      <div className="mt-8 max-w-xl rounded-xl border border-lagoon-200 bg-lagoon-50 p-4">
        <p className="text-sm font-medium text-lagoon-900">{tServer("reviewInviteOnlyTitle", lang)}</p>
        <p className="text-sm text-stone-700 mt-1 leading-relaxed">{tServer("reviewInviteOnlyBody", lang)}</p>
        <Link href="/booking/status" className="mt-3 inline-flex text-sm font-semibold text-clove-700 hover:text-clove-800">
          {tServer("checkBookingStatus", lang)} →
        </Link>
      </div>
    </div>
  );
}
