"use client";
import { useEffect, useState } from "react";
import { api } from "./CrudPage";
import A4Doc from "./A4Doc";
import { Fld, Sec, Pill, Signs, tbl, C, EXACT, HEAD } from "./docKit";
import { methodLabel } from "@/lib/school";
import { useLang } from "@/components/LangProvider";
import Loader from "@/components/Loader";
import Icon from "./Icon";
import { docName, studentTag } from "@/lib/docname";

const Stamp = ({ text, color }) => <div style={{ display: "inline-block", transform: "rotate(-8deg)", border: `3px double ${color}`, color, padding: "2px 22px", fontSize: 26, fontWeight: 800, letterSpacing: 2, opacity: 0.8, borderRadius: 8, alignSelf: "center" }}>{text}</div>;

// অ্যাডমিন, শিক্ষক ও শিক্ষার্থী — সবার ইনভয়েস এই একটি কম্পোনেন্ট থেকে আসে।
// ইনভয়েসের ভাষা = ব্যবহারকারীর বেছে নেওয়া ভাষা (বাংলা হলে বাংলায়, English হলে ইংরেজিতে ছাপা হয়) — স্ট্যাম্পও।
export default function ReceiptView({ id }) {
  const { x, n, money, date, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  const [d, setD] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { api("GET", `/api/receipt/${id}`).then((r) => (r.ok ? setD(r.d) : setErr(r.d.error || x("রসিদ পাওয়া যায়নি")))); }, [id]);
  if (err) return <div className="card mx-auto max-w-md text-center"><span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-600"><Icon name="warn" className="h-7 w-7" strokeWidth={1.6} /></span><p role="alert" className="text-red-700">{err}</p></div>;
  if (!d) return <Loader compact label={x("লোড হচ্ছে...")} />;
  const { payment: p, invoice: i, student: s, balance } = d;
  const refund = p.type === "refund", online = p.channel === "online";
  const T = tbl(); const th = { ...T.th, textAlign: "left" }, td = { ...T.td, textAlign: "left", padding: "9px 10px" };
  const due = Math.max(0, balance.due);
  return (
    <A4Doc title={refund ? L("রিফান্ড ভাউচার", "Refund Voucher") : L("পেমেন্ট ইনভয়েস", "Payment Invoice")} docTitle={docName([studentTag(s, { x, n, lang }), refund ? L("রিফান্ড ভাউচার", "Refund Voucher") : L("পেমেন্ট ইনভয়েস", "Payment Invoice"), p.receiptNo])} code={p.receiptNo}>

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "stretch" }}>
        <div style={{ background: `linear-gradient(135deg,${C.navy},${C.blue})`, color: "#fff", borderRadius: 12, padding: "9px 18px", ...EXACT }}>
          <p style={{ fontSize: 10, opacity: 0.8, margin: 0 }}>{L("ইনভয়েস নং", "Invoice No")}</p>
          <p style={{ fontFamily: HEAD, fontSize: 24, fontWeight: 800, letterSpacing: ".05em", margin: 0, lineHeight: 1.3 }}>{p.receiptNo}</p>
        </div>
        <div style={{ textAlign: "right", background: C.tint, border: `1px solid ${C.line}`, borderRadius: 12, padding: "8px 16px", ...EXACT }}>
          <p style={{ fontSize: 10, color: C.mute, margin: 0 }}>{L("তারিখ", "Date")}</p>
          <p style={{ fontWeight: 800, color: C.navy, margin: "0 0 3px", fontSize: 14 }}>{date(p.date)}</p>
          <Pill bg={online ? "#DBEAFE" : "#FEF3C7"} color={online ? "#1E40AF" : "#92400E"}>{online ? L("অনলাইন পেমেন্ট", "Online payment") : L("ক্যাশ/অফিস", "Cash / Office")}</Pill>
        </div>
      </div>
      {p.voided && <p style={{ marginTop: 8, background: "#FEE2E2", color: "#991B1B", border: "1px solid #F3C1C1", padding: "5px 10px", borderRadius: 6, fontWeight: 600, ...EXACT }}>{x("এই লেনদেন বাতিল — কারণ: {0}", p.voidReason)}</p>}

      <Sec n={n(1)}>{L("শিক্ষার্থীর তথ্য", "Student")}</Sec>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px 14px" }}>
        <Fld l={L("নাম", "Name")}>{s.name}</Fld><Fld l={L("আইডি", "ID")}>{s.studentId}</Fld>
        <Fld l={L("শ্রেণি", "Class")}>{x(s.class)}{s.section ? ` (${s.section})` : ""}</Fld><Fld l={L("রোল", "Roll")}>{n(s.roll)}</Fld>
        {s.fatherName && <Fld l={L("পিতার নাম", "Father")} span>{s.fatherName}</Fld>}
      </div>

      <Sec n={n(2)}>{L("পেমেন্টের বিবরণ", "Payment details")}</Sec>
      <table style={T.table}>
        <thead><tr><th style={th}>{L("খাত", "Description")}</th><th style={{ ...th, textAlign: "right" }}>{L("ধার্য", "Billed")}</th><th style={{ ...th, textAlign: "right" }}>{refund ? L("ফেরত", "Refunded") : L("জমা", "Paid")}</th></tr></thead>
        <tbody><tr><td style={td}><b>{x(i.title)}{i.period ? ` (${i.period})` : ""}</b><br /><span style={{ fontSize: 10, color: C.mute }}>{L("ইনভয়েস রেফারেন্স", "Invoice reference")}: {i.invoiceNo}</span></td><td style={{ ...td, textAlign: "right" }}>{money(balance.obligation)}</td><td style={{ ...td, textAlign: "right", fontWeight: 800, fontSize: 17, color: refund ? C.red : C.greenD, background: C.gTint, ...EXACT }}>{money(p.amount)}</td></tr></tbody>
      </table>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 9 }}>
        {p.voided ? <Stamp text={L("বাতিল", "VOID")} color="#b91c1c" /> : !refund ? <Stamp text={L("পরিশোধিত", "PAID")} color={C.navy} /> : <span />}
        <div style={{ minWidth: 270, border: `1px solid ${C.line}`, borderRadius: 10, overflow: "hidden", fontSize: 12, ...EXACT }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 20, padding: "5px 12px", background: C.tint }}><span>{L("মোট জমা (সব পেমেন্ট)", "Total paid")}</span><b>{money(balance.paid)}</b></div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 20, padding: "6px 12px", background: balance.due > 0 ? "#FEF2F2" : C.gTint, color: balance.due > 0 ? C.red : C.greenD, fontWeight: 800 }}><span>{L("বর্তমান বকেয়া", "Balance due")}</span><span>{money(due)}</span></div>
        </div>
      </div>

      <Sec n={n(3)}>{L("লেনদেনের তথ্য", "Transaction")}</Sec>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px 14px" }}>
        <Fld l={L("পেমেন্ট মাধ্যম", "Method")}>{p.methodLabel || x(methodLabel[p.method])}</Fld>
        {online ? <Fld l={L("ট্রানজেকশন আইডি", "Transaction ID")}>{p.trxId}</Fld> : <Fld l={L("রেফারেন্স", "Reference")}>{p.reference}</Fld>}
        {online && <><Fld l={L("যে নম্বর থেকে পাঠানো", "Sender")}>{p.senderNumber}</Fld><Fld l={L("যে নম্বরে পাঠানো", "Receiver")}>{p.receiverNumber}</Fld></>}
        <Fld l={online ? L("যাচাইকারী", "Verified by") : L("আদায়কারী", "Received by")}>{p.createdByName}</Fld>
        {p.note && !online && <Fld l={L("নোট", "Note")}>{p.note}</Fld>}
      </div>
      <Signs items={[L("অভিভাবকের স্বাক্ষর", "Guardian signature"), L("কর্তৃপক্ষের স্বাক্ষর", "Authorised signature")]} seal={L("মোহর / সিল", "Seal")} mt={46} />
    </A4Doc>
  );
}
