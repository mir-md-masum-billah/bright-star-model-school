"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Icon from "@/components/Icon";
import { smallLogo } from "@/lib/logo";

// ড্রয়ার (variant: "drawer" বাঁ দিক থেকে, "drawer-right" ডান দিক থেকে) বা নিচের শিট: পেছনের পর্দা, Esc দিয়ে বন্ধ, খোলা থাকলে নিচের পেজ স্ক্রল হয় না
export function Overlay({ open, onClose, variant = "drawer", label, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow, prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const f = ref.current?.querySelector("a,button,input"); f?.focus?.({ preventScroll: true });
    return () => { document.body.style.overflow = prevOverflow; document.removeEventListener("keydown", onKey); prevFocus?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="sheet-back print:hidden" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={`${variant === "drawer" ? "drawer" : variant === "drawer-right" ? "drawer-r" : "sheet"} print:hidden`}>
        {variant === "sheet" && <span className="sheet-grip" aria-hidden="true" />}
        {children}
      </div>
    </>
  );
}

// নিচের ট্যাব বার। items: { key, label, icon, href | onClick, fab, badge, active }
//  fab: true হলে মাঝের উঁচু গোল বাটন। hideFrom: বড় পর্দায় লুকানোর Tailwind ক্লাস (যেমন "md:hidden")
export function TabBar({ items, label, hideFrom = "md:hidden" }) {
  return (
    <nav className={`tabbar ${hideFrom} print:hidden`} aria-label={label}>
      <div className="tabbar-in" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it) => {
          const cls = it.fab ? "tab-fab" : "tab";
          const inner = it.fab
            ? <><b><Icon name={it.icon} className="h-[22px] w-[22px]" strokeWidth={1.8} /></b><span>{it.label}</span></>
            : <><span className="relative"><Icon name={it.icon} className="h-[22px] w-[22px]" strokeWidth={it.active ? 2 : 1.7} />{it.badge > 0 && <i className="tab-badge not-italic">{it.badge > 99 ? "99+" : it.badge}</i>}</span><span>{it.label}</span></>;
          return it.href
            ? <Link key={it.key} href={it.href} className={cls} aria-current={it.active ? "page" : undefined}>{inner}</Link>
            : <button key={it.key} type="button" onClick={it.onClick} className={cls} aria-pressed={it.active ? "true" : undefined} aria-haspopup="dialog">{inner}</button>;
        })}
      </div>
    </nav>
  );
}

// ড্রয়ার/শিটের মাথা: শিরোনাম (চাইলে লোগোসহ — সাদা বৃত্তে, গাঢ় জমিনেও পরিষ্কার) ও বন্ধ বাটন
export function SheetHead({ logo, title, sub, onClose, closeLabel }) {
  return (
    <div className="flex items-center gap-3 border-b px-4 py-3.5">
      {logo && <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white"><img src={smallLogo(logo)} alt="" width="30" height="34" className="h-[30px] w-[30px] object-contain" /></span>}
      <div className="min-w-0 flex-1"><p className="truncate font-display text-[1.15rem] leading-snug text-ink">{title}</p>{sub && <p className="truncate text-xs text-slate-500">{sub}</p>}</div>
      <button type="button" onClick={onClose} aria-label={closeLabel} className="icon-btn"><Icon name="close" className="h-5 w-5" /></button>
    </div>
  );
}

// তালিকার সারি: আইকন-চিপ + লেখা + তীর। current: বর্তমান পাতা হলে হালকা চিহ্ন
export function Row({ href, icon, label, sub, onClick, right, external, current, tone }) {
  const body = (<>
    <span className="icon-chip"><Icon name={icon} className="h-5 w-5" strokeWidth={1.7} /></span>
    <span className="min-w-0 flex-1"><span className="block truncate text-[15px]">{label}</span>{sub && <span className="block truncate text-[13px] font-normal text-slate-500">{sub}</span>}</span>
    {right ?? <Icon name="chevronRight" className="h-[18px] w-[18px] shrink-0 text-slate-400" />}
  </>);
  const cur = current ? { "aria-current": "page" } : {};
  if (href) return external ? <a href={href} className="list-row" {...(typeof external === "string" ? { target: external, rel: "noopener noreferrer" } : {})}>{body}</a> : <Link href={href} className="list-row" onClick={onClick} {...cur}>{body}</Link>;
  return <button type="button" onClick={onClick} className="list-row" {...cur}>{body}</button>;
}
