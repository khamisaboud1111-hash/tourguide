"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2, X, MessageCircle } from "lucide-react";
import { useLang } from "@/lib/i18n/context";
import { createClient } from "@/lib/supabase/client";
import { createCalendarEvent, deleteCalendarEvent } from "@/app/actions/calendar";

type CalendarItem = {
  id?: string;
  date: string;
  title: string;
  subtitle: string;
  time: string;
  status: string;
  kind: "booking" | "event";
  whatsapp?: string;
};

const pad = (value: number) => String(value).padStart(2, "0");

export default function AdminBookingCalendarPage() {
  const { t } = useLang();
  const [baseDate, setBaseDate] = useState(() => new Date());
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = baseDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const dateKey = useCallback((day: number) => `${year}-${pad(month + 1)}-${pad(day)}`, [year, month]);

  const refresh = useCallback(() => {
    const supabase = createClient();
    const start = dateKey(1);
    const end = dateKey(daysInMonth);
    Promise.all([
      supabase
        .from("bookings")
        .select("id, requested_date, customer_name, tour_title_snapshot, status, created_at, whatsapp")
        .gte("requested_date", start)
        .lte("requested_date", end),
      supabase.from("calendar_events").select("id, title, date, notes").gte("date", start).lte("date", end),
    ]).then(([{ data: bookings }, { data: events }]) => {
      const bookingItems: CalendarItem[] = (bookings ?? [])
        .filter((b) => b.requested_date)
        .map((b) => ({
          id: b.id as string,
          date: String(b.requested_date).slice(0, 10),
          title: String(b.customer_name || "Guest"),
          subtitle: String(b.tour_title_snapshot || "Tour"),
          time: new Date(b.created_at as string).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
          status: String(b.status || "pending"),
          whatsapp: String(b.whatsapp || ""),
          kind: "booking",
        }));
      const eventItems: CalendarItem[] = (events ?? []).map((e) => ({
        id: e.id as string,
        date: String(e.date).slice(0, 10),
        title: String(e.title || "Reminder"),
        subtitle: String(e.notes || "Reminder"),
        time: "•",
        status: "event",
        kind: "event",
      }));
      setItems([...bookingItems, ...eventItems]);
    });
  }, [daysInMonth, dateKey]);

  useEffect(() => {
    const today = new Date();
    setSelectedDay(today.getFullYear() === year && today.getMonth() === month ? today.getDate() : 1);
    refresh();
  }, [baseDate, refresh, year, month]);

  const cells = useMemo(() => {
    const leading = (new Date(year, month, 1).getDay() + 6) % 7;
    const result: (number | null)[] = [...Array(leading).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [year, month, daysInMonth]);

  const selectedItems = items.filter((item) => item.date === dateKey(selectedDay));
  const weekdays = [
    t("adminWeekdayMon"), t("adminWeekdayTue"), t("adminWeekdayWed"),
    t("adminWeekdayThu"), t("adminWeekdayFri"), t("adminWeekdaySat"), t("adminWeekdaySun"),
  ];

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) {
      setMsg("Title and date required");
      return;
    }
    const fd = new FormData();
    fd.set("title", newTitle.trim());
    fd.set("date", newDate);
    fd.set("notes", newNotes.trim());
    setMsg(null);
    startTransition(async () => {
      try {
        await createCalendarEvent(fd);
        setNewTitle("");
        setNewNotes("");
        setShowNewEvent(false);
        refresh();
      } catch (err: unknown) {
        setMsg(err instanceof Error ? err.message : "Could not add event");
      }
    });
  };

  const handleDelete = (id?: string) => {
    if (!id) return;
    startTransition(async () => {
      await deleteCalendarEvent(id);
      refresh();
    });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">{t("adminBookingCalendarTitle")}</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setBaseDate(new Date(year, month - 1, 1))} aria-label={t("adminCalendarPrevMonth")} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100">
            <ChevronLeft size={18} />
          </button>
          <span className="min-w-[150px] text-center font-semibold text-stone-900">{monthLabel}</span>
          <button onClick={() => setBaseDate(new Date(year, month + 1, 1))} aria-label={t("adminCalendarNextMonth")} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100">
            <ChevronRight size={18} />
          </button>
          <button onClick={() => setBaseDate(new Date())} className="ml-2 rounded-full bg-lagoon-700 px-4 py-2 text-xs font-semibold text-white hover:bg-lagoon-800">
            Today
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-stone-500">Tap a date to see bookings and reminders.</p>
        <button onClick={() => setShowNewEvent(true)} className="inline-flex items-center gap-2 rounded-full bg-clove-600 px-4 py-2 text-sm font-semibold text-white hover:bg-clove-700">
          <Plus size={15} /> {t("adminAddEvent")}
        </button>
      </div>

      {msg && <p className="mb-4 rounded-lg bg-clove-50 px-3 py-2 text-sm text-clove-700">{msg}</p>}

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft">
        <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50">
          {weekdays.map((day) => (
            <div key={day} className="py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-stone-500">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((day, index) => {
            if (day === null) return <div key={`empty-${index}`} className="min-h-[86px] border-b border-r border-stone-100 bg-stone-50/40" />;
            const dayItems = items.filter((item) => item.date === dateKey(day));
            const selected = day === selectedDay;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`min-h-[86px] border-b border-r border-stone-100 p-2 text-left transition-colors ${selected ? "bg-lagoon-50 ring-2 ring-inset ring-lagoon-500" : "hover:bg-stone-50"}`}
              >
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${selected ? "bg-lagoon-700 text-white" : "text-stone-700"}`}>{day}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {dayItems.slice(0, 3).map((item, i) => (
                    <span key={`${item.id ?? item.title}-${i}`} className={`h-2 w-2 rounded-full ${item.kind === "event" ? "bg-clove-500" : item.status === "confirmed" ? "bg-lagoon-600" : "bg-saffron-500"}`} />
                  ))}
                </span>
                {dayItems.length > 3 && <span className="mt-1 block text-[10px] text-stone-400">+{dayItems.length - 3}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">{selectedDay} {monthLabel}</h2>
          <span className="text-xs text-stone-500">{selectedItems.length} items</span>
        </div>
        <div className="mt-4 space-y-2">
          {selectedItems.length === 0 && <p className="text-sm text-stone-500">No bookings or reminders on this date.</p>}
          {selectedItems.map((item, i) => (
            <div key={`${item.id ?? item.title}-${i}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium text-stone-900">{item.title}</p>
                <p className="text-xs text-stone-500">{item.subtitle} · {item.time} · {item.status}</p>
              </div>
              <div className="flex items-center gap-2">
                {item.kind === "booking" && item.whatsapp && (
                  <a href={`https://wa.me/${item.whatsapp.replace(/[^\d]/g, "").replace(/^0/, "255")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-lagoon-300 px-3 py-1.5 text-xs font-medium text-lagoon-700 hover:bg-lagoon-50">
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                )}
                {item.kind === "event" && (
                  <button onClick={() => handleDelete(item.id)} disabled={isPending} className="inline-flex items-center gap-1 rounded-full border border-clove-200 px-3 py-1.5 text-xs font-medium text-clove-700 hover:bg-clove-50 disabled:opacity-60">
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showNewEvent && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-stone-950/50 p-4" onClick={() => setShowNewEvent(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-floating" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">{t("adminAddEvent")}</h2>
              <button onClick={() => setShowNewEvent(false)} aria-label="Close" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-stone-100"><X size={16} /></button>
            </div>
            <form onSubmit={handleAddEvent} className="space-y-4">
              <label className="block text-sm font-medium text-stone-700">Title
                <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium text-stone-700">Date
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} required className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium text-stone-700">Note
                <textarea value={newNotes} onChange={(e) => setNewNotes(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm" />
              </label>
              <button type="submit" disabled={isPending} className="w-full rounded-full bg-clove-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-clove-700 disabled:opacity-60">
                {isPending ? "Saving…" : t("adminAddEvent")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
