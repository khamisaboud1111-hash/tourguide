"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Binoculars, Bus, Camera, Clock, Gauge, Heart, Landmark,
  Ship, Star, Trees, Users, Utensils, Waves,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Tour } from "@/lib/tours";
import { placeholderPhoto } from "@/lib/placeholder";
import { useLang } from "@/lib/i18n/context";

function useFavorite(slug: string) {
  const key = `fav:${slug}`;
  const [fav, setFav] = useState(false);
  useEffect(() => {
    try {
      setFav(localStorage.getItem(key) === "1");
    } catch {}
  }, [key]);
  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !fav;
    setFav(next);
    try {
      if (next) localStorage.setItem(key, "1");
      else localStorage.removeItem(key);
    } catch {}
  };
  return { fav, toggle };
}

function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query || query.trim().length < 2) return <>{text}</>;
  const q = query.trim();
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-saffron-200 px-0.5 text-stone-900">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

const activityRules = [
  { label: "Snorkeling", icon: Waves, test: /snorkel|reef|swim|dolphin/i },
  { label: "Boat trip", icon: Ship, test: /sail|boat|dhow|cruise/i },
  { label: "Wildlife", icon: Binoculars, test: /wild|animal|monkey|forest|jozani/i },
  { label: "Photography", icon: Camera, test: /photo/i },
  { label: "Beach visit", icon: Trees, test: /beach|sandbank|kizimkazi/i },
  { label: "Local food", icon: Utensils, test: /lunch|food|meal|seafood|spice/i },
  { label: "Cultural experience", icon: Landmark, test: /culture|stone town|history/i },
  { label: "Hotel pickup", icon: Bus, test: /pickup|transport/i },
];

export default function TourCard({ tour, featured = false, highlight }: { tour: Tour; featured?: boolean; highlight?: string }) {
  const { fav, toggle } = useFavorite(tour.slug);
  const { t } = useLang();
  const haystack = [tour.title, tour.category, tour.summary, ...tour.includes].join(" ").toLowerCase();
  const activities = activityRules.filter((rule) => rule.test.test(haystack)).slice(0, 3);
  const hasRating = typeof tour.rating === "number" && (tour.reviewCount ?? 0) > 0;
  const price = tour.priceUsd > 0 ? `$${tour.priceUsd}` : t("contactForPrice");

  return (
    <article className={`group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all duration-emphasis ease-entrance hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-card-hover ${featured ? "md:col-span-2" : ""}`}>
      <div className={`relative w-full overflow-hidden bg-stone-100 ${featured ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        <Image
          src={placeholderPhoto(tour.photoSeed, featured ? 1600 : 900, featured ? 1000 : 675)}
          alt={tour.title}
          fill
          sizes={featured ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-entrance group-hover:scale-[1.04]"
          quality={80}
        />
        <Link
          href={`/tours/${tour.slug}`}
          aria-label={`${t("viewTour")} ${tour.title}`}
          className="absolute inset-0 z-10"
        />
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-20 flex items-center justify-between">
          <span className="rounded-full border border-stone-200/60 bg-white/95 px-3 py-1 text-xs font-medium text-clove-700 shadow-soft backdrop-blur">
            {tour.category}
          </span>
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={fav ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={fav}
          className={`absolute right-3 top-3 z-30 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition-colors ${fav ? "border-clove-600 bg-clove-600 text-white shadow-soft" : "border-stone-200 bg-white/90 text-stone-700 hover:text-clove-600"}`}
        >
          <Heart size={15} className={fav ? "fill-white" : ""} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/tours/${tour.slug}`} className="block">
          <h3 className={`font-display font-semibold text-stone-900 text-balance ${featured ? "text-xl md:text-2xl" : "text-lg leading-snug"}`}>
            <Highlight text={tour.title} query={highlight} />
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600"><Highlight text={tour.summary} query={highlight} /></p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-stone-600">
            <Clock size={12} /> {tour.duration}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-stone-600">
            <Users size={12} /> {tour.groupSize}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-stone-600">
            <Gauge size={12} /> {tour.difficulty}
          </span>
        </div>

        {activities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-stone-600">
            {activities.map(({ label, icon: Icon }) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <Icon size={13} className="text-clove-600" /> {label}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4">
            <span className="font-display text-lg font-semibold text-clove-700">{price}</span>
            {hasRating && (
              <span className="inline-flex items-center gap-1.5 text-sm text-stone-600">
                <Star size={14} className="fill-saffron-400 text-saffron-500" />
                <span className="font-medium text-stone-800">{tour.rating!.toFixed(1)}</span>
                <span className="text-xs text-stone-400">({tour.reviewCount})</span>
              </span>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href={`/tours/${tour.slug}`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-clove-300 hover:text-clove-700">
              {t("viewTour")} <ArrowRight size={14} />
            </Link>
            <Link href={`/book?tour=${encodeURIComponent(tour.slug)}`} className="inline-flex items-center justify-center rounded-full bg-clove-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-clove-700">
              {t("bookNow")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
