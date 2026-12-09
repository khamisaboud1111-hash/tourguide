import type { MetadataRoute } from "next";
import { business } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${business.name} — Zanzibar Tours & Experiences`,
    short_name: "SITMEIR",
    description: business.guideBioShort,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F7F1E5",
    theme_color: "#0E2E29",
    lang: "en",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
