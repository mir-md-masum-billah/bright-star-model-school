"use client";
import { useEffect, useRef, useState } from "react";
import { toEnDigits } from "@/lib/translations";
import Icon from "./Icon";
import useSchool from "@/hooks/useSchool";
import { useLang } from "./LangProvider";
import { docName } from "@/lib/docname";

// A4 নথির কাঠামো: লোগো (পুরো ছবি — কোনো কোনা কাটে না), স্কুলের নাম, ঠিকানা। ডাউনলোড = প্রিন্ট ("Save as PDF" বেছে নিলেই PDF) — এক সিস্টেম, লেখা সিলেক্টযোগ্য।
// ভাষা: বাংলা বেছে থাকলে বাংলা নাম/স্লোগান, English বেছে থাকলে ইংরেজি নাম/স্লোগান ছাপা হয়।
export const Field = ({ l, en, children, className = "" }) => (
  <div className={`border-b border-dotted border-slate-400 pb-1 ${className}`}>
    <p className="text-[10px] text-slate-500">{l}{en && <span className="ml-1 normal-case text-slate-400">· {en}</span>}</p>
    <p className="min-h-[1.4em] font-semibold text-slate-900">{children || "—"}</p>
  </div>
);

// ছবি (লোগো, শিক্ষার্থীর ছবি) পুরো লোড হওয়ার পরেই প্রিন্ট — নইলে লোগো অর্ধেক/কাটা ছাপা হতো
async function imagesReady(ms = 6000) {
  const imgs = [...document.images];
  const wait = Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); }))));
  await Promise.race([wait, new Promise((r) => setTimeout(r, ms))]);
  try { await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]); } catch { /* ignore */ }
  await Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : 0)));
}
export async function printNow() { await imagesReady(); await new Promise((r) => setTimeout(r, 250)); window.print(); }

// পেজের title = PDF ফাইলের নাম। আইফ্রেমে প্রিন্ট হলে বাইরের পেজের title-ও বদলায়, প্রিন্ট শেষে আগের অবস্থায় ফিরে আসে
export function useDocTitle(title) {
  useEffect(() => {
    if (!title) return;
    const docs = [document]; try { if (window.parent !== window && window.parent.document) docs.push(window.parent.document); } catch { /* ভিন্ন origin */ }
    const old = docs.map((d) => d.title); docs.forEach((d) => { d.title = title; });
    const back = () => docs.forEach((d, i) => { d.title = old[i]; });
    window.addEventListener("afterprint", back);
    return () => { window.removeEventListener("afterprint", back); back(); };
  }, [title]);
}

export function schoolNameFor(school, lang) { return (lang === "en" ? school?.nameEn || school?.name : school?.name || school?.nameEn) || ""; }

const STAR = (c) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path d="M20 14l1.7 3.7 4 .5-3 2.8.8 4-3.5-2-3.5 2 .8-4-3-2.8 4-.5z" fill="${c}" fill-opacity=".10"/></svg>`)}")`;
const Corner = ({ style }) => <svg width="34" height="34" viewBox="0 0 34 34" fill="none" style={{ position: "absolute", ...style }}><path d="M2 32V8a6 6 0 0 1 6-6h24" stroke="#0F841C" strokeWidth="2.4" strokeLinecap="round" /><circle cx="2" cy="2" r="2.6" fill="#10139A" /></svg>;

// স্ক্রিনের টুলবার (প্রিন্টে লুকানো): ফেরার বাটন + নথির নাম + প্রিন্ট বাটন — A4 নথির নিজের চেহারা বদলায় না
export function PrintBar({ back, title, onPrint, disabled, label, className = "" }) {
  return (
    <div className={`no-print sticky top-2 z-20 mx-auto mb-5 flex max-w-[840px] flex-wrap items-center gap-x-3 gap-y-2 rounded-[18px] border border-brand/10 bg-white/95 p-2.5 pl-3 shadow-glow backdrop-blur ${className}`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white"><Icon name="file" className="h-5 w-5" strokeWidth={1.7} /></span>
      {back}
      {title && <p className="mr-auto hidden min-w-0 flex-1 truncate font-display text-lg font-bold text-brand-dark sm:block">{title}</p>}
      <button className="btn-primary ml-auto !py-2 sm:ml-0" onClick={onPrint} disabled={disabled}><Icon name="print" className="h-4 w-4" /> {label}</button>
    </div>
  );
}

// multi = একাধিক নথি একসাথে (DocBundle ভেতরে): নিজের টুলবার/অটো-প্রিন্ট থাকে না
// onePage = ঠিক এক পাতায় আঁটে (বেশি হলে নিজে ছোট হয়ে যায়); luxury = কোণার নকশা, জমিনে তারা ও লোগোর জলছাপ
// প্রিন্টে সেটিংসের "প্রিন্টের লোগো" ব্যবহার হয় (না থাকলে ওয়েবসাইটের লোগো)
export default function A4Doc({ title, titleEn, docTitle, filename, children, code, footerNote, school: schoolProp, back, multi = false, onePage = false, luxury = false }) {
  const { x, lang } = useLang();
  const fetched = useSchool(); const school = schoolProp || fetched;
  const [zoom, setZoom] = useState(1);
  const box = useRef(null), inner = useRef(null);
  const L = (bn, en) => (lang === "en" ? en : bn);
  const D = (v) => (lang === "en" ? toEnDigits(v) : v);
  const sName = schoolNameFor(school, lang);
  useDocTitle(!multi && school ? docName([sName, docTitle || title || filename]) : "");
  useEffect(() => { const f = () => setZoom(Math.min(1, (window.innerWidth - 24) / 794)); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  useEffect(() => { if (multi || !school || typeof location === "undefined" || !/[?&]print=1/.test(location.search)) return; let dead = false; (async () => { await new Promise((r) => setTimeout(r, 400)); if (!dead) await printNow(); })(); return () => { dead = true; }; }, [school, multi]);
  // এক পাতায় আঁটানো: ভেতরের লেখা বেশি লম্বা হলে অনুপাতে ছোট করা (প্রিন্টের ঠিক আগেও আবার মাপে)
  useEffect(() => {
    if (!onePage) return;
    const fit = () => { const b = box.current, i = inner.current; if (!b || !i) return; i.style.zoom = 1; const r = b.clientHeight / Math.max(1, i.scrollHeight); i.style.zoom = r < 1 ? Math.max(0.55, r - 0.004) : 1; };
    fit(); const ts = [setTimeout(fit, 300), setTimeout(fit, 1200)];
    window.addEventListener("beforeprint", fit); document.fonts?.ready?.then(fit).catch(() => {});
    const imgs = [...(box.current?.querySelectorAll("img") || [])]; imgs.forEach((i) => i.addEventListener("load", fit));
    return () => { ts.forEach(clearTimeout); window.removeEventListener("beforeprint", fit); imgs.forEach((i) => i.removeEventListener("load", fit)); };
  });
  const logoSrc = school?.printLogo || school?.logo || "/logo-print.png";
  const tagline = lang === "en" ? school?.taglineEn || school?.tagline : school?.tagline || school?.taglineEn;
  const codes = [school?.emesCode && `EMES ${L("কোড", "Code")}: ${D(school.emesCode)}`, school?.schoolCode && `${L("বিদ্যালয় কোড", "School Code")}: ${D(school.schoolCode)}`, school?.established && `${L("স্থাপিত", "Est.")}: ${D(school.established)}`].filter(Boolean);
  const header = (
    <header className="relative text-center">
      <div style={{ display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
        <div style={{ width: 84, height: 92, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <img src={logoSrc} alt="" style={{ display: "block", maxHeight: 92, maxWidth: 84, width: "auto", height: "auto", objectFit: "contain" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontFamily: "var(--font-display), var(--font-bn), sans-serif", fontWeight: 800, fontSize: 27, lineHeight: 1.15, color: "#0B0F8F", margin: 0 }}>{sName}</h1>
          {tagline && <p style={{ fontSize: 12, color: "#0A6A17", fontWeight: 700, margin: "2px 0 0" }}>★ {tagline} ★</p>}
          {(school?.address || school?.phone) && <p style={{ fontSize: 10.5, color: "#475569", margin: "4px 0 0" }}>{[school.address, school.phone, school.email].filter(Boolean).join("  |  ")}</p>}
          {codes.length > 0 && <p style={{ fontSize: 10, color: "#0B0F8F", fontWeight: 600, margin: "2px 0 0" }}>{codes.join("   •   ")}</p>}
        </div>
      </div>
      <div style={{ display: "flex", height: 5, margin: "9px 0 0", borderRadius: 3, overflow: "hidden" }}><span style={{ flex: 3, background: "#0B0F8F" }} /><span style={{ flex: 1, background: "#0F841C" }} /></div>
      <div style={{ marginTop: 11 }}>
        <h2 style={{ display: "inline-block", fontFamily: "var(--font-display), var(--font-bn), sans-serif", fontWeight: 700, fontSize: 18, lineHeight: 1.6, color: "#fff", background: "#0F841C", padding: "1px 30px", borderRadius: 999, margin: 0 }}>{title}{titleEn && <span style={{ fontSize: 12, opacity: .85 }}> · {titleEn}</span>}</h2>
      </div>
    </header>
  );
  const footer = (
    <footer style={{ position: "absolute", left: "14mm", right: "14mm", bottom: "10mm", display: "flex", justifyContent: "space-between", fontSize: 9.5, color: "#475569", borderTop: "2px solid #0B0F8F", paddingTop: 4 }}>
      <span>{footerNote || L("কম্পিউটারে তৈরি নথি", "Computer-generated document")}</span><span style={{ fontWeight: 600, color: "#0B0F8F" }}>{code}</span>
    </footer>
  );
  return (
    <div className="a4-wrap mx-auto max-w-[840px]">
      {!multi && <PrintBar back={back} title={title} onPrint={printNow} disabled={!school} label={L("প্রিন্ট / PDF সংরক্ষণ", "Print / Save as PDF")} className="!max-w-none" />}
      <div className="a4-scroll overflow-x-auto pb-4">
        <div className="a4-sheet mx-auto bg-white text-slate-900 shadow-soft" style={{ width: "210mm", minHeight: "297mm", ...(onePage ? { height: "296mm", overflow: "hidden" } : {}), padding: "13mm 14mm", zoom, boxSizing: "border-box", position: "relative", fontSize: "13px", lineHeight: 1.55, ...(luxury ? { background: "linear-gradient(180deg, #FAFBFF 0%, #FFFFFF 40%, #F3F5FF 100%)" } : {}) }}>
          {luxury && <>
            <div style={{ position: "absolute", inset: 0, backgroundImage: STAR("#10139A"), opacity: 0.9, pointerEvents: "none" }} />
            <div style={{ position: "absolute", left: "50%", top: "54%", width: "120mm", height: "120mm", transform: "translate(-50%,-50%)", opacity: 0.07, pointerEvents: "none", display: "grid", placeItems: "center" }}>
              <img src={logoSrc} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
            </div>
            <Corner style={{ left: "7mm", top: "7mm" }} /><Corner style={{ right: "7mm", top: "7mm", transform: "scaleX(-1)" }} /><Corner style={{ left: "7mm", bottom: "7mm", transform: "scaleY(-1)" }} /><Corner style={{ right: "7mm", bottom: "7mm", transform: "scale(-1,-1)" }} />
          </>}
          <div style={{ position: "absolute", inset: "5mm", border: "2px solid #0B0F8F", borderRadius: 10, pointerEvents: "none" }} />
          <div style={{ position: "absolute", inset: "6.6mm", border: "0.6px dashed #0F841C", borderRadius: 7, pointerEvents: "none" }} />
          {onePage ? (
            <div ref={box} style={{ height: "calc(296mm - 26mm - 9mm)", overflow: "hidden", position: "relative" }}>
              <div ref={inner}>{header}<main style={{ marginTop: 12, position: "relative" }}>{children}</main></div>
            </div>
          ) : <>{header}<main style={{ marginTop: 16, position: "relative" }}>{children}</main></>}
          {footer}
        </div>
      </div>
    </div>
  );
}

// একাধিক A4 নথি একসাথে (প্রোফাইল + পেমেন্ট + ফলাফল ইত্যাদি) — এক টুলবার, এক প্রিন্ট, প্রতিটি নথি আলাদা পাতায়
export function DocBundle({ docTitle, back, children }) {
  const { lang } = useLang(); const school = useSchool();
  useDocTitle(school ? docName([schoolNameFor(school, lang), docTitle]) : "");
  useEffect(() => { if (!school || typeof location === "undefined" || !/[?&]print=1/.test(location.search)) return; let dead = false; (async () => { await new Promise((r) => setTimeout(r, 500)); if (!dead) await printNow(); })(); return () => { dead = true; }; }, [school]);
  return (
    <div>
      <PrintBar back={back} title={docTitle} onPrint={printNow} disabled={!school} label={lang === "en" ? "Print / Save as PDF" : "প্রিন্ট / PDF সংরক্ষণ"} />
      {children}
    </div>
  );
}
