"use client";

import { useEffect, useState, useTransition } from "react";
import { Button, Input, Textarea, Card } from "@/components/admin/AdminForms";
import { useLang } from "@/lib/i18n/context";
import { business } from "@/lib/constants";
import { saveHomepageSettings } from "@/app/actions/siteSettings";
import { uploadMedia } from "@/app/actions/media";
import { createClient } from "@/lib/supabase/client";
import { placeholderPhoto } from "@/lib/placeholder";

export default function AdminHomepageCmsPage() {
  const { t } = useLang();
  const [form, setForm] = useState({
    heroTitle: "See Zanzibar the way locals do",
    heroSubtitle: `${business.tagline} — small groups, flexible days, routes that change with the sea and the season.`,
    heroCta: "Explore experiences",
    heroImageSeed: "hero-dhow-sunset",
    aboutTitle: `Why travel with ${business.guideName}`,
    aboutBody: business.guideBioShort,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.from("website_settings").select("key, value").eq("section", "homepage").then(({ data }) => {
      const values = new Map((data ?? []).map((row) => [row.key, row.value]));
      const pick = (key: string) => {
        const value = values.get(key);
        return typeof value === "string" ? value : "";
      };
      setForm((current) => ({
        ...current,
        heroTitle: pick("hero_title") || current.heroTitle,
        heroSubtitle: pick("hero_subtitle") || current.heroSubtitle,
        heroCta: pick("cta_text") || current.heroCta,
        heroImageSeed: pick("hero_image_seed") || current.heroImageSeed,
        aboutTitle: pick("about_title") || current.aboutTitle,
        aboutBody: pick("about_body") || current.aboutBody,
      }));
    });
  }, []);

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSave = () => {
    setMsg(null);
    const fd = new FormData();
    fd.set("heroTitle", form.heroTitle);
    fd.set("heroSubtitle", form.heroSubtitle);
    fd.set("heroCta", form.heroCta);
    fd.set("heroImageSeed", form.heroImageSeed);
    fd.set("aboutTitle", form.aboutTitle);
    fd.set("aboutBody", form.aboutBody);
    startTransition(async () => {
      try {
        await saveHomepageSettings(fd);
        setMsg("Saved — changes are live.");
        setSaved(true);
        setTimeout(() => setSaved(false), 5000);
      } catch (e: unknown) {
        setMsg(e instanceof Error ? e.message : "Save failed");
      }
    });
  };

  const onHeroUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.set("file", file);
    fd.set("folder", "Hero");
    fd.set("altText", "Hero image");
    startTransition(async () => {
      try {
        const res = await uploadMedia(fd);
        setForm((f) => ({ ...f, heroImageSeed: res.url }));
        setMsg("Hero image uploaded — click Save to apply.");
      } catch (err: unknown) {
        setMsg(err instanceof Error ? err.message : "Hero upload failed");
      }
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold">{t("adminHomepageTitle")}</h1>
        <Button onClick={onSave} loading={isPending}>{t("adminSaveChanges")}</Button>
      </div>
      {msg && <p className={`mb-4 text-sm px-3 py-2 rounded-lg ${msg.includes("Saved") ? "bg-lagoon-50 text-lagoon-800 border border-lagoon-200" : "bg-clove-50 text-clove-700 border border-clove-200"}`}>{msg}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-display text-lg font-semibold mb-4">{t("adminHeroSectionTitle")}</h2>
          <div className="space-y-4">
            <Input label={t("adminHeroTitleLabel")} value={form.heroTitle} onChange={update("heroTitle")} />
            <Textarea label={t("adminHeroSubtitleLabel")} value={form.heroSubtitle} onChange={update("heroSubtitle")} rows={3} />
            <Input label={t("adminHeroCtaLabel")} value={form.heroCta} onChange={update("heroCta")} />
            <Input label="Hero image seed or URL" value={form.heroImageSeed} onChange={update("heroImageSeed")} hint="Use a seed like hero-dhow-sunset or upload below — URL will be saved" />
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Upload new hero image</label>
              <input type="file" accept="image/*" onChange={onHeroUpload} className="w-full text-sm border border-stone-300 rounded-xl px-3 py-2 bg-stone-50" />
              <p className="text-xs text-stone-500 mt-1">Uploads to Media/Hero and sets hero to that image. Click Save after upload.</p>
            </div>
            {form.heroImageSeed.startsWith("http") && (
              <div className="rounded-xl overflow-hidden border border-stone-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.heroImageSeed} alt="hero preview" className="w-full h-32 object-cover" />
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold mb-4">{t("adminAboutSectionTitle")}</h2>
          <div className="space-y-4">
            <Input label={t("adminAboutTitleLabel")} value={form.aboutTitle} onChange={update("aboutTitle")} />
            <Textarea label={t("adminAboutBodyLabel")} value={form.aboutBody} onChange={update("aboutBody")} rows={4} />
          </div>
        </Card>
      </div>

      <div className="mt-8 rounded-2xl border border-clove-200 bg-clove-50/40 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-clove-700">Live homepage preview</p>
            <p className="text-xs text-stone-500">Updates as you type — mirrors the mobile live site.</p>
          </div>
          <a href="/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-clove-300 px-3 py-1.5 text-xs font-medium text-clove-700 hover:bg-clove-100">
            Open live site
          </a>
        </div>
        <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 shadow-card">
          <div className="flex h-14 items-center justify-between bg-stone-50 px-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sitmeir-logo-md.png" alt="Sitmeir" className="h-10 w-auto" />
            <span className="rounded-full border border-stone-300 bg-white px-3 py-1 text-[10px] text-stone-600">English</span>
            <span className="flex h-8 w-8 flex-col items-center justify-center gap-1 rounded-full border border-stone-300">
              <span className="h-px w-3 bg-stone-700" /><span className="h-px w-3 bg-stone-700" />
            </span>
          </div>
          <div
            className="relative flex min-h-[360px] flex-col items-center justify-center px-4 py-8 text-center text-stone-50"
            style={{
              backgroundImage: `linear-gradient(rgba(24,20,15,0.45), rgba(24,20,15,0.65)), url('${form.heroImageSeed.startsWith("http") ? form.heroImageSeed : placeholderPhoto(form.heroImageSeed, 800, 600)}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <p className="text-[9px] uppercase tracking-[0.2em]">Unforgettable Zanzibar experiences</p>
            <p className="mt-3 font-display text-3xl italic leading-tight">{form.heroTitle}</p>
            <p className="mt-3 text-[11px] leading-relaxed text-stone-100">{form.heroSubtitle}</p>
            <div className="mt-4 flex flex-col gap-2">
              <span className="rounded-full bg-clove-500 px-5 py-2 text-xs font-semibold">{form.heroCta || "Explore experiences"}</span>
              <span className="rounded-full border border-white/80 px-5 py-2 text-xs font-semibold">Chat on WhatsApp</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 border-b border-stone-200 bg-stone-50 px-2 py-3 text-center text-[9px] font-semibold text-stone-700">
            <span>Licensed Local Guide</span>
            <span>Private &amp; Small Groups</span>
            <span>Direct Contact</span>
          </div>
          <div className="m-3 grid grid-cols-3 divide-x divide-stone-200 rounded-xl border border-stone-200 bg-white p-2 text-center text-[9px] text-stone-600">
            <span><strong className="block">Where</strong>Choose location</span>
            <span><strong className="block">When</strong>Select date</span>
            <span><strong className="block">Experience</strong>Any type</span>
          </div>
          <div className="px-3 pb-4">
            <p className="font-display text-xl font-semibold text-stone-900">{form.aboutTitle}</p>
            <p className="mt-1 line-clamp-3 text-[10px] leading-relaxed text-stone-600">{form.aboutBody}</p>
          </div>
        </div>
      </div>
    </div>
  );
}