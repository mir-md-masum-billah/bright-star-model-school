"use client";
import { useEffect, useState } from "react";
import { api } from "./CrudPage";
import A4Doc from "./A4Doc";
import { Fld, Sec, Banner, Photo, Signs, Note, tbl, C, EXACT, HEAD } from "./docKit";
import { useLang } from "@/components/LangProvider";
import Loader from "@/components/Loader";
import Icon from "./Icon";
import { docName, studentTag } from "@/lib/docname";

export const fmtTime = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${ap}`; };

export default function AdmitCardView({ id }) {
  const { x, n, date, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  const [d, setD] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { api("GET", `/api/admit-cards/${id}`).then((r) => (r.ok ? setD(r.d) : setErr(r.d.error || x("অ্যাডমিট কার্ড পাওয়া যায়নি")))); }, [id]);
  if (err) return <div className="card mx-auto max-w-md text-center"><span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-600"><Icon name="warn" className="h-7 w-7" strokeWidth={1.6} /></span><p role="alert" className="text-red-700">{err}</p></div>;
  if (!d) return <Loader compact label={x("লোড হচ্ছে...")} />;
  const { card, exam, student: s } = d;
  const T = tbl(); const sched = [...exam.schedule].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  return (
    <A4Doc onePage title={L("প্রবেশপত্র", "Admit Card")} docTitle={docName([studentTag(s, { x, n, lang }), L("প্রবেশপত্র", "Admit Card"), exam.name])} code={card.admitNo}>
      <Banner size={18} right={exam.session || undefined}>{exam.name}</Banner>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 122px", gap: 16, marginTop: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 14px", alignContent: "start" }}>
          <Fld l={L("শিক্ষার্থীর নাম", "Student name")} span>{s.name}</Fld>
          <Fld l={L("আইডি", "Student ID")}>{s.studentId}</Fld><Fld l={L("রোল নম্বর", "Roll")}>{n(card.roll ?? s.roll)}</Fld>
          <Fld l={L("শ্রেণি", "Class")}>{x(card.class || s.class)}</Fld><Fld l={L("শাখা", "Section")}>{card.section || s.section}</Fld>
        </div>
        <div>
          <Photo src={s.photo} w={122} h={146} label={L("ছবি", "Photo")} />
        </div>
      </div>
      <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: C.gTint, border: `1px solid ${C.gLine}`, borderRadius: 10, padding: "6px 14px", ...EXACT }}>
        <span style={{ fontSize: 11, color: C.greenD, fontWeight: 700 }}>{L("প্রবেশপত্র নং", "Admit No")}</span>
        <span style={{ fontFamily: HEAD, fontSize: 18, fontWeight: 800, color: C.navy, letterSpacing: ".06em" }}>{card.admitNo || "—"}</span>
      </div>

      <Sec>{L("পরীক্ষার সূচি", "Exam schedule")}</Sec>
      <table style={T.table}>
        <thead><tr><th style={{ ...T.th, width: 34 }}>#</th><th style={T.th}>{L("তারিখ", "Date")}</th><th style={T.th}>{L("বিষয়", "Subject")}</th><th style={T.th}>{L("সময়", "Time")}</th></tr></thead>
        <tbody>{sched.map((r, i) => <tr key={i} style={T.row(i)}><td style={T.td}>{n(i + 1)}</td><td style={T.td}>{date(r.date)}</td><td style={{ ...T.td, fontWeight: 700, color: C.navy }}>{x(r.subject)}</td><td style={T.td}>{fmtTime(r.startTime)} – {fmtTime(r.endTime)}</td></tr>)}</tbody>
      </table>

      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {exam.instructions && <Note title={L("নির্দেশনা", "Instructions")} tone="b"><span style={{ whiteSpace: "pre-line" }}>{exam.instructions}</span></Note>}
        <Note tone="g">
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5, color: "#334155", listStyle: "disc" }}><li>{L("প্রবেশপত্র ছাড়া পরীক্ষার হলে প্রবেশ করা যাবে না।", "Entry to the exam hall is not allowed without the admit card.")}</li><li>{L("পরীক্ষা শুরুর অন্তত ১৫ মিনিট আগে উপস্থিত হতে হবে।", "Please arrive at least 15 minutes before the exam starts.")}</li></ul>
        </Note>
      </div>
      <Signs items={[L("শ্রেণি শিক্ষকের স্বাক্ষর", "Class teacher signature"), L("প্রধান শিক্ষকের স্বাক্ষর", "Head teacher signature")]} seal={L("মোহর / সিল", "Seal")} mt={40} />
    </A4Doc>
  );
}
