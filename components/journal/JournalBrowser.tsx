"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Search, X, CalendarDays, Sparkles } from "lucide-react";
import { placeholderPhoto } from "@/lib/placeholder";
import {
  JOURNAL_CATEGORY_LABEL,
  availableJournalCategories,
  filterJournalCards,
  normalizeJournalCategory,
  type JournalCategory,
} from "@/lib/journal-filters";
import { useLang } from "@/lib/i18n/context";
import { business, waLink } from "@/lib/constants";

export type JournalCard = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverSeed: string;
  category: string;
  readingMinutes: number;
  publishedAt: string | null;
};

function formatDate(iso: string | null, lang: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(lang === "sw" ? "sw-TZ" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function JournalBrowser({ cards }: { cards: JournalCard[] }) {
  const { t, lang } = useLang();
  const [category, setCategory] = useState<JournalCategory | "all">("all");
  const [query, setQuery] = useState("");

  const available = useMemo(() => availableJournalCategories(cards), [cards]);
  const filtered = useMemo(() => filterJournalCards(cards, category, query), [cards, category, query]);

  const [featured, ...rest] = filtered;
  const hasFilters = category !== "all" || query.trim().length > 0;

  if (cards.length === 0) {
    return (
      <section className="overflow-hidden rounded-3xl border border-saffron-400/20 bg-lagoon-950 text-stone-50 shadow-card">
        <div className="relative px-6 py-14 text-center md:px-12 md:py-20">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-saffron-400/30 bg-saffron-400/10 text-saffron-300">
            <Sparkles size={24} />
          </div>
          <h2 className="mt-6 font-display text-3xl font-medium text-balance md:text-4xl">{t("journalEmptyTitle")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-300 md:text-base">{t("journalEmptyText")}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/tours" className="inline-flex items-center gap-2 rounded-full bg-saffron-400 px-6 py-3 text-sm font-semibold text-lagoon-950 transition-colors hover:bg-saffron-300">
              {t("explore")} <ArrowRight size={15} />
            </Link>
            <a href={waLink(`Hi ${business.guideName}, I'd like to hear your Zanzibar stories.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-stone-50 transition-colors hover:bg-white/10">
              {t("chatWhatsApp")}
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-5 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-all ${category === "all" ? "border-lagoon-950 bg-lagoon-950 text-stone-50" : "border-stone-300 bg-white/60 text-stone-600 hover:border-clove-400 hover:text-clove-700"}`}
          >
            {t("journalAll")}
          </button>
          {available.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              aria-pressed={category === key}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-all ${category === key ? "border-lagoon-950 bg-lagoon-950 text-stone-50" : "border-stone-300 bg-white/60 text-stone-600 hover:border-clove-400 hover:text-clove-700"}`}
            >
              {t(JOURNAL_CATEGORY_LABEL[key])}
            </button>
          ))}
        </div>

        <label className="relative block w-full shrink-0 md:w-72">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("journalSearch")}
            aria-label={t("journalSearch")}
            className="w-full rounded-full border border-stone-300 bg-white/80 py-2.5 pl-11 pr-10 text-sm text-stone-800 outline-none transition-colors placeholder:text-stone-400 focus:border-clove-400 focus:ring-2 focus:ring-clove-100"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label={t("journalClear")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-clove-700">
              <X size={15} />
            </button>
          )}
        </label>
      </div>

      {featured && (
        <article className="group mt-8 overflow-hidden rounded-3xl bg-lagoon-950 text-stone-50 shadow-card md:grid md:grid-cols-[1.05fr_1fr]">
          <div className="relative aspect-[16/10] overflow-hidden bg-lagoon-900 md:aspect-auto md:min-h-[380px]">
            <Image
              src={placeholderPhoto(featured.coverSeed, 1400, 900)}
              alt={featured.title}
              fill
              sizes="(min-width: 768px) 55vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              quality={80}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-lagoon-950/40 to-transparent" />
          </div>
          <div className="flex flex-col justify-center p-6 md:p-10">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron-300">
              <Sparkles size={13} /> {t("journalFeatured")} · {t(JOURNAL_CATEGORY_LABEL[normalizeJournalCategory(featured)])}
            </p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-balance md:text-4xl">{featured.title}</h2>
            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-stone-300 md:text-base">{featured.excerpt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] text-stone-400">
              <span className="inline-flex items-center gap-1.5"><Clock size={13} /> {featured.readingMinutes} {t("minRead")}</span>
              {formatDate(featured.publishedAt, lang) && <span className="inline-flex items-center gap-1.5"><CalendarDays size={13} /> {formatDate(featured.publishedAt, lang)}</span>}
            </div>
            <Link href={`/journal/${featured.slug}`} className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-saffron-400 px-6 py-3 text-sm font-semibold text-lagoon-950 transition-all hover:bg-saffron-300 hover:gap-3">
              {t("journalReadStory")} <ArrowRight size={15} />
            </Link>
          </div>
        </article>
      )}

      {!featured && (
        <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-stone-900">{t("journalNoResults")}</h2>
          <p className="mt-2 text-sm text-stone-600">{t("journalNoResultsHint")}</p>
          {hasFilters && (
            <button type="button" onClick={() => { setCategory("all"); setQuery(""); }} className="mt-5 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-clove-400 hover:text-clove-700">
              <X size={14} /> {t("journalClear")}
            </button>
          )}
        </div>
      )}

      {rest.length > 0 && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rest.map((card) => (
            <Link
              key={card.slug}
              href={`/journal/${card.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all duration-emphasis hover:-translate-y-1 hover:shadow-card-hover"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                <Image
                  src={placeholderPhoto(card.coverSeed, 800, 500)}
                  alt={card.title}
                  fill
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 48vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  quality={75}
                  loading="lazy"
                />
                <span className="absolute left-3 top-3 rounded-full border border-white/40 bg-lagoon-950/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-saffron-200 backdrop-blur">
                  {t(JOURNAL_CATEGORY_LABEL[normalizeJournalCategory(card)])}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl font-semibold leading-snug text-stone-900 transition-colors group-hover:text-clove-700">{card.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">{card.excerpt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                  {formatDate(card.publishedAt, lang) && <span className="inline-flex items-center gap-1.5"><CalendarDays size={12} /> {formatDate(card.publishedAt, lang)}</span>}
                  <span className="inline-flex items-center gap-1.5"><Clock size={12} /> {card.readingMinutes} {t("minRead")}</span>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-clove-700 transition-all group-hover:gap-2.5">
                  {t("journalReadStory")} <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
