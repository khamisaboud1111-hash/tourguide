import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/work-sans";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import BookingSuccessOverlayHost from "@/components/BookingSuccessOverlayHost";
import { LocalBusinessJsonLd } from "@/components/StructuredData";
import { LanguageProvider } from "@/lib/i18n/context";
import { getLang } from "@/lib/i18n/server";
import { business } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${business.name} — ${business.tagline}`,
  description: business.guideBioShort,
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  openGraph: {
    title: `${business.name} — ${business.tagline}`,
    description: business.guideBioShort,
    type: "website",
    locale: "en_TZ",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = getLang();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body className="font-body bg-stone-50 text-stone-900 antialiased">
        <LanguageProvider initialLang={lang}>
          <Navbar />
          <main id="main-content">{children}</main>
          <Footer />
          <WhatsAppButton />
          <BookingSuccessOverlayHost />
          <LocalBusinessJsonLd />
        </LanguageProvider>
      </body>
    </html>
  );
}
