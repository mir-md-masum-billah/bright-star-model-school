"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLang } from "./LangProvider";
import Icon from "./Icon";

// ভাষা বদলের বাটন — শুধু আইকন। চাপলে বাংলা ⇄ English; কুকিতে `lang` রেখে পেজ রিফ্রেশ করে (রিলোড লাগে না)
// tone="dark": গাঢ় জমিনের ওপর সাদা আইকন
export default function LanguageSwitch({ tone = "light", className = "" }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = lang === "en" ? "bn" : "en";
  const nextName = next === "en" ? "English" : "বাংলা";

  function toggle() {
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  }

  return (
    <button type="button" onClick={toggle} lang={next} title={nextName} aria-label={`${t.switchLabel}: ${nextName}`} disabled={pending}
      className={`icon-btn ${pending ? "opacity-60" : ""} ${tone === "dark" ? "!text-white/85 hover:!bg-white/10" : ""} ${className}`}>
      <Icon name="globe" className="h-[20px] w-[20px]" />
    </button>
  );
}
