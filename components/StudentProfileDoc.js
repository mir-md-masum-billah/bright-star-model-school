"use client";
import A4Doc from "./A4Doc";
import { Fld, Sec, Pill, Chip, Photo, Stat, tbl, C, EXACT, HEAD } from "./docKit";
import { useLang } from "./LangProvider";
import { methodLabel, months } from "@/lib/school";
import { studentTag } from "@/lib/docname";

// শিক্ষার্থীর নথি (mode = "profile" | "pay" | "fees"):
//   profile = শুধু প্রোফাইলের তথ্য (পেমেন্ট ইতিহাস থাকে না) — এক পাতায় আঁটে
//   pay     = শুধু প্রয়োজনীয় পরিচয় (নাম, ফোন, আইডি, শ্রেণি, রোল, শাখা) + পেমেন্ট ইতিহাস
//   fees    = পরিচয় + কোন মাসে কত ধার্য/জমা/বকেয়া
// অ্যাডমিন, শিক্ষক ও শিক্ষার্থী — তিনজনের জন্য একই নথি। multi = একসাথে অনেক নথি প্রিন্টের ভেতরে
export default function StudentProfileDoc({ student: s, payments = [], invoices = [], subjects = [], due, mode = "profile", back, multi = false }) {
  const { x, n, money, date, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  const T = tbl({ fs: 11.5 });
  const th = T.th, td = T.td;
  const pay = mode === "pay", fees = mode === "fees";
  const total = payments.reduce((t, p) => t + (p.type === "refund" ? -p.amount : p.amount), 0);
  const phones = [s.phone, ...(s.otherPhones || [])].filter(Boolean).join(", ");
  const grid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px 14px" };
  const gender = { male: L("ছেলে", "Male"), female: L("মেয়ে", "Female"), other: L("অন্যান্য", "Other") }[s.gender];
  return (
    <A4Doc back={back} multi={multi} onePage={!pay && !fees} title={fees ? L("ফি বিবরণী (বকেয়া ও পরিশোধ)", "Fee Statement (Dues & Payments)") : pay ? L("পেমেন্ট ইতিহাস", "Payment History") : L("শিক্ষার্থী প্রোফাইল", "Student Profile")} docTitle={`${studentTag(s, { x, n, lang })} - ${fees ? L("ফি বিবরণী", "Fee Statement") : pay ? L("পেমেন্ট ইতিহাস", "Payment History") : L("প্রোফাইল", "Profile")}`} code={s.studentId}>
      {pay || fees ? (
        <div style={grid}>
          <Fld l={L("নাম", "Name")} span>{s.name}</Fld>
          <Fld l={L("আইডি", "ID")}>{s.studentId}</Fld><Fld l={L("ফোন", "Phone")}>{phones || s.guardianPhone}</Fld>
          <Fld l={L("শ্রেণি", "Class")}>{x(s.class)}</Fld><Fld l={L("রোল", "Roll")}>{n(s.roll)}</Fld>
          <Fld l={L("শাখা", "Section")}>{s.section}</Fld>{s.session && <Fld l={L("সেশন", "Session")}>{s.session}</Fld>}
        </div>
      ) : (<>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 112px", gap: 16, alignItems: "stretch", background: `linear-gradient(135deg,${C.tint},#fff)`, border: `1px solid ${C.line}`, borderRadius: 14, padding: 12, ...EXACT }}>
          <div>
            <p style={{ fontSize: 9.5, color: C.mute, margin: 0 }}>{L("নাম", "Name")}</p>
            <p style={{ fontFamily: HEAD, fontSize: 22, fontWeight: 800, color: C.navy, margin: "0 0 9px", lineHeight: 1.3 }}>{s.name || "—"}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              <Chip l={L("আইডি", "ID")}>{s.studentId}</Chip><Chip l={L("রোল", "Roll")}>{n(s.roll)}</Chip>
              <Chip l={L("শ্রেণি", "Class")}>{x(s.class)}</Chip><Chip l={L("শাখা", "Section")}>{s.section}</Chip>
              {s.session && <Chip l={L("সেশন", "Session")}>{s.session}</Chip>}
            </div>
          </div>
          <Photo src={s.photo} w={112} h={134} label={L("ছবি", "Photo")} />
        </div>
        <Sec n={n(1)}>{L("ব্যক্তিগত তথ্য", "Personal information")}</Sec>
        <div style={grid}>
          <Fld l={L("লিঙ্গ", "Gender")}>{gender}</Fld><Fld l={L("জন্ম তারিখ", "Date of birth")}>{s.dob && date(s.dob)}</Fld>
          <Fld l={L("জন্মনিবন্ধন নং", "Birth reg. no.")}>{s.birthRegNo}</Fld><Fld l={L("ভর্তির তারিখ", "Admission date")}>{s.admissionDate && date(s.admissionDate)}</Fld>
          <Fld l={L("পিতার নাম", "Father's name")}>{s.fatherName}</Fld><Fld l={L("মাতার নাম", "Mother's name")}>{s.motherName}</Fld>
          <Fld l={L("অভিভাবক", "Guardian")}>{s.guardianName}</Fld><Fld l={L("অভিভাবকের ফোন", "Guardian phone")}>{s.guardianPhone}</Fld>
          <Fld l={L("ফোন", "Phone")}>{phones}</Fld><Fld l={L("মাসিক বেতন", "Monthly fee")}>{money(s.monthlyFee)}</Fld>
          <Fld l={L("আগের স্কুল", "Previous school")}>{[s.previousSchool, s.previousClass && x(s.previousClass)].filter(Boolean).join(" — ")}</Fld>
          <Fld l={L("ঠিকানা", "Address")} span>{s.address}</Fld>
        </div>
        {subjects.length > 0 && <><Sec n={n(2)}>{L("বিষয়সমূহ", "Subjects")}</Sec><div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{subjects.map((o) => <Pill key={o._id || o.name} bg={C.gTint} color={C.greenD} bd={C.gLine}>{x(o.name)}</Pill>)}</div></>}
      </>)}

      {fees && (() => {
        const byInv = {}; for (const p of payments) { const k = String(p.invoice?._id || p.invoice || ""); (byInv[k] = byInv[k] || []).push(p); }
        const rows = [...invoices].sort((a, b) => (a.year || 0) - (b.year || 0) || (a.month || 0) - (b.month || 0));
        const label = (i) => (i.period && /^\d{4}-\d{2}$/.test(i.period) ? `${x(months[Number(i.period.slice(5)) - 1])} ${n(i.period.slice(0, 4)).replace(/[,،]/g, "")}` : i.period || "—");
        const st = (i) => (i.due <= 0 ? [L("পরিশোধিত", "Paid"), C.greenD, C.gTint, C.gLine] : i.paid > 0 ? [L("আংশিক", "Partial"), "#92400E", "#FEF3C7", "#F2D98A"] : [L("বকেয়া", "Due"), C.red, "#FEF2F2", "#F3C1C1"]);
        const dueRows = rows.filter((i) => i.due > 0), paidRows = rows.filter((i) => i.due <= 0);
        const tot = (k) => rows.reduce((t, i) => t + (i[k] || 0), 0);
        return (<section style={{ marginTop: 14 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <Stat label={L("মোট ধার্য", "Total payable")} value={money(tot("obligation"))} color="#0f172a" fs={17} />
            <Stat label={L("মোট জমা", "Total paid")} value={money(tot("paid"))} color={C.greenD} fs={17} />
            <Stat label={L("মোট বকেয়া", "Total due")} value={money(dueRows.reduce((t, i) => t + i.due, 0))} color={C.red} fs={17} />
          </div>
          <table style={T.table}>
            <thead><tr><th style={th}>#</th><th style={th}>{L("মাস / সময়", "Month / period")}</th><th style={th}>{L("খাত", "Item")}</th><th style={th}>{L("ধার্য", "Payable")}</th><th style={th}>{L("জমা", "Paid")}</th><th style={th}>{L("বকেয়া", "Due")}</th><th style={th}>{L("অবস্থা", "Status")}</th><th style={th}>{L("পরিশোধের তারিখ", "Paid on")}</th></tr></thead>
            <tbody>{rows.map((i, k) => { const [sl, sc, sb, sd] = st(i); const ps = (byInv[String(i._id)] || []).filter((p) => p.type !== "refund"); return <tr key={i._id} style={T.row(k)}><td style={td}>{n(k + 1)}</td><td style={{ ...td, fontWeight: 700 }}>{label(i)}</td><td style={td}>{x(i.title)}</td><td style={td}>{money(i.obligation)}</td><td style={td}>{money(i.paid)}</td><td style={{ ...td, fontWeight: 700, color: i.due > 0 ? C.red : "#0f172a" }}>{money(Math.max(0, i.due))}</td><td style={td}><Pill bg={sb} color={sc} bd={sd}>{sl}</Pill></td><td style={{ ...td, fontSize: 10 }}>{ps.length ? ps.map((p) => date(p.date)).join(", ") : "—"}</td></tr>; })}
              {rows.length === 0 && <tr><td style={td} colSpan={8}>{L("কোনো ফি নেই", "No fees")}</td></tr>}
              {rows.length > 0 && <tr style={T.total}><td style={td} colSpan={3}>{L("সর্বমোট", "Total")}</td><td style={td}>{money(tot("obligation"))}</td><td style={td}>{money(tot("paid"))}</td><td style={{ ...td, color: C.red }}>{money(dueRows.reduce((t, i) => t + i.due, 0))}</td><td style={td} colSpan={2} /></tr>}</tbody>
          </table>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12, fontSize: 11.5 }}>
            <p style={{ border: "1px solid #F3C1C1", borderLeft: `4px solid ${C.red}`, background: "#FEF2F2", borderRadius: "4px 8px 8px 4px", padding: 8, margin: 0, ...EXACT }}><b style={{ color: C.red }}>{L("বকেয়া আছে", "Pending dues")} ({n(dueRows.length)}):</b> {dueRows.length ? dueRows.map((i) => `${label(i)}${i.period ? "" : ` ${x(i.title)}`}`).join(", ") : L("কোনো বকেয়া নেই", "No dues")}</p>
            <p style={{ border: `1px solid ${C.gLine}`, borderLeft: `4px solid ${C.green}`, background: C.gTint, borderRadius: "4px 8px 8px 4px", padding: 8, margin: 0, ...EXACT }}><b style={{ color: C.greenD }}>{L("পরিশোধ হয়েছে", "Paid")} ({n(paidRows.length)}):</b> {paidRows.length ? paidRows.map((i) => `${label(i)}${i.period ? "" : ` ${x(i.title)}`}`).join(", ") : "—"}</p>
          </div>
        </section>);
      })()}
      {pay && <section style={{ marginTop: 14 }}><Sec n={n(1)} mt={0}>{L("পেমেন্ট ইতিহাস", "Payment history")}</Sec>
        <table style={T.table}>
          <thead><tr><th style={th}>#</th><th style={th}>{L("তারিখ", "Date")}</th><th style={th}>{L("ইনভয়েস নং", "Invoice no.")}</th><th style={th}>{L("খাত", "Item")}</th><th style={th}>{L("মাধ্যম", "Method")}</th><th style={th}>{L("টাকা", "Amount")}</th></tr></thead>
          <tbody>{payments.map((p, i) => <tr key={p._id} style={T.row(i)}><td style={td}>{n(i + 1)}</td><td style={td}>{date(p.date)}</td><td style={td}>{p.receiptNo}</td><td style={td}>{p.invoice?.title ? x(p.invoice.title) : ""}{p.invoice?.period ? ` (${p.invoice.period})` : ""}{p.type === "refund" ? ` — ${L("রিফান্ড", "Refund")}` : ""}</td><td style={td}>{p.methodLabel || x(methodLabel[p.method])}</td><td style={{ ...td, fontWeight: 700, color: p.type === "refund" ? C.red : "#0f172a" }}>{p.type === "refund" ? "−" : ""}{money(p.amount)}</td></tr>)}
            {payments.length === 0 && <tr><td style={td} colSpan={6}>{L("কোনো পেমেন্ট নেই", "No payments")}</td></tr>}
            {payments.length > 0 && <tr style={T.total}><td style={{ ...td, textAlign: "right" }} colSpan={5}>{L("মোট জমা", "Total paid")}</td><td style={td}>{money(total)}</td></tr>}
            {due !== undefined && <tr style={{ background: due > 0 ? "#FEF2F2" : C.gTint, fontWeight: 800, ...EXACT }}><td style={{ ...td, textAlign: "right" }} colSpan={5}>{L("বকেয়া ফি", "Balance due")}</td><td style={{ ...td, color: due > 0 ? C.red : C.greenD }}>{money(due)}</td></tr>}</tbody>
        </table></section>}
    </A4Doc>
  );
}
