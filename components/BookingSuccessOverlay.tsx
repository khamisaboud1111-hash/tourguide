"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CheckCircle2, X, CalendarDays, Users, MapPin } from "lucide-react";
import { useLang } from "@/lib/i18n/context";
import { business, waLink } from "@/lib/constants";

type Props = {
  reference: string;
  tourTitle?: string;
  requestedDate?: string;
  partySize?: number;
  pickupLocation?: string;
  onClose: () => void;
};

export default function BookingSuccessOverlay({ reference, tourTitle, requestedDate, partySize, pickupLocation, onClose }: Props) {
  const { t } = useLang();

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
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-floating animate-fade-in sm:p-9">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lagoon-100 text-lagoon-700">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-lagoon-900 sm:text-3xl">{t("tourPlacedSuccess")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{t("bookingSuccessOverlayBody")}</p>

        {reference && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-stone-50 px-4 py-2 text-xs text-stone-600">
            {t("reference")} <span className="font-mono font-semibold text-stone-900">{reference}</span>
          </p>
        )}

        <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-left text-sm text-stone-700">
          {tourTitle && <p className="font-semibold text-stone-900">{tourTitle}</p>}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {requestedDate && <span className="inline-flex items-center gap-2"><CalendarDays size={15} className="text-clove-600" /> {t("dateField")}: {requestedDate}</span>}
            {partySize && <span className="inline-flex items-center gap-2"><Users size={15} className="text-clove-600" /> {t("travelersField")}: {partySize}</span>}
            {pickupLocation && <span className="inline-flex items-center gap-2 sm:col-span-2"><MapPin size={15} className="text-clove-600" /> {t("pickupArea")}: {pickupLocation}</span>}
          </div>
        </div>

        <div className="mt-5 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">{t("bookingRequestNextSteps")}</p>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-stone-600">
            <li>{t("bookingRequestNext1")}</li>
            <li>{t("bookingRequestNext2")}</li>
          </ol>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/" className="inline-flex flex-1 items-center justify-center rounded-full bg-clove-600 px-5 py-3 text-sm font-semibold text-white hover:bg-clove-700 transition-colors">
            {t("backToHome")}
          </Link>
          {reference && (
            <Link href={`/booking/status?ref=${encodeURIComponent(reference)}`} className="inline-flex flex-1 items-center justify-center rounded-full border border-stone-300 px-5 py-3 text-sm font-medium text-stone-700 hover:border-clove-300 hover:text-clove-700 transition-colors">
              {t("viewBookingDetails")}
            </Link>
          )}
        </div>
        <a
          href={waLink(`Hi ${business.guideName}, I have a question about my booking ${reference}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center justify-center gap-2 text-sm font-medium text-lagoon-700 hover:text-lagoon-800"
        >
          {t("whatsappAbout")} {reference}
        </a>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-full border border-stone-200 px-6 py-2.5 text-xs font-medium text-stone-500 hover:border-clove-300 hover:text-clove-700 transition-colors"
        >
          {t("dismiss")}
        </button>
      </div>
    </div>,
    document.body
  );
}
