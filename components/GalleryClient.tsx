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
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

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

  const rows = useMemo(() => {
    const perRow = Math.max(1, Math.ceil(photoCount / 4));
    return Array.from({ length: 4 }, (_, row) => allPhotos.slice(row * perRow, (row + 1) * perRow));
  }, [allPhotos, photoCount]);

  const scrollRow = (row: number, direction: number) => {
    rowRefs.current[row]?.scrollBy({ left: direction * 320, behavior: "smooth" });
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
      <div className="space-y-5">
        {rows.map((row, rowIndex) => (
          row.length > 0 && (
            <section key={rowIndex} className="rounded-2xl border border-stone-200 bg-white p-3 md:p-4">
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  Row {rowIndex + 1} · {row.length} photos · tap to view full screen HD
                </p>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => scrollRow(rowIndex, -1)} aria-label={t("previousImage")} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100">
                    <ChevronLeft size={15} />
                  </button>
                  <button type="button" onClick={() => scrollRow(rowIndex, 1)} aria-label={t("nextImage")} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100">
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
              <div
                ref={(el) => { rowRefs.current[rowIndex] = el; }}
                className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
              >
                {row.map((p) => {
                  const index = allPhotos.indexOf(p);
                  return (
                    <button
                      key={`${p.seed}-${index}`}
                      type="button"
                      onClick={() => setOpen(index)}
                      aria-label={`${p.alt} — ${t("viewFull")}`}
                      className={`group relative w-40 shrink-0 snap-start overflow-hidden rounded-xl bg-stone-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clove-500 sm:w-52 ${p.tall ? "aspect-[3/4]" : "aspect-square"}`}
                    >
                      <Image
                        src={resolveGallerySrc(p.seed, 640, p.tall ? 853 : 640)}
                        alt={p.alt}
                        fill
                        sizes="(min-width: 640px) 13rem, 10rem"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        quality={75}
                        unoptimized={p.seed.startsWith("http")}
                      />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                      <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-stone-700 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        {t("viewFull")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )
        ))}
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
            className="fixed inset-0 z-[70] flex flex-col bg-stone-950/95 backdrop-blur"
            role="dialog"
            aria-modal="true"
            aria-label={t("galleryLightbox")}
          >
            <div className="flex items-center justify-between px-4 py-4 text-white md:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <p className="truncate text-sm">{current.alt} — {open + 1} / {allPhotos.length}</p>
                <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide">HD</span>
              </div>
              <button onClick={() => setOpen(null)} aria-label={t("close")} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                <X size={18} />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center p-4">
              <Image
                src={resolveGallerySrc(current.seed, 2400, 1800)}
                alt={current.alt}
                fill
                className="object-contain"
                sizes="100vw"
                quality={100}
                unoptimized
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
