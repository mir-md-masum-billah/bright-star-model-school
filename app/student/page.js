"use client";
import { gradeOf, summarize } from "@/lib/grades";
import { useEffect, useState } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import PasswordDialog from "@/components/PasswordDialog";
import useSchool from "@/hooks/useSchool";
import { smallLogo } from "@/lib/logo";
import Icon from "@/components/Icon";
import Loader from "@/components/Loader";
import LanguageSwitch from "@/components/LanguageSwitch";
import ThemeToggle from "@/components/ThemeToggle";
import { Overlay, TabBar, SheetHead, Row } from "@/components/app/Chrome";
import { LangRow, ThemeRow } from "@/components/app/Prefs";
import { useLang } from "@/components/LangProvider";
import { school } from "@/lib/school";
import { schoolEn, num, moneyL, dateL, monthName } from "@/lib/translations";
import { confirmBox } from "@/components/Dialog";
import { printUrl } from "@/lib/print";
import StudentPay from "@/components/StudentPay";
import StudentExams from "@/components/StudentExams";
import RoutineSheet from "@/components/RoutineSheet";
import PrintChooser from "@/components/PrintChooser";
import AttendanceCalendar from "@/components/AttendanceCalendar";
import { StatTile, SectionTitle, EmptyState } from "@/components/PageKit";

const Title = ({ children }) => <div className="px-4 pt-4"><SectionTitle>{children}</SectionTitle></div>;
const TAB_ICON = { home: "home", att: "check", fee: "wallet", res: "trend", lv: "calendar", not: "megaphone", exam: "clipboard", rt: "clock" };
const LV_TONE = { pending: "bg-amber-100 text-amber-800", approved: "bg-leaf-light text-leaf-deep", rejected: "bg-red-100 text-red-700", cancelled: "bg-slate-100 text-slate-600" };

export default function StudentPortal() {
  const { lang, t: all } = useLang(); const t = all.student;
  const bn = (n) => num(n, lang), money = (n) => moneyL(n, lang), bnDate = (s) => dateL(s, lang), mo = (i) => monthName(i, lang);
  const label = t.status, methodLabel = t.methods;
  const { x } = useLang(); const tabs = [...Object.entries(t.tabs), ["exam", x("পরীক্ষা")], ["rt", x("ক্লাস রুটিন")]];
  const [cal, setCal] = useState(false); const [chooser, setChooser] = useState(null); const [pend, setPend] = useState({}); const [preInv, setPreInv] = useState(null); const [routine, setRoutine] = useState(null); const [rk, setRk] = useState(0);
  const schoolName = lang === "en" ? schoolEn.name : school.name;
  const [leaves, setLeaves] = useState(null); const [lf, setLf] = useState({}); const [lErr, setLErr] = useState(""); const [lBusy, setLBusy] = useState(false); const [d, setD] = useState(null); const [err, setErr] = useState(""); const [tab, setTab] = useState("home");
  const load = () => { setErr(""); fetch("/api/student/me").then(async (r) => { if (r.status === 401) { location.href = "/login"; return; } const j = await r.json(); r.ok ? setD(j) : setErr(j.error || t.errLoad); }).catch(() => setErr(t.errNet)); };
  useEffect(load, []);
  const loadLeaves = () => fetch("/api/leaves?limit=50").then((r) => r.json()).then((j) => setLeaves(j.items || [])).catch(() => setLeaves([]));
  // নোটিফিকেশন সংখ্যা: বকেয়া ফি, পরীক্ষার ফি, অপেক্ষমাণ ছুটি — ট্যাব বাটনের পাশে
  useEffect(() => { let dead = false; const ld = () => fetch("/api/pending").then((r) => (r.ok ? r.json() : {})).then((j) => { if (!dead) setPend(j || {}); }).catch(() => {}); ld(); const t = setInterval(ld, 60000); return () => { dead = true; clearInterval(t); }; }, [tab]);
  useEffect(() => { if (tab === "lv") loadLeaves(); if (tab === "rt" && !routine) fetch("/api/student/routine").then((r) => r.json()).then(setRoutine).catch(() => setRoutine({ items: [] })); }, [tab]);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  async function applyLeave(e) { e.preventDefault(); setLBusy(true); setLErr(""); const r = await fetch("/api/leaves", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from: lf.from || today, to: lf.to || lf.from || today, reason: lf.reason }) }); const j = await r.json(); setLBusy(false); if (!r.ok) return setLErr(j.error || t.errGeneric); setLf({}); e.target.reset(); loadLeaves(); }
  async function cancelLeave(id) { if (!(await confirmBox(t.confirmCancel, { danger: true }))) return; const r = await fetch("/api/leaves/" + id, { method: "DELETE" }); if (r.ok) loadLeaves(); }
  const liveSchool = useSchool(); const [menu, setMenu] = useState(null);
  if (err) return <div className="grid min-h-screen place-items-center bg-mist p-6"><div className="card w-full max-w-md text-center"><span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-600"><Icon name="warn" className="h-7 w-7" strokeWidth={1.6} /></span><p role="alert" className="mb-4 text-red-700">{err}</p><button className="btn-primary" onClick={load}>{t.retry}</button></div></div>;
  if (!d) return <Loader full name={schoolName} label={t.loading} />;
  const { student: s, attendance: att, invoices, payments, results, notices } = d;

  // হারে ছুটি ও হলিডে ধরা হয় না; অচিহ্নিত দিনের রেকর্ডই নেই
  const counted = att.filter((a) => ["present", "late", "absent"].includes(a.status));
  const pres = counted.filter((a) => a.status !== "absent").length;
  const pct = counted.length ? Math.round((pres / counted.length) * 100) : null;
  const byMonth = {};
  att.forEach((a) => { const k = a.date.slice(0, 7); (byMonth[k] ||= { present: 0, absent: 0, late: 0, leave: 0, holiday: 0 })[a.status]++; });
  const totalDue = invoices.reduce((t, i) => t + Math.max(0, i.due), 0), totalPaid = invoices.reduce((t, i) => t + i.paid, 0);
  const groups = {}; results.forEach((r) => { (groups[`${r.exam} — ${r.year}`] ||= []).push(r); });

  return (
    <div className="has-tabbar min-h-screen print:bg-white">
      <header className="appbar print:hidden">
        <div className="appbar-in !max-w-4xl">
          <button type="button" onClick={() => setMenu("opts")} aria-label={all.lang === "en" ? "Options" : "অপশন"} aria-haspopup="dialog" className="icon-btn md:hidden"><Icon name="moreV" className="h-6 w-6" /></button>
          <Link href="/" className="flex min-w-0 flex-1 items-center justify-center gap-2.5 md:justify-start"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white ring-1 ring-brass/50"><img src={smallLogo(liveSchool?.logo)} alt="" width="30" height="34" className="h-[30px] w-[30px] object-contain" /></span><span className="brand-name truncate">{schoolName}</span></Link>
          <div className="hidden items-center gap-1 md:flex"><LanguageSwitch tone="light" className="!h-[44px] !w-[44px] !rounded-ctl !border-0 !bg-transparent" /><ThemeToggle tone="light" className="!grid !h-[44px] !w-[44px] !rounded-ctl !border-0 !bg-transparent" /></div>
          <button type="button" onClick={() => setMenu("nav")} aria-label={all.app.menu} aria-haspopup="dialog" className="icon-btn md:hidden"><Icon name="menu" className="h-6 w-6" /></button>
        </div>
      </header>

      {/* প্রোফাইল কার্ড */}
      <div className="mx-auto max-w-4xl px-4 pt-4 print:hidden">
        <section className="panel flex items-center gap-4 !p-4 sm:!p-5">
          {s.photo ? <img src={s.photo} alt="" className="h-[72px] w-[72px] shrink-0 rounded-full object-cover ring-2 ring-brass/60 ring-offset-2 ring-offset-white sm:h-24 sm:w-24" /> : <div className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full bg-brand font-display text-3xl text-white ring-2 ring-brass/60 ring-offset-2 ring-offset-white sm:h-24 sm:w-24">{s.name[0]}</div>}
          <div className="min-w-0">
            <h1 className="text-xl leading-snug text-ink sm:text-3xl">{s.name}</h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">{t.cls}: {s.class}{s.section ? ` (${s.section})` : ""}, {t.roll}: {bn(s.roll)}</p>
            <p className="text-sm text-slate-600 sm:text-base">{t.id}: <span className="font-semibold text-ink">{s.studentId}</span></p>
          </div>
        </section>
        {/* বড় পর্দায় সব ট্যাব এক সারিতে; মোবাইলে নিচের ট্যাব বার */}
        <nav aria-label={t.portalMenu} className="no-bar mt-5 hidden gap-7 overflow-x-auto border-b md:flex">
          {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined} className={`relative flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-semibold transition ${tab === k ? "text-ink" : "text-slate-500 hover:text-ink"}`}><Icon name={TAB_ICON[k] || "star"} className="h-4 w-4" strokeWidth={1.7} />{l}{pend[k] > 0 && <span aria-label={`${pend[k]}`} className="inline-grid min-w-[20px] place-items-center rounded-full bg-red-600 px-1.5 py-0.5 align-middle text-[11px] font-semibold leading-none text-white">{pend[k] > 99 ? "99+" : pend[k]}</span>}{tab === k && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brass" />}</button>)}
        </nav>
      </div>

      <main className="mx-auto max-w-4xl space-y-5 p-4 sm:py-8 print:max-w-none print:space-y-0 print:p-0">
        {tab === "home" && <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 [&>*:first-child]:col-span-2 sm:[&>*:first-child]:col-span-1">
            <StatTile label={t.attendance} value={pct === null ? "—" : bn(pct) + "%"} icon="check" tone="brand" />
            <StatTile label={t.paid} value={money(totalPaid)} icon="wallet" tone="leaf" valueClass="!text-xl sm:!text-2xl" />
            <StatTile label={t.due} value={money(totalDue)} icon="bars" tone={totalDue > 0 ? "red" : "soft"} valueClass={`!text-xl sm:!text-2xl ${totalDue > 0 ? "!text-red-600" : ""}`} />
          </div>
          <div className="card">
            <SectionTitle>{t.tabs.home}</SectionTitle>
            <div className="grid gap-3 text-sm sm:grid-cols-2">{[[t.father, s.fatherName, "users"], [t.mother, s.motherName, "users"], [t.guardianPhone, s.guardianPhone || s.phone, "phone"], [t.dob, s.dob ? bnDate(s.dob) : s.dob, "calendar"], [t.address, s.address, "pin"], [t.monthlyFee, money(s.monthlyFee), "wallet"]].map(([k, v, ic]) => <div key={k} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-light text-brand"><Icon name={ic} className="h-5 w-5" strokeWidth={1.7} /></span><p className="min-w-0"><span className="block text-xs text-slate-500">{k}</span><span className="break-words font-semibold text-ink">{v || "—"}</span></p></div>)}</div>
          </div>
          <div className="card flex flex-wrap gap-2 print:hidden"><button className="btn-ghost !py-2" onClick={() => printUrl("/student/print?parts=profile")}><Icon name="print" className="h-4 w-4" />{x("আমার প্রোফাইল প্রিন্ট")}</button><button className="btn-ghost !py-2" onClick={() => printUrl("/student/print?parts=pay")}><Icon name="print" className="h-4 w-4" />{x("পেমেন্ট ইতিহাস প্রিন্ট")}</button><button className="btn-ghost !py-2" onClick={() => printUrl("/student/print?parts=fees")}><Icon name="print" className="h-4 w-4" />{x("ফি বিবরণী প্রিন্ট")}</button><button className="btn-ghost !py-2" onClick={() => setChooser({ results: true })}><Icon name="print" className="h-4 w-4" />{x("ফলাফল প্রিন্ট")}</button><button className="btn-primary !py-2" onClick={() => setChooser({ profile: true, pay: true, fees: true, results: true })}><Icon name="print" className="h-4 w-4" />{x("একসাথে প্রিন্ট")}</button><PasswordDialog className="btn-ghost !py-2" /></div>
        </>}

        {tab === "att" && <>
          <div className="card flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="min-w-[10rem] flex-1"><p className="text-sm text-slate-600">{t.rate}</p><p className="font-display text-5xl text-brand-dark">{pct === null ? <span className="text-2xl text-slate-500">{t.noAtt}</span> : bn(pct) + "%"}</p>{pct !== null && <div className="mt-3 h-3 overflow-hidden rounded-full bg-brand-light"><div className="h-full rounded-full bg-brand" style={{ width: pct + "%" }} /></div>}</div>
            <button className="btn-primary !py-2 print:hidden" onClick={() => setCal(true)}><Icon name="calendar" className="h-4 w-4" />{x("হাজিরা ক্যালেন্ডার")}</button>
          </div>
          <div className="card overflow-x-auto !p-0"><table className="w-full min-w-[480px]"><thead><tr>{t.cols.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>{Object.entries(byMonth).sort().reverse().map(([k, m]) => { const tot = m.present + m.late + m.absent; return <tr key={k}><td className="td">{mo(Number(k.slice(5)) - 1)} {bn(k.slice(0, 4)).replace(/,/g, "")}</td><td className="td">{bn(m.present)}</td><td className="td">{bn(m.absent)}</td><td className="td">{bn(m.late)}</td><td className="td">{bn(m.leave)}</td><td className="td font-bold text-brand-dark">{tot ? bn(Math.round(((m.present + m.late) / tot) * 100)) + "%" : "—"}</td></tr>; })}
              {att.length === 0 && <tr><td className="td" colSpan={6}><EmptyState icon="check">{t.noAttRows}</EmptyState></td></tr>}</tbody></table></div>
          <div className="card"><SectionTitle>{t.recent}</SectionTitle><div className="flex flex-wrap gap-2">{att.slice(0, 30).map((a) => <span key={a.date} className={`rounded-full px-3 py-1 text-xs font-semibold ${a.status === "absent" ? "bg-red-100 text-red-700" : a.status === "present" ? "bg-brand-light text-brand" : a.status === "late" ? "bg-amber-100 text-amber-800" : "bg-leaf-light text-ink"}`}>{a.date.slice(5)} · {label[a.status]}</span>)}</div></div>
        </>}

        {tab === "fee" && <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><StatTile label={t.paid} value={money(totalPaid)} icon="wallet" tone="leaf" /><StatTile label={t.totalDue} value={money(totalDue)} icon="bars" tone={totalDue > 0 ? "red" : "soft"} valueClass={totalDue > 0 ? "!text-red-600" : ""} /></div>
          <StudentPay student={s} invoices={invoices} preInvoice={preInv} onDone={() => { load(); setRk((v) => v + 1); }} />
          <div className="card overflow-x-auto !p-0"><Title>{t.feeTitle}</Title><table className="w-full min-w-[480px]"><thead><tr>{t.feeCols.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>{invoices.map((i) => <tr key={i._id}><td className="td">{i.title}{i.period && ` — ${mo(i.month - 1)} ${i.year}`}</td><td className="td">{money(i.obligation)}</td><td className="td">{money(i.paid)}</td><td className={`td font-bold ${i.due > 0 ? "text-red-600" : "text-brand"}`}>{i.due > 0 ? money(i.due) : <span className="chip">{t.settled}</span>}</td></tr>)}
              {invoices.length === 0 && <tr><td className="td" colSpan={4}><EmptyState icon="wallet">{t.noFees}</EmptyState></td></tr>}</tbody></table></div>
          <div className="card overflow-x-auto !p-0"><Title>{t.payTitle}</Title><table className="w-full min-w-[480px]"><thead><tr>{t.payCols.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>{payments.map((p) => <tr key={p._id}><td className="td">{p.date}</td><td className="td"><span className="font-semibold">{p.receiptNo}</span> <button className="ml-2 inline-flex items-center gap-1 rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-semibold text-brand transition hover:bg-brand-soft" onClick={() => printUrl(`/student/receipt/${p._id}`)}><Icon name="print" className="h-3.5 w-3.5" />{x("প্রিন্ট")}</button></td><td className="td">{p.invoice?.title}{p.type === "refund" && ` (${t.refund})`}</td><td className="td">{methodLabel[p.method]}</td><td className="td font-semibold">{p.type === "refund" ? "−" : ""}{money(p.amount)}</td></tr>)}
              {payments.length === 0 && <tr><td className="td" colSpan={5}><EmptyState icon="file">{t.noPay}</EmptyState></td></tr>}</tbody></table></div>
        </>}

        {tab === "exam" && <StudentExams refreshKey={rk} onPay={(id) => { setPreInv(id); setTab("fee"); }} />}
        {tab === "rt" && (routine ? <RoutineSheet items={routine.items} mode="student" heading={`${routine.class}${routine.section ? ` (${routine.section})` : ""} — ${s.name}`} filename={`routine-${s.studentId}`} /> : <Loader compact label={t.loading} />)}

        {tab === "res" && <>{Object.keys(groups).length === 0 && <div className="card"><EmptyState icon="trend">{t.noResults}</EmptyState></div>}
          {Object.keys(groups).length > 1 && <div className="flex flex-wrap gap-2 print:hidden"><button className="btn-primary !py-2" onClick={() => printUrl("/student/print?parts=results")}><Icon name="print" className="h-4 w-4" />{x("সব পরীক্ষার ফলাফল একসাথে প্রিন্ট")}</button><button className="btn-ghost !py-2" onClick={() => setChooser({ results: true })}>{x("বছর/পরীক্ষা বাছাই করে প্রিন্ট")}</button></div>}
          {Object.entries(groups).map(([name, rows]) => { const got = rows.reduce((t, r) => t + r.marks, 0), full = rows.reduce((t, r) => t + r.full, 0); return (
            <div key={name} className="card overflow-x-auto !p-0"><div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand/10 bg-brand-light/60 px-4 py-3"><h2 className="flex items-center gap-2 font-display text-xl text-brand-dark"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white"><Icon name="trend" className="h-5 w-5" strokeWidth={1.7} /></span>{name}</h2><button className="btn-primary !py-1.5 text-sm" onClick={() => printUrl(`/student/result?exam=${encodeURIComponent(rows[0].exam)}&year=${rows[0].year}`)}><Icon name="print" className="h-4 w-4" />{x("রেজাল্ট কার্ড প্রিন্ট")}</button></div><table className="w-full"><thead><tr>{t.resCols.map((h) => <th key={h} className="th">{h}</th>)}<th className="th">{x("গ্রেড")}</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r._id}><td className="td">{r.subject}</td><td className="td">{bn(r.marks)}</td><td className="td">{bn(r.full)}</td><td className={`td font-bold ${gradeOf(r.marks, r.full).g === "F" ? "text-red-600" : "text-brand"}`}>{gradeOf(r.marks, r.full).g}</td></tr>)}<tr className="bg-leaf-light/60 font-bold"><td className="td">{t.total}</td><td className="td">{bn(got)}</td><td className="td">{bn(full)} ({bn(Math.round((got / full) * 100))}%)</td><td className="td">{(() => { const sm = summarize(rows); return `${sm.letter} · GPA ${bn(sm.gpa.toFixed(2))}`; })()}</td></tr></tbody></table></div>); })}</>}

        {tab === "lv" && <>
          <form onSubmit={applyLeave} className="card grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><SectionTitle>{t.newLeave}</SectionTitle></div>
            <div><label className="label">{t.from}</label><input type="date" required min={today} defaultValue={today} className="input" onChange={(e) => setLf({ ...lf, from: e.target.value })} /></div>
            <div><label className="label">{t.to}</label><input type="date" required min={lf.from || today} defaultValue={today} className="input" onChange={(e) => setLf({ ...lf, to: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">{t.reason}</label><textarea required minLength={3} rows={2} className="input" onChange={(e) => setLf({ ...lf, reason: e.target.value })} /></div>
            {lErr && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{lErr}</p>}<button className="btn-primary sm:col-span-2" disabled={lBusy}>{lBusy ? t.wait : t.apply}</button></form>
          <div className="space-y-3">
            {(leaves || []).map((l) => <div key={l._id} className="card flex flex-wrap items-start gap-x-4 gap-y-2 !p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light text-brand"><Icon name="calendar" className="h-5 w-5" strokeWidth={1.7} /></span><div className="min-w-0 flex-1"><p className="font-display text-lg text-brand-dark">{l.from}{l.to !== l.from && ` → ${l.to}`}</p><p className="text-slate-700">{l.reason}</p>{l.decisionNote && <p className="mt-1 text-xs text-slate-500">{l.decisionNote}</p>}</div><div className="flex items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${LV_TONE[l.status] || LV_TONE.cancelled}`}>{t.leaveStatus[l.status]}</span>{l.status === "pending" && <button className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-600 transition hover:bg-red-100" onClick={() => cancelLeave(l._id)}>{t.cancel}</button>}</div></div>)}
            {leaves && leaves.length === 0 && <div className="card"><EmptyState icon="calendar">{t.noLeaves}</EmptyState></div>}
            {!leaves && <div className="card"><Loader compact label={t.loading} /></div>}
          </div>
        </>}

        {tab === "not" && <>{notices.length === 0 && <div className="card"><EmptyState icon="megaphone">{t.noNotices}</EmptyState></div>}
          <ol className="relative space-y-4 border-l-2 border-dashed border-leaf/40 pl-6">{notices.map((n) => <li key={n._id} className="relative"><span className="absolute -left-[2.15rem] top-5 grid h-6 w-6 place-items-center rounded-full bg-leaf text-white ring-4 ring-mist"><Icon name="star" className="h-3 w-3" strokeWidth={2} /></span><article className="card"><p className="inline-flex items-center gap-1.5 rounded-full bg-leaf-light px-3 py-0.5 text-xs font-bold text-leaf-deep">{bnDate(n.date)}</p><h2 className="mt-2 text-lg font-bold text-brand-dark">{n.title}</h2>{n.body && <p className="mt-1 whitespace-pre-line text-slate-700">{n.body}</p>}{n.fileUrl && <a href={n.fileUrl} target="_blank" className="btn-ghost mt-3 !py-1.5 text-sm"><Icon name="file" className="h-4 w-4" /> {t.file}</a>}</article></li>)}</ol></>}
      </main>
      <TabBar label={t.portalMenu} items={[
        { key: "home", label: t.tabs.home, icon: "user", active: tab === "home", onClick: () => setTab("home") },
        { key: "att", label: t.tabs.att, icon: "check", active: tab === "att", onClick: () => setTab("att") },
        { key: "fee", label: t.tabs.fee, icon: "wallet", fab: true, active: tab === "fee", onClick: () => setTab("fee") },
        { key: "res", label: t.tabs.res, icon: "trend", active: tab === "res", onClick: () => setTab("res") },
        { key: "more", label: all.app.more, icon: "grid", active: ["lv", "not", "exam", "rt"].includes(tab), badge: (pend.lv || 0) + (pend.not || 0) + (pend.exam || 0) + (pend.rt || 0), onClick: () => setMenu("nav") },
      ]} />
      {/* ☰ মেনু: ডান দিক থেকে, সব ট্যাব */}
      <Overlay open={menu === "nav"} onClose={() => setMenu(null)} variant="drawer-right" label={all.app.menu}>
        <SheetHead title={all.app.menu} onClose={() => setMenu(null)} closeLabel={all.app.close} />
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="list-card">
            {tabs.map(([k, l]) => (
              <Row key={k} icon={TAB_ICON[k] || "star"} label={l} current={tab === k} onClick={() => { setTab(k); setMenu(null); }} right={pend[k] > 0 ? <span className="tab-badge !static not-italic">{pend[k]}</span> : undefined} />
            ))}
          </div>
        </div>
      </Overlay>
      {/* ⋮ অপশন: বাঁ দিক থেকে */}
      <Overlay open={menu === "opts"} onClose={() => setMenu(null)} variant="drawer" label={all.lang === "en" ? "Options" : "অপশন"}>
        <SheetHead logo={liveSchool?.logo || "/logo.webp"} title={schoolName} onClose={() => setMenu(null)} closeLabel={all.app.close} />
        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          <div className="list-card"><LangRow /><ThemeRow /></div>
          <div className="list-card">
            <PasswordDialog row />
            <Row href="/" icon="globe" label={all.app.site} />
            <LogoutButton row />
          </div>
        </div>
      </Overlay>
      {chooser && <PrintChooser preset={chooser} onClose={() => setChooser(null)} />}
      {cal && <AttendanceCalendar records={att} onClose={() => setCal(false)} />}
    </div>
  );
}
