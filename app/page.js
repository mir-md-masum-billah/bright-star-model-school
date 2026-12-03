import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Notice, Student, User } from "@/lib/models";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { tr, dateParts, num, toEnDigits, schoolEn } from "@/lib/translations";
import { getDashboardHref } from "@/lib/session";
import { mediumLogo } from "@/lib/logo";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Icon from "@/components/Icon";
import Star from "@/components/Star";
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
    students !== null && { k: t.hero.students, v: num(students, lang) },
    teachers !== null && { k: t.hero.teachers, v: num(teachers, lang) },
    school.established && { k: t.hero.est, v: D(school.established) },
  ].filter(Boolean);
  const gname = (g) => (en ? schoolEn.groupNames?.[g] || g : g);
  const special = en && school.special === "ভোকেশনাল পড়ার সুযোগ" ? schoolEn.special : school.special;

  return (
    <div className="min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="home" />
      <main>
        {/* হিরো: প্রতীক, নাম, মোটো; ভর্তির বাটনটিই একমাত্র পিতল-রঙা বাটন */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">{school.name}</h1>
              {school.tagline && <p className="motto"><i /><Star />{school.tagline}<Star /><i /></p>}
              <p className="hero-sub">{L("প্লে থেকে নবম শ্রেণি", "Play to Class Nine")}{special && <>{L("। ", ". ")}{special}</>}</p>
              <div className="hero-cta">
                <Link href="/admission" className="btn-gold">{t.hero.apply}</Link>
                <Link href={dash || "/login"} className="btn-light">{dash ? t.nav.dashboard : t.hero.login}</Link>
              </div>
            </div>
            <div className="hero-emblem"><span className="medal"><img src={mediumLogo(school.logo)} alt="" width="360" height="409" fetchPriority="high" decoding="async" /></span></div>
          </div>
          {facts.length > 0 && (
            <div className="wrap"><dl className="hero-facts">{facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl></div>
          )}
        </section>

        {/* নোটিশ বোর্ড ও পরীক্ষার রুটিন */}
        <section className="section">
          <div className="wrap grid gap-x-14 gap-y-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <div className="sec-head !mt-0"><h2>{t.board.title}</h2><Link href="/notices">{t.app.seeAll}<Icon name="chevronRight" className="h-4 w-4" strokeWidth={2} /></Link></div>
              {notices.length === 0 ? <p className="py-6 text-slate-500">{t.board.empty}</p> : (
                <ul className="ledger">
                  {notices.map((n) => { const d = dateParts(n.date, lang); return (
                    <li key={String(n._id)}>
                      <Link href="/notices" className="ledger-row">
                        <span className="ledger-date"><b>{d ? d.day : "—"}</b><span>{d ? d.month : ""}</span></span>
                        <span className="ledger-title">{n.title}{isFresh(n.date) && <span className="new-mark"><Star className="h-3 w-3" />{t.board.fresh}</span>}</span>
                      </Link>
                    </li>); })}
                </ul>
              )}
            </div>
            <div className="min-w-0"><ExamNoticeBoard /></div>
          </div>
        </section>

        {/* পরিচয়: স্কুলের নিজের কথা, শ্রেণি ও বিভাগ */}
        <section className="section bg-white">
          <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <h2 className="section-title">{t.nav.about}</h2>
              <span className="rule mt-4" />
              <p className="statement mt-6">{school.about}</p>
              {school.founderName && <p className="mt-6 text-[15px] text-slate-600"><b className="font-semibold text-ink">{school.founderName}</b>, {en && school.founderTitle === "প্রতিষ্ঠাতা প্রধান শিক্ষক" ? schoolEn.founderTitle : school.founderTitle}</p>}
              <Link href="/about" className="btn-ghost mt-7">{t.app.about}<Icon name="arrowRight" className="h-4 w-4" /></Link>
            </div>
            {(classes.length > 0 || school.groups.length > 0) && (
              <div id="classes" className="scroll-mt-24">
                <h3 className="mb-4 font-display text-xl font-normal text-ink">{L("শ্রেণি ও বিভাগ", "Classes and groups")}</h3>
                {classes.length > 0 && <ul className="index-grid">{classes.map((c) => <li key={c}>{c}</li>)}</ul>}
                {school.groups.length > 0 && <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold text-slate-700">{school.groups.map((g) => <li key={g} className="flex items-center gap-2"><Star className="h-3 w-3 text-brass" />{gname(g)}</li>)}</ul>}
              </div>
            )}
          </div>
        </section>

        {/* ডিজিটাল ক্যাম্পাস */}
        <section className="section">
          <div className="wrap">
            <div className="max-w-2xl"><h2 className="section-title">{t.digital.title}</h2><span className="rule mt-4" /><p className="lead mt-5">{t.digital.lead}</p></div>
            <ul className="feature-grid cols-3 mt-10">
              {t.digital.items.map((it, i) => (
                <li key={it.t} className="feature"><span className="feature-icon"><Icon name={digitalIcons[i]} className="h-5 w-5" strokeWidth={1.5} /></span><h3>{it.t}</h3><p>{it.d}</p></li>
              ))}
            </ul>
          </div>
        </section>

        {(videos.length > 0 || contacts.length > 0) && (
          <section className="section bg-white">
            <div className={`wrap grid gap-x-14 gap-y-14 ${videos.length > 0 && contacts.length > 0 ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : "max-w-4xl"}`}>
              {videos.length > 0 && <div className="min-w-0"><VideoStrip videos={videos.map((v) => ({ title: v.title, url: v.url }))} /></div>}
              {contacts.length > 0 && <div className="min-w-0"><ContactStrip contacts={contacts.map((c) => ({ name: c.name, role: c.role, phone: c.phone, photo: c.photo }))} title={L("যোগাযোগের ফোন নম্বর", "Contact numbers")} /></div>}
            </div>
          </section>
        )}

        {/* ভর্তির আহ্বান */}
        <section className="band-deep">
          <div className="wrap grid gap-7 py-14 md:grid-cols-[1fr_auto] md:items-center md:py-16">
            <div><h2 className="cta-title">{t.cta.title}</h2><p className="mt-3 max-w-xl text-white/75">{t.cta.body}</p></div>
            <div className="grid grid-cols-2 gap-3 md:flex"><Link href="/admission" className="btn-gold">{t.cta.apply}</Link><Link href="/notices" className="btn-light">{t.cta.notices}</Link></div>
          </div>
        </section>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
