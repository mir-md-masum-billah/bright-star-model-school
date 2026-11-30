"use client";
import { useEffect, useState } from "react";
import { school as defaults } from "@/lib/school";
import { schoolEn } from "@/lib/translations";
import { useLang } from "@/components/LangProvider";
import useSchool from "@/hooks/useSchool";

export default function Login() {
  const { lang, t: all } = useLang(); const t = all.login;
  const live = useSchool();
  const schoolName = lang === "en" ? (live?.nameEn || schoolEn.name) : (live?.name || defaults.name);
  const logo = live?.logo || defaults.logo;
  const [f, setF] = useState({ userId: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  // আগে থেকেই লগইন থাকলে সরাসরি ড্যাশবোর্ডে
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
    <main className="mx-auto max-w-md px-4 pb-10 pt-8">
      <div className="text-center">
        <img src={logo} alt="" className="mx-auto h-20 w-20 object-contain" />
        <p className="mt-3 font-semibold text-slate-600">{schoolName}</p>
        <h1 className="mt-1 text-3xl text-ink">{t.title}</h1>
        <p className="mt-1 text-slate-600">{t.sub}</p>
      </div>
      <form onSubmit={submit} className="card mt-6 space-y-4 !p-5">
        <div><label className="label" htmlFor="uid">{t.id}</label><input id="uid" className="input" value={f.userId} onChange={(e) => setF({ ...f, userId: e.target.value })} autoComplete="username" required /></div>
        <div><label className="label" htmlFor="pw">{t.pw}</label>
          <div className="relative"><input id="pw" type={show ? "text" : "password"} className="input !pr-20" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg px-3 py-2 text-sm font-semibold" style={{ color: "var(--primary-text)" }}>{show ? (lang === "en" ? "Hide" : "লুকান") : (lang === "en" ? "Show" : "দেখুন")}</button></div></div>
        {err && <p role="alert" className="rounded-[14px] bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <button className="btn-primary w-full text-base" disabled={busy}>{busy ? t.busy : t.submit}</button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">{t.hint}</p>
    </main>
  );
}
