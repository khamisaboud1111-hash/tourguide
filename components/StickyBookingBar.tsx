"use client";

import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n/context";

export default function StickyBookingBar({ price, title }: { price: number; title: string; slug: string }) {
  const { t } = useLang();
  const displayPrice = price > 0 ? `$${price}` : t("contactForPrice");
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-floating" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-stone-900">{title}</p>
          <p className="mt-0.5 text-xs text-stone-500">{displayPrice} · {t("flexibleDateConfirm")}</p>
        </div>
        <a
          href="#booking-mobile"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-clove-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-clove-700"
        >
          {t("bookNow")} <ArrowRight size={14} />
        </a>
      </div>
    </div>
  );
}
