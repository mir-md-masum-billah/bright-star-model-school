"use client";
import { PageHead, StatTile, TabPills, EmptyState, RowBtn } from "@/components/PageKit";
import { useEffect, useState, useCallback } from "react";
import { api, Pager, Toast } from "@/components/CrudPage";
import { useLang } from "@/components/LangProvider";
import Loader from "@/components/Loader";
import { confirmBox, promptBox } from "@/components/Dialog";

const badge = { pending: "bg-amber-100 text-amber-800", approved: "bg-brand-light text-brand", rejected: "bg-red-100 text-red-700" };

// শিক্ষার্থীদের অনলাইন পেমেন্ট যাচাই: Approve করলেই পেমেন্ট "Paid" হয়, হিসাব ও অডিট লগ আপডেট হয়
export default function PayRequests() {
  const { x, n, money, date } = useLang();
  const [status, setStatus] = useState("pending"); const [q, setQ] = useState(""); const [dq, setDq] = useState("");
  const [d, setD] = useState(null); const [page, setPage] = useState(1); const [err, setErr] = useState(""); const [toast, setToast] = useState(""); const [busy, setBusy] = useState("");
  useEffect(() => { const t = setTimeout(() => { setDq(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const load = useCallback(async () => { const r = await api("GET", `/api/pay-requests?page=${page}&limit=20&status=${status}&q=${encodeURIComponent(dq)}`); r.ok ? (setD(r.d), setErr("")) : setErr(r.d.error || x("লোড করা যায়নি")); }, [page, status, dq]);
  useEffect(() => { load(); }, [load]);
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };
  async function decide(r, action) {
    let note = "";
    if (action === "approve") { if (!(await confirmBox(x("{0} টাকা ({1}) — ট্রানজেকশন {2} যাচাই করেছেন? Approve করলে পেমেন্ট সম্পন্ন হিসেবে গণ্য হবে।", money(r.amount), r.methodLabel, r.trxId))) ) return; }
    else { note = await promptBox(x("প্রত্যাখ্যানের কারণ (শিক্ষার্থী দেখতে পাবে):"), { danger: true }); if (!note) return; }
    setBusy(r._id); const res = await api("POST", `/api/pay-requests/${r._id}/decide`, { action, note }); setBusy("");
    if (!res.ok) flash("⚠ " + (res.d.error || x("সমস্যা হয়েছে"))); else flash(action === "approve" ? x("✅ Approve হয়েছে — {0}", res.d.receiptNo) : x("✅ প্রত্যাখ্যান করা হয়েছে"));
    load();
  }
  if (!d && !err) return <Loader compact label={x("লোড হচ্ছে...")} />;
  return (
    <div>
      <PageHead title={x("অনলাইন পেমেন্ট যাচাই")} icon="inbox">
        <input className="input !w-56 !rounded-full" placeholder={x("ট্রানজেকশন আইডি/নম্বর")} value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHead>
      {d?.pending !== undefined && <div className="mb-4 grid grid-cols-2 gap-3 sm:max-w-md"><StatTile icon="clock" tone={d.pending > 0 ? "amber" : "leaf"} label={x("অপেক্ষমাণ")} value={n(d.pending)} /></div>}
      <TabPills tabs={[["pending", x("অপেক্ষমাণ")], ["approved", x("অনুমোদিত")], ["rejected", x("প্রত্যাখ্যাত")], ["", x("সব")]]} value={status} onChange={(k) => { setStatus(k); setPage(1); }} />
      {err && <p className="mb-3 rounded-2xl bg-red-50 p-3 text-red-700">{err}</p>}
      <div className="card overflow-x-auto !p-2"><table className="w-full min-w-[900px]"><thead><tr>{["শিক্ষার্থী", "ফি", "টাকা", "মাধ্যম", "প্রেরক → প্রাপক", "ট্রানজেকশন আইডি", "তারিখ", "অবস্থা", ""].map((h, i) => <th key={i} className="th">{x(h)}</th>)}</tr></thead>
        <tbody>{d?.items.map((r) => <tr key={r._id}>
          <td className="td">{r.student?.name}<span className="block text-xs text-slate-500">{r.student?.studentId} · {x(r.student?.class)}{r.student?.section ? `(${r.student.section})` : ""}-{n(r.student?.roll)}</span></td>
          <td className="td">{r.invoice?.title && x(r.invoice.title)}<span className="block text-xs text-slate-500">{r.invoice?.invoiceNo}</span></td>
          <td className="td font-bold">{money(r.amount)}</td><td className="td">{r.methodLabel}</td>
          <td className="td text-xs">{r.senderNumber}<br />→ {r.receiverNumber}</td><td className="td font-mono text-xs">{r.trxId}</td>
          <td className="td whitespace-nowrap">{date(r.paidDate)}<span className="block text-xs text-slate-500">{date(r.createdAt?.slice(0, 10))}</span></td>
          <td className="td"><span className={`chip ${badge[r.status]}`}>{x({ pending: "অপেক্ষমাণ", approved: "অনুমোদিত", rejected: "প্রত্যাখ্যাত" }[r.status])}</span>{r.decidedByName && <span className="block text-xs text-slate-500">{r.decidedByName}</span>}{r.decisionNote && <span className="block max-w-[10rem] text-xs text-red-600">{r.decisionNote}</span>}</td>
          <td className="td whitespace-nowrap text-right">{r.status === "pending" ? <><RowBtn tone="leaf" disabled={busy === r._id} onClick={() => decide(r, "approve")}>{x("Approve")}</RowBtn><RowBtn tone="red" disabled={busy === r._id} onClick={() => decide(r, "reject")}>{x("Reject")}</RowBtn></> : r.payment ? <a className="rounded-full bg-brand-light px-3 py-1 text-sm font-semibold text-brand hover:bg-brand-soft" target="_blank" href={`/admin/receipt/${r.payment._id}`}>{x("ইনভয়েস")}</a> : null}</td></tr>)}
          {d && d.items.length === 0 && <tr><td className="td" colSpan={9}><EmptyState icon="inbox">{x("কোনো অনুরোধ নেই")}</EmptyState></td></tr>}</tbody></table></div>
      {d && <Pager page={page} pages={d.pages} total={d.total} setPage={setPage} />}
      <Toast msg={toast} />
    </div>
  );
}
