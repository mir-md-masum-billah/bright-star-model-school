"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { useLang } from "@/components/LangProvider";

// কোনো পেজে অপ্রত্যাশিত সমস্যা হলে সাদা পর্দার বদলে এটি দেখায়
export default function ErrorPage({ reset }) {
  const { t } = useLang();
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="card w-full max-w-md text-center">
        <div className="px-2 py-6">
          <span className="icon-chip !h-14 !w-14 !rounded-full !bg-red-100 !text-red-600"><Icon name="warn" className="h-7 w-7" strokeWidth={1.7} /></span>
          <h1 className="mt-4 text-2xl text-ink">{t.error.title}</h1>
          <p className="mt-3 leading-8 text-slate-600">{t.error.body}</p>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <button className="btn-primary" onClick={() => reset()}>{t.error.retry}</button>
            <Link href="/" className="btn-ghost">{t.error.home}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
