"use client";

import { useEffect, useState } from "react";
import BookingSuccessOverlay from "@/components/BookingSuccessOverlay";

export default function BookingSuccessOverlayHost() {
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    const handleSuccess = (event: Event) => {
      const detail = (event as CustomEvent<{ reference?: string }>).detail;
      setReference(detail?.reference ?? "");
    };
    window.addEventListener("booking-success", handleSuccess);
    return () => window.removeEventListener("booking-success", handleSuccess);
  }, []);

  if (reference === null) return null;
  return <BookingSuccessOverlay reference={reference} onClose={() => setReference(null)} />;
}
