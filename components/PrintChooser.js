"use client";
import { useEffect, useState } from "react";
import Modal from "./Modal";
import { useLang } from "./LangProvider";
import { printUrl } from "@/lib/print";
import Icon from "./Icon";

// কী কী প্রিন্ট হবে বেছে নেওয়ার জানালা: প্রোফাইল / পেমেন্ট ইতিহাস / ফলাফল — একটি, দুটি বা সবগুলো একসাথে।
// ফলাফল: সব পরীক্ষা একসাথে, শুধু একটি বছরের, বা একটি নির্দিষ্ট পরীক্ষা। শিক্ষক/অ্যাডমিন (admin) ও শিক্ষার্থী — দুজনেই ব্যবহার করে।
export default function PrintChooser({ id, admin = false, canPay = true, preset = {}, onClose }) {
  const { x, n } = useLang();
  const [on, setOn] = useState({ profile: !!preset.profile, pay: !!preset.pay, fees: !!preset.fees, results: !!preset.results });
  const [items, setItems] = useState(null); const [scope, setScope] = useState("all"); const [year, setYear] = useState(""); const [exam, setExam] = useState("");
  useEffect(() => { fetch(`/api/results/cards?list=1${admin ? `&student=${id}` : ""}`).then((r) => r.json()).then((j) => setItems(j.items || [])).catch(() => setItems([])); }, []); // eslint-disable-line
  const years = [...new Set((items || []).map((i) => i.year))];
  const tog = (k) => setOn((o) => ({ ...o, [k]: !o[k] }));
  const any = on.profile || (on.pay && canPay) || (on.fees && canPay) || on.results;
  function go() {
    const parts = ["profile", "pay", "fees", "results"].filter((k) => on[k] && (!["pay", "fees"].includes(k) || canPay));
    let u = `${admin ? `/admin/students/${id}/print` : "/student/print"}?parts=${parts.join(",")}`;
    if (on.results) { if (scope === "year" && year) u += `&year=${year}`; if (scope === "exam" && exam) { const [e, y] = exam.split("|"); u += `&exam=${encodeURIComponent(e)}&year=${y}`; } }
    printUrl(u); onClose();
  }
  const ICON = { profile: "cap", pay: "wallet", fees: "clipboard", results: "bars" };
  const row = (k, label, disabled) => (
    <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition focus-within:ring-4 focus-within:ring-brand/10 ${on[k] && !disabled ? "border-leaf bg-brand-light" : "border-brand/15 bg-white hover:border-brand/30"} ${disabled ? "cursor-not-allowed opacity-50" : ""}`}>
      <input type="checkbox" className="sr-only" disabled={disabled} checked={!!on[k]} onChange={() => tog(k)} />
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${on[k] && !disabled ? "bg-brand text-white" : "bg-brand-light text-brand"}`}><Icon name={ICON[k]} className="h-5 w-5" strokeWidth={1.7} /></span>
      <span className="min-w-0 flex-1 font-semibold leading-snug">{label}</span>
      <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on[k] && !disabled ? "border-leaf bg-leaf text-white" : "border-brand/25 text-transparent"}`}><Icon name="check" className="h-4 w-4" strokeWidth={2.4} /></span>
    </label>
  );
  return (
    <Modal title={x("কী কী প্রিন্ট করবেন?")} onClose={onClose}>
      <div className="space-y-3 text-sm">
        {row("profile", x("শিক্ষার্থীর প্রোফাইল"))}
        {canPay && row("pay", x("পেমেন্ট ইতিহাস"))}
        {canPay && row("fees", x("ফি বিবরণী (কোন মাসে কত বকেয়া ও কোন মাসে পরিশোধ)"))}
        {row("results", x("ফলাফল (রেজাল্ট কার্ড)"), items && items.length === 0)}
        {on.results && items && items.length > 0 && <div className="space-y-2 rounded-2xl border border-brand/10 bg-brand-light/50 p-3">
          <label className="flex items-center gap-2"><input type="radio" checked={scope === "all"} onChange={() => setScope("all")} /> {x("সব পরীক্ষার ফলাফল একসাথে")} ({n(items.length)})</label>
          <label className="flex items-center gap-2"><input type="radio" checked={scope === "year"} onChange={() => { setScope("year"); setYear(year || String(years[years.length - 1])); }} /> {x("শুধু একটি বছরের ফলাফল")}
            {scope === "year" && <select className="input !w-auto !py-1" value={year} onChange={(e) => setYear(e.target.value)}>{years.map((y) => <option key={y} value={y}>{n(y).replace(/[,،]/g, "")}</option>)}</select>}</label>
          <label className="flex items-center gap-2"><input type="radio" checked={scope === "exam"} onChange={() => { setScope("exam"); setExam(exam || `${items[0].exam}|${items[0].year}`); }} /> {x("একটি নির্দিষ্ট পরীক্ষা")}
            {scope === "exam" && <select className="input !w-auto !py-1" value={exam} onChange={(e) => setExam(e.target.value)}>{items.map((i) => <option key={`${i.exam}|${i.year}`} value={`${i.exam}|${i.year}`}>{i.exam} — {n(i.year).replace(/[,،]/g, "")}</option>)}</select>}</label>
        </div>}
        {items && items.length === 0 && <p className="text-slate-500">{x("এখনো কোনো ফলাফল নেই")}</p>}
        <button type="button" className="btn-primary w-full" disabled={!any} onClick={go}><Icon name="print" className="h-4 w-4" /> {x("প্রিন্ট / PDF")}</button>
      </div>
    </Modal>
  );
}
