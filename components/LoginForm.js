"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import Star from "@/components/Star";
import { mediumLogo } from "@/lib/logo";

// লগইন ফর্ম। স্কুলের নাম/লোগো সার্ভার থেকে আসে (আলাদা fetch নেই, তাই ঝিলিক দেয় না)
export default function LoginForm({ name, logo, tagline }) {
  const { lang, t: all } = useLang(); const t = all.login;
  const [f, setF] = useState({ userId: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  // আগে থেকেই লগইন থাকলে সরাসরি ড্যাশবোর্ডে (ডেটাবেজ-যাচাই করা /api/auth/me দিয়ে — নিষ্ক্রিয় অ্যাকাউন্টে লুপ হয় না)
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((m) => { if (m?.role) location.replace(m.role === "student" ? "/student" : "/admin"); }).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error || (lang === "en" ? "Something went wrong. Please try again." : "সমস্যা হয়েছে, আবার চেষ্টা করুন")); setBusy(false); return; }
      location.href = d.role === "student" ? "/student" : "/admin";
    } catch {
      setErr(lang === "en" ? "Network problem. Please check your internet connection." : "নেটওয়ার্ক সমস্যা — ইন্টারনেট যাচাই করুন"); setBusy(false);
    }
  }

  return (
    <main className="grid min-h-[calc(100vh-60px)] md:min-h-[calc(100vh-68px)] md:grid-cols-2 lg:grid-cols-[5fr_6fr]">
      <aside className="auth-aside grid content-center justify-items-center gap-4 px-6 py-10 text-center md:py-16">
        <span className="medal" style={{ "--m": "7.5rem" }}><img src={mediumLogo(logo)} alt="" width="360" height="409" fetchPriority="high" /></span>
        <p className="font-display text-[1.6rem] leading-snug text-white md:text-[2rem]">{name}</p>
        {tagline && <p className="motto !mt-0"><i /><Star />{tagline}<Star /><i /></p>}
        <p className="hidden max-w-xs text-[15px] leading-7 text-white/70 md:block">{t.portal}</p>
      </aside>
      <section className="grid place-items-center px-5 py-10 md:px-10">
        <div className="w-full max-w-sm">
          <h1 className="text-[2rem] text-ink">{t.title}</h1>
          <span className="rule mt-3" />
          <p className="mt-4 text-slate-600">{t.sub}</p>
          <form onSubmit={submit} className="mt-7 space-y-5">
            <div><label className="label" htmlFor="uid">{t.id}</label><input id="uid" className="input" value={f.userId} onChange={(e) => setF({ ...f, userId: e.target.value })} autoComplete="username" required /></div>
            <div><label className="label" htmlFor="pw">{t.pw}</label>
              <div className="relative"><input id="pw" type={show ? "text" : "password"} className="input !pr-20" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-1 top-1/2 -translate-y-1/2 rounded-ctl px-3 py-2 text-sm font-semibold text-brand">{show ? (lang === "en" ? "Hide" : "লুকান") : (lang === "en" ? "Show" : "দেখুন")}</button></div></div>
            {err && <p role="alert" className="rounded-ctl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            <button className="btn-primary w-full text-base" disabled={busy}>{busy ? t.busy : t.submit}</button>
          </form>
          <p className="mt-6 border-t pt-4 text-sm text-slate-500">{t.hint}</p>
        </div>
      </section>
    </main>
  );
}
