"use client";

import { useEffect, useState } from "react";
import BookingSuccessOverlay from "@/components/BookingSuccessOverlay";

type BookingSuccessDetail = {
  reference?: string;
  tourTitle?: string;
  requestedDate?: string;
  partySize?: number;
  pickupLocation?: string;
};

export default function BookingSuccessOverlayHost() {
  const [detail, setDetail] = useState<BookingSuccessDetail | null>(null);

  useEffect(() => {
    const handleSuccess = (event: Event) => {
      const data = (event as CustomEvent<BookingSuccessDetail>).detail;
      setDetail(data ?? {});
    };
    window.addEventListener("booking-success", handleSuccess);
    return () => window.removeEventListener("booking-success", handleSuccess);
  }, []);

  if (detail === null) return null;
  return (
    <BookingSuccessOverlay
      reference={detail.reference ?? ""}
      tourTitle={detail.tourTitle}
      requestedDate={detail.requestedDate}
      partySize={detail.partySize}
      pickupLocation={detail.pickupLocation}
      onClose={() => setDetail(null)}
    />
  );
}
