import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { business, waLink } from "@/lib/constants";
import { tServer } from "@/lib/i18n/server";

export default function JournalClosing({ lang = "en" }: { lang?: "en" | "sw" | string }) {
  const t = (key: string) => tServer(key, lang as Parameters<typeof tServer>[1]);
  return (
    <section className="relative isolate overflow-hidden bg-indigo-900 text-stone-50">
      <div className="absolute inset-0 -z-10">
        <Image src="/photos/sitmeir_real_08.jpg" alt="" fill sizes="100vw" className="object-cover opacity-20" quality={75} />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950 via-indigo-900/90 to-indigo-900/70" />
      </div>
      <div className="container-page py-16 md:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-saffron-300">{business.name}</p>
        <h2 className="mt-4 max-w-3xl font-display text-3xl font-medium leading-tight text-balance md:text-5xl">{t("journalClosingTitle")}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-200/90 md:text-base">{t("journalClosingText")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/book" className="inline-flex items-center gap-2 rounded-full bg-saffron-400 px-6 py-3.5 text-sm font-semibold text-lagoon-950 transition-all hover:bg-saffron-300 hover:gap-3">
            {t("planTrip")} <ArrowRight size={16} />
          </Link>
          <a href={waLink(`Hi ${business.guideName}, your journal inspired me — I'd like to plan a trip.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-medium text-stone-50 backdrop-blur transition-colors hover:bg-white/15">
            <MessageCircle size={16} /> {t("chatWhatsApp")}
          </a>
        </div>
      </div>
    </section>
  );
}
