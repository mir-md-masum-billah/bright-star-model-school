"use client";
import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import useMe from "@/hooks/useMe";
import { api } from "@/components/CrudPage";
import Icon from "@/components/Icon";
import { useLang } from "@/components/LangProvider";
import { SchoolCtx } from "@/components/AdminShell";
import { smallLogo } from "@/lib/logo";
import { StatTile, SectionTitle } from "@/components/PageKit";

const ymNow = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

const Stat = ({ l, v, tone, icon, color }) => <StatTile label={l} value={v} icon={icon} tone={color || "brand"} valueClass={tone || ""} />;
const Group = ({ title, children }) => <section><SectionTitle>{title}</SectionTitle>{children}</section>;

export default function Dashboard() {
  const me = useMe(); const { x, n, money, date } = useLang();
  const [s, setS] = useState(null); const [err, setErr] = useState("");
  const [sum, setSum] = useState(null);
  const live = useContext(SchoolCtx);
  const today = ymNow();
  const [range, setRange] = useState({ from: today.slice(0, 8) + "01", to: today });

  useEffect(() => { api("GET", "/api/stats").then((r) => (r.ok ? setS(r.d) : setErr(r.d.error || x("লোড করা যায়নি")))); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (me?.perms?.includes("accounts.read")) api("GET", `/api/accounts/summary?from=${range.from}&to=${range.to}`).then((r) => r.ok && setSum(r.d)); }, [me, range]);

  if (err) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{err}</p>;
  if (!s) return (
    <div aria-busy="true">
      <div className="skeleton h-9 w-64" /><span className="rule mt-4" />
      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-24" />)}</div>
      <div className="skeleton mt-6 h-64" />
    </div>
  );
  const max = sum ? Math.max(1, ...sum.monthly.map((m) => Math.max(m.income, m.expense))) : 1;
  const hasPeople = s.students !== undefined || s.teachers !== undefined;
  const hasMoney = s.outstanding !== undefined || s.feeCollected !== undefined;

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-4 border-b pb-6 sm:gap-5">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white ring-1 ring-brass/60 sm:h-20 sm:w-20"><img src={smallLogo(live?.logo)} alt="" width="52" height="59" className="h-[46px] w-[46px] object-contain sm:h-[58px] sm:w-[58px]" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-500">{x("আজ {0}", date(today))}</p>
          <h1 className="page-title">{me?.name ? x("স্বাগতম, {0}", me.name) : x("ড্যাশবোর্ড")}</h1>
          <p className="mt-0.5 text-slate-500">{live?.name}{live?.tagline ? ", " + live.tagline : ""}</p>
        </div>
      </header>

      {hasPeople && (
        <Group title={x("শিক্ষার্থী ও শিক্ষক")}>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {s.students !== undefined && <><Stat l={x("মোট শিক্ষার্থী")} v={n(s.students)} icon="cap" /><Stat l={x("সক্রিয় শিক্ষার্থী")} v={n(s.activeStudents)} icon="check" /><Stat l={x("এ মাসে নতুন ভর্তি")} v={n(s.newAdmissions)} icon="inbox" /></>}
            {s.teachers !== undefined && <><Stat l={x("শিক্ষক")} v={n(s.teachers)} icon="users" /><Stat l={x("অন্যান্য কর্মচারী")} v={n(s.employees)} icon="shield" /></>}
          </div>
        </Group>
      )}

      {s.present !== undefined && (
        <Group title={x("আজকের হাজিরা")}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Stat l={x("আজ উপস্থিত")} v={n(s.present)} icon="check" />
            <Stat l={x("আজ অনুপস্থিত")} v={n(s.absent)} icon="warn" color="red" />
            <div className="card col-span-2 !p-4 sm:col-span-1">
              <p className="text-sm text-slate-600">{x("আজকের উপস্থিতির হার")}</p>
              <p className="mt-1.5 font-display text-4xl leading-tight text-ink">{s.attendancePct === null ? <span className="text-xl text-slate-500">{x("হাজিরা নেওয়া হয়নি")}</span> : n(s.attendancePct) + "%"}</p>
              {s.attendancePct !== null && <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: s.attendancePct + "%" }} /></div>}
            </div>
          </div>
        </Group>
      )}

      {hasMoney && (
        <Group title={x("আর্থিক অবস্থা")}>
          <div className="space-y-4">
            {s.feeCollected !== undefined && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[["ক্যাশ", s.cashBalance], ["ব্যাংক", s.bankBalance], ["বিকাশ/নগদ", s.mobileBalance]].map(([l, v], i) => (
                  <div key={l} className={i === 0 ? "rounded-card p-5 text-white" : "card !p-5"} style={i === 0 ? { background: "rgb(8 15 51)", borderTop: "2px solid rgb(176 141 74)" } : undefined}>
                    <p className={`text-sm ${i === 0 ? "text-white/75" : "text-slate-500"}`}>{x(l)}</p>
                    <p className={`mt-1 font-display text-3xl sm:text-4xl ${i === 0 ? "" : "text-ink"}`}>{money(v)}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {s.outstanding !== undefined && <Stat l={x("মোট বকেয়া ফি")} v={money(s.outstanding)} icon="warn" color="red" />}
              {s.feeCollected !== undefined && <><Stat l={x("এ মাসে বেতন আদায়")} v={money(s.feeCollected)} icon="wallet" /><Stat l={x("এ মাসের মোট আয়")} v={money(s.monthIncome)} icon="trend" /><Stat l={x("এ মাসের মোট ব্যয়")} v={money(s.monthExpense)} icon="bars" /><Stat l={x("এ মাসে বেতন (শিক্ষক/স্টাফ) ব্যয়")} v={money(s.salaryExpense)} icon="users" color="soft" /></>}
            </div>
          </div>
        </Group>
      )}

      {sum && (
        <Group title={x("আয়-ব্যয়")}>
          <div className="card !p-5 sm:!p-6">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="mr-auto text-sm text-slate-600">{x("তারিখ বাছাই করুন")}</span>
              <input type="date" className="input !w-auto" value={range.from} max={range.to} onChange={(e) => setRange({ ...range, from: e.target.value })} aria-label={x("শুরুর তারিখ")} />
              <input type="date" className="input !w-auto" value={range.to} min={range.from} max={today} onChange={(e) => setRange({ ...range, to: e.target.value })} aria-label={x("শেষ তারিখ")} />
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {[["প্রারম্ভিক জের", sum.openingTotal, ""], ["আয়", sum.income, "text-brand"], ["ব্যয়", sum.expense, "text-red-600"], ["সমাপনী জের", sum.closingTotal, "text-brand-dark"]].map(([l, v, t], i) => (
                <div key={l} className={i === 3 ? "sm:border-l sm:pl-6" : ""}><p className="text-sm text-slate-600">{x(l)}</p><p className={`font-display text-[1.65rem] ${t}`}>{money(v)}</p></div>
              ))}
            </div>
            <h3 className="mb-3 mt-8 font-semibold text-slate-700">{x("গত ১২ মাস")}</h3>
            <div className="flex h-44 items-end gap-1.5 overflow-x-auto border-b border-slate-200" role="img" aria-label={x("মাসভিত্তিক আয় ও ব্যয়ের চার্ট")}>
              {sum.monthly.map((m) => (
                <div key={m.m} className="flex h-full min-w-[28px] flex-1 flex-col items-center justify-end gap-1" title={x("{0}: আয় {1}, ব্যয় {2}", m.m, m.income, m.expense)}>
                  <div className="flex h-36 w-full items-end gap-0.5"><div className="flex-1 rounded-t-[2px] bg-brand" style={{ height: (m.income / max) * 100 + "%" }} /><div className="flex-1 rounded-t-[2px] bg-brass/60" style={{ height: (m.expense / max) * 100 + "%" }} /></div>
                  <span className="text-[10px] text-slate-500">{m.m.slice(5)}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-4 text-xs text-slate-600"><span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-brand" />{x("আয়")}</span><span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-brass/60" />{x("ব্যয়")}</span></p>
          </div>
        </Group>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {s.recent && (
          <section className="card !p-0 overflow-hidden">
            <h2 className="flex items-center gap-2 border-b px-5 py-4 text-[17px] font-semibold text-ink" style={{ borderColor: "var(--line)" }}>{x("সাম্প্রতিক লেনদেন")}</h2>
            <div className="px-5">
              {s.recent.length === 0 ? <p className="py-6 text-slate-500">{x("কোনো লেনদেন নেই")}</p> : s.recent.map((e) => (
                <div key={e._id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 text-sm last:border-0"><span className="min-w-0"><span className="block text-xs text-slate-500">{date(e.date)}</span><span className="block truncate">{e.title}</span></span><b className={`shrink-0 ${e.type === "income" ? "text-brand" : "text-red-600"}`}>{e.type === "income" ? "+" : "−"}{money(e.amount)}</b></div>
              ))}
            </div>
          </section>
        )}
        <section className="card !p-0 overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}><h2 className="text-[17px] font-semibold text-ink">{x("সাম্প্রতিক নোটিশ")}</h2><Link href="/notices" className="flex items-center gap-1 text-sm font-semibold text-brand">{x("সব")} <Icon name="arrowRight" className="h-4 w-4" /></Link></div>
          <div className="px-5">
            {s.notices.length === 0 ? <p className="py-6 text-slate-500">{x("কোনো নোটিশ নেই")}</p> : s.notices.map((nt) => <div key={nt._id} className="border-b border-slate-100 py-3 text-sm last:border-0"><span className="block text-xs text-slate-500">{date(nt.date)}</span>{nt.title}</div>)}
          </div>
        </section>
      </div>
    </div>
  );
}
