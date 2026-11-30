"use client";
import A4Doc from "./A4Doc";
import { fmtTime } from "./AdmitCardView";
import { useLang } from "@/components/LangProvider";
import { Banner, Sec, Note, Chip, Signs, tbl, C } from "./docKit";

const DAYN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];

// চৌকো ঘরের পরীক্ষার রুটিন-টেবিল (একটি নোটিশের জন্য)
export function ExamTable({ exam }) {
  const { x, n, date: dl } = useLang();
  const T = tbl({ fs: 12 });
  const rows = [...exam.schedule].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const day = (d) => x(DAYN[new Date(d + "T00:00:00Z").getUTCDay()]);
  return (
    <table style={{ ...T.table, marginTop: 8 }}>
      <thead><tr><th style={{ ...T.th, width: 34 }}>#</th><th style={T.th}>{x("তারিখ")}</th><th style={T.th}>{x("বার")}</th><th style={T.th}>{x("বিষয়")}</th><th style={T.th}>{x("সময়")}</th></tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} style={T.row(i)}><td style={T.td}>{n(i + 1)}</td><td style={T.td}>{dl(r.date)}</td><td style={{ ...T.td, color: C.greenD, fontWeight: 600 }}>{day(r.date)}</td><td style={{ ...T.td, fontWeight: 700, color: C.navy }}>{x(r.subject)}</td><td style={T.td}>{fmtTime(r.startTime)} – {fmtTime(r.endTime)}</td></tr>)}</tbody>
    </table>
  );
}

// পরীক্ষার নোটিশ/রুটিনের A4 নথি (পাবলিক পেজ ও অ্যাডমিন — দুই জায়গায়)
export default function ExamNoticeDoc({ exam, school, back }) {
  const { x, money, date: dl, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  return (
    <A4Doc school={school} back={back} title={x("পরীক্ষার নোটিশ ও রুটিন")} docTitle={[L("পরীক্ষার নোটিশ ও রুটিন", "Exam Notice and Routine"), exam.name, `${L("শ্রেণি", "Class")} ${x(exam.class)}${exam.section ? ` ${exam.section}` : ""}`].join(" - ")} code={exam.createdAt ? dl(exam.createdAt.slice(0, 10)) : ""}>
      <Banner size={18} right={exam.session || undefined}>{exam.name}</Banner>
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
        <Chip l={x("শ্রেণি")}>{x(exam.class)}</Chip>
        {exam.section ? <Chip l={x("শাখা")}>{exam.section}</Chip> : <Chip l={x("শাখা")}>{x("সব শাখা")}</Chip>}
      </div>
      <Sec>{L("পরীক্ষার সময়সূচি", "Exam schedule")}</Sec>
      <ExamTable exam={exam} />
      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {exam.fee > 0 && <Note tone="g" title={x("পরীক্ষার ফি")}><b>{money(exam.fee)}</b> — {L("শিক্ষার্থীর অ্যাকাউন্টে লগইন করে অনলাইনে পরিশোধ করা যাবে। ফি অনুমোদনের পর প্রবেশপত্র পাওয়া যাবে।", "pay online by logging in to the student account. The admit card is available once the fee is approved.")}</Note>}
        {exam.instructions && <Note tone="b" title={x("নির্দেশনা")}><span style={{ whiteSpace: "pre-line" }}>{exam.instructions}</span></Note>}
      </div>
      <Signs items={[x("প্রধান শিক্ষকের স্বাক্ষর")]} seal={L("মোহর / সিল", "Seal")} mt={56} />
    </A4Doc>
  );
}

// সব শ্রেণির পরীক্ষার রুটিন একসাথে — একটি নথিতে শ্রেণি ধরে সাজানো
export function AllExamsDoc({ exams, school, back }) {
  const { x, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  return (
    <A4Doc school={school} back={back} title={x("সব শ্রেণির পরীক্ষার রুটিন")} docTitle={x("সব শ্রেণির পরীক্ষার রুটিন")} code="">
      {exams.map((e) => (
        <section key={e._id} style={{ marginBottom: 18, breakInside: "avoid" }}>
          <Banner size={13.5} right={e.session || undefined}>{e.name} · {x("শ্রেণি")}: {x(e.class)}{e.section ? ` (${e.section})` : ` · ${x("সব শাখা")}`}</Banner>
          <ExamTable exam={e} />
        </section>
      ))}
      <Signs items={[x("প্রধান শিক্ষকের স্বাক্ষর")]} seal={L("মোহর / সিল", "Seal")} mt={36} />
    </A4Doc>
  );
}
