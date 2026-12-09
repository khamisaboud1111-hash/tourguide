"use client";

import { useState } from "react";
import { Share2, Link2, Check, MessageCircle } from "lucide-react";
import { business } from "@/lib/constants";
import { useLang } from "@/lib/i18n/context";

export default function ArticleShare({ title, slug }: { title: string; slug: string }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : `/journal/${slug}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {}
    } else {
      copy();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
        <Share2 size={13} /> {t("journalShare")}
      </span>
      <button type="button" onClick={nativeShare} aria-label="Share story" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 text-xs font-medium text-stone-700 transition-colors hover:border-clove-400 hover:text-clove-700">
        <Share2 size={13} />
      </button>
      <button type="button" onClick={copy} aria-label="Copy story link" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 text-xs font-medium text-stone-700 transition-colors hover:border-clove-400 hover:text-clove-700">
        {copied ? <Check size={13} className="text-lagoon-700" /> : <Link2 size={13} />} {copied ? "Copied" : "Copy link"}
      </button>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 text-xs font-medium text-stone-700 transition-colors hover:border-lagoon-500 hover:text-lagoon-700">
        <MessageCircle size={13} /> WhatsApp
      </a>
      <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 text-xs font-medium text-stone-700 transition-colors hover:border-clove-400 hover:text-clove-700">
        X
      </a>
      <span className="sr-only">{business.name}</span>
    </div>
  );
}
