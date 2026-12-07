import { Camera, Car, Clock, Gauge, MapPin, Trees, Users, Waves } from "lucide-react";
import type { Tour } from "@/lib/tours";

type Fact = { label: string; value: string; icon: typeof Clock };

export default function TourHighlights({ tour, labels }: { tour: Tour; labels: { duration: string; group: string; level: string; location: string; language?: string } }) {
  const haystack = [tour.title, tour.category, tour.summary, ...tour.includes].join(" ").toLowerCase();
  const facts: Fact[] = [
    { label: labels.duration, value: tour.duration, icon: Clock },
    { label: labels.group, value: tour.groupSize, icon: Users },
    { label: labels.level, value: tour.difficulty, icon: Gauge },
    { label: labels.location, value: tour.meetingPoint, icon: MapPin },
  ];

  if (/pickup|transport|car|transfer/i.test(haystack)) {
    facts.push({ label: "Transport", value: "Hotel pickup available", icon: Car });
  }
  if (/beach|sandbank|kizimkazi/i.test(haystack)) {
    facts.push({ label: "Beach", value: "Beach visit", icon: Trees });
  }
  if (/snorkel|reef|swim|dolphin/i.test(haystack)) {
    facts.push({ label: "Snorkeling", value: "Clear-water snorkeling", icon: Waves });
  }
  if (/photo/i.test(haystack)) {
    facts.push({ label: "Photography", value: "Photo opportunities", icon: Camera });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {facts.map(({ label, value, icon: Icon }) => (
        <div key={`${label}-${value}`} className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-soft">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-clove-50 text-clove-700">
            <Icon size={17} />
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] uppercase tracking-[0.08em] text-stone-500">{label}</span>
            <span className="mt-1 block text-sm font-semibold text-stone-900">{value}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
