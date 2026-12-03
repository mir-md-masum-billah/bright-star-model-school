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
          <span className="icon-chip danger !h-14 !w-14"><Icon name="warn" className="h-7 w-7" strokeWidth={1.5} /></span>
          <h1 className="mt-5 text-2xl text-ink">{t.error.title}</h1>
          <span className="rule mx-auto mt-4" />
          <p className="mt-4 leading-8 text-slate-600">{t.error.body}</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button className="btn-primary" onClick={() => reset()}>{t.error.retry}</button>
            <Link href="/" className="btn-ghost">{t.error.home}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
