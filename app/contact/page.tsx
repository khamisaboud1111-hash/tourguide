import type { Metadata } from "next";
import { Phone, Mail, MapPin, MessageCircle, Clock, ArrowRight } from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/SocialIcons";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import TourMapLoader from "@/components/TourMapLoader";
import { business, waLinkTo } from "@/lib/constants";
import { getSiteSettings } from "@/lib/site-settings";
import { createClient } from "@/lib/supabase/server";
import { rowToTour } from "@/lib/tours";
import { getLang, tServer } from "@/lib/i18n/server";
import CursorTrailContact from "@/components/CursorTrailContact";

export const metadata: Metadata = {
  title: `Contact — ${business.name}`,
  description: `Plan your Zanzibar trip with ${business.guideName}. WhatsApp fastest, maps and meeting points included.`,
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const lang = (() => { try { return getLang(); } catch { return "en" as const; } })();
  const t = (k: string) => tServer(k, lang);
  const settings = await getSiteSettings();
  const supabase = await createClient();
  const { data } = await supabase.from("tours").select("*").eq("is_published", true).order("title");
  const tours = (data ?? []).map(rowToTour);

  return (
    <div>
      <CursorTrailContact />
      <div className="container-page py-10 md:py-14">
      <p className="text-clove-700 text-xs uppercase tracking-[0.2em] font-medium mb-3">{t("contact")}</p>
      <h1 className="font-display text-4xl md:text-5xl font-semibold max-w-2xl text-balance">{t("readyTitle")}</h1>
      <p className="mt-3 text-stone-600 max-w-xl leading-relaxed">{t("messageDirectly")}</p>

      <div className="mt-10 grid md:grid-cols-2 gap-8 md:gap-12">
        <div className="space-y-6">
          <div className="rounded-2xl bg-lagoon-50 border border-lagoon-200 p-6">
            <a
              href={waLinkTo(settings.whatsappNumber, `Hi ${business.guideName}, I'd like to ask about a tour.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-lagoon-700 hover:bg-lagoon-800 transition-colors text-white px-6 py-3.5 font-medium shadow-soft"
            >
              <MessageCircle size={18} /> {t("fastestWhatsapp")}
            </a>
            <ul className="mt-6 space-y-3 text-sm text-stone-700">
              <li className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-stone-200 shrink-0"><Phone size={14} className="text-clove-600" /></span>
                {settings.phoneDisplay}
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-stone-200 shrink-0"><Mail size={14} className="text-clove-600" /></span>
                <a href={`mailto:${settings.email}`} className="hover:text-clove-600 transition-colors">{settings.email}</a>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-stone-200 shrink-0"><MapPin size={14} className="text-clove-600" /></span>
                {business.location}
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-stone-200 shrink-0"><Clock size={14} className="text-clove-600" /></span>
                {t("repliesWithinHours")}
              </li>
            </ul>

            {/* Socials */}
            <div className="mt-6 pt-5 border-t border-lagoon-200">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-stone-500 mb-2">{t("followUs")}</p>
              <div className="flex flex-wrap gap-2">
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-3.5 py-1.5 text-xs font-medium hover:border-lagoon-300 hover:text-lagoon-700 transition-colors">
                  <FacebookIcon size={13} /> Facebook · Abdul Hamid
                </a>
                <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-3.5 py-1.5 text-xs font-medium hover:border-lagoon-300 hover:text-lagoon-700 transition-colors">
                  <TikTokIcon size={13} /> TikTok · Sitmeir Tour &amp; Travel
                </a>
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-3.5 py-1.5 text-xs font-medium hover:border-lagoon-300 hover:text-lagoon-700 transition-colors">
                  <InstagramIcon size={13} /> @sitmeirtourtravel
                </a>
              </div>
              <p className="text-xs text-stone-500 mt-2">{t("emailDash")} <a href={`mailto:${settings.email}`} className="underline hover:text-lagoon-700">{settings.email}</a></p>
              <div className="mt-3">
                <Link href="/book" className="text-xs font-medium text-lagoon-700 hover:underline">{t("preferBookOnline")}</Link>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold mb-2">{t("whereWeMeet")}</h3>
            <p className="text-sm text-stone-600 mb-3">{t("meetingPointCopy").replace("{location}", business.location)}</p>
            <div className="h-64 md:h-72 rounded-2xl overflow-hidden border border-stone-200 shadow-soft">
              <TourMapLoader lat={business.mapCenter.lat} lng={business.mapCenter.lng} label={business.location} zoom={12} />
            </div>
          </div>

          <div className="rounded-2xl bg-stone-100 border border-stone-200 p-5">
            <h3 className="font-display font-semibold text-sm">{t("whatToInclude")}</h3>
            <ul className="mt-2 text-sm text-stone-600 list-disc list-inside space-y-1">
              <li>{t("datesYoureIn")}</li>
              <li>{t("howManyTravelers")}</li>
              <li>{t("anyMustSees")}</li>
              <li>{t("hotelForPickup")}</li>
            </ul>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white shadow-card p-6 md:p-8">
          <h3 className="font-display text-xl font-semibold">{t("sendMessage")}</h3>
          <p className="text-sm text-stone-600 mt-1">{t("contactNoStore")}</p>
          <div className="mt-6">
            <ContactForm tours={tours} />
          </div>
        </div>
      </div>

      {/* FAQ quick */}
      <section className="mt-14 rounded-2xl bg-stone-50 border border-stone-200 p-6 md:p-8">
        <h3 className="font-display text-xl font-semibold">{t("quickAnswers")}</h3>
        <div className="mt-4 grid md:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-white border border-stone-200 p-4"><p className="font-medium">{t("faqCustomize")}</p><p className="text-stone-600 mt-1">{t("faqCustomizeA")}</p></div>
          <div className="rounded-xl bg-white border border-stone-200 p-4"><p className="font-medium">{t("faqPrivate")}</p><p className="text-stone-600 mt-1">{t("faqPrivateA")}</p></div>
          <div className="rounded-xl bg-white border border-stone-200 p-4"><p className="font-medium flex items-center gap-1">{t("faqCancellation")} <ArrowRight size={12} className="opacity-50" /></p><p className="text-stone-600 mt-1">{t("faqCancellationA")}</p></div>
        </div>
      </section>
      </div>
    </div>
  );
}
