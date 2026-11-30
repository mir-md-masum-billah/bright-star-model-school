"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ResultCardDoc from "@/components/ResultCardDoc";
import Loader from "@/components/Loader";
import Icon from "@/components/Icon";
import { useLang } from "@/components/LangProvider";

export default function Page() {
  const { x } = useLang(); const [d, setD] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { fetch(`/api/results/card${location.search.replace(/&?print=1/, "")}`).then(async (r) => { const j = await r.json(); r.ok ? setD(j) : setErr(j.error || x("লোড করা যায়নি")); }).catch(() => setErr(x("নেটওয়ার্ক সমস্যা"))); }, []); // eslint-disable-line
  return <div className="min-h-screen bg-mist p-3 sm:p-6 print:min-h-0 print:bg-white print:p-0">{err ? <div className="card mx-auto max-w-md text-center"><span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-600"><Icon name="warn" className="h-7 w-7" strokeWidth={1.6} /></span><p role="alert" className="text-red-700">{err}</p></div> : !d ? <Loader compact label={x("লোড হচ্ছে...")} /> : <ResultCardDoc data={d} back={<Link href="/student" className="btn-ghost !py-2">{x("← ফিরে যান")}</Link>} />}</div>;
}
