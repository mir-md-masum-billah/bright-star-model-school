"use client";
import { createContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";
import PasswordDialog from "./PasswordDialog";
import { smallLogo } from "@/lib/logo";
import Icon from "./Icon";
import { Overlay, TabBar, SheetHead, Row } from "./app/Chrome";
import { LangRow, ThemeRow } from "./app/Prefs";
import { useLang } from "./LangProvider";
import { roleLabel } from "@/lib/rbac";
import PageTablePrint from "./PageTablePrint";

// স্কুলের নাম/লোগো/ট্যাগলাইন: সার্ভার থেকে একবারই আসে; ভেতরের পেজ (যেমন ড্যাশবোর্ড) আলাদা অনুরোধ ছাড়াই এটা পড়ে
export const SchoolCtx = createContext({ name: "", logo: "/logo.webp", tagline: "" });

const nav = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "home" },
  { href: "/admin/students", label: "শিক্ষার্থী", icon: "cap", perm: "students.read" },
  { href: "/admin/applications", label: "ভর্তির আবেদন", icon: "inbox", perm: "applications.manage" },
  { href: "/admin/promotion", label: "প্রমোশন ও রোল", icon: "promote", perm: ["students.promote", "promote.own"] },
  { href: "/admin/academics", label: "শ্রেণি-বিষয়-নিয়োগ", icon: "school", perm: "students.read" },
  { href: "/admin/class-dashboard", label: "ক্লাস ড্যাশবোর্ড", icon: "bars", perm: "students.read" },
  { href: "/admin/attendance", label: "হাজিরা", icon: "check", perm: "attendance.read" },
  { href: "/admin/attendance/report", label: "হাজিরা রিপোর্ট", icon: "trend", perm: "attendance.read" },
  { href: "/admin/staff-attendance", label: "স্টাফ হাজিরা", icon: "clock", perm: "staffattendance.read" },
  { href: "/admin/leave", label: "ছুটি", icon: "calendar" },
  { href: "/admin/routine", label: "ক্লাস রুটিন", icon: "clock", perm: "routine.manage" },
  { href: "/admin/my-routine", label: "আমার রুটিন", icon: "calendar", role: "teacher" },
  { href: "/admin/me", label: "আমার প্রোফাইল", icon: "users" },
  { href: "/admin/exams", label: "পরীক্ষার নোটিশ", icon: "clipboard", perm: "exams.manage" },
  { href: "/admin/results", label: "পরীক্ষার ফলাফল", icon: "file", perm: "results.read" },
  { href: "/admin/fees", label: "বেতন ও ফি", icon: "wallet", perm: "fees.read" },
  { href: "/admin/pay-requests", label: "অনলাইন পেমেন্ট যাচাই", icon: "inbox", perm: "payments.review" },
  { href: "/admin/accounts", label: "হিসাব নিকাশ", icon: "bars", perm: "accounts.read" },
  { href: "/admin/notices", label: "নোটিশ", icon: "megaphone", perm: "notices.write" },
  { href: "/admin/staff", label: "শিক্ষক ও স্টাফ", icon: "users", perm: "staff.read" },
  { href: "/admin/settings", label: "সেটিংস", icon: "sliders", perm: "settings.manage" },
  { href: "/admin/audit", label: "অডিট লগ", icon: "shield", perm: "audit.read" },
];

// নিচের ট্যাব বারে যে চারটি পাতা আসে (অনুমতি থাকলে, এই ক্রমে); তৃতীয়টি মাঝের উঁচু বাটন; শেষে "আরও"
const TAB_PRIORITY = ["/admin", "/admin/students", "/admin/attendance", "/admin/fees", "/admin/results", "/admin/leave", "/admin/me", "/admin/notices"];
const TAB_ICON = { "/admin": "home", "/admin/students": "cap", "/admin/attendance": "check", "/admin/fees": "wallet", "/admin/results": "trend", "/admin/leave": "calendar", "/admin/me": "user", "/admin/notices": "megaphone" };

export default function AdminShell({ session, schoolName, logo: logoProp, tagline = "", children }) {
  const { t, lang } = useLang();
  const logo = logoProp || "/logo.webp";
  const [menu, setMenu] = useState(null); // null | "nav" (ডান দিক থেকে) | "opts" (বাঁ দিক থেকে)
  const path = usePathname();
  const [pending, setPending] = useState({});
  useEffect(() => { setMenu(null); }, [path]);
  // অপেক্ষমাণ অনুরোধের সংখ্যা: পেজ আঁকার পর অলস সময়ে আনে; পেজ বদলালে ও প্রতি ৬০ সেকেন্ডে নতুন করে (ট্যাব লুকানো থাকলে বাদ)
  useEffect(() => {
    let dead = false;
    const load = () => { if (document.visibilityState === "hidden") return; fetch("/api/pending").then((r) => (r.ok ? r.json() : {})).then((j) => { if (!dead) setPending(j || {}); }).catch(() => {}); };
    const idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 300);
    const t = setInterval(load, 60000);
    return () => { dead = true; clearInterval(t); if (window.requestIdleCallback) window.cancelIdleCallback?.(idle); else clearTimeout(idle); };
  }, [path]);
  const items = nav.filter((n) => (!n.perm || [].concat(n.perm).some((p) => session.perms.includes(p))) && (!n.role || (n.role === "teacher" ? ["teacher", "headmaster", "admin", "superadmin"].includes(session.role) : session.role === n.role)));
  // সবচেয়ে লম্বা মিলই সক্রিয় (যেমন /admin/attendance/report খুললে "হাজিরা রিপোর্ট")
  const activeHref = items.filter((n) => path === n.href || (n.href !== "/admin" && path.startsWith(n.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const label = (n) => t.shell.nav[n.href] || n.label;
  const pendTotal = Object.values(pending).reduce((a, b) => a + (Number(b) || 0), 0);
  const tabItems = TAB_PRIORITY.map((h) => items.find((i) => i.href === h)).filter(Boolean).slice(0, 4);
  const tabs = [
    ...tabItems.map((n, i) => ({ key: n.href, href: n.href, label: label(n), icon: TAB_ICON[n.href] || n.icon, fab: tabItems.length >= 3 && i === 2, active: activeHref === n.href, badge: pending[n.href] || 0 })),
    { key: "more", label: t.app.more, icon: "grid", onClick: () => setMenu("nav"), active: !!activeHref && !tabItems.some((n) => n.href === activeHref), badge: pendTotal },
  ];
  const role = t.shell.roles[session.role] || roleLabel[session.role];

  // নেভিগেশন তালিকা (সাইডবার ও ☰ মেনুতে একই)
  const navList = (
    <nav className="space-y-0.5" aria-label={t.nav.menu}>
      {items.map((n) => {
        const on = activeHref === n.href;
        return (
          <Link key={n.href} href={n.href} onClick={() => setMenu(null)} aria-current={on ? "page" : undefined} className="side-link">
            <Icon name={n.icon} className="h-5 w-5 shrink-0" strokeWidth={on ? 1.9 : 1.5} />{label(n)}
            {pending[n.href] > 0 && <span aria-label={`${pending[n.href]} pending`} className="ml-auto grid min-w-[22px] place-items-center rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold leading-none text-white">{pending[n.href] > 99 ? "99+" : pending[n.href]}</span>}
          </Link>
        );
      })}
    </nav>
  );
  // অপশন তালিকা (সাইডবারের নিচে ও ⋮ মেনুতে একই)
  const optList = (
    <div className="list-card">
      <LangRow /><ThemeRow />
      <Row href="/" icon="globe" label={t.shell.viewSite} />
      <PasswordDialog row />
      <LogoutButton row />
    </div>
  );
  const who = (
    <div className="min-w-0"><p className="truncate font-semibold leading-snug text-ink">{session.name}</p><p className="truncate text-sm text-slate-500">{role}</p></div>
  );
  return (
    <div className="has-tabbar-lg min-h-screen lg:flex print:block">
      <header className="appbar lg:hidden print:hidden">
        <div className="appbar-in">
          <button type="button" onClick={() => setMenu("opts")} aria-label={lang === "en" ? "Options" : "অপশন"} aria-haspopup="dialog" className="icon-btn"><Icon name="moreV" className="h-6 w-6" /></button>
          <span className="flex min-w-0 flex-1 items-center justify-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white ring-1 ring-brass/50"><img src={smallLogo(logo)} alt="" width="26" height="30" className="h-[26px] w-[26px] object-contain" /></span><span className="brand-name truncate">{schoolName}</span></span>
          <button type="button" onClick={() => setMenu("nav")} aria-label={t.shell.openMenu} aria-haspopup="dialog" className="icon-btn"><Icon name="menu" className="h-6 w-6" /></button>
        </div>
      </header>
      <aside className="theme-dark sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r lg:flex print:hidden" style={{ background: "rgb(8 15 51)", borderColor: "rgb(var(--brass) / .35)" }}>
        <div className="flex items-center gap-3.5 border-b p-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white ring-1 ring-brass/60"><img src={smallLogo(logo)} alt="" width="34" height="38" className="h-[34px] w-[34px] object-contain" /></span>
          <div className="min-w-0"><p className="truncate font-display text-[1.1rem] leading-snug text-white">{schoolName}</p><p className="truncate text-sm text-slate-500">{session.name}, {role}</p></div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">{navList}</div>
        <div className="side-opts border-t p-3">{optList}</div>
      </aside>
      <TabBar items={tabs} label={t.nav.menu} hideFrom="lg:hidden" />

      {/* ☰ মেনু: ডান দিক থেকে, শুধু নেভিগেশন */}
      <Overlay open={menu === "nav"} onClose={() => setMenu(null)} variant="drawer-right" label={t.shell.openMenu}>
        <SheetHead title={t.nav.menu} onClose={() => setMenu(null)} closeLabel={t.app.close} />
        <div className="flex-1 overflow-y-auto px-3 py-4">{navList}</div>
      </Overlay>
      {/* ⋮ অপশন: বাঁ দিক থেকে, ব্যবহারকারী ও সেটিংস */}
      <Overlay open={menu === "opts"} onClose={() => setMenu(null)} variant="drawer" label={lang === "en" ? "Options" : "অপশন"}>
        <SheetHead logo={logo} title={schoolName} onClose={() => setMenu(null)} closeLabel={t.app.close} />
        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          <div className="flex items-center gap-3 px-1"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brass font-display text-xl text-[#0A1236]">{(session.name || "?")[0]}</span>{who}</div>
          {optList}
        </div>
      </Overlay>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10 print:p-0"><div className="mx-auto max-w-7xl print:max-w-none"><SchoolCtx.Provider value={{ name: schoolName, logo, tagline }}>{children}</SchoolCtx.Provider><PageTablePrint /></div></main>
    </div>
  );
}
