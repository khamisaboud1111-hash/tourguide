"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Check, Search, X } from "lucide-react";
import { useLang } from "@/lib/i18n/context";
import { languages } from "@/lib/i18n/dictionary";

const SORTED_LANGUAGES = [...languages].sort((a, b) => a.label.localeCompare(b.label));

export default function LanguageSwitcher({ variant = "dark" }: { variant?: "light" | "dark" }) {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = languages.find((l) => l.code === lang) ?? languages[0];
  const isLight = variant === "light";

  const filtered = query.trim()
    ? SORTED_LANGUAGES.filter((l) => [l.label, l.native, l.code, l.flag].join(" ").toLowerCase().includes(query.toLowerCase().trim()))
    : SORTED_LANGUAGES;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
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
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`${current.native} — change language`}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`group inline-flex h-9 items-center gap-1.5 rounded-full border pl-2.5 pr-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 ${
          isLight
            ? "border-stone-300/80 bg-stone-50/80 text-stone-700 hover:border-clove-400 hover:text-clove-700"
            : "border-saffron-400/30 bg-lagoon-950/90 text-stone-50 shadow-soft backdrop-blur hover:border-saffron-400/70"
        }`}
      >
        <span className="text-base leading-none" aria-hidden="true">{current.flag}</span>
        <span>{current.code}</span>
        <ChevronDown size={12} className={`transition-transform duration-ui ${open ? "rotate-180 text-saffron-400" : isLight ? "text-stone-400" : "text-stone-300/70"} group-hover:text-saffron-400`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose a language"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-[60] flex max-h-[min(70vh,26rem)] w-[min(86vw,21rem)] flex-col overflow-hidden rounded-2xl border border-saffron-400/25 bg-lagoon-950/97 text-stone-50 shadow-floating backdrop-blur-xl animate-scale-in"
        >
          <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3">
            <div>
              <p className="font-display text-lg leading-none text-stone-50">Choose your language</p>
              <p className="mt-1 text-[11px] text-stone-300/70">Explore SITMEIR in your own words</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close language menu"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-stone-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          <label className="relative block border-b border-white/10 px-3 py-2.5">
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
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-8 text-sm text-stone-50 placeholder:text-stone-400 outline-none transition-colors focus:border-saffron-400/60 focus:bg-white/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-white"
              >
                <X size={13} />
              </button>
            )}
          </label>

          <div role="group" aria-label="Available languages" className="overflow-y-auto overscroll-contain p-1.5 no-scrollbar">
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
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 ${active ? "bg-saffron-400/15" : "hover:bg-white/5"}`}
                >
                  <span className="w-7 shrink-0 text-center text-xl leading-none" aria-hidden="true">{l.flag}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-medium ${active ? "text-saffron-200" : "text-stone-50"}`}>{l.native}</span>
                    <span className="block truncate text-[11px] text-stone-400">{l.label}</span>
                  </span>
                  {active && <Check size={15} className="shrink-0 text-saffron-300" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-stone-400">No languages match “{query}”.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
