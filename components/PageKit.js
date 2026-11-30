"use client";
import Icon from "./Icon";

// ব্রাইট স্টার অ্যাডমিন পেজের সাধারণ কাঠামো — সব পেজে একই নকশা ব্যবহার হয়।

// পেজের মাথা: বাঁয়ে আইকন-চিপ + শিরোনাম, ডানে বাটন/ফিল্টার
export function PageHead({ title, sub, icon = "star", children, className = "" }) {
  return (
    <header className={`mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 ${className}`}>
      <span className="icon-chip brand !h-11 !w-11"><Icon name={icon} className="h-[22px] w-[22px]" strokeWidth={1.7} /></span>
      <div className="mr-auto min-w-0">
        <h1 className="truncate text-2xl leading-tight text-ink sm:text-3xl">{title}</h1>
        {sub && <p className="text-sm text-slate-500">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

const TONES = { brand: "", leaf: "", amber: "", soft: "", red: "!text-red-700" };
// সংখ্যার টাইল: আইকন-চিপ + সংখ্যা
export function StatTile({ label, value, icon = "bars", tone = "brand", valueClass = "", children }) {
  return (
    <div className="card flex items-center gap-3.5 !p-4">
      <span className={`icon-chip !h-11 !w-11 ${TONES[tone] ?? "brand"}`}><Icon name={icon} className="h-[22px] w-[22px]" strokeWidth={1.7} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold leading-snug text-slate-500 sm:text-sm">{label}</p>
        <p className={`break-words text-xl font-bold leading-tight text-ink sm:text-2xl ${valueClass}`}>{value}</p>
        {children}
      </div>
    </div>
  );
}

// সেকশনের শিরোনাম
export function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 mt-1 flex items-center gap-3">
      <h2 className="mr-auto text-lg font-bold text-ink">{children}</h2>
      {action}
    </div>
  );
}

// ফিল্টার বার: ফর্ম-ফিল্ড ও বাটনের সারি
export function FilterBar({ children, className = "" }) {
  return <div style={{ borderColor: "var(--line)", background: "var(--tint)" }} className={`mb-4 flex flex-wrap items-end gap-3 rounded-[14px] border bg-white p-3 ${className}`}>{children}</div>;
}

// ছোট পিল-বাটন (টেবিলের সারির জন্য)
export function RowBtn({ children, tone = "brand", ...p }) {
  const c = tone === "red" ? "bg-red-50 text-red-600 hover:bg-red-100" : tone === "leaf" ? "bg-leaf-light text-leaf-deep hover:bg-leaf-soft" : "bg-brand-light text-brand hover:bg-brand-soft";
  return <button {...p} className={`mr-1.5 rounded-[10px] px-3 py-1.5 text-sm font-semibold transition ${c}`}>{children}</button>;
}

// flex-সারির ভেতরে বসানোর শিরোনাম (পাশে বাটন/ফিল্টার থাকলে): আইকন-চিপ + h1
export function PageTitle({ icon = "star", children }) {
  return (
    <div className="mr-auto flex min-w-0 items-center gap-3">
      <span className="icon-chip brand !h-11 !w-11"><Icon name={icon} className="h-[22px] w-[22px]" strokeWidth={1.7} /></span>
      <h1 className="min-w-0 text-2xl leading-tight text-ink sm:text-3xl">{children}</h1>
    </div>
  );
}

// ট্যাব-পিল: অবস্থা/বিভাগ বাছাইয়ের জন্য (tabs = [[key, অনূদিত লেখা], ...])
export function TabPills({ tabs, value, onChange, className = "" }) {
  return (
    <div role="tablist" style={{ background: "var(--tint)" }} className={`no-bar mb-4 flex gap-1 overflow-x-auto rounded-[14px] p-1 ${className}`}>
      {tabs.map(([k, l]) => (
        <button key={k} type="button" role="tab" aria-selected={value === k} onClick={() => onChange(k)} className={`shrink-0 whitespace-nowrap rounded-[10px] px-4 py-2 text-sm font-semibold transition ${value === k ? "bg-white text-ink" : "text-slate-600 hover:text-ink"}`} style={value === k ? { boxShadow: "0 0 0 1px var(--line)" } : undefined}>{l}</button>
      ))}
    </div>
  );
}

// খালি অবস্থা: আইকন + লেখা
export function EmptyState({ icon = "inbox", children }) {
  return (
    <div className="grid place-items-center gap-2 py-10 text-center text-slate-500">
      <span className="icon-chip !h-12 !w-12 !rounded-full"><Icon name={icon} className="h-6 w-6" strokeWidth={1.6} /></span>
      <p>{children}</p>
    </div>
  );
}

// ধাপ-নম্বর (১, ২, ৩ …)
export function StepNo({ children }) {
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{children}</span>;
}
