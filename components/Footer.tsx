import Link from "next/link";
import { AtSign, Mail, Phone, MapPin, ArrowRight, MessageCircle } from "lucide-react";
import { FacebookIcon, TikTokIcon } from "@/components/SocialIcons";
import { business, waLinkTo } from "@/lib/constants";
import type { SiteSettings } from "@/lib/site-settings";
import Logo from "./Logo";
import DoorMotifDivider from "./DoorMotifDivider";
import { getLang, tServer } from "@/lib/i18n/server";

export default function Footer({ settings }: { settings?: SiteSettings }) {
  const lang = (() => {
    try { return getLang(); } catch { return "en" as const; }
  })();
  const t = (k: string) => tServer(k, lang);
  const name = settings?.name ?? business.name;
  const email = settings?.email ?? business.email;
  const phone = settings?.phoneDisplay ?? business.phoneDisplay;
  const facebook = settings?.facebook ?? business.facebook;
  const instagram = settings?.instagram ?? business.instagram;
  const tiktok = settings?.tiktok ?? business.tiktok;
  const whatsappNumber = settings?.whatsappNumber ?? business.whatsappNumber;
  return (
    <footer className="bg-indigo-800 text-stone-100">
      <DoorMotifDivider tone="onDark" className="opacity-80" />

      {/* CTA band */}
      <div className="container-page py-10 md:py-14">
        <div className="rounded-[20px] bg-indigo-700/70 border border-indigo-600/60 p-6 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 backdrop-blur">
          <div>
            <p className="text-saffron-300 text-xs uppercase tracking-[0.18em] font-medium mb-2">{t("footerReady")}</p>
            <h3 className="font-display text-2xl md:text-3xl font-semibold text-white text-balance">{t("footerPlan")}</h3>
            <p className="mt-2 text-stone-300 text-sm max-w-xl leading-relaxed">
              {t("footerNoBus")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full bg-stone-50 text-indigo-900 px-6 py-3.5 text-sm font-medium hover:bg-white transition-colors shadow-card"
            >
              {t("planTrip")} <ArrowRight size={16} />
            </Link>
            <a
              href={waLinkTo(whatsappNumber, `Hi ${business.guideName}, I'd like to plan a trip to Zanzibar.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-stone-50/20 bg-transparent text-stone-50 px-6 py-3.5 text-sm font-medium hover:bg-stone-50/10 transition-colors"
            >
              <MessageCircle size={16} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="container-page py-10 grid gap-10 md:grid-cols-12 border-t border-indigo-700/60">
        <div className="md:col-span-5">
          <Logo variant="light" size="sm" href={null} />
          <p className="mt-2 text-saffron-300 text-xs uppercase tracking-[0.12em] font-medium">{name}</p>
          <p className="mt-3 text-stone-300 text-sm leading-relaxed max-w-sm">
            {business.guideBioShort}
          </p>
          <p className="mt-4 text-stone-400 text-xs leading-relaxed max-w-sm">
            {t("footerBrandDesc")}
          </p>
        </div>

        <div className="md:col-span-2">
          <h4 className="font-body font-semibold text-xs uppercase tracking-[0.12em] text-saffron-300 mb-4">{t("experiences")}</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link href="/tours" className="hover:text-white transition-colors">{t("allTours")}</Link></li>
            <li><Link href="/book" className="hover:text-white transition-colors">Book online</Link></li>
            <li><Link href="/tours" className="hover:text-white transition-colors">Culture &amp; History</Link></li>
            <li><Link href="/tours" className="hover:text-white transition-colors">Ocean &amp; Sailing</Link></li>
            <li><Link href="/tours" className="hover:text-white transition-colors">Nature &amp; Wildlife</Link></li>
            <li><Link href="/gallery" className="hover:text-white transition-colors">{t("gallery")}</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="font-body font-semibold text-xs uppercase tracking-[0.12em] text-saffron-300 mb-4">Discover</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link href="/about" className="hover:text-white transition-colors">{t("aboutGuide")}</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">{t("contact")} &amp; {t("meetingPoint")}s</Link></li>
            <li><Link href="/journal" className="hover:text-white transition-colors">{t("journal")}</Link></li>
            <li><Link href="/gallery" className="hover:text-white transition-colors">Zanzibar {t("gallery")}</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h4 className="font-body font-semibold text-xs uppercase tracking-[0.12em] text-saffron-300 mb-4">
            Reach {business.guideName}
          </h4>
          <ul className="space-y-3 text-sm text-stone-300">
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 border border-indigo-600 shrink-0">
                <Phone size={14} className="text-saffron-300" />
              </span>
              <span>{phone}</span>
            </li>
            <li className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 border border-indigo-600 shrink-0">
                <Mail size={14} className="text-saffron-300" />
              </span>
              <a href={`mailto:${email}`} className="min-w-0 break-all hover:text-white transition-colors">{email}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 border border-indigo-600 shrink-0">
                <MapPin size={14} className="text-saffron-300" />
              </span>
              <span>{business.location}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 border border-indigo-600 shrink-0">
                <AtSign size={14} className="text-saffron-300" />
              </span>
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 border border-indigo-600 shrink-0">
                <FacebookIcon size={14} className="text-saffron-300" />
              </span>
              <a href={facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Facebook — Abdul Hamid</a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 border border-indigo-600 shrink-0">
                <TikTokIcon size={14} className="text-saffron-300" />
              </span>
              <a href={tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">TikTok — Sitmeir Tour &amp; Travel</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-indigo-600/60">
        <div className="container-page py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-stone-200 transition-colors">{t("cancellation")}</Link>
            <span className="h-3 w-px bg-indigo-600" />
            <span>{t("footerLicensed")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
