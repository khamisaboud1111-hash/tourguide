import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import BookingSuccessOverlayHost from "@/components/BookingSuccessOverlayHost";
import PWARegister from "@/components/PWARegister";
import PublicOnly from "@/components/PublicOnly";
import { LocalBusinessJsonLd } from "@/components/StructuredData";
import { LanguageProvider } from "@/lib/i18n/context";
import { getLang } from "@/lib/i18n/server";
import { business } from "@/lib/constants";
import { getSiteSettings } from "@/lib/site-settings";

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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "SITMEIR",
    statusBarStyle: "black-translucent",
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = getLang();
  const settings = await getSiteSettings();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body className="font-body bg-stone-50 text-stone-900 antialiased">
        <LanguageProvider initialLang={lang}>
          <PublicOnly>
            <Navbar />
          </PublicOnly>
          <main id="main-content">{children}</main>
          <PublicOnly>
            <Footer settings={settings} />
            <WhatsAppButton whatsappNumber={settings.whatsappNumber} />
          </PublicOnly>
          <BookingSuccessOverlayHost />
          <PWARegister />
          <LocalBusinessJsonLd settings={settings} />
        </LanguageProvider>
      </body>
    </html>
  );
}
