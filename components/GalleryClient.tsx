"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { galleryPhotos, resolveGallerySrc, type GalleryPhoto as Photo } from "@/lib/gallery-photos";
import { useLang } from "@/lib/i18n/context";
import { createClient } from "@/lib/supabase/client";

type CollectionId = "beaches" | "stone-town" | "island-life" | "culture" | "sunset" | "ocean";
type Collection = { id: CollectionId; title: string; subtitle: string; photos: Photo[] };

const COLLECTIONS: { id: CollectionId; title: string; subtitle: string }[] = [
  { id: "beaches", title: "Zanzibar Beaches", subtitle: "White sand, warm water and the slow rhythm of the coast" },
  { id: "stone-town", title: "Stone Town", subtitle: "Coral-stone alleys, carved doors and a thousand years of stories" },
  { id: "island-life", title: "Island Life", subtitle: "The people, flavours and everyday beauty of Zanzibar" },
  { id: "culture", title: "Culture & Heritage", subtitle: "Spice farms, Swahili traditions and living history" },
  { id: "sunset", title: "Sunset Moments", subtitle: "Golden hour on the dhow, and the last light over the sea" },
  { id: "ocean", title: "Ocean Adventures", subtitle: "Reefs, sandbanks, dolphins and the open Indian Ocean" },
];

function collectionFor(photo: Photo): CollectionId {
  const text = `${photo.seed} ${photo.alt} ${photo.cat}`.toLowerCase();
  if (/stone town|forodhani|house of wonders|hamamni|old fort|clock tower/.test(text) || photo.cat === "Stone Town") return "stone-town";
  if (/sunset|golden hour|golden-hour|dusk|twilight|evening light|evening sky|final light|at dusk/.test(text)) return "sunset";
  if (/snorkel|reef|sailing|safari blue|dhow|dolphin|mnemba|boat|swim|cruise|snorkeling|kizimkazi|sandbank/.test(text)) return "ocean";
  if (/beach|lagoon|palm|pier|kendwa|nungwi|coast|shore|cliff|resort|rocky cove|white sand/.test(text)) return "beaches";
  if (/culture|spice|heritage|mosque|taarab|market|historic|quarantine|prison|tortoise|colobus|jozani/.test(text) || photo.cat === "Culture") return "culture";
  return "island-life";
}

function thumbSrc(photo: Photo) {
  return resolveGallerySrc(photo.seed, 800, 600);
}

function fullSrc(photo: Photo) {
  return resolveGallerySrc(photo.seed, 2000, 1500);
}

function isRemote(photo: Photo) {
  return /^https?:/.test(photo.seed);
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function GalleryClient() {
  const { t } = useLang();
  const [dynamic, setDynamic] = useState<Photo[]>([]);
  const [hiddenSeeds, setHiddenSeeds] = useState<Set<string>>(new Set());
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [scale, setScale] = useState(1);
  const scrollerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragRefs = useRef<{ x: number; left: number; moved: boolean; active: boolean }[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ distance: number; scale: number } | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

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
      const value: unknown = (hiddenRow as { value: unknown } | null)?.value;
      if (Array.isArray(value)) setHiddenSeeds(new Set(value.filter((x): x is string => typeof x === "string")));
    });
  }, []);

  const allPhotos = useMemo(
    () => [...galleryPhotos.filter((p) => !hiddenSeeds.has(p.seed)), ...dynamic],
    [hiddenSeeds, dynamic]
  );

  const collections: Collection[] = useMemo(
    () => COLLECTIONS.map((c) => ({ ...c, photos: allPhotos.filter((p) => collectionFor(p) === c.id) })).filter((c) => c.photos.length > 0),
    [allPhotos]
  );

  const flat = useMemo(() => collections.flatMap((c) => c.photos), [collections]);
  const current = openIndex !== null ? flat[openIndex] : null;
  const currentCollection = openIndex !== null ? collections.find((c) => c.photos.some((p) => p.seed === flat[openIndex].seed)) : null;

  const scrollRow = useCallback((row: number, direction: number) => {
    const el = scrollerRefs.current[row];
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(280, el.clientWidth * 0.7), behavior: "smooth" });
  }, []);

  const openAt = (index: number, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setDirection(1);
    setScale(1);
    setOpenIndex(index);
  };

  const close = useCallback(() => {
    setOpenIndex(null);
    setScale(1);
    lastTriggerRef.current?.focus();
  }, []);

  const next = useCallback(() => {
    setDirection(1);
    setScale(1);
    setOpenIndex((i) => (i === null ? 0 : (i + 1) % flat.length));
  }, [flat.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setScale(1);
    setOpenIndex((i) => (i === null ? 0 : (i - 1 + flat.length) % flat.length));
  }, [flat.length]);

  useEffect(() => {
    if (openIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex, close, next, prev]);

  useEffect(() => {
    if (openIndex === null || flat.length < 2) return;
    for (const offset of [1, -1]) {
      const neighbour = flat[(openIndex + offset + flat.length) % flat.length];
      const img = new window.Image();
      img.src = fullSrc(neighbour);
    }
  }, [openIndex, flat]);

  // Mouse drag + wheel-to-horizontal scrolling on desktop rows.
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    scrollerRefs.current.forEach((el, row) => {
      if (!el) return;
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1 && e.deltaY > 0;
        if (atStart || atEnd) return;
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      };
      el.addEventListener("wheel", onWheel, { passive: false });
      cleanups.push(() => el.removeEventListener("wheel", onWheel));
    });
    return () => cleanups.forEach((fn) => fn());
  }, [collections]);

  const onPointerDown = (row: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRefs.current[row];
    if (!el) return;
    dragRefs.current[row] = { x: e.clientX, left: el.scrollLeft, moved: false, active: true };
  };
  const onPointerMove = (row: number, e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRefs.current[row];
    const el = scrollerRefs.current[row];
    if (!drag?.active || !el) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    el.scrollLeft = drag.left - dx;
  };
  const onPointerUp = (row: number) => {
    const drag = dragRefs.current[row];
    if (drag) drag.active = false;
  };

  const onZoomPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinchStart.current = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale };
    }
  };
  const onZoomPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = Array.from(pointers.current.values());
      setScale(clamp((pinchStart.current.scale * Math.hypot(a.x - b.x, a.y - b.y)) / pinchStart.current.distance, 1, 4));
    }
  };
  const onZoomPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
  };

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (scale !== 1) return;
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || scale !== 1) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
    else if (dy > 100 && Math.abs(dy) > Math.abs(dx)) close();
  };

  return (
    <>
      <div className="space-y-12 md:space-y-16">
        {collections.map((collection, row) => (
          <section key={collection.id} aria-labelledby={`collection-${collection.id}`}>
            <div className="mb-4 flex items-end justify-between gap-4 px-1 md:mb-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clove-600">
                  Collection {String(row + 1).padStart(2, "0")} · {collection.photos.length} photos
                </p>
                <h2 id={`collection-${collection.id}`} className="mt-1.5 font-display text-2xl font-semibold text-stone-900 md:text-3xl">
                  {collection.title}
                </h2>
                <p className="mt-1 max-w-lg text-sm text-stone-600">{collection.subtitle}</p>
              </div>
              <div className="hidden shrink-0 gap-2 md:flex">
                <button type="button" onClick={() => scrollRow(row, -1)} aria-label={`${t("previousImage")} — ${collection.title}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white/80 text-stone-700 transition-all hover:border-clove-400 hover:text-clove-700 hover:shadow-soft">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={() => scrollRow(row, 1)} aria-label={`${t("nextImage")} — ${collection.title}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white/80 text-stone-700 transition-all hover:border-clove-400 hover:text-clove-700 hover:shadow-soft">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div
              ref={(el) => {
                scrollerRefs.current[row] = el;
              }}
              onPointerDown={(e) => onPointerDown(row, e)}
              onPointerMove={(e) => onPointerMove(row, e)}
              onPointerUp={() => onPointerUp(row)}
              onPointerCancel={() => onPointerUp(row)}
              className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-3 sm:gap-4 md:cursor-grab md:active:cursor-grabbing"
              style={{ scrollPaddingLeft: "0.25rem" }}
            >
              {collection.photos.map((photo) => {
                const index = flat.findIndex((p) => p.seed === photo.seed && p.alt === photo.alt);
                const remote = isRemote(photo);
                return (
                  <button
                    key={`${collection.id}-${photo.seed}-${index}`}
                    type="button"
                    onClick={(e) => {
                      if (dragRefs.current[row]?.moved) {
                        dragRefs.current[row]!.moved = false;
                        return;
                      }
                      openAt(index, e.currentTarget);
                    }}
                    aria-label={`${photo.alt} — ${t("viewFull")}`}
                    className="group relative aspect-[4/3] w-[78vw] max-w-[420px] shrink-0 snap-start overflow-hidden rounded-2xl bg-stone-200 text-left shadow-soft transition-all duration-emphasis hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clove-500 focus-visible:ring-offset-2 sm:w-[48vw] sm:max-w-[520px] lg:w-[32vw] xl:w-[27vw] 2xl:w-[23vw]"
                  >
                    <Image
                      src={thumbSrc(photo)}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 1536px) 23vw, (min-width: 1280px) 27vw, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 78vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      quality={75}
                      loading="lazy"
                      unoptimized={remote}
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-lagoon-950/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                      <span className="line-clamp-2 font-display text-base leading-tight text-stone-50 drop-shadow md:text-lg">{photo.alt}</span>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur transition-transform group-hover:translate-x-0.5">
                        <ArrowRight size={14} />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        {collections.length === 0 && (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-10 text-center text-stone-600">
            No photographs are available right now.
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {openIndex !== null && current && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] flex flex-col bg-lagoon-950/97 text-stone-50 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label={t("galleryLightbox")}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8 md:py-5">
              <div className="min-w-0">
                <p className="truncate font-display text-base text-stone-50 md:text-lg">{current.alt}</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-saffron-300">
                  {currentCollection?.title} · {openIndex + 1} / {flat.length}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" onClick={() => setScale((s) => clamp(s - 0.5, 1, 4))} aria-label="Zoom out" className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors hover:bg-white/15 sm:inline-flex">
                  <ZoomOut size={16} />
                </button>
                <button type="button" onClick={() => setScale((s) => clamp(s + 0.5, 1, 4))} aria-label="Zoom in" className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors hover:bg-white/15 sm:inline-flex">
                  <ZoomIn size={16} />
                </button>
                <button ref={closeRef} type="button" onClick={close} aria-label={t("close")} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 transition-colors hover:bg-white/20">
                  <X size={19} />
                </button>
              </div>
            </div>

            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 md:px-16 md:pb-8"
              onPointerDown={onZoomPointerDown}
              onPointerMove={onZoomPointerMove}
              onPointerUp={onZoomPointerUp}
              onPointerCancel={onZoomPointerUp}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
              style={{ touchAction: scale > 1 ? "none" : "pan-y" }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={openIndex}
                  initial={{ opacity: 0, x: direction * 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -40 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full"
                  onDoubleClick={() => setScale((s) => (s > 1 ? 1 : 2))}
                >
                  <div className="relative h-full w-full" style={{ transform: `scale(${scale})`, transition: "transform 180ms ease-out" }}>
                    <Image
                      src={fullSrc(current)}
                      alt={current.alt}
                      fill
                      sizes="100vw"
                      className="object-contain"
                      quality={85}
                      unoptimized={isRemote(current)}
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              <button type="button" onClick={prev} aria-label={t("previous")} className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-lagoon-950/70 text-stone-50 backdrop-blur transition-colors hover:bg-white/20 md:left-6 md:h-12 md:w-12">
                <ChevronLeft size={22} />
              </button>
              <button type="button" onClick={next} aria-label={t("next")} className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-lagoon-950/70 text-stone-50 backdrop-blur transition-colors hover:bg-white/20 md:right-6 md:h-12 md:w-12">
                <ChevronRight size={22} />
              </button>
            </div>

            <div className="flex items-center justify-center gap-4 px-6 pb-5 text-center text-xs text-stone-300">
              <span className="tabular-nums">{openIndex + 1} / {flat.length}</span>
              <span className="h-1 w-1 rounded-full bg-saffron-400" />
              <span className="hidden sm:inline">Swipe, pinch or use arrow keys to explore</span>
              <span className="sm:hidden">Swipe to explore · pinch to zoom</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
