"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { useLang } from "@/components/LangProvider";

// ⋮ মেনুর সারি: ভাষা ও থিম বদল
export function LangRow() {
  const { lang, t } = useLang(); const router = useRouter(); const [pending, start] = useTransition();
  const next = lang === "en" ? "bn" : "en";
  return (
    <button type="button" disabled={pending} className="list-row" onClick={() => { document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`; start(() => router.refresh()); }}>
      <span className="icon-chip"><Icon name="globe" className="h-5 w-5" strokeWidth={1.7} /></span>
      <span className="min-w-0 flex-1">{lang === "en" ? "Language" : "ভাষা"}</span>
      <span lang={next} className="text-sm font-semibold" style={{ color: "var(--primary-text)" }}>{t.app.otherLang}</span>
    </button>
  );
}
export function ThemeRow() {
  const { t, lang } = useLang(); const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  return (
    <button type="button" aria-pressed={dark} className="list-row" onClick={() => { const n = !document.documentElement.classList.contains("dark"); document.documentElement.classList.toggle("dark", n); try { localStorage.setItem("theme", n ? "dark" : "light"); } catch {} setDark(n); }}>
      <span className="icon-chip"><Icon name={dark ? "moon" : "sun"} className="h-5 w-5" strokeWidth={1.7} /></span>
      <span className="min-w-0 flex-1">{lang === "en" ? "Appearance" : "থিম"}</span>
      <span className="text-sm font-semibold" style={{ color: "var(--primary-text)" }}>{dark ? t.app.dark : t.app.light}</span>
    </button>
  );
}
