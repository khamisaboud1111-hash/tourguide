import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Calendar, User, Quote } from "lucide-react";
import { business } from "@/lib/constants";
import { getPostBySlug, getPublishedPosts } from "@/lib/journal-db";
import { journalArticles } from "@/lib/journal";
import { placeholderPhoto } from "@/lib/placeholder";
import JournalClosing from "@/components/journal/JournalClosing";
import ArticleShare from "@/components/journal/ArticleShare";
import { getLang, tServer } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (post) {
    return {
      title: `${post.title} — ${business.name} Journal`,
      description: post.excerpt,
      openGraph: { title: `${post.title} — ${business.name}`, description: post.excerpt, type: "article", images: [placeholderPhoto(post.cover_seed, 1200, 630)] },
    };
  }
  const article = journalArticles.find((x) => x.slug === slug);
  if (!article) return {};
  return {
    title: `${article.title} — ${business.name} Journal`,
    description: article.excerpt,
    openGraph: { title: `${article.title} — ${business.name}`, description: article.excerpt, type: "article" },
  };
}

export default async function JournalArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = (() => { try { return getLang(); } catch { return "en" as const; } })();
  const t = (k: string) => tServer(k, lang);

  const post = await getPostBySlug(slug);
  const staticArticle = journalArticles.find((x) => x.slug === slug);
  if (!post && !staticArticle) notFound();

  const title = post?.title ?? staticArticle!.title;
  const excerpt = post?.excerpt ?? staticArticle!.excerpt;
  const content = post?.content ?? staticArticle!.content;
  const coverSeed = post?.cover_seed ?? staticArticle!.coverSeed;
  const category = post?.category ?? staticArticle!.category;
  const readingMinutes = post?.reading_minutes ?? staticArticle!.readingMinutes;
  const author = post?.author ?? staticArticle!.author;
  const dateISO = post?.published_at ?? post?.created_at ?? staticArticle!.date;

  const date = dateISO ? new Date(dateISO).toLocaleDateString(lang === "sw" ? "sw-TZ" : "en-GB", { year: "numeric", month: "long", day: "numeric" }) : "";
  const paragraphs = content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const related = (await getPublishedPosts()).filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-lagoon-950 text-stone-50">
        <div className="absolute inset-0 -z-10">
          <Image src={placeholderPhoto(coverSeed, 1800, 1000)} alt="" fill priority sizes="100vw" className="object-cover opacity-30" quality={80} />
          <div className="absolute inset-0 bg-gradient-to-b from-lagoon-950/70 via-lagoon-950/88 to-lagoon-950" />
        </div>
        <div className="container-page py-10 md:py-16">
          <Link href="/journal" className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-saffron-200 transition-colors hover:text-saffron-100">
            <ArrowLeft size={14} /> {t("backToJournal")}
          </Link>
          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-saffron-300">{category}</p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-medium leading-[1.08] text-balance md:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-stone-200/90 md:text-lg">{excerpt}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-stone-300">
            <span className="inline-flex items-center gap-1.5"><User size={13} /> {author}</span>
            {date && <span className="inline-flex items-center gap-1.5"><Calendar size={13} /> {date}</span>}
            <span className="inline-flex items-center gap-1.5"><Clock size={13} /> {readingMinutes} {t("minRead")}</span>
          </div>
        </div>
      </section>

      <article className="container-page max-w-3xl py-12 md:py-16">
        <div className="relative -mt-24 md:-mt-32 mb-10 overflow-hidden rounded-2xl border border-white/10 shadow-card-hover">
          <div className="relative aspect-[16/9] bg-lagoon-900">
            <Image src={placeholderPhoto(coverSeed, 1400, 800)} alt={title} fill sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" quality={85} />
          </div>
        </div>

        <div className="space-y-6 text-[15px] leading-[1.85] text-stone-700 md:text-base md:leading-[1.9]">
          {paragraphs.map((paragraph, i) => (
            <div key={i}>
              {i === 2 && (
                <figure className="my-10 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                  <div className="relative aspect-[16/9]">
                    <Image src={placeholderPhoto(coverSeed, 1200, 700)} alt={`${title} — Zanzibar`} fill sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" quality={80} loading="lazy" />
                  </div>
                  <figcaption className="px-4 py-3 text-xs text-stone-500">{category} · {business.name}</figcaption>
                </figure>
              )}
              <p className={i === 0 ? "font-display text-xl leading-relaxed text-stone-900 first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.85] first-letter:text-clove-700 md:text-2xl" : ""}>
                {paragraph}
              </p>
              {i === 1 && (
                <blockquote className="my-10 border-l-2 border-saffron-400 pl-5 font-display text-xl italic leading-snug text-lagoon-900 md:text-2xl">
                  <Quote size={18} className="mb-2 text-saffron-500" />
                  {excerpt}
                </blockquote>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-stone-200 pt-6">
          <ArticleShare title={title} slug={slug} />
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/tours" className="inline-flex items-center gap-2 rounded-full bg-clove-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-clove-700">
            {t("explore")} <ArrowRight size={15} />
          </Link>
          <Link href="/journal" className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition-colors hover:border-clove-400 hover:text-clove-700">
            {t("moreNotes")}
          </Link>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-stone-200 pt-10" aria-label={t("journalRelated")}>
            <h2 className="font-display text-2xl font-semibold text-stone-900">{t("journalRelated")}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link key={item.slug} href={`/journal/${item.slug}`} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all hover:-translate-y-1 hover:shadow-card-hover">
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                    <Image src={placeholderPhoto(item.cover_seed, 700, 500)} alt={item.title} fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-clove-700">{item.category}</p>
                    <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold leading-snug text-stone-900 group-hover:text-clove-700">{item.title}</h3>
                    <p className="mt-2 text-xs text-stone-500">{item.reading_minutes} {t("minRead")}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: title,
              description: excerpt,
              author: { "@type": "Person", name: author },
              datePublished: dateISO,
              publisher: { "@type": "Organization", name: business.name },
            }),
          }}
        />
      </article>

      <JournalClosing lang={lang} />
    </div>
  );
}
