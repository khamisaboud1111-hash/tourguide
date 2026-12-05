"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { galleryPhotos, resolveGallerySrc, type GalleryPhoto as Photo } from "@/lib/gallery-photos";
import { useLang } from "@/lib/i18n/context";
import { createClient } from "@/lib/supabase/client";

const photos: Photo[] = galleryPhotos;

export default function GalleryClient() {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const [dynamic, setDynamic] = useState<Photo[]>([]);
  const [hiddenSeeds, setHiddenSeeds] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.from("media_assets").select("public_url, alt_text, original_filename").order("created_at", { ascending: false }).limit(60),
      supabase.from("website_settings").select("value").eq("section", "gallery").eq("key", "hidden_seeds").maybeSingle(),
    ]).then(([{ data }, { data: hiddenRow }]) => {
      if (data) {
        const mapped: Photo[] = data
          .filter((r) => r.public_url)
          .map((r) => ({
            seed: r.public_url as string,
            cat: "Gallery",
            alt: (r.alt_text as string) || (r.original_filename as string) || "Gallery image",
          }));
        if (mapped.length) setDynamic(mapped);
      }
      const v: unknown = (hiddenRow as { value: unknown } | null)?.value;
      if (Array.isArray(v)) setHiddenSeeds(new Set(v.filter((x): x is string => typeof x === "string")));
    });
  }, []);

  const allPhotos = useMemo(
    () => [...photos.filter((p) => !hiddenSeeds.has(p.seed)), ...dynamic],
    [hiddenSeeds, dynamic]
  );
  const photoCount = allPhotos.length;

  const scroll = (direction: number) => {
    scrollRef.current?.scrollBy({ left: direction * 320, behavior: "smooth" });
  };
  const next = () => setOpen((i) => (i === null ? 0 : (i + 1) % photoCount));
  const prev = () => setOpen((i) => (i === null ? 0 : (i - 1 + photoCount) % photoCount));
  const current = open !== null ? allPhotos[open] : null;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(null);
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  return (
    <>
      <div className="rounded-2xl border border-stone-200 bg-white p-4 md:p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-xs text-stone-500">
            {t("gallerySwipeHint").replace("{count}", String(photoCount))}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label={t("previousImage")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label={t("nextImage")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4">
          {allPhotos.map((p, idx) => (
            <button
              key={`${p.seed}-${idx}`}
              type="button"
              onClick={() => setOpen(idx)}
              aria-label={`${p.alt} — ${t("viewFull")}`}
              className={`group relative w-64 shrink-0 snap-start overflow-hidden rounded-2xl bg-stone-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clove-500 sm:w-72 ${p.tall ? "aspect-[3/4]" : "aspect-square"}`}
            >
              <Image
                src={resolveGallerySrc(p.seed, 800, p.tall ? 1067 : 800)}
                alt={p.alt}
                fill
                sizes="(min-width: 768px) 18rem, 16rem"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                quality={75}
                unoptimized={p.seed.startsWith("http")}
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-medium text-stone-700 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {t("viewFull")}
              </span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {open !== null && current && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onKeyDown={onKey}
            tabIndex={-1}
            autoFocus
            className="fixed inset-0 z-50 flex flex-col bg-indigo-950/90 backdrop-blur"
            role="dialog"
            aria-modal="true"
            aria-label={t("galleryLightbox")}
          >
            <div className="flex items-center justify-between px-4 py-4 text-white md:px-6">
              <p className="text-sm">{current.alt} — {open + 1} / {allPhotos.length}</p>
              <button onClick={() => setOpen(null)} aria-label={t("close")} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                <X size={18} />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center p-4">
              <Image
                src={resolveGallerySrc(current.seed, 1920, 1080)}
                alt={current.alt}
                fill
                className="object-contain p-4 md:p-10"
                sizes="100vw"
                quality={85}
                unoptimized={current.seed.startsWith("http")}
              />
              <button onClick={prev} aria-label={t("previous")} className="absolute left-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25 md:left-8">
                <ChevronLeft size={20} />
              </button>
              <button onClick={next} aria-label={t("next")} className="absolute right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25 md:right-8">
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="px-6 pb-6 text-center text-xs text-stone-300">{current.alt}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
