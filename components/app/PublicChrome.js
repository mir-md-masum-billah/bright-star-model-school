"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import LanguageSwitch from "@/components/LanguageSwitch";
import ThemeToggle from "@/components/ThemeToggle";
import { useLang } from "@/components/LangProvider";
import { smallLogo } from "@/lib/logo";
import { Overlay, SheetHead, Row } from "./Chrome";
import { LangRow, ThemeRow } from "./Prefs";

// পাবলিক সাইটের হেডার। মোবাইলে দুটি আলাদা মেনু:
//   ⋮ (বাঁয়ে)  → বাঁ দিক থেকে "অপশন": অ্যাকাউন্ট, ভাষা, থিম, ফোন, ম্যাপ
//   ☰ (ডানে)  → ডান দিক থেকে "মেনু": পাতাগুলো ও আরও জানার লিংক
// বড় পর্দায় ওপরের বারে সরাসরি লিংক। (পাবলিক পেজে নিচের ট্যাব বার নেই — ভর্তির বাটন হিরো, হেডার ও ☰ মেনুতে)
export default function PublicChrome({ name, logo, current, dash, phone, mapHref }) {
  const { t: all, lang } = useLang(); const t = all.app;
  const [menu, setMenu] = useState(null); // null | "nav" | "opts"
  const path = usePathname();
  const close = useCallback(() => setMenu(null), []);
  useEffect(() => { setMenu(null); }, [path]);
  const logoSrc = smallLogo(logo);
  const acct = dash || "/login";
  const acctLabel = dash ? all.nav.dashboard : all.nav.login;
  const links = [
    { key: "home", href: "/", label: t.home },
    { key: "notices", href: "/notices", label: t.notices },
    { key: "admission", href: "/admission", label: t.apply },
    { key: "about", href: "/about", label: t.about },
  ];
  const optLabel = lang === "en" ? "Options" : "অপশন";
  return (
    <>
      <header className="appbar print:hidden">
        <div className="appbar-in">
          <button type="button" onClick={() => setMenu("opts")} aria-label={optLabel} aria-haspopup="dialog" className="icon-btn md:hidden"><Icon name="moreV" className="h-6 w-6" /></button>
          <Link href="/" className="flex min-w-0 flex-1 items-center justify-center gap-3 md:flex-none md:justify-start">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white ring-1 ring-brass/50"><img src={logoSrc} alt="" width="30" height="34" className="h-[30px] w-[30px] object-contain" /></span>
            <span className="brand-name truncate">{name}</span>
          </Link>
          <nav className="ml-10 hidden items-center gap-1 md:flex" aria-label={all.nav.menu}>
            {links.map((l) => <Link key={l.key} href={l.href} aria-current={current === l.key ? "page" : undefined} className="nav-link">{l.label}</Link>)}
          </nav>
          <div className="hidden shrink-0 items-center gap-1 md:ml-auto md:flex">
            <LanguageSwitch />
            <ThemeToggle />
            <Link href={acct} className="btn-primary btn-sm ml-3 !px-5">{acctLabel}</Link>
          </div>
          <button type="button" onClick={() => setMenu("nav")} aria-label={t.menu} aria-haspopup="dialog" className="icon-btn md:hidden"><Icon name="menu" className="h-6 w-6" /></button>
        </div>
      </header>

      {/* ☰ মেনু: ডান দিক থেকে — বড় সেরিফ লেখার পাতা-তালিকা */}
      <Overlay open={menu === "nav"} onClose={close} variant="drawer-right" label={t.menu}>
        <SheetHead title={t.menu} onClose={close} closeLabel={t.close} />
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-3">
          <nav aria-label={t.menu}>
            {links.map((l) => <Link key={l.key} href={l.href} onClick={close} aria-current={current === l.key ? "page" : undefined} className="menu-link">{l.label}<Icon name="chevronRight" className="h-[18px] w-[18px] opacity-60" /></Link>)}
          </nav>
          <p className="mb-1 mt-9 text-sm font-semibold text-slate-500">{t.discover}</p>
          <nav>
            <Link href="/exam-notice/all" onClick={close} className="menu-sub"><Icon name="clipboard" className="h-[18px] w-[18px] text-brass" />{t.routine}</Link>
            <Link href="/about#portal" onClick={close} className="menu-sub"><Icon name="monitor" className="h-[18px] w-[18px] text-brass" />{t.portal}</Link>
            <Link href="/about#classes" onClick={close} className="menu-sub"><Icon name="book" className="h-[18px] w-[18px] text-brass" />{t.classes}</Link>
            <Link href="/about#contact" onClick={close} className="menu-sub"><Icon name="phone" className="h-[18px] w-[18px] text-brass" />{t.contact}</Link>
          </nav>
        </div>
        <div className="border-t p-4"><Link href={acct} onClick={close} className="btn-gold w-full">{acctLabel}</Link></div>
      </Overlay>

      {/* ⋮ অপশন: বাঁ দিক থেকে — অ্যাকাউন্ট, ভাষা, থিম, যোগাযোগ */}
      <Overlay open={menu === "opts"} onClose={close} variant="drawer" label={optLabel}>
        <SheetHead logo={logo} title={name} onClose={close} closeLabel={t.close} />
        <div className="flex-1 space-y-7 overflow-y-auto px-4 py-5">
          <div className="list-card">
            <Row href={acct} icon="user" label={dash ? acctLabel : t.myAccount} sub={dash ? t.accountSub : t.loginSub} />
          </div>
          <div className="list-card"><LangRow /><ThemeRow /></div>
          {(phone || mapHref) && (
            <section>
              <p className="mb-2.5 px-1 text-sm font-semibold text-slate-500">{t.help}</p>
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
