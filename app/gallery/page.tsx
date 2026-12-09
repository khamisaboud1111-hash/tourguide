import type { Metadata } from "next";
import Image from "next/image";
import { business } from "@/lib/constants";
import GalleryClient from "@/components/GalleryClient";
import { getLang, tServer } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: `Gallery — ${business.name}`,
  description: "Zanzibar through a local lens — Stone Town, ocean, spice farms, people and the experiences themselves. Every photo has a story.",
};

export default function GalleryPage() {
  const lang = (() => { try { return getLang(); } catch { return "en" as const; } })();
  const t = (k: string) => tServer(k, lang);
  return (
    <div>
      <section className="relative isolate overflow-hidden bg-lagoon-950 text-stone-50">
        <div className="absolute inset-0 -z-10">
          <Image src="/photos/sitmeir_real_08.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-25" quality={75} />
          <div className="absolute inset-0 bg-gradient-to-b from-lagoon-950/70 via-lagoon-950/80 to-lagoon-950" />
        </div>
        <div className="container-page py-16 md:py-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron-300">{t("gallery")}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[1.05] text-balance md:text-6xl">
            {t("galleryTitle")}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-stone-200/90 md:text-base">{t("postcardsFromTours")}</p>
          <div className="mt-8 h-px w-20 bg-saffron-400/80" />
        </div>
      </section>

      <div className="container-page py-12 md:py-16">
        <GalleryClient />
      </div>
    </div>
  );
}
