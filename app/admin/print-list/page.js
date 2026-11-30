"use client";
import { useEffect, useState } from "react";
import A4Doc from "@/components/A4Doc";
import Loader from "@/components/Loader";
import { useLang } from "@/components/LangProvider";
import { useBlankCols } from "@/components/BlankCols";
import { tbl, C } from "@/components/docKit";

// সাধারণ তালিকা প্রিন্ট (লোগো-ঠিকানাসহ A4): যেকোনো পেজের "তালিকা প্রিন্ট" বাটন এটি ব্যবহার করে
export default function Page() {
  const { x, n, lang } = useLang(); const [d, setD] = useState(undefined); const bc = useBlankCols();
  useEffect(() => { try { setD(JSON.parse(sessionStorage.getItem("printList") || "null")); } catch { setD(null); } }, []);
  if (d === undefined) return <Loader compact label={x("লোড হচ্ছে...")} />;
  if (!d) return <p className="rounded-lg bg-amber-50 p-4 text-amber-900">{x("প্রিন্ট করার মতো তালিকা পাওয়া যায়নি")}</p>;
  const T = tbl({ dense: true }); const th = T.th, td = T.td;
  return (
    <A4Doc back={bc.ui} title={d.title} docTitle={d.title} code={lang === "en" ? `Total ${d.total}` : `মোট ${n(d.total)} টি`}>
      {d.sub && <p style={{ textAlign: "center", fontSize: 12, fontWeight: 600, color: C.navy, marginBottom: 8 }}>{d.sub}</p>}
      <table style={T.table}>
        <thead><tr><th style={{ ...th, width: 26 }}>#</th>{d.head.map((h) => <th key={h} style={th}>{h}</th>)}{bc.ths(th)}</tr></thead>
        <tbody>{d.rows.map((r, i) => <tr key={i} style={T.row(i)}><td style={td}>{n(i + 1)}</td>{r.map((c, j) => <td key={j} style={{ ...td, textAlign: j === 0 ? "left" : "center", fontWeight: j === 0 ? 700 : 400, color: j === 0 ? C.navy : undefined }}>{c}</td>)}{bc.tds(td)}</tr>)}</tbody>
      </table>
    </A4Doc>
  );
}
