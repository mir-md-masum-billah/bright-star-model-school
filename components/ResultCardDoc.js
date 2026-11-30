"use client";
import A4Doc from "./A4Doc";
import { useLang } from "./LangProvider";
import { summarize } from "@/lib/grades";
import { docName, studentTag } from "@/lib/docname";
import { Fld, Banner, Photo, Signs, Stat, Grade, C, EXACT, HEAD, tbl } from "./docKit";

const SCALE = [["৮০–১০০", "80–100", "A+", "5.00"], ["৭০–৭৯", "70–79", "A", "4.00"], ["৬০–৬৯", "60–69", "A-", "3.50"], ["৫০–৫৯", "50–59", "B", "3.00"], ["৪০–৪৯", "40–49", "C", "2.00"], ["৩৩–৩৯", "33–39", "D", "1.00"], ["০–৩২", "0–32", "F", "0.00"]];
const GREEN = C.navy, GOLD = C.green, GOLD_D = C.greenD, RED = C.red;

// অনুপ্রেরণার কিছু ভালো কথা (বাংলা, English)
const QUOTES = [
  ["শিক্ষা হলো সেই আলো, যা জীবনের পথ আলোকিত করে।", "Education is the light that illuminates the path of life."],
  ["আজকের পরিশ্রমই আগামী দিনের সাফল্যের ভিত্তি।", "Today's effort is the foundation of tomorrow's success."],
  ["স্বপ্ন দেখো, পরিশ্রম করো — সাফল্য একদিন ধরা দেবেই।", "Dream, work hard — success will come to you one day."],
  ["প্রতিটি ছোট অগ্রগতিই একটি বড় বিজয়ের সূচনা।", "Every small step forward is the beginning of a great victory."],
  ["ব্যর্থতা শেষ নয়, নতুন করে শেখার সুযোগ।", "Failure is not the end — it is a chance to learn again."],
  ["নিয়মিত উপস্থিতি আর অধ্যবসায়ই সাফল্যের চাবিকাঠি।", "Regular attendance and perseverance are the keys to success."],
  ["নিজের উপর বিশ্বাস রাখো — তুমি পারবে।", "Believe in yourself — you can do it."],
  ["জ্ঞানই শক্তি; আলোকিত মানুষই আগামীর দেশ গড়ে।", "Knowledge is power; enlightened people build the nation of tomorrow."],
];
const hash = (s) => [...String(s || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// মার্কশিট (রেজাল্ট কার্ড) — ঠিক এক A4 পাতায়: শিক্ষার্থীর তথ্য, বিষয়ভিত্তিক নম্বর-গ্রেড-পয়েন্ট, মোট/জিপিএ/মেধাক্রম,
// ওই বছরের হাজিরা (উপস্থিত/অনুপস্থিত/ছুটি, শতকরা), মন্তব্য ও অনুপ্রেরণামূলক কথা, উত্তীর্ণ/অনুত্তীর্ণ সিল ও স্বাক্ষর
export default function ResultCardDoc({ data, back, multi = false }) {
  const { x, n, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  const { student: s, exam, year, rows, position, classSize, finalized, attendance: at } = data;
  const sm = summarize(rows);
  const f2 = (v) => n(Number(v).toFixed(2)), f1 = (v) => n(Math.round(v * 10) / 10);
  const ok = sm.passed, tone = ok ? GREEN : RED, dense = sm.subs.length > 9;
  const T = tbl({ dense, fs: dense ? 11 : 12 });
  const th = { ...T.th, fontSize: 10.5 }, td = { ...T.td, padding: dense ? "3px 5px" : "5px 6px" };
  const remark = !ok ? L("আরও মনোযোগ ও অনুশীলন প্রয়োজন।", "Needs more attention and practice.") : sm.gpa >= 5 ? L("অসাধারণ ফলাফল! এই ধারা বজায় রাখো।", "Outstanding result! Keep it up.") : sm.gpa >= 4 ? L("চমৎকার ফলাফল — অভিনন্দন।", "Excellent result — congratulations.") : sm.gpa >= 3 ? L("ভালো ফলাফল; আরও উন্নতির সুযোগ আছে।", "Good result; there is room to improve.") : L("উত্তীর্ণ — আরও যত্ন নিলে ফল আরও ভালো হবে।", "Passed — more effort will improve the result.");
  const attRemark = !at || at.presentPct === null ? "" : at.presentPct >= 90 ? L("উপস্থিতি প্রশংসনীয়।", "Commendable attendance.") : at.presentPct >= 75 ? L("উপস্থিতি সন্তোষজনক।", "Satisfactory attendance.") : L("নিয়মিত উপস্থিতি জরুরি।", "Regular attendance is needed.");
  const q1 = QUOTES[!ok ? 4 : sm.gpa >= 5 ? 2 : sm.gpa >= 4 ? 3 : 1], q2 = QUOTES[(hash(s.studentId) + year) % QUOTES.length];
  const donut = at?.presentPct ?? 0;
  const chip = (label, val, color = "#0f172a") => <div style={{ textAlign: "center", flex: 1, borderLeft: `1px solid ${C.line}`, padding: "0 4px" }}><p style={{ fontSize: 9, color: C.mute, margin: 0 }}>{label}</p><p style={{ fontSize: 15, fontWeight: 800, color, margin: 0, lineHeight: 1.25 }}>{val}</p></div>;
  const title = L("একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট", "Academic Transcript / Marksheet");
  const yearTxt = n(year).replace(/[,،]/g, "");
  return (
    <A4Doc back={back} multi={multi} onePage luxury title={title} docTitle={docName([studentTag(s, { x, n, lang }), L("রেজাল্ট কার্ড", "Result Card"), exam, year])} code={s.studentId} footerNote={finalized === false ? L("প্রাথমিক ফল — চূড়ান্ত প্রকাশের আগে পরিবর্তন হতে পারে", "Provisional — may change before final publication") : L("কম্পিউটারে তৈরি নথি — স্বাক্ষর ছাড়া অসম্পূর্ণ", "Computer-generated — incomplete without signatures")}>
      <Banner size={17} right={`${L("শিক্ষাবর্ষ", "Academic year")} ${yearTxt}`}>{exam}</Banner>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 92px", gap: 14, marginTop: 10, border: `1px solid ${C.line}`, borderRadius: 12, padding: 9, background: "rgba(255,255,255,.8)", ...EXACT }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "5px 10px", alignContent: "start" }}>
          <Fld dense span l={L("শিক্ষার্থীর নাম", "Student name")}>{s.name}</Fld><Fld dense l={L("আইডি", "ID")}>{s.studentId}</Fld>
          <Fld dense l={L("শ্রেণি", "Class")}>{x(s.class)}</Fld><Fld dense l={L("শাখা", "Section")}>{s.section}</Fld><Fld dense l={L("রোল", "Roll")}>{n(s.roll)}</Fld>
          <Fld dense span l={L("পিতার নাম", "Father's name")}>{s.fatherName}</Fld><Fld dense l={L("সেশন", "Session")}>{s.session}</Fld>
          <Fld dense span l={L("মাতার নাম", "Mother's name")}>{s.motherName}</Fld><Fld dense l={L("মেধাক্রম", "Position")}>{position ? `${n(position)}${classSize ? ` / ${n(classSize)}` : ""}` : ""}</Fld>
        </div>
        <Photo src={s.photo} w={92} h={112} label={L("ছবি", "Photo")} />
      </div>

      <table style={{ ...T.table, marginTop: 10 }}>
        <thead><tr><th style={{ ...th, width: 28 }}>#</th><th style={{ ...th, textAlign: "left" }}>{L("বিষয়", "Subject")}</th><th style={th}>{L("পূর্ণমান", "Full")}</th><th style={th}>{L("প্রাপ্ত নম্বর", "Obtained")}</th>{!dense && <th style={{ ...th, width: 84 }}>{L("শতকরা", "%")}</th>}<th style={th}>{L("গ্রেড", "Grade")}</th><th style={th}>{L("পয়েন্ট", "GP")}</th></tr></thead>
        <tbody>{sm.subs.map((r, i) => { const p = r.full ? Math.min(100, (r.marks / r.full) * 100) : 0, bad = r.g === "F"; return (
          <tr key={r.subject} style={T.row(i)}>
            <td style={td}>{n(i + 1)}</td><td style={{ ...td, textAlign: "left", fontWeight: 700 }}>{x(r.subject)}</td><td style={td}>{n(r.full)}</td>
            <td style={{ ...td, fontWeight: 800, color: bad ? RED : "#0f172a" }}>{n(r.marks)}</td>
            {!dense && <td style={td}><div style={{ height: 5, borderRadius: 3, background: C.tint2, overflow: "hidden", ...EXACT }}><div style={{ width: `${p}%`, height: "100%", background: bad ? RED : GOLD, ...EXACT }} /></div><span style={{ fontSize: 9, color: C.mute }}>{f1(p)}%</span></td>}
            <td style={td}><Grade g={r.g} /></td><td style={td}>{f2(r.gp)}</td>
          </tr>); })}
          <tr style={T.total}><td style={td} /><td style={{ ...td, textAlign: "left" }}>{L("সর্বমোট", "Total")}</td><td style={td}>{n(sm.full)}</td><td style={{ ...td, color: GREEN }}>{n(sm.total)}</td>{!dense && <td style={td}>{f1(sm.percent)}%</td>}<td style={td}><Grade g={sm.letter} /></td><td style={td}>{f2(sm.gpa)}</td></tr>
        </tbody>
      </table>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <Stat label={L("মোট নম্বর", "Total marks")} value={n(sm.total)} sub={`/ ${n(sm.full)}`} />
        <Stat label={L("শতকরা", "Percentage")} value={`${f1(sm.percent)}%`} />
        <Stat label={L("জিপিএ", "GPA")} value={f2(sm.gpa)} color={tone} sub={L("৫.০০ এর মধ্যে", "out of 5.00")} />
        <Stat label={L("লেটার গ্রেড", "Letter grade")} value={sm.letter} color={tone} />
        {position && <Stat label={L("মেধাক্রম", "Position")} value={n(position)} sub={classSize ? L(`${n(classSize)} জনের মধ্যে`, `of ${classSize}`) : undefined} />}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10, padding: "7px 12px", borderRadius: 12, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.85)", ...EXACT }}>
        <div style={{ position: "relative", width: 62, height: 62, flexShrink: 0, borderRadius: "50%", background: at?.presentPct == null ? C.tint2 : `conic-gradient(${GOLD} 0 ${donut}%, ${RED} ${donut}% 100%)`, ...EXACT }}>
          <div style={{ position: "absolute", inset: 7, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", textAlign: "center" }}><div><p style={{ fontSize: 13, fontWeight: 800, color: GREEN, margin: 0, lineHeight: 1 }}>{at?.presentPct == null ? "—" : `${f1(at.presentPct)}%`}</p><p style={{ fontSize: 7.5, color: C.mute, margin: 0 }}>{L("উপস্থিত", "Present")}</p></div></div>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 11, fontWeight: 800, color: GREEN, margin: "0 0 3px" }}>{L(`${yearTxt} সালের হাজিরা`, `Attendance — ${year}`)}{attRemark && <span style={{ fontWeight: 500, color: "#475569" }}> · {attRemark}</span>}</p>
          {at && at.recorded > 0 ? (
            <div style={{ display: "flex", alignItems: "stretch" }}>
              {chip(L("মোট কর্মদিবস", "School days"), n(at.recorded))}{chip(L("উপস্থিত দিন", "Days present"), n(at.present), GOLD_D)}{chip(L("অনুপস্থিত দিন", "Days absent"), n(at.absent), at.absent ? RED : "#0f172a")}{chip(L("ছুটির দিন", "Days on leave"), n(at.leave), C.amber)}{chip(L("উপস্থিতি %", "Present %"), at.presentPct == null ? "—" : `${f1(at.presentPct)}%`, GOLD_D)}{chip(L("অনুপস্থিতি %", "Absent %"), at.absentPct == null ? "—" : `${f1(at.absentPct)}%`, at.absent ? RED : "#0f172a")}
            </div>
          ) : <p style={{ fontSize: 11, color: C.mute, margin: 0 }}>{L("এই বছরের হাজিরার তথ্য নেই।", "No attendance data for this year.")}</p>}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, marginTop: 10, padding: "7px 14px", borderRadius: 12, border: `1px solid ${ok ? C.gLine : "#F3C1C1"}`, borderLeft: `5px solid ${tone === GREEN ? GOLD : RED}`, background: ok ? C.gTint : "#FEF2F2", ...EXACT }}>
        <div style={{ minWidth: 0 }}><p style={{ fontSize: 9.5, color: C.mute, margin: 0 }}>{L("মন্তব্য", "Remarks")}</p><p style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a", margin: 0 }}>{remark}</p>
          <p style={{ fontSize: 11.5, fontStyle: "italic", color: GOLD_D, margin: "3px 0 0" }}>“{L(q1[0], q1[1])}”</p></div>
        <div style={{ border: `3px double ${ok ? GOLD : RED}`, color: ok ? GOLD_D : RED, borderRadius: 8, padding: "3px 16px", fontFamily: HEAD, fontSize: 16, fontWeight: 800, transform: "rotate(-4deg)", letterSpacing: 1, whiteSpace: "nowrap", flexShrink: 0, background: "#fff", ...EXACT }}>{ok ? L("উত্তীর্ণ", "PASSED") : L("অনুত্তীর্ণ", "FAILED")}</div>
      </div>

      <table style={{ borderCollapse: "collapse", marginTop: 9, fontSize: 9.5, width: "100%", background: "rgba(255,255,255,.8)", ...EXACT }}>
        <thead><tr><th style={{ ...th, background: C.tint2, color: GREEN, border: `1px solid ${C.line}`, textAlign: "left", padding: "3px 5px" }}>{L("নম্বর", "Marks")}</th>{SCALE.map((r) => <th key={r[2]} style={{ ...th, background: C.tint2, color: GREEN, border: `1px solid ${C.line}`, padding: "3px 4px" }}>{L(r[0], r[1])}</th>)}</tr></thead>
        <tbody><tr><td style={{ padding: "2px 5px", border: `1px solid ${C.line}`, textAlign: "left" }}>{L("গ্রেড", "Grade")}</td>{SCALE.map((r) => <td key={r[2]} style={{ padding: "2px 4px", border: `1px solid ${C.line}`, textAlign: "center" }}><Grade g={r[2]} /></td>)}</tr><tr><td style={{ padding: "2px 5px", border: `1px solid ${C.line}`, textAlign: "left" }}>{L("পয়েন্ট", "Point")}</td>{SCALE.map((r) => <td key={r[2]} style={{ padding: "2px 4px", border: `1px solid ${C.line}`, textAlign: "center" }}>{L(r[3].replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]), r[3])}</td>)}</tr></tbody>
      </table>

      <p style={{ textAlign: "center", fontSize: 11, fontStyle: "italic", color: GOLD_D, margin: "8px 0 0" }}>✦ {L(q2[0], q2[1])} ✦</p>

      <Signs items={[L("অভিভাবকের স্বাক্ষর", "Guardian"), L("ক্লাস টিচার", "Class teacher"), L("প্রধান শিক্ষক", "Head teacher")]} seal={L("মোহর / সিল", "Seal")} sealAt={2} sealSize={54} mt={14} />
    </A4Doc>
  );
}
