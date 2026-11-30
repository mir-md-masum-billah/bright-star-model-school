"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import A4Doc from "@/components/A4Doc";
import { Fld, Sec, Photo, Chip, Stat, Pill, tbl, C, EXACT, HEAD } from "@/components/docKit";
import { api } from "@/components/CrudPage";
import Loader from "@/components/Loader";
import { useLang } from "@/components/LangProvider";
import { roleLabel } from "@/lib/rbac";
import { DAYS } from "@/lib/routine-days";

// শিক্ষক/স্টাফ প্রোফাইল A4 প্রিন্ট (ভাষা অনুযায়ী)
export default function Page({ params }) {
  const { id } = use(params); const { x, n, money, date, lang } = useLang(); const L = (bn, en) => (lang === "en" ? en : bn);
  const [d, setD] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { api("GET", `/api/staff/${id}/profile`).then((r) => (r.ok ? setD(r.d) : setErr(r.d.error || x("লোড করা যায়নি")))); }, [id]); // eslint-disable-line
  if (err) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{err}</p>;
  if (!d) return <Loader compact label={x("লোড হচ্ছে...")} />;
  const t = d.staff, a = d.attendance, T = tbl({ fs: 11 }), th = T.th, td = T.td;
  const grid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px 14px" };
  return (
    <A4Doc title={L("শিক্ষক / স্টাফ প্রোফাইল", "Teacher / Staff Profile")} docTitle={`${t.name} - ${t.userId} - ${L("শিক্ষক প্রোফাইল", "Staff Profile")}`} code={t.userId} back={<Link href={`/admin/staff/${id}`} className="btn-ghost !py-2">{x("← প্রোফাইল")}</Link>}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 112px", gap: 16, alignItems: "stretch", background: `linear-gradient(135deg,${C.tint},#fff)`, border: `1px solid ${C.line}`, borderRadius: 14, padding: 12, ...EXACT }}>
        <div>
          <p style={{ fontSize: 9.5, color: C.mute, margin: 0 }}>{L("নাম", "Name")}</p>
          <p style={{ fontFamily: HEAD, fontSize: 22, fontWeight: 800, color: C.navy, margin: "0 0 9px", lineHeight: 1.3 }}>{t.name || "—"}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}><Chip l={L("আইডি", "ID")}>{t.userId}</Chip><Chip l={L("পদ", "Role")}>{x(roleLabel[t.role])}</Chip>{t.designation && <Chip l={L("পদবি", "Designation")}>{t.designation}</Chip>}</div>
        </div>
        <Photo src={t.photo} w={112} h={134} label={L("ছবি", "Photo")} />
      </div>
      <Sec n={n(1)}>{L("পরিচিতি", "Details")}</Sec>
      <div style={grid}>
        <Fld l={L("পদবি", "Designation")}>{t.designation}</Fld><Fld l={L("বিভাগ", "Department")}>{t.department}</Fld><Fld l={L("বিষয়", "Subject")}>{t.subject}</Fld><Fld l={L("মোবাইল", "Phone")}>{t.phone}</Fld>
        <Fld l={L("যোগদান", "Joining date")}>{t.joiningDate && date(t.joiningDate)}</Fld>{t.salary !== undefined && <Fld l={L("মাসিক বেতন", "Monthly salary")}>{money(t.salary || 0)}</Fld>}
      </div>
      <Sec n={n(2)}>{L("নিয়োগ", "Assignments")}</Sec>
      <p style={{ fontSize: 12, background: C.tint, borderLeft: `3px solid ${C.green}`, borderRadius: "0 6px 6px 0", padding: "5px 10px", margin: 0, ...EXACT }}>{d.assignments.length ? d.assignments.map((q) => q.kind === "class" ? `${L("ক্লাস টিচার", "Class teacher")}: ${x(q.class)}${q.section ? ` (${q.section})` : ""}` : `${x(q.class)}${q.section ? ` (${q.section})` : ""} — ${q.subject ? x(q.subject) : ""}`).join("  |  ") : "—"}</p>
      <Sec n={n(3)}>{L("হাজিরা (এ বছর)", "Attendance (this year)")}</Sec>
      <div style={{ display: "flex", gap: 8 }}>
        <Stat label={L("উপস্থিত", "Present")} value={n(a.year.present + a.year.late)} color={C.greenD} fs={18} />
        <Stat label={L("অনুপস্থিত", "Absent")} value={n(a.year.absent)} color={a.year.absent ? C.red : C.navy} fs={18} />
        <Stat label={L("ছুটি", "Leave")} value={n(a.year.leave)} color={C.amber} fs={18} />
        <Stat label={L("হার", "Rate")} value={a.year.pct === null ? "—" : n(a.year.pct) + "%"} fs={18} />
      </div>
      <Sec n={n(4)}>{L("সাপ্তাহিক রুটিন", "Weekly routine")}</Sec>
      <table style={T.table}><thead><tr><th style={th}>{L("দিন", "Day")}</th><th style={th}>{L("সময়", "Time")}</th><th style={th}>{L("শ্রেণি", "Class")}</th><th style={th}>{L("বিষয়", "Subject")}</th></tr></thead>
        <tbody>{d.routine.map((r, i) => <tr key={i} style={T.row(i)}><td style={td}>{x(DAYS[r.day])}</td><td style={td}>{r.startTime}–{r.endTime}</td><td style={td}>{x(r.class)}{r.section ? ` (${r.section})` : ""}</td><td style={td}>{x(r.subject)}</td></tr>)}{d.routine.length === 0 && <tr><td style={td} colSpan={4}>—</td></tr>}</tbody></table>
    </A4Doc>
  );
}
