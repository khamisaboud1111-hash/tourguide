import Image from "next/image";
import Link from "next/link";
import { Clock, Star, Waves } from "lucide-react";
import type { Tour } from "@/lib/tours";
import { placeholderPhoto } from "@/lib/placeholder";

type Labels = {
  from: string;
  perPerson: string;
  contactForPrice: string;
  viewTour: string;
};

export default function FeaturedTourCard({ tour, labels }: { tour: Tour; labels: Labels }) {
  const hasPrice = tour.priceUsd > 0;
  const hasRating = typeof tour.rating === "number" && (tour.reviewCount ?? 0) > 0;

  return (
    <article className="overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-card">
      <Link href={`/tours/${tour.slug}`} className="block" aria-label={`${labels.viewTour} ${tour.title}`}>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 sm:aspect-[16/9]">
          <Image
            src={placeholderPhoto(tour.photoSeed, 1200, 750)}
            alt={tour.title}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
            quality={80}
          />
          <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-stone-800 shadow-soft backdrop-blur">
            <Waves size={15} className="text-lagoon-600" /> {tour.category}
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <h3 className="font-display text-2xl font-semibold leading-tight text-stone-900 sm:text-3xl">{tour.title}</h3>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-stone-100 pt-4">
            <div>
              <p className="text-xs text-stone-500">{hasPrice ? labels.from : labels.contactForPrice}</p>
              {hasPrice && (
                <p className="font-display text-3xl font-semibold text-lagoon-700 sm:text-4xl">
                  ${tour.priceUsd} <span className="font-body text-sm font-medium text-stone-600">{labels.perPerson}</span>
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1.5 text-sm text-stone-600">
              {hasRating && (
                <span className="inline-flex items-center gap-2">
                  <Star size={16} className="fill-saffron-500 text-saffron-500" />
                  <span className="font-semibold text-stone-900">{tour.rating!.toFixed(1)}</span>
                  <span className="text-xs">({tour.reviewCount} reviews)</span>
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <Clock size={15} className="text-clove-500" /> {tour.duration}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
