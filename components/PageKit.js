"use client";
import Icon from "./Icon";

// ব্রাইট স্টার অ্যাডমিন/পোর্টাল পেজের সাধারণ কাঠামো — সব পেজে একই নকশা।
// শিরোনাম সেরিফে, নিচে পিতলের ছোট রেখা; সংখ্যার টাইলে বড় সেরিফ অঙ্ক; আইকন শুধু ছোট ও নিঃশব্দ।

// পেজের মাথা: বাঁয়ে শিরোনাম, ডানে বাটন/ফিল্টার (icon প্যারামিটার আগের মতোই নেওয়া হয়, কিন্তু আর আঁকা হয় না)
export function PageHead({ title, sub, children, className = "" }) {
  return (
    <header className={`mb-7 ${className}`}>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <div className="mr-auto min-w-0">
          <h1 className="page-title truncate">{title}</h1>
          {sub && <p className="mt-1 text-[15px] text-slate-500">{sub}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      <span className="rule mt-4" />
    </header>
  );
}

// সংখ্যার টাইল: লেবেল + বড় সংখ্যা; tone="red" হলে সংখ্যা লাল (বকেয়া/অনুপস্থিত)
export function StatTile({ label, value, icon = "bars", tone = "brand", valueClass = "", children }) {
  return (
    <div className="stat">
      <Icon name={icon} className="stat-icon h-[18px] w-[18px]" strokeWidth={1.6} />
      <p className="stat-label">{label}</p>
      <p className={`stat-value ${tone === "red" ? "!text-red-600" : ""} ${valueClass}`}>{value}</p>
      {children}
    </div>
  );
}

// সেকশনের শিরোনাম
export function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 mt-1 flex items-center gap-3">
      <h2 className="mr-auto text-[1.35rem] text-ink">{children}</h2>
      {action}
    </div>
  );
}

// ফিল্টার বার: ফর্ম-ফিল্ড ও বাটনের সারি
export function FilterBar({ children, className = "" }) {
  return <div className={`mb-5 flex flex-wrap items-end gap-3 rounded-card border bg-slate-50 p-3.5 ${className}`}>{children}</div>;
}

// ছোট বাটন (টেবিলের সারির জন্য): সরু রেখার আউটলাইন
export function RowBtn({ children, tone = "brand", ...p }) {
  const c = tone === "red" ? "border-red-300 text-red-600 hover:bg-red-50" : tone === "leaf" ? "border-leaf/40 text-leaf-deep hover:bg-leaf-light" : "border-brand/20 text-brand hover:bg-brand-light";
  return <button {...p} className={`mr-1.5 min-h-[36px] rounded-ctl border bg-transparent px-3 py-1 text-sm font-semibold transition ${c}`}>{children}</button>;
}

// flex-সারির ভেতরে বসানোর শিরোনাম (পাশে বাটন/ফিল্টার থাকলে)
export function PageTitle({ children }) {
  return (
    <div className="mr-auto min-w-0">
      <h1 className="page-title">{children}</h1>
      <span className="rule mt-3" />
    </div>
  );
}

// ট্যাব: অবস্থা/বিভাগ বাছাইয়ের জন্য — নিচে পিতলের রেখা (tabs = [[key, অনূদিত লেখা], ...])
export function TabPills({ tabs, value, onChange, className = "" }) {
  return (
    <div role="tablist" className={`no-bar mb-5 flex gap-6 overflow-x-auto border-b ${className}`}>
      {tabs.map(([k, l]) => (
        <button key={k} type="button" role="tab" aria-selected={value === k} onClick={() => onChange(k)} className={`relative min-h-[44px] shrink-0 whitespace-nowrap text-[15px] font-semibold transition ${value === k ? "text-ink" : "text-slate-500 hover:text-ink"}`}>
          {l}{value === k && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brass" />}
        </button>
      ))}
    </div>
  );
}

// খালি অবস্থা: আইকন + লেখা
export function EmptyState({ icon = "inbox", children }) {
  return (
    <div className="grid place-items-center gap-2 py-10 text-center text-slate-500">
      <span className="icon-chip !h-12 !w-12"><Icon name={icon} className="h-6 w-6" strokeWidth={1.5} /></span>
      <p>{children}</p>
    </div>
  );
}

// ধাপ-নম্বর (১, ২, ৩ …)
export function StepNo({ children }) {
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white ring-1 ring-brass/60 ring-offset-2 ring-offset-white">{children}</span>;
}
