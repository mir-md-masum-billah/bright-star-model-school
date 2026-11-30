// A4 নথির ভেতরের অংশের সাধারণ নকশা-উপকরণ (ধাপ ৪): রং, ফিল্ড-লেবেল, সেকশন-শিরোনাম, টেবিল-স্টাইল, গ্রেড-ব্যাজ, স্বাক্ষর, মোহর/সিল, ছবির ঘর।
// সবকিছু inline style — প্রিন্টে ব্যাকগ্রাউন্ড রং যেন বাদ না পড়ে (print-color-adjust: exact)। প্রিন্ট সবসময় হালকা জমিনে।
export const C = { navy: "#0B0F8F", blue: "#10139A", green: "#0F841C", greenD: "#0A6A17", tint: "#F3F5FF", tint2: "#E9ECFD", gTint: "#E3F5E6", gLine: "#A5E3AD", line: "#C9CEF5", ink: "#0f172a", mute: "#64748b", red: "#b91c1c", amber: "#b45309" };
export const EXACT = { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" };
export const HEAD = "var(--font-display), var(--font-bn), sans-serif";

// তথ্যের ঘর: হালকা নীল জমিন + সবুজ বাম-দাগ। span = কয়টি কলাম জুড়ে (true = ২)
export function Fld({ l, children, span, dense = false }) {
  return (
    <div style={{ gridColumn: span ? `span ${span === true ? 2 : span}` : undefined, background: C.tint, borderLeft: `3px solid ${C.green}`, borderRadius: "0 6px 6px 0", padding: dense ? "2px 8px 3px" : "4px 10px 5px", breakInside: "avoid", ...EXACT }}>
      <p style={{ fontSize: dense ? 9 : 9.5, color: C.mute, margin: 0, lineHeight: 1.3 }}>{l}</p>
      <p style={{ fontSize: dense ? 12 : 12.5, fontWeight: 700, color: C.ink, margin: 0, minHeight: "1.3em", lineHeight: 1.35, wordBreak: "break-word" }}>{children || "—"}</p>
    </div>
  );
}

// সেকশনের শিরোনাম: সবুজ ক্রম-বর্গ (n থাকলে) বা দাগ + নীল শিরোনাম + মিলিয়ে যাওয়া রেখা
export function Sec({ n, children, right, mt = 14 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: `${mt}px 0 7px`, breakAfter: "avoid", ...EXACT }}>
      {n != null ? <span style={{ width: 20, height: 20, borderRadius: 6, background: C.green, color: "#fff", fontSize: 11, fontWeight: 800, display: "grid", placeItems: "center", flexShrink: 0 }}>{n}</span> : <span style={{ width: 5, height: 16, borderRadius: 3, background: C.green, flexShrink: 0 }} />}
      <h3 style={{ fontFamily: HEAD, fontSize: 13, fontWeight: 800, color: C.navy, margin: 0 }}>{children}</h3>
      <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg,${C.line},transparent)` }} />
      {right}
    </div>
  );
}

// নীল ব্যানার (পরীক্ষার নাম ইত্যাদি)
export function Banner({ children, right, size = 17 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: `linear-gradient(90deg,${C.navy},${C.blue})`, color: "#fff", borderRadius: 10, padding: "7px 16px", ...EXACT }}>
      <p style={{ fontFamily: HEAD, fontSize: size, fontWeight: 800, margin: 0, lineHeight: 1.35 }}>{children}</p>
      {right && <span style={{ background: C.green, color: "#fff", borderRadius: 99, padding: "1px 12px", fontSize: 11.5, fontWeight: 700, whiteSpace: "nowrap", ...EXACT }}>{right}</span>}
    </div>
  );
}

export function Pill({ children, bg = C.tint2, color = C.navy, bd }) {
  return <span style={{ display: "inline-block", background: bg, color, border: `1px solid ${bd || bg}`, borderRadius: 99, padding: "0 10px", fontSize: 10.5, fontWeight: 700, lineHeight: 1.7, whiteSpace: "nowrap", ...EXACT }}>{children}</span>;
}

// টেবিল: নীল হেডার, স্ট্রাইপড সারি, হালকা সীমারেখা, সবুজ মোট-সারি
export function tbl({ dense = false, fs } = {}) {
  const f = fs || (dense ? 10.5 : 11.5);
  const th = { background: C.navy, color: "#fff", padding: dense ? "5px 4px" : "7px 6px", fontSize: f - 0.5, fontWeight: 700, textAlign: "center", border: `1px solid ${C.navy}`, ...EXACT };
  const td = { padding: dense ? "4px 4px" : "6px 6px", fontSize: f, textAlign: "center", border: `1px solid ${C.line}`, ...EXACT };
  const tdL = { ...td, textAlign: "left" };
  const table = { width: "100%", borderCollapse: "collapse", border: `1.5px solid ${C.navy}`, ...EXACT };
  const row = (i) => ({ breakInside: "avoid", background: i % 2 ? C.tint : "#fff", ...EXACT });
  const total = { background: C.gTint, fontWeight: 800, ...EXACT };
  return { th, td, tdL, table, row, total };
}

// গ্রেডের রং: A+ গাঢ় সবুজ … F লাল
export const gradeTone = (g) => ({ "A+": ["#0F841C", "#fff", "#0F841C"], A: ["#DDF3E0", "#0A6A17", "#9FD9A8"], "A-": ["#E3F1FB", "#0B5C8F", "#A6CDEA"], B: ["#E9ECFD", "#0B0F8F", "#B8BFF0"], C: ["#FEF3C7", "#92400E", "#F2D98A"], D: ["#FFEDD5", "#9A3412", "#F6C79A"], F: ["#B91C1C", "#fff", "#B91C1C"] }[g] || ["#E9ECFD", "#0B0F8F", "#B8BFF0"]);
export function Grade({ g, big = false }) {
  const [bg, fg, bd] = gradeTone(g);
  return <span style={{ display: "inline-block", minWidth: big ? 38 : 28, background: bg, color: fg, border: `1px solid ${bd}`, borderRadius: 99, padding: big ? "1px 10px" : "0 7px", fontSize: big ? 14 : 11, fontWeight: 800, lineHeight: big ? 1.5 : 1.6, textAlign: "center", ...EXACT }}>{g}</span>;
}

// মোহর/সিলের জায়গা
export function Seal({ label, size = 64 }) {
  return <div style={{ width: size, height: size, borderRadius: "50%", border: `1.5px dashed ${C.navy}`, display: "grid", placeItems: "center", textAlign: "center", color: "#94a3b8", fontSize: 9, lineHeight: 1.25, padding: 6, boxSizing: "border-box", flexShrink: 0 }}><span>{label}</span></div>;
}

// স্বাক্ষরের সারি: items = লেবেলের তালিকা; seal = সিলের লেবেল; sealAt = কোন অবস্থানে সিল বসবে
export function Signs({ items, seal, sealAt, mt = 34, sealSize = 64 }) {
  const parts = items.map((t) => ({ t }));
  if (seal) parts.splice(sealAt ?? Math.floor(items.length / 2), 0, { seal: true });
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 10, marginTop: mt, breakInside: "avoid" }}>
      {parts.map((p, i) => p.seal ? <Seal key={"s" + i} label={seal} size={sealSize} /> : (
        <div key={p.t} style={{ minWidth: 120, textAlign: "center", borderTop: `1.5px solid ${C.navy}`, paddingTop: 3, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>{p.t}</div>
      ))}
    </div>
  );
}

// ছবির ঘর: নীল ফ্রেম + ভেতরে ছবি/লেবেল
export function Photo({ src, w = 100, h = 122, label }) {
  return (
    <div style={{ width: w, height: h, border: `2px solid ${C.navy}`, borderRadius: 8, padding: 3, background: "#fff", boxSizing: "border-box", flexShrink: 0, ...EXACT }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 4, overflow: "hidden", background: C.tint, display: "grid", placeItems: "center" }}>
        {src ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : <span style={{ fontSize: 10, color: "#94a3b8", textAlign: "center" }}>{label}</span>}
      </div>
    </div>
  );
}

// ছোট চিপ: "লেবেল  মান"
export function Chip({ l, children }) {
  return <span style={{ display: "inline-flex", alignItems: "baseline", gap: 5, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 99, padding: "1px 11px", fontSize: 11.5, ...EXACT }}><span style={{ fontSize: 9.5, color: C.mute }}>{l}</span><b style={{ color: C.navy }}>{children || "—"}</b></span>;
}

// পরিসংখ্যান-টাইল (মোট নম্বর, জিপিএ ইত্যাদি)
export function Stat({ label, value, sub, color = C.navy, fs = 20 }) {
  return (
    <div style={{ flex: 1, background: C.tint, border: `1px solid ${C.line}`, borderTopWidth: 3, borderTopColor: C.green, borderRadius: 8, padding: "5px 4px 6px", textAlign: "center", ...EXACT }}>
      <p style={{ fontSize: 9.5, color: C.mute, margin: 0 }}>{label}</p>
      <p style={{ fontFamily: HEAD, fontSize: fs, fontWeight: 800, color, margin: "1px 0 0", lineHeight: 1.15 }}>{value}</p>
      {sub && <p style={{ fontSize: 9, color: "#94a3b8", margin: 0 }}>{sub}</p>}
    </div>
  );
}

// তথ্য-বাক্স (নির্দেশনা, নোট): সবুজ বাম-দাগসহ
export function Note({ title, children, tone = "g" }) {
  const t = tone === "r" ? ["#FEF2F2", C.red, "#F3C1C1"] : tone === "b" ? [C.tint, C.navy, C.line] : [C.gTint, C.greenD, C.gLine];
  return (
    <div style={{ background: t[0], border: `1px solid ${t[2]}`, borderLeft: `4px solid ${t[1]}`, borderRadius: "4px 8px 8px 4px", padding: "6px 12px", breakInside: "avoid", ...EXACT }}>
      {title && <p style={{ fontSize: 11, fontWeight: 800, color: t[1], margin: "0 0 2px" }}>{title}</p>}
      <div style={{ fontSize: 12, color: "#1e293b", lineHeight: 1.6 }}>{children}</div>
    </div>
  );
}
