"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
import { StepNo } from "./PageKit";
import { num } from "@/lib/translations";

const Req = () => <span className="text-red-600"> *</span>;
// ধাপের গ্রুপ-কার্ড: ধাপ-নম্বর + শিরোনাম (ধাপগুলো সত্যিই পরপর, তাই নম্বর অর্থবহ)
const Group = ({ no, title, children }) => (
  <section className="card !p-4 sm:!p-6">
    <div className="mb-4 flex items-center gap-3">
      <StepNo>{no}</StepNo>
      <h2 className="text-lg text-ink">{title}</h2>
    </div>
    {children}
  </section>
);

export default function AdmissionForm() {
  const { t: all, lang } = useLang(); const t = all.admission;
  const [f, setF] = useState({ website: "" }); const [err, setErr] = useState(""); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  const [classes, setClasses] = useState([]);
  useEffect(() => { fetch("/api/public/classes").then((r) => r.json()).then((d) => setClasses(d.classes || [])).catch(() => {}); }, []);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const r = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }); const d = await r.json(); if (!r.ok) setErr(d.error || t.errGeneric); else setDone(true); }
    catch { setErr(t.errNet); }
    setBusy(false);
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (done) return (
    <div className="card text-center">
      <div className="px-2 py-8">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full" style={{ background: "var(--tint)", color: "var(--leaf)" }}><Icon name="check" className="h-8 w-8" /></span>
        <h2 className="mt-4 text-2xl text-ink">{t.doneTitle}</h2>
        <p className="mt-2 text-slate-600">{t.doneBody}</p>
        <Link href="/" className="btn-primary mt-6">{t.back}</Link>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="hidden" aria-hidden="true"><label>{t.website}<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label></div>

      <Group no={num(1, lang)} title={t.student}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">{t.name}<Req /></label><input required minLength={2} className="input" onChange={set("name")} /></div>
            <div><label className="label">{t.cls}<Req /></label><select required className="input" onChange={set("class")}><option value="">{t.pick}</option>{classes.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">{t.gender}</label><select className="input" onChange={set("gender")}><option value="">—</option><option value="male">{t.male}</option><option value="female">{t.female}</option><option value="other">{t.other}</option></select></div>
            <div><label className="label">{t.dob}</label><input type="date" className="input" onChange={set("dob")} /></div>
          </div>
      </Group>

      <Group no={num(2, lang)} title={t.guardian}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">{t.father}<Req /></label><input required className="input" onChange={set("fatherName")} /></div>
            <div><label className="label">{t.mother}</label><input className="input" onChange={set("motherName")} /></div>
            <div><label className="label">{t.phone}<Req /></label><input required inputMode="tel" placeholder="01712345678" className="input" onChange={set("phone")} /></div>
            <div><label className="label">{t.address}</label><input className="input" onChange={set("address")} /></div>
          </div>
      </Group>

      <Group no={num(3, lang)} title={t.previous}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">{t.prevSchool}</label><input className="input" onChange={set("previousSchool")} /></div>
            <div><label className="label">{t.prevClass}</label><input className="input" onChange={set("previousClass")} /></div>
          </div>
      </Group>

      {err && <p role="alert" className="rounded-[14px] bg-red-50 p-3.5 text-sm text-red-700">{err}</p>}
      <button className="btn-primary w-full text-base" disabled={busy}>{busy ? t.busy : t.submit}</button>
    </form>
  );
}
