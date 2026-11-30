"use client";
import { PageHead, EmptyState } from "@/components/PageKit";
import { useEffect, useState } from "react";
import RoutineSheet from "@/components/RoutineSheet";
import Loader from "@/components/Loader";
import useMe from "@/hooks/useMe";
import { api } from "@/components/CrudPage";
import { useLang } from "@/components/LangProvider";

export default function MyRoutine() {
  const { x } = useLang(); const me = useMe(); const [items, setItems] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { api("GET", "/api/routines?mine=1").then((r) => (r.ok ? setItems(r.d.items) : setErr(r.d.error || x("লোড করা যায়নি")))); }, []);
  if (err) return <p className="rounded-2xl bg-red-50 p-4 text-red-700">{err}</p>;
  if (!items || !me) return <Loader compact label={x("লোড হচ্ছে...")} />;
  return <div><PageHead title={<>{x("আমার ক্লাস রুটিন")}</>} icon="calendar" className="no-print" />{items.length === 0 ? <div className="card"><EmptyState icon="calendar">{x("আপনার নামে রুটিনে কোনো ক্লাস দেওয়া হয়নি।")}</EmptyState></div> : <RoutineSheet items={items} mode="teacher" heading={me.name} filename={`routine-${me.name}`} />}</div>;
}
