"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
import { fmtTime } from "./AdmitCardView";
import Loader from "./Loader";
import { EmptyState } from "./PageKit";

// হোমপেজ: শ্রেণি ও শাখা বেছে পরীক্ষার নোটিশ দেখা এবং রুটিন PDF ডাউনলোড/প্রিন্ট (লগইন ছাড়াই)
export default function ExamNoticeBoard() {
  const { x, date, money } = useLang();
  const [any, setAny] = useState(null); const [classes, setClasses] = useState([]); const [cls, setCls] = useState(""); const [sec, setSec] = useState(""); const [items, setItems] = useState(null);
  useEffect(() => { fetch("/api/public/exam-notices").then((r) => r.json()).then((j) => setAny((j.items || []).length)).catch(() => setAny(1)); }, []);
  useEffect(() => { fetch("/api/public/classes").then((r) => r.json()).then((j) => setClasses(j.detail || [])).catch(() => {}); }, []);
  useEffect(() => { setItems(null); const q = cls ? `?class=${encodeURIComponent(cls)}${sec ? `&section=${encodeURIComponent(sec)}` : ""}` : ""; fetch("/api/public/exam-notices" + q).then((r) => r.json()).then((j) => setItems(j.items || [])).catch(() => setItems([])); }, [cls, sec]);
  const secs = classes.find((c) => c.name === cls)?.sections || [];
  if (any === 0) return null; // কোনো পরীক্ষা না থাকলে সেকশনটি পুরোপুরি বন্ধ — হোমপেজে দেখাবে না
  return (
    <section id="exams" className="scroll-mt-16">
      <div className="sec-head"><h2>{x("পরীক্ষার নোটিশ ও রুটিন")}</h2><Link href="/exam-notice/all">{x("সব ক্লাস")}<Icon name="chevronRight" className="h-4 w-4" strokeWidth={2} /></Link></div>
      <div className="band-warm p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select className="input !w-auto !min-h-[42px] flex-1 !bg-white sm:flex-none" aria-label={x("শ্রেণি")} value={cls} onChange={(e) => { setCls(e.target.value); setSec(""); }}><option value="">{x("সব শ্রেণি")}</option>{classes.map((c) => <option key={c.name} value={c.name}>{x(c.name)}</option>)}</select>
          {secs.length > 0 && <select className="input !w-auto !min-h-[42px] flex-1 !bg-white sm:flex-none" aria-label={x("শাখা")} value={sec} onChange={(e) => setSec(e.target.value)}><option value="">{x("সব শাখা")}</option>{secs.map((s) => <option key={s}>{s}</option>)}</select>}
        </div>
        {!items ? <Loader compact label={x("লোড হচ্ছে...")} /> : items.length === 0 ? <EmptyState icon="clipboard">{x("এই শ্রেণির কোনো পরীক্ষার নোটিশ এখন নেই")}</EmptyState> :
          <div className="mt-3 space-y-3">{items.map((e) => { const rows = [...e.schedule].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)); return (
            <article key={e._id} className="rounded-[14px] border bg-white p-4" style={{ borderColor: "var(--line)" }}>
              <h3 className="text-base leading-snug text-ink">{e.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{x(e.class)}{e.section ? ` (${e.section})` : `, ${x("সব শাখা")}`}{e.fee > 0 && <span className="ml-2 font-semibold text-warm">{x("ফি")} {money(e.fee)}</span>}</p>
              <ul className="mt-3 divide-y text-sm" style={{ borderColor: "var(--line)" }}>{rows.slice(0, 5).map((r, i) => <li key={i} className="flex items-center justify-between gap-3 py-2" style={{ borderColor: "var(--line)" }}><span className="min-w-0 truncate font-semibold">{x(r.subject)}</span><span className="shrink-0 text-slate-600">{date(r.date)}, {fmtTime(r.startTime)}</span></li>)}{rows.length > 5 && <li className="pt-2 text-xs text-slate-500">{x("আরও {0} টি বিষয়...", rows.length - 5)}</li>}</ul>
              <Link href={`/exam-notice/${e._id}`} className="btn-ghost mt-3 w-full !min-h-[42px] text-sm"><Icon name="file" className="h-4 w-4" /> {x("রুটিন PDF ডাউনলোড / প্রিন্ট")}</Link>
            </article>); })}</div>}
      </div>
    </section>
  );
}
