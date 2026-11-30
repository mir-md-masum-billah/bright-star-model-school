"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import A4Doc from "@/components/A4Doc";
import { api } from "@/components/CrudPage";
import Loader from "@/components/Loader";
import { useLang } from "@/components/LangProvider";
import { useBlankCols } from "@/components/BlankCols";
import { tbl, C, Grade, Banner, Signs, EXACT, HEAD } from "@/components/docKit";

// মেধা তালিকা (১ম, ২য়, ৩য়...) — ফল প্রকাশের পর শ্রেণিভিত্তিক প্রিন্ট। ?class=&section=&exam=&year=
export default function Page() {
  const { x, n, lang } = useLang(); const L = (bn, en) => (lang === "en" ? en : bn);
  const [d, setD] = useState(null); const [err, setErr] = useState(""); const [q, setQ] = useState(null); const bc = useBlankCols();
  useEffect(() => { const sp = new URLSearchParams(location.search); const p = { cls: sp.get("class") || "", section: sp.get("section") || "", exam: sp.get("exam") || "", year: sp.get("year") || "" }; setQ(p);
    api("GET", `/api/results/merit?class=${encodeURIComponent(p.cls)}&section=${encodeURIComponent(p.section)}&exam=${encodeURIComponent(p.exam)}&year=${p.year}`).then((r) => (r.ok ? setD(r.d) : setErr(r.d.error || x("লোড করা যায়নি")))); }, []); // eslint-disable-line
  if (err) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{err}</p>;
  if (!d || !q) return <Loader compact label={x("লোড হচ্ছে...")} />;
  const yr = n(Number(q.year)).replace(/[,،]/g, "");
  const T = tbl({ fs: 11.5 }); const th = T.th, td = { ...T.td, padding: "5px 4px" };
  const medal = (r) => (r.position <= 3 && r.passed ? { display: "inline-grid", placeItems: "center", minWidth: 26, height: 26, borderRadius: "50%", background: C.navy, color: "#fff", fontFamily: HEAD, fontWeight: 800, fontSize: 12, padding: "0 4px", ...EXACT } : { fontWeight: 800, color: C.navy });
  const ord = (p) => (lang === "en" ? `${p}${[, "st", "nd", "rd"][p % 10 > 3 || [11, 12, 13].includes(p % 100) ? 0 : p % 10] || "th"}` : n(p));
  const title = L("মেধা তালিকা", "Merit List");
  return (
    <A4Doc title={title} docTitle={[title, `${L("শ্রেণি", "Class")} ${x(q.cls)}${q.section ? ` ${q.section}` : ""}`, q.exam, q.year].join(" - ")} code={L(`মোট ${n(d.items.length)} জন`, `Total ${d.items.length}`)} back={<><Link href="/admin/results" className="btn-ghost !py-2">{x("← ফলাফল")}</Link>{bc.ui}</>}>
      <div style={{ marginBottom: 10 }}><Banner size={12.5}>{L("শ্রেণি", "Class")}: {x(q.cls)}{q.section ? ` (${q.section})` : ""}   |   {q.exam} — {yr}</Banner></div>
      <table style={T.table}>
        <thead><tr>{[L("মেধাক্রম", "Position"), L("রোল", "Roll"), L("নাম", "Name"), L("আইডি", "ID"), L("মোট নম্বর", "Total"), L("শতকরা", "%"), L("জিপিএ", "GPA"), L("গ্রেড", "Grade"), L("ফল", "Result")].map((h) => <th key={h} style={th}>{h}</th>)}{bc.ths(th)}</tr></thead>
        <tbody>{d.items.map((r, k) => <tr key={r._id} style={{ ...T.row(k), ...(r.position <= 3 && r.passed ? { background: C.gTint } : {}) }}>
          <td style={td}><span style={medal(r)}>{ord(r.position)}</span></td><td style={td}>{n(r.roll)}</td><td style={{ ...td, textAlign: "left", fontWeight: 700, color: C.navy }}>{r.name}{r.section ? ` (${r.section})` : ""}</td><td style={td}>{r.studentId}</td>
          <td style={td}>{n(r.total)} / {n(r.full)}</td><td style={td}>{n(r.percent)}%</td><td style={td}>{n(r.gpa.toFixed(2))}</td><td style={td}><Grade g={r.letter} /></td><td style={{ ...td, fontWeight: 700, color: r.passed ? C.greenD : C.red }}>{r.passed ? L("উত্তীর্ণ", "Pass") : L("অনুত্তীর্ণ", "Fail")}</td>{bc.tds(td)}</tr>)}
          {d.items.length === 0 && <tr><td style={td} colSpan={9}>{L("এই পরীক্ষার কোনো ফল নেই", "No results for this exam")}</td></tr>}</tbody>
      </table>
      <Signs items={[L("ক্লাস টিচার", "Class teacher"), L("প্রধান শিক্ষক", "Head teacher")]} seal={L("মোহর / সিল", "Seal")} mt={40} />
    </A4Doc>
  );
}
