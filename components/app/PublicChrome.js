"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import LanguageSwitch from "@/components/LanguageSwitch";
import ThemeToggle from "@/components/ThemeToggle";
import { useLang } from "@/components/LangProvider";
import { Overlay, TabBar, SheetHead, Row } from "./Chrome";
import { LangRow, ThemeRow } from "./Prefs";

// পাবলিক সাইটের অ্যাপ-শেল। মোবাইলে ওপরের বারে দুটি আলাদা মেনু:
//   ⋮ (বাঁয়ে)  → বাঁ দিক থেকে "অপশন": অ্যাকাউন্ট, ভাষা, থিম, ফোন, ম্যাপ
//   ☰ (ডানে)  → ডান দিক থেকে "মেনু": পাতাগুলো ও আরও জানার লিংক
// নিচে ট্যাব বার (মাঝে "ভর্তি")। বড় পর্দায় ওপরের বারে সরাসরি লিংক।
export default function PublicChrome({ name, logo, current, dash, phone, mapHref }) {
  const { t: all, lang } = useLang(); const t = all.app;
  const [menu, setMenu] = useState(null); // null | "nav" | "opts"
  const path = usePathname();
  const close = useCallback(() => setMenu(null), []);
  useEffect(() => { setMenu(null); }, [path]);
  const logoSrc = logo || "/logo.webp";
  const acct = dash || "/login";
  const acctLabel = dash ? all.nav.dashboard : all.nav.login;
  const links = [
    { key: "home", href: "/", label: t.home, icon: "home" },
    { key: "notices", href: "/notices", label: t.notices, icon: "megaphone" },
    { key: "admission", href: "/admission", label: t.apply, icon: "cap" },
    { key: "about", href: "/about", label: t.about, icon: "school" },
  ];
  const tabs = [
    { ...links[0], active: current === "home" },
    { ...links[1], active: current === "notices" },
    { ...links[2], fab: true, active: current === "admission" },
    { ...links[3], active: current === "about" },
    { key: "account", href: acct, label: t.account, icon: "user", active: current === "account" },
  ];
  return (
    <>
      <header className="appbar print:hidden">
        <div className="appbar-in">
          <button type="button" onClick={() => setMenu("opts")} aria-label={lang === "en" ? "Options" : "অপশন"} aria-haspopup="dialog" className="icon-btn md:hidden"><Icon name="moreV" className="h-6 w-6" /></button>
          <Link href="/" className="flex min-w-0 flex-1 items-center justify-center gap-2.5 md:ml-2 md:flex-none md:justify-start">
            <img src={logoSrc} alt="" className="h-9 w-9 shrink-0 object-contain" />
            <span className="truncate text-[16px] font-semibold text-ink">{name}</span>
          </Link>
          <nav className="ml-8 hidden items-center gap-1 md:flex" aria-label={all.nav.menu}>
            {links.map((l) => (
              <Link key={l.key} href={l.href} aria-current={current === l.key ? "page" : undefined}
                className={`relative px-3.5 py-2 text-[15px] font-medium transition ${current === l.key ? "text-ink after:absolute after:inset-x-3.5 after:-bottom-[13px] after:h-0.5 after:bg-[var(--primary-text)]" : "text-slate-500 hover:text-ink"}`}>{l.label}</Link>
            ))}
          </nav>
          <div className="hidden shrink-0 items-center gap-1 md:ml-auto md:flex">
            <LanguageSwitch tone="light" className="!h-[44px] !w-[44px] !rounded-[10px] !border-0 !bg-transparent" />
            <ThemeToggle tone="light" className="!grid !h-[44px] !w-[44px] !rounded-[10px] !border-0 !bg-transparent" />
            <Link href={acct} className="btn-primary ml-2 !min-h-[40px] !px-5">{acctLabel}</Link>
          </div>
          <button type="button" onClick={() => setMenu("nav")} aria-label={t.menu} aria-haspopup="dialog" className="icon-btn md:hidden"><Icon name="menu" className="h-6 w-6" /></button>
        </div>
      </header>

      <TabBar items={tabs} label={all.nav.menu} />

      {/* ☰ মেনু: ডান দিক থেকে */}
      <Overlay open={menu === "nav"} onClose={close} variant="drawer-right" label={t.menu}>
        <SheetHead title={t.menu} onClose={close} closeLabel={t.close} />
        <div className="flex-1 space-y-7 overflow-y-auto px-4 py-5">
          <div className="list-card">
            {links.map((l) => <Row key={l.key} href={l.href} icon={l.icon} label={l.label} current={current === l.key} />)}
          </div>
          <section>
            <h2 className="mb-2.5 px-1 text-sm font-semibold text-slate-500">{t.discover}</h2>
            <div className="list-card">
              <Row href="/exam-notice/all" icon="clipboard" label={t.routine} />
              <Row href="/about#portal" icon="monitor" label={t.portal} />
              <Row href="/about#classes" icon="book" label={t.classes} />
              <Row href="/about#contact" icon="phone" label={t.contact} />
            </div>
          </section>
        </div>
      </Overlay>

      {/* ⋮ অপশন: বাঁ দিক থেকে */}
      <Overlay open={menu === "opts"} onClose={close} variant="drawer" label={lang === "en" ? "Options" : "অপশন"}>
        <SheetHead logo={logoSrc} title={name} onClose={close} closeLabel={t.close} />
        <div className="flex-1 space-y-7 overflow-y-auto px-4 py-5">
          <div className="list-card">
            <Row href={acct} icon="user" label={dash ? acctLabel : t.myAccount} sub={dash ? t.accountSub : t.loginSub} />
          </div>
          <div className="list-card"><LangRow /><ThemeRow /></div>
          {(phone || mapHref) && (
            <section>
              <h2 className="mb-2.5 px-1 text-sm font-semibold text-slate-500">{t.help}</h2>
              <div className="list-card">
                {phone && <Row href={phone} external icon="phone" label={t.call} />}
                {mapHref && <Row href={mapHref} external="_blank" icon="pin" label={t.map} />}
              </div>
            </section>
          )}
        </div>
      </Overlay>
    </>
  );
}
