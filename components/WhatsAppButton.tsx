"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { business, waLinkTo } from "@/lib/constants";
import { track } from "@/lib/analytics";
import { useLang } from "@/lib/i18n/context";

export default function WhatsAppButton({ whatsappNumber = business.whatsappNumber }: { whatsappNumber?: string }) {
  const { t } = useLang();
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const onTourDetail = pathname?.startsWith("/tours/") && pathname !== "/tours";
  let label = t("chatWithGuide");
  let text = `Hi ${business.guideName}, I'd like to ask about a tour.`;

  if (onTourDetail) {
    label = t("askAboutThisTour");
    const slug = pathname.split("/").pop() || "";
    text = `Hi ${business.guideName}, I'm interested in the ${slug.replace(/-/g, " ")} tour. Is it available?`;
  } else if (pathname?.startsWith("/booking")) {
    label = t("needHelpWhatsApp");
    text = `Hi ${business.guideName}, I have a question about my booking.`;
  }

  return (
    <a
      onClick={() => track("whatsapp_clicked", { page: pathname ?? "unknown" })}
      href={waLinkTo(whatsappNumber, text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`fixed right-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-lagoon-700 text-white shadow-floating transition-all duration-ui hover:-translate-y-0.5 hover:bg-lagoon-800 focus-ring md:right-6 ${onTourDetail ? "bottom-24 md:bottom-6" : pathname === "/" ? "bottom-32 md:bottom-6" : "bottom-5 md:bottom-6"}`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <MessageCircle size={24} />
    </a>
  );
}
