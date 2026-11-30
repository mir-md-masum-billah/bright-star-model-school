"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import ExamNoticeDoc from "@/components/ExamNoticeDoc";
import useSchool from "@/hooks/useSchool";
import Loader from "@/components/Loader";
import Icon from "@/components/Icon";
import { useLang } from "@/components/LangProvider";

export default function Page({ params }) {
  const { id } = use(params); const { x } = useLang(); const school = useSchool();
  const [e, setE] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { fetch(`/api/public/exam-notices/${id}`).then(async (r) => { const j = await r.json(); r.ok ? setE(j) : setErr(j.error || x("নোটিশ পাওয়া যায়নি")); }).catch(() => setErr(x("নেটওয়ার্ক সমস্যা"))); }, [id]);
  return <div className="min-h-screen bg-mist p-3 sm:p-6 print:min-h-0 print:bg-white print:p-0">{err ? <div className="card mx-auto max-w-md text-center"><span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-600"><Icon name="warn" className="h-7 w-7" strokeWidth={1.6} /></span><p role="alert" className="text-red-700">{err}</p></div> : !e || !school ? <Loader compact label={x("লোড হচ্ছে...")} /> : <ExamNoticeDoc exam={e} school={school} back={<Link href="/" className="btn-ghost !py-2">{x("← হোমপেজ")}</Link>} />}</div>;
}
