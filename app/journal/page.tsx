import type { Metadata } from "next";
import Image from "next/image";
import { business } from "@/lib/constants";
import { journalArticles } from "@/lib/journal";
import { getPublishedPosts } from "@/lib/journal-db";
import JournalBrowser, { type JournalCard } from "@/components/journal/JournalBrowser";
import JournalClosing from "@/components/journal/JournalClosing";
import { getLang, tServer } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: `Travel Journal — ${business.name}`,
  description: "Stories, local secrets and thoughtful guides to experiencing Zanzibar — from the SITMEIR local guides.",
};

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const lang = (() => { try { return getLang(); } catch { return "en" as const; } })();
  const t = (k: string) => tServer(k, lang);

  const dbPosts = await getPublishedPosts();
  const cards: JournalCard[] = dbPosts.length > 0
    ? dbPosts.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        coverSeed: p.cover_seed,
        category: p.category,
        readingMinutes: p.reading_minutes,
        publishedAt: p.published_at ?? p.created_at,
      }))
    : journalArticles.map((a) => ({
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        content: a.content,
        coverSeed: a.coverSeed,
        category: a.category,
        readingMinutes: a.readingMinutes,
        publishedAt: a.date ?? null,
      }));

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-lagoon-950 text-stone-50">
        <div className="absolute inset-0 -z-10">
          <Image src="/photos/zanzibar_ai_03.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-20" quality={75} />
          <div className="absolute inset-0 bg-gradient-to-b from-lagoon-950/80 via-lagoon-950/90 to-lagoon-950" />
        </div>
        <div className="container-page py-14 md:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron-300">{t("journalKickerStories")}</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium leading-[1.05] text-balance md:text-6xl">{t("journalHeroTitle")}</h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-stone-200/90 md:text-lg">{t("journalHeroText")}</p>
          <div className="mt-8 flex items-center gap-4 text-[11px] uppercase tracking-[0.16em] text-saffron-200/90">
            <span>{cards.length} {cards.length === 1 ? "story" : "stories"}</span>
            <span className="h-px w-12 bg-saffron-400/60" />
            <span>{business.location}</span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 md:py-14" aria-label="Journal articles">
        <JournalBrowser cards={cards} />
      </section>

      <JournalClosing lang={lang} />
    </div>
  );
}
