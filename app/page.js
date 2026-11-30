import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Notice, Student, User } from "@/lib/models";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { tr, dateParts, num, toEnDigits } from "@/lib/translations";
import { schoolEn } from "@/lib/translations";
import { getDashboardHref } from "@/lib/session";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Icon from "@/components/Icon";
import ExamNoticeBoard from "@/components/ExamNoticeBoard";
import VideoStrip from "@/components/VideoStrip";
import ContactStrip from "@/components/ContactStrip";
import { getSettings } from "@/lib/settings";
import { memo } from "@/lib/memo";

export const dynamic = "force-dynamic";

async function getData(lang) {
  const school = await getSite(lang);
  try {
    // হোমপেজ ৩০ সেকেন্ডের ক্যাশ ব্যবহার করে (সার্ভার খরচ কমে)
    const { notices, students, teachers } = await memo("home:data", 30000, async () => {
      await connectDB();
      const [notices, students, teachers] = await Promise.all([
        Notice.find().sort({ date: -1, createdAt: -1 }).limit(5).lean(),
        Student.countDocuments({ active: true, archived: { $ne: true } }),
        User.countDocuments({ active: true, role: "teacher" }),
      ]);
      return { notices, students, teachers };
    });
    const st = await getSettings();
    return { notices, students, teachers, school, videos: st.videos || [], contacts: st.contacts || [], classes: (st.classes || []).map((c) => c.name) };
  } catch { return { notices: [], students: null, teachers: null, school, videos: [], contacts: [], classes: [] }; }
}

const digitalIcons = ["clipboard", "bars", "wallet", "megaphone", "file", "shield"];
const isFresh = (d) => { const t = Date.parse(d); return !Number.isNaN(t) && Date.now() - t < 14 * 864e5; };

export default async function Home() {
  const lang = await getLang();
  const t = tr(lang);
  const en = lang === "en";
  const L = (bn, e) => (en ? e : bn);
  const D = (v) => (en ? toEnDigits(v) : v);
  const [{ notices, students, teachers, school, videos, contacts, classes }, dash] = await Promise.all([getData(lang), getDashboardHref()]);
  const facts = [
    students !== null && { icon: "cap", text: `${num(students, lang)} ${t.hero.students}` },
    teachers !== null && { icon: "users", text: `${num(teachers, lang)} ${t.hero.teachers}` },
    school.established && { icon: "calendar", text: L(`${D(school.established)} সালে প্রতিষ্ঠিত`, `Founded ${D(school.established)}`) },
  ].filter(Boolean);

  return (
    <div className="has-tabbar min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="home" />
      <main className="mx-auto max-w-5xl px-4 pb-10 pt-4">
        {/* স্কুলের পরিচয়: প্রথম দৃশ্যেই নাম, লগইন ও ভর্তির বাটন */}
        <section className="hero-hq p-5 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white sm:h-20 sm:w-20"><img src={school.logo || "/logo.webp"} alt="" className="h-12 w-12 object-contain sm:h-14 sm:w-14" /></span>
            <div className="min-w-0">
              <h1 className="text-[1.6rem] font-semibold leading-tight text-white sm:text-4xl">{school.name}</h1>
              <p className="mt-1 text-[15px] text-white/75 sm:text-lg">{school.tagline}</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] text-white/85">
            {L("প্লে থেকে নবম শ্রেণি", "Play to Class Nine")}
            {school.special && <span className="text-white/70">{L("। ", ". ")}{en && school.special === "ভোকেশনাল পড়ার সুযোগ" ? schoolEn.special : school.special}</span>}
          </p>
          {facts.length > 0 && <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-white/75">{facts.map((f) => <li key={f.text} className="flex items-center gap-1.5"><Icon name={f.icon} className="h-4 w-4" strokeWidth={1.8} />{f.text}</li>)}</ul>}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:max-w-md">
            <Link href={dash || "/login"} className="btn sm:flex-1 bg-white font-semibold text-[#0F1D45]">{dash ? t.nav.dashboard : t.hero.login}</Link>
            <Link href="/admission" className="btn sm:flex-1 border border-white/35 font-semibold text-white">{t.hero.apply}</Link>
          </div>
        </section>

        <div className="mt-2 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            {/* নোটিশ বোর্ড */}
            <div className="sec-head"><h2>{t.board.title}</h2><Link href="/notices">{t.app.seeAll}<Icon name="chevronRight" className="h-4 w-4" strokeWidth={2} /></Link></div>
            {notices.length === 0 ? <p className="list-card p-5 text-center text-slate-500">{t.board.empty}</p> : (
              <ul className="list-card">
                {notices.map((n) => { const d = dateParts(n.date, lang); return (
                  <li key={String(n._id)}>
                    <Link href="/notices" className="list-row !items-start !py-3">
                      <span className="date-block"><span><b className="block text-xl">{d ? d.day : "—"}</b><span className="text-[11px]">{d ? d.month : ""}</span></span></span>
                      <span className="min-w-0 flex-1 pt-0.5 leading-snug">{n.title}{isFresh(n.date) && <span className="chip ml-2 align-middle">{t.board.fresh}</span>}</span>
                    </Link>
                  </li>); })}
              </ul>
            )}

            <ExamNoticeBoard />

            {classes.length > 0 && (
              <>
                <div className="sec-head"><h2>{L("শ্রেণি ও বিভাগ", "Classes and groups")}</h2><Link href="/about#classes">{t.app.seeAll}<Icon name="chevronRight" className="h-4 w-4" strokeWidth={2} /></Link></div>
                <ul className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">{classes.map((c) => <li key={c} className="shrink-0 rounded-[14px] border bg-white px-4 py-2 font-semibold" style={{ borderColor: "var(--line)" }}>{c}</li>)}</ul>
              </>
            )}

            <VideoStrip videos={videos.map((v) => ({ title: v.title, url: v.url }))} />
          </div>

          <div className="min-w-0">
            {/* ডিজিটাল ক্যাম্পাস */}
            <div className="sec-head"><h2>{t.digital.title}</h2><Link href="/about#portal">{t.app.seeAll}<Icon name="chevronRight" className="h-4 w-4" strokeWidth={2} /></Link></div>
            <p className="mb-3 text-[15px] leading-7 text-slate-600">{t.digital.lead}</p>
            <ul className="list-card">
              {t.digital.items.map((it, i) => (
                <li key={it.t} className="flex gap-3 p-3.5">
                  <span className="icon-chip"><Icon name={digitalIcons[i]} className="h-5 w-5" strokeWidth={1.7} /></span>
                  <div className="min-w-0"><h3 className="text-[15px] font-bold text-ink">{it.t}</h3><p className="text-sm leading-6 text-slate-600">{it.d}</p></div>
                </li>
              ))}
            </ul>

            <ContactStrip contacts={contacts.map((c) => ({ name: c.name, role: c.role, phone: c.phone, photo: c.photo }))} title={L("যোগাযোগের ফোন নম্বর", "Contact numbers")} />
          </div>
        </div>

        {/* ভর্তির আহ্বান */}
        <section className="panel mt-8 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:!p-6">
          <div className="max-w-xl"><h2 className="text-lg leading-snug text-ink sm:text-xl">{t.cta.title}</h2><p className="mt-1.5 text-[15px] text-slate-700">{t.cta.body}</p></div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-0 sm:flex sm:shrink-0">
            <Link href="/admission" className="btn-primary">{t.cta.apply}</Link>
            <Link href="/notices" className="btn-ghost">{t.cta.notices}</Link>
          </div>
        </section>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
