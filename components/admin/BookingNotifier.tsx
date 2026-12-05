"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export default function BookingNotifier() {
  const seenRef = useRef<Set<string>>(new Set());
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }

    const playBeep = () => {
      try {
        const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        const ctx = audioRef.current ?? new Ctx();
        audioRef.current = ctx;
        if (ctx.state === "suspended") void ctx.resume();
        const start = ctx.currentTime;
        [660, 880].forEach((frequency, i) => {
          const offset = i * 0.18;
          const oscillator = ctx.createOscillator();
          const gain = ctx.createGain();
          oscillator.type = "sine";
          oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(0.0001, start + offset);
          gain.gain.exponentialRampToValueAtTime(0.25, start + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.14);
          oscillator.connect(gain);
          gain.connect(ctx.destination);
          oscillator.start(start + offset);
          oscillator.stop(start + offset + 0.16);
        });
      } catch {}
    };

    const announce = (id: string, title: string, message: string) => {
      if (seenRef.current.has(id)) return;
      seenRef.current.add(id);
      playBeep();
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body: message, icon: "/sitmeir-logo-md.png" });
      }
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    };

    const supabase = createClient();
    let initialized = false;

    const check = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("id, title, message")
        .order("created_at", { ascending: false })
        .limit(10);
      data?.forEach((n) => {
        const title = n.title || "New notification";
        const message = n.message || "A new notification arrived";
        if (initialized) announce(n.id, title, message);
        else seenRef.current.add(n.id);
      });
      initialized = true;
    };

    void check();
    const interval = setInterval(check, 8000);

    const channel = supabase
      .channel("admin-notifications")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, (payload) => {
        const n = payload.new as { id: string; title?: string; message?: string };
        announce(n.id, n.title || "New notification", n.message || "A new notification arrived");
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      void supabase.removeChannel(channel);
      void audioRef.current?.close();
    };
  }, []);

  return null;
}
