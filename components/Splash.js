"use client";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";

// স্বাগত স্ক্রিন: সাদা জমিনে লোগো, নাম, নিচে সরু লোডিং রেখা। প্রতিটি ব্রাউজার-সেশনে একবার (layout.js-এর স্ক্রিপ্ট `no-splash` ক্লাস বসায়)।
// ট্যাপ করলে সাথে সাথে বন্ধ। প্রায় ২ সেকেন্ডে নিজে সরে যায়।
export default function Splash({ name, tagline, logo }) {
  const { t } = useLang();
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (document.documentElement.classList.contains("no-splash")) { setGone(true); return; }
    try { sessionStorage.setItem("splash", "1"); } catch {}
    const id = setTimeout(() => setGone(true), 2000);
    return () => clearTimeout(id);
  }, []);
  if (gone) return null;
  return (
    <div id="splash" role="status" aria-live="polite" onClick={() => setGone(true)}>
      <div className="sp-inner">
        <img src={logo || "/logo.webp"} alt="" className="sp-logo" />
        <h2 className="sp-rise sp-name" style={{ animationDelay: ".3s" }}>{name}</h2>
        <p className="sp-rise sp-tag" style={{ animationDelay: ".5s" }}>{tagline}</p>
      </div>
      <div className="sp-bar" aria-hidden="true"><span /></div>
      <p className="sp-load">{t.splash.loading}</p>
    </div>
  );
}
