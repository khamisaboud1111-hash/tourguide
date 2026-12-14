"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, Search, X } from "lucide-react";
import { useLang } from "@/lib/i18n/context";
import { languages } from "@/lib/i18n/dictionary";

const SORTED_LANGUAGES = [...languages].sort((a, b) => a.label.localeCompare(b.label));

export default function LanguageSwitcher({ variant = "dark" }: { variant?: "light" | "dark" }) {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = languages.find((l) => l.code === lang) ?? languages[0];
  const isLight = variant === "light";

  const filtered = query.trim()
    ? SORTED_LANGUAGES.filter((l) => [l.label, l.native, l.code, l.flag].join(" ").toLowerCase().includes(query.toLowerCase().trim()))
    : SORTED_LANGUAGES;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(336, window.innerWidth - 24);
    const height = Math.min(416, window.innerHeight - 24);
    const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
    let top = rect.bottom + 8;
    if (top + height > window.innerHeight - 12) {
      const above = rect.top - height - 8;
      top = above >= 12 ? above : Math.max(12, window.innerHeight - height - 12);
    }
    setPosition({ top, left, width });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setPosition(null);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
      setPosition(null);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        e.stopPropagation();
        close();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHighlight(Math.max(0, SORTED_LANGUAGES.findIndex((l) => l.code === lang)));
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open, lang]);

  const focusOption = (index: number) => {
    if (!filtered.length) return;
    const next = (index + filtered.length) % filtered.length;
    setHighlight(next);
    optionRefs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const fromSearch = document.activeElement === inputRef.current;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusOption(fromSearch ? highlight : highlight + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusOption(fromSearch ? highlight : highlight - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusOption(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusOption(filtered.length - 1);
    }
  };

  const choose = (code: (typeof languages)[number]["code"]) => {
    setLang(code);
    setOpen(false);
    setPosition(null);
  };

  const menu = open && position && typeof document !== "undefined" ? (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Choose a language"
      onKeyDown={onKeyDown}
      style={{ position: "fixed", top: position.top, left: position.left, width: position.width, maxHeight: `min(70vh, 26rem)` }}
      className="z-[1200] flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-card animate-scale-in"
    >
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 bg-stone-50 px-4 py-3">
        <div>
          <p className="font-display text-lg leading-none text-stone-900">Choose your language</p>
          <p className="mt-1 text-[11px] text-stone-500">Explore SITMEIR in your own words</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close language menu"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition-colors hover:text-clove-700"
        >
          <X size={14} />
        </button>
      </div>

      <label className="relative block border-b border-stone-200 bg-white px-3 py-2.5">
        <Search size={14} className="absolute left-6 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlight(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && filtered.length) {
              e.preventDefault();
              choose(filtered[highlight].code);
            }
          }}
          placeholder="Search languages..."
          aria-label="Search languages"
          className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-8 text-sm text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-clove-400 focus:ring-2 focus:ring-clove-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-clove-700"
          >
            <X size={13} />
          </button>
        )}
      </label>

      <div role="group" aria-label="Available languages" className="overflow-y-auto overscroll-contain bg-white p-1.5 no-scrollbar">
        {filtered.map((l, i) => {
          const active = l.code === lang;
          return (
            <button
              key={l.code}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => choose(l.code)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clove-400 ${active ? "bg-clove-50" : "hover:bg-stone-50"}`}
            >
              <span className="w-7 shrink-0 text-center text-xl leading-none" aria-hidden="true">{l.flag}</span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-sm font-medium ${active ? "text-clove-700" : "text-stone-900"}`}>{l.native}</span>
                <span className="block truncate text-[11px] text-stone-500">{l.label}</span>
              </span>
              {active && <Check size={15} className="shrink-0 text-clove-600" />}
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-stone-500">No languages match “{query}”.</p>
        )}
      </div>

      <div className="border-t border-stone-200 bg-stone-50 px-3 py-2 text-center text-[11px] text-stone-500">
        {filtered.length} languages · A → Z with flag
      </div>
    </div>
  ) : null;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (open) {
            setOpen(false);
            setPosition(null);
          } else {
            setOpen(true);
          }
        }}
        aria-label={`${current.native} — change language`}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`group inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 pr-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 ${
          isLight
            ? "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            : "border-lagoon-900 bg-lagoon-950 text-stone-50 shadow-soft hover:bg-lagoon-900"
        }`}
      >
        <span className="text-base leading-none" aria-hidden="true">{current.flag}</span>
        <span>{current.code}</span>
        <ChevronDown size={12} className={`transition-transform duration-ui ${open ? "rotate-180 text-saffron-400" : isLight ? "text-stone-400" : "text-stone-300"} group-hover:text-saffron-400`} />
      </button>
      {menu && createPortal(menu, document.body)}
    </div>
  );
}
