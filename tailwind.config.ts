import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Zanzibar palette — restrained, editorial, premium ──────────
        // Deep Ocean ~ #0B2927 (indigo/lagoon 900 range), Warm Ivory ~ #F7F3EA (stone.50),
        // Clove ~ #8B3A2B (clove.500), Brass ~ #C08A2E (saffron.500)
        stone: {
          50: "#F7F1E5", 100: "#EFE7D6", 200: "#E3D8C4", 300: "#D0C1A6",
          400: "#A99878", 500: "#826F52", 600: "#5E4B38", 700: "#4A382B",
          800: "#38271F", 900: "#24170F",
        },
        lagoon: {
          50: "#EAF6F5", 100: "#CBE9E7", 200: "#93D2D0", 300: "#52B9B8",
          400: "#1E9C9F", 500: "#087F83", 600: "#0B6D70", 700: "#174C42",
          800: "#123E37", 900: "#0E2E29", 950: "#091E1A",
        },
        clove: {
          50: "#FBEFEA", 100: "#F4D8CC", 200: "#E7B39E", 300: "#D98A6C",
          400: "#C25E3C", 500: "#A83F24", 600: "#8E351E", 700: "#6E2918",
          800: "#4E1D11", 900: "#331208", 950: "#210B04",
        },
        saffron: {
          50: "#FBF8EE", 100: "#F6EED6", 200: "#EAD9A3", 300: "#DEC777",
          400: "#D2B366", 500: "#C5A45C", 600: "#A88943", 700: "#836C35",
          800: "#5E4D27", 900: "#3A3018",
        },
        indigo: {
          50: "#EEF6F4", 100: "#D3E8E3", 200: "#A6D2CB", 300: "#6FB6AE",
          400: "#3E9892", 500: "#197C77", 600: "#136660", 700: "#174C42",
          800: "#123E37", 900: "#0E332D", 950: "#091E1A",
        },
        // Semantic aliases — use these for intent, not raw scale
        surface: {
          DEFAULT: "#FBF8F1", // stone.50 — warm ivory canvas
          muted: "#F5EFDD",   // stone.100
          card: "#FFFFFF",
        },
        ink: {
          DEFAULT: "#1A241F", // near lagoon.900 / stone.900 blend
          muted: "#4A3E29",   // stone.800
          faint: "#6B5A38",   // stone.700
        },
        border: {
          DEFAULT: "#EDE3C8", // stone.200
          strong: "#E0D2AC",  // stone.300
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)"],
        body: ["var(--font-work-sans)"],
      },
      // ── Type scale — editorial serif for emotion, sans for UI ───────
      fontSize: {
        // Fraunces — display & headings
        display: ["4.5rem", { lineHeight: "0.95", letterSpacing: "-0.03em", fontWeight: "500" }],
        h1: ["3rem", { lineHeight: "1.05", letterSpacing: "-0.025em", fontWeight: "600" }],
        h2: ["2.25rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" }],
        h3: ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.015em", fontWeight: "600" }],
        h4: ["1.125rem", { lineHeight: "1.35", letterSpacing: "-0.01em", fontWeight: "600" }],
        // Work Sans — body & UI
        "body-lg": ["1.125rem", { lineHeight: "1.7" }],
        body: ["1rem", { lineHeight: "1.65" }],
        "body-sm": ["0.875rem", { lineHeight: "1.6" }],
        caption: ["0.8125rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.08em", fontWeight: "500" }],
        micro: ["0.6875rem", { lineHeight: "1.4", letterSpacing: "0.12em" }],
      },
      // ── Radii — restrained, not everything is a pill ────────────────
      borderRadius: {
        xs: "8px",
        sm: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        "2xl": "28px",
      },
      // ── Shadows — subtle, cinematic, never heavy ─────────────────────
      boxShadow: {
        soft: "0 1px 2px rgba(10, 19, 28, 0.06), 0 4px 12px rgba(10, 19, 28, 0.05)",
        card: "0 1px 3px rgba(10, 19, 28, 0.07), 0 8px 24px rgba(10, 19, 28, 0.06)",
        "card-hover": "0 4px 12px rgba(10, 19, 28, 0.09), 0 16px 32px rgba(10, 19, 28, 0.07)",
        nav: "0 1px 0 rgba(10, 19, 28, 0.06), 0 12px 32px rgba(10, 19, 28, 0.08)",
        floating: "0 8px 24px rgba(10, 19, 28, 0.12), 0 20px 48px rgba(10, 19, 28, 0.10)",
      },
      // ── Transitions — fast, purposeful ───────────────────────────────
      transitionDuration: {
        micro: "150ms",
        ui: "200ms",
        emphasis: "280ms",
        enter: "320ms",
      },
      transitionTimingFunction: {
        ui: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        entrance: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      // ── Breakpoints — keep defaults + add editorial xs ───────────────
      screens: {
        xs: "390px",
      },
      // ── Container scale ──────────────────────────────────────────────
      maxWidth: {
        prose: "68ch",
        content: "72rem", // 1152 — 6xl
        wide: "80rem",    // 1280 — 7xl for hero/gallery
      },
      // ── Spacing accent — hero & section rhythm ───────────────────────
      spacing: {
        section: "6rem",
        "section-lg": "8rem",
      },
      // ── Keyframes — only subtle reveals (honor reduced-motion) ──────
      keyframes: {
        reveal: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.98)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        reveal: "reveal 480ms var(--ease-entrance) both",
        "fade-in": "fade-in 220ms var(--ease-ui) both",
        "scale-in": "scale-in 260ms var(--ease-entrance) both",
      },
    },
  },
  plugins: [],
};
export default config;
