"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useLang } from "./LangProvider";

// লাইট ⇄ ডার্ক মোড; পছন্দ localStorage-এ থাকে (পেইন্টের আগে layout.js-এর স্ক্রিপ্ট বসায়)
// tone="dark": গাঢ় জমিনের ওপর সাদা আইকন
export default function ThemeToggle({ tone = "light", className = "" }) {
  const { t } = useLang();
  const [dark, setDark] = useState(null);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  }
  const label = dark ? t.theme.light : t.theme.dark;
  return (
    <button type="button" onClick={toggle} title={label} aria-label={label} aria-pressed={!!dark} className={`icon-btn ${tone === "dark" ? "!text-white/85 hover:!bg-white/10" : ""} ${className}`}>
      <Icon name={dark ? "sun" : "moon"} className="h-[20px] w-[20px]" />
    </button>
  );
}
