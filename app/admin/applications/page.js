"use client";
import { PageHead, StatTile, TabPills, EmptyState, RowBtn } from "@/components/PageKit";
import { useEffect, useState, useCallback } from "react";
import useSettings from "@/hooks/useSettings";
import Modal from "@/components/Modal";
import { api, Pager, Toast } from "@/components/CrudPage";
import { useLang } from "@/components/LangProvider";
import Loader from "@/components/Loader";
import Icon from "@/components/Icon";

const SL = { pending: ["অপেক্ষমাণ", "bg-amber-100 text-amber-800"], approved: ["অনুমোদিত", "bg-brand-light text-brand"], rejected: ["প্রত্যাখ্যাত", "bg-red-100 text-red-700"] };
export default function Applications() {
  const st = useSettings(); const { x, n, date } = useLang();
  const [status, setStatus] = useState("pending"); const [page, setPage] = useState(1); const [d, setD] = useState({ items: [], total: 0, pages: 1 }); const [err, setErr] = useState("");
  const [m, setM] = useState(null); const [form, setForm] = useState({}); const [mErr, setMErr] = useState(""); const [busy, setBusy] = useState(false); const [creds, setCreds] = useState(null); const [toast, setToast] = useState("");
  const load = useCallback(async () => { const r = await api("GET", `/api/applications?status=${status}&page=${page}&limit=20`); if (r.ok) setD(r.d); else setErr(r.d.error || x("লোড করা যায়নি")); }, [status, page]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);
  useEffect(() => setPage(1), [status]);
  async function decide(e) {
    e.preventDefault(); setBusy(true); setMErr("");
    const r = await api("POST", `/api/applications/${m.a._id}/decide`, { approve: m.approve, note: form.note, section: form.section, roll: form.roll || undefined, monthlyFee: form.monthlyFee }); setBusy(false);
    if (!r.ok) return setMErr(r.d.error || x("সমস্যা হয়েছে"));
    setM(null); load(); if (m.approve) setCreds(r.d); else { setToast(x("✅ প্রত্যাখ্যান করা হয়েছে")); setTimeout(() => setToast(""), 2500); }
  }
  if (!st) return <Loader compact label={x("লোড হচ্ছে...")} />;
  return (
    <div>
      <PageHead title={x("ভর্তির আবেদন")} icon="inbox" />
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <StatTile icon="inbox" tone="brand" label={x("ভর্তির আবেদন")} value={n(d.total)} />
        <div className="card flex items-center gap-3 !p-4 text-sm text-slate-600"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-leaf-light text-leaf-deep"><Icon name="globe" className="h-6 w-6" strokeWidth={1.7} /></span><p>{x("আবেদন লিংক:")} <b className="rounded-full bg-brand-light px-2.5 py-0.5 text-brand">/admission</b> {x("(হোমপেজে \"ভর্তির আবেদন\" বাটন আছে)")}</p></div>
      </div>
      <TabPills tabs={[["pending", x("অপেক্ষমাণ")], ["approved", x("অনুমোদিত")], ["rejected", x("প্রত্যাখ্যাত")], ["", x("সব")]]} value={status} onChange={setStatus} />
      {err && <p className="mb-3 rounded-2xl bg-red-50 p-3 text-red-700">{err}</p>}
      <div className="card overflow-x-auto !p-2"><table className="w-full min-w-[640px]"><thead><tr>{["তারিখ", "শিক্ষার্থী", "শ্রেণি", "পিতা", "মোবাইল", "অবস্থা", ""].map((h) => <th key={h} className="th">{x(h)}</th>)}</tr></thead>
        <tbody>{d.items.map((a) => <tr key={a._id}><td className="td whitespace-nowrap">{date(new Date(a.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }))}</td><td className="td">{a.name}{a.previousSchool && <span className="block text-xs text-slate-500">{x("আগের স্কুল:")} {a.previousSchool}</span>}</td><td className="td">{x(a.class)}</td><td className="td">{a.fatherName}</td><td className="td">{a.phone}</td>
          <td className="td"><span className={`chip ${SL[a.status][1]}`}>{x(SL[a.status][0])}</span>{a.decisionNote && <span className="block text-xs text-slate-500">{a.decisionNote}</span>}</td>
          <td className="td whitespace-nowrap text-right">{a.status === "pending" && <><RowBtn tone="leaf" onClick={() => { setMErr(""); setForm({ monthlyFee: "" }); setM({ a, approve: true }); }}>{x("অনুমোদন")}</RowBtn><RowBtn tone="red" onClick={() => { setMErr(""); setForm({}); setM({ a, approve: false }); }}>{x("প্রত্যাখ্যান")}</RowBtn></>}</td></tr>)}
          {d.items.length === 0 && <tr><td className="td" colSpan={7}><EmptyState icon="inbox">{x("কোনো আবেদন নেই")}</EmptyState></td></tr>}</tbody></table></div>
      <Pager page={page} pages={d.pages} total={d.total} setPage={setPage} />
      {m && <Modal title={m.approve ? x("ভর্তি অনুমোদন — {0}", m.a.name) : x("আবেদন প্রত্যাখ্যান")} onClose={() => setM(null)}><form className="space-y-3" onSubmit={decide}>
        {m.approve ? <>
          <p className="text-sm text-slate-600">{x("শ্রেণি")} {x(m.a.class)} · {x("আইডি ও পাসওয়ার্ড স্বয়ংক্রিয় তৈরি হবে।")}</p>
          <div><label className="label">{x("শাখা")}</label><select className="input" onChange={(e) => setForm({ ...form, section: e.target.value })}><option value="">—</option>{(st.classes.find((c) => c.name === m.a.class)?.sections || []).map((o) => <option key={o}>{o}</option>)}</select></div>
          <div><label className="label">{x("রোল")}</label><input type="number" min="1" className="input" onChange={(e) => setForm({ ...form, roll: e.target.value })} /></div>
          <div><label className="label">{x("মাসিক বেতন (৳)")}</label><input type="number" min="0" className="input" onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} /></div></>
          : <div><label className="label">{x("কারণ (আবশ্যক)")}</label><input required minLength={3} className="input" onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>}
        {mErr && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{mErr}</p>}<button className={m.approve ? "btn-primary w-full" : "btn-danger w-full"} disabled={busy}>{busy ? x("অপেক্ষা করুন...") : m.approve ? x("ভর্তি করুন") : x("প্রত্যাখ্যান করুন")}</button></form></Modal>}
      {creds && <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/60 p-4 backdrop-blur-sm"><div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-glow ring-1 ring-black/5" role="alertdialog"><h2 className="mb-2 flex items-center gap-2 font-display text-2xl text-brand-dark"><Icon name="check" className="h-6 w-6 text-leaf-deep" /> {x("ভর্তি সম্পন্ন — {0}", creds.name)}</h2><p className="mb-3 text-sm text-slate-600">{x("লগইন তথ্য এখনই অভিভাবককে দিন — পাসওয়ার্ড আর দেখানো হবে না।")}</p><p className="rounded-2xl border-2 border-dashed border-leaf bg-leaf-light p-4 text-lg leading-8">{x("আইডি:")} <b>{creds.studentId}</b><br />{x("পাসওয়ার্ড:")} <b>{creds.password}</b></p><button className="btn-primary mt-4 w-full" onClick={() => setCreds(null)}>{x("লিখে রেখেছি")}</button></div></div>}
      <Toast msg={toast} />
    </div>
  );
}
