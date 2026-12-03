// ব্রাইট স্টার মডেল স্কুল — v9 "অনার রোল" ডিজাইন ভাষা
// রং: গভীর নেভি + পোর্সেলিন সাদা + পিতলের সরু রেখা (শুধু রেখা ও চিহ্নে)। সবুজ/লাল/অ্যাম্বার শুধু অর্থবোধক।
// slate / red / amber / leaf-light / brand-light ইত্যাদি এখন CSS ভ্যারিয়েবল থেকে আসে (app/globals.css),
// তাই ডার্ক মোড ও ড্রয়ারের গাঢ় জমিন আলাদা ওভাররাইড ছাড়াই ঠিক রং পায়।
const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: v("ink"),
        navy: "#080F33",
        mist: v("paper"),
        brand: { DEFAULT: "#0E1B52", dark: "#080F33", light: v("b100"), soft: v("b200"), solid: "#0E1B52" },
        brass: { DEFAULT: "#B08D4A", deep: "#7D5E21", soft: "#E9DDC3", light: "#F6F0E1" },
        leaf: { DEFAULT: "#1F6B3F", deep: "#175230", soft: v("l200"), light: v("l100") },
        warm: { DEFAULT: "#454C63", light: v("s100"), soft: v("s200") },
        slate: { 50: v("s50"), 100: v("s100"), 200: v("s200"), 300: v("s300"), 400: v("s400"), 500: v("s500"), 600: v("s600"), 700: v("s700"), 800: v("s800"), 900: v("s900") },
        red: { 50: v("r50"), 100: v("r100"), 200: v("r200"), 300: v("r300"), 400: "#E5675D", 500: "#D13F33", 600: "#B42318", 700: "#912018", 800: "#7A271A", 900: "#55160C" },
        amber: { 50: v("a50"), 100: v("a100"), 200: v("a200"), 300: v("a300"), 400: "#FDB022", 500: "#DC6803", 600: "#B54708", 700: "#93370D", 800: "#7A2E0E", 900: "#4E1D09" },
      },
      // বডি: Hind Siliguri (৪০০/৬০০)। শিরোনাম ও সংখ্যা: Tiro Bangla (সেরিফ)। দুটোই next/font দিয়ে নিজের সার্ভার থেকে
      fontFamily: {
        sans: ["var(--font-bn)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-bn)", "Georgia", "serif"],
      },
      // সব কোণ একই নিয়মে: নিয়ন্ত্রণ (বাটন/ইনপুট) ৬px, কার্ড ৮px, মোডাল ১০px — পুরনো rounded-xl/2xl/3xl পেজেও এখন একই মাপ
      borderRadius: { sm: "3px", DEFAULT: "4px", md: "5px", lg: "6px", xl: "8px", "2xl": "8px", "3xl": "10px", ctl: "6px", card: "8px" },
      boxShadow: {
        soft: "0 1px 2px rgba(8,15,51,.06)",
        glow: "0 28px 64px -28px rgba(8,15,51,.55)",
      },
    },
  },
  plugins: [],
};
