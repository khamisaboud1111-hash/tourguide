"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/lib/i18n/context";

export type MapPhoto = { src: string; alt: string };

export default function MapPhotoViewer({
  photos,
  index,
  title,
  onIndexChange,
  onClose,
}: {
  photos: MapPhoto[];
  index: number;
  title: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const { t } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndexChange((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, photos.length, onClose, onIndexChange]);

  const isRemote = (src: string) => /^https?:/.test(src);

  return (
    <div
      className="fixed inset-0 z-[2000] flex flex-col bg-lagoon-950 text-stone-50"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — ${t("galleryLightbox")}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8 md:py-5">
        <div className="min-w-0">
          <p className="truncate font-display text-lg text-stone-50">{title}</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-saffron-300">{index + 1} / {photos.length}</p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-stone-50 transition-colors hover:bg-white/10"
        >
          <X size={19} />
        </button>
      </div>

      <div
        className="relative min-h-0 flex-1 px-3 pb-4 md:px-16"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const touch = e.changedTouches[0];
          const dx = touch.clientX - start.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(touch.clientY - start.y)) {
            onIndexChange(dx < 0 ? (index + 1) % photos.length : (index - 1 + photos.length) % photos.length);
          }
        }}
      >
        <div className="relative h-full w-full">
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="100vw"
            className="object-contain"
            quality={85}
            unoptimized={isRemote(photo.src)}
          />
        </div>
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => onIndexChange((index - 1 + photos.length) % photos.length)} aria-label={t("previous")} className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-lagoon-950/80 text-stone-50 hover:bg-white/15 md:left-6">
              <ChevronLeft size={21} />
            </button>
            <button type="button" onClick={() => onIndexChange((index + 1) % photos.length)} aria-label={t("next")} className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-lagoon-950/80 text-stone-50 hover:bg-white/15 md:right-6">
              <ChevronRight size={21} />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 md:justify-center">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => onIndexChange(i)}
              aria-label={`${t("goToImage")} ${i + 1}`}
              aria-current={i === index}
              className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${i === index ? "border-saffron-400" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <Image src={p.src} alt={p.alt} fill sizes="80px" className="object-cover" unoptimized={isRemote(p.src)} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
