"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, X } from "lucide-react";
import { useLang } from "@/lib/i18n/context";

export default function BookingSuccessOverlay({ reference, onClose }: { reference: string; onClose: () => void }) {
  const { t } = useLang();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const id = window.setTimeout(() => onCloseRef.current(), 4000);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const scrollY = window.scrollY;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, scrollY);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.scrollTo(0, scrollY);
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-stone-950/80 px-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      aria-label={t("tourPlacedSuccess")}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("close")}
        className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
      >
        <X size={22} />
      </button>
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-floating animate-fade-in">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lagoon-100 text-lagoon-700">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-lagoon-900">{t("tourPlacedSuccess")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{t("bookingSuccessOverlayBody")}</p>
        {reference && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-stone-50 px-4 py-2 text-xs text-stone-600">
            {t("reference")} <span className="font-mono font-semibold text-stone-900">{reference}</span>
          </p>
        )}
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-clove-600 px-6 py-3 text-sm font-semibold text-white hover:bg-clove-700 transition-colors"
        >
          {t("dismiss")}
        </button>
        <p className="mt-3 text-[11px] text-stone-400">{t("dismiss")} · 4s</p>
      </div>
    </div>,
    document.body
  );
}
