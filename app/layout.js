import "./globals.css";
import { Hind_Siliguri, Tiro_Bangla } from "next/font/google";
import { createHash } from "node:crypto";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { LangProvider } from "@/components/LangProvider";
import DialogHost from "@/components/Dialog";

// দুটি ফন্ট, নিজের সার্ভার থেকে (গুগলে আলাদা কোনো অনুরোধ যায় না):
//  • Hind Siliguri — বডি ও ইন্টারফেস; শুধু ৪০০ ও ৬০০ ওজন (বাকি ওজন কাছের টায় রূপ নেয়) — ফাইল কম, রেন্ডার দ্রুত
//  • Tiro Bangla — শিরোনাম ও বড় সংখ্যা; একটাই ওজন (সেরিফ), তাই কোনো কৃত্রিম বোল্ড নেই
const body = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "600"], variable: "--font-bn", display: "swap" });
const display = Tiro_Bangla({ subsets: ["bengali", "latin"], weight: "400", variable: "--font-display", display: "swap" });

export async function generateMetadata() {
  const lang = await getLang();
  const s = await getSite(lang);
  // লোগো বদলালে ?v= বদলে যায়, তাই ব্রাউজারের পুরোনো ফেভিকন আটকে থাকে না
  const v = s.logo ? createHash("md5").update(s.logo).digest("hex").slice(0, 8) : "0";
  const icon = `/favicon?v=${v}`;
  return { title: { default: s.name, template: `%s · ${s.name}` }, description: s.tagline, icons: { icon, shortcut: icon, apple: icon } };
}
export const viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F6F5F1" }, { media: "(prefers-color-scheme: dark)", color: "#070B16" }],
};

// সংরক্ষিত থিম (লাইট/ডার্ক) পেইন্টের আগেই বসে, তাই ঝিলিক দেয় না; সংরক্ষিত না থাকলে ডিভাইসের সেটিং অনুসরণ করে
const themeScript = `try{var d=document.documentElement,t=localStorage.getItem("theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)d.classList.add("dark")}catch(e){}`;

export default async function RootLayout({ children }) {
  const lang = await getLang();
  // ইংরেজি অনুবাদ-তালিকা শুধু ইংরেজি পেজে সার্ভার থেকে যায়; বাংলায় কিছুই নামে না
  const dict = lang === "en" ? (await import("@/lib/admin-en")).adminEn : null;
  return (
    <html lang={lang === "en" ? "en" : "bn"} className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-sans">
        <LangProvider lang={lang} dict={dict}>
          {children}
          <DialogHost />
        </LangProvider>
      </body>
    </html>
  );
}
