"use client";
import { useRef } from "react";
import { useLang } from "./LangProvider";
import Icon from "./Icon";

// YouTube/Vimeo লিংক থেকে এমবেড ঠিকানা; সরাসরি ভিডিও ফাইল হলে <video>; অন্য কিছু হলে লিংক কার্ড
export function embedOf(url) {
  const u = String(url || "").trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return { kind: "iframe", src: `https://www.youtube.com/embed/${m[1]}` };
  m = u.match(/vimeo\.com\/(\d+)/); if (m) return { kind: "iframe", src: `https://player.vimeo.com/video/${m[1]}` };
  if (/facebook\.com|fb\.watch/.test(u)) return { kind: "iframe", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false` };
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(u)) return { kind: "video", src: u };
  return { kind: "link", src: u };
}

// হোমপেজের ভিডিও সারি: বামে-ডানে স্ক্রল করে যে ভিডিও ইচ্ছা দেখা যায়
export default function VideoStrip({ videos }) {
  const { x } = useLang(); const ref = useRef(null);
  if (!videos?.length) return null;
  const go = (d) => ref.current?.scrollBy({ left: d * Math.min(420, ref.current.clientWidth * 0.85), behavior: "smooth" });
  return (
    <section id="videos" className="scroll-mt-16">
      <div className="sec-head">
        <h2>{x("ভিডিও")}</h2>
        <div className="flex gap-1.5"><button aria-label="←" onClick={() => go(-1)} className="icon-btn !h-9 !w-9 border" style={{ borderColor: "var(--line)" }}><Icon name="left" className="h-4 w-4" /></button><button aria-label="→" onClick={() => go(1)} className="icon-btn !h-9 !w-9 border" style={{ borderColor: "var(--line)" }}><Icon name="chevronRight" className="h-4 w-4" /></button></div>
      </div>
      <div ref={ref} className="no-bar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
        {videos.map((v, i) => { const e = embedOf(v.url); return (
          <figure key={i} className="w-[82%] shrink-0 snap-start overflow-hidden rounded-[18px] border bg-white sm:w-[360px]" style={{ borderColor: "var(--line)" }}>
            <div className="aspect-video bg-black">
              {e.kind === "iframe" ? <iframe src={e.src} title={v.title || `video ${i + 1}`} loading="lazy" className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                : e.kind === "video" ? <video src={e.src} controls preload="metadata" className="h-full w-full" />
                : <a href={e.src} target="_blank" rel="noopener noreferrer" className="grid h-full w-full place-items-center text-white underline">{x("ভিডিও দেখুন")}</a>}
            </div>
            {v.title && <figcaption className="px-3.5 py-3 text-[15px] font-semibold leading-snug">{v.title}</figcaption>}
          </figure>); })}
      </div>
    </section>
  );
}
