import Link from "next/link";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { tr, schoolEn } from "@/lib/translations";
import { getDashboardHref } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { telHref } from "@/lib/phone";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ContactStrip from "@/components/ContactStrip";
import Icon from "@/components/Icon";
import Star from "@/components/Star";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return { title: tr(await getLang()).about.title }; }

const featureIcons = ["book", "clipboard", "monitor", "star"];
const digitalIcons = ["check", "trend", "wallet", "megaphone", "inbox", "shield"];

export default async function About() {
  const lang = await getLang();
  const t = tr(lang);
  const en = lang === "en";
  const school = await getSite(lang);
  const dash = await getDashboardHref();
  let classes = [], contacts = [];
  try { const st = await getSettings(); classes = (st.classes || []).map((c) => c.name); contacts = st.contacts || []; } catch {}
  const gname = (g) => (en ? schoolEn.groupNames[g] || g : g);
  const mapHref = school.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(school.address)}` : "";
  const founderTitle = en && school.founderTitle === "প্রতিষ্ঠাতা প্রধান শিক্ষক" ? schoolEn.founderTitle : school.founderTitle;
  return (
    <div className="min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="about" />
      <main>
        <header className="page-top">
          <div className="wrap"><h1>{t.about.title}</h1><span className="rule mt-4" />{school.tagline && <p className="mt-4 flex items-center gap-2 text-slate-600"><Star className="h-3 w-3 text-brass" />{school.tagline}</p>}</div>
        </header>

        <section className="section">
          <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
            <p className="statement">{school.about}</p>
            {school.founderName && (
              <aside className="self-start border-l-2 border-brass pl-6">
                <p className="text-sm text-slate-500">{founderTitle}</p>
                <p className="mt-1 font-display text-2xl text-ink">{school.founderName}</p>
              </aside>
            )}
          </div>
          <div className="wrap mt-12">
            <ul className="feature-grid">
              {school.features.map((f, i) => (
                <li key={f.t} className="feature"><span className="feature-icon"><Icon name={featureIcons[i % featureIcons.length]} className="h-5 w-5" strokeWidth={1.5} /></span><h3>{f.t}</h3><p>{f.d}</p></li>
              ))}
            </ul>
          </div>
        </section>

        {(school.groups.length > 0 || classes.length > 0) && (
          <section id="classes" className="section scroll-mt-20 bg-white">
            <div className="wrap">
              <h2 className="section-title">{en ? "Classes and groups" : "শ্রেণি ও বিভাগ"}</h2><span className="rule mt-4" />
              {classes.length > 0 && <ul className="index-grid mt-8">{classes.map((c) => <li key={c}>{c}</li>)}</ul>}
              {school.groups.length > 0 && <ul className="mt-6 grid gap-3 sm:grid-cols-3">{school.groups.map((g) => <li key={g} className="tile"><Icon name="book" className="h-5 w-5 shrink-0" strokeWidth={1.6} />{gname(g)}</li>)}</ul>}
            </div>
          </section>
        )}

        <section id="portal" className="section scroll-mt-20">
          <div className="wrap">
            <div className="max-w-2xl"><h2 className="section-title">{t.digital.title}</h2><span className="rule mt-4" /><p className="lead mt-5">{t.digital.lead} {t.digital.body}</p></div>
            <ul className="feature-grid cols-3 mt-10">
              {t.digital.items.map((it, i) => (
                <li key={it.t} className="feature"><span className="feature-icon"><Icon name={digitalIcons[i]} className="h-5 w-5" strokeWidth={1.5} /></span><h3>{it.t}</h3><p>{it.d}</p></li>
              ))}
            </ul>
            <h3 className="mb-5 mt-14 font-display text-2xl font-normal text-ink">{t.digital.stepsTitle}</h3>
            <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2">
              {t.digital.steps.map((s, i) => (
                <li key={s.t} className="flex gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass font-display text-lg text-brass-deep">{en ? i + 1 : ["১", "২", "৩", "৪"][i]}</span><div><p className="font-semibold text-slate-800">{s.t}</p><p className="text-[15px] leading-7 text-slate-600">{s.d}</p></div></li>
              ))}
            </ol>
            <Link href={dash || "/login"} className="btn-primary mt-9 w-full sm:w-auto">{dash ? t.nav.dashboard : t.digital.cta}</Link>
          </div>
        </section>

        <section id="contact" className="section scroll-mt-20 bg-white">
          <div className="wrap grid gap-x-14 gap-y-14 lg:grid-cols-2">
            <ContactStrip contacts={contacts.filter((c) => c.phone).map((c) => ({ name: c.name, role: c.role, phone: c.phone, photo: c.photo }))} title={en ? "Contact numbers" : "যোগাযোগের ফোন নম্বর"} />
            {(school.address || school.phone) && (
              <div className="min-w-0">
                <div className="sec-head !mt-0"><h2>{en ? "Find us" : "ঠিকানা"}</h2></div>
                <div className="list-card">
                  {school.address && <a href={mapHref} target="_blank" rel="noopener noreferrer" className="list-row"><span className="icon-chip"><Icon name="pin" className="h-5 w-5" strokeWidth={1.5} /></span><span className="min-w-0 flex-1 font-normal">{school.address}</span><Icon name="chevronRight" className="h-[18px] w-[18px] shrink-0 text-slate-400" /></a>}
                  {school.phone && <a href={telHref(school.phone)} className="list-row"><span className="icon-chip"><Icon name="phone" className="h-5 w-5" strokeWidth={1.5} /></span><span className="min-w-0 flex-1">{school.phone}</span><Icon name="chevronRight" className="h-[18px] w-[18px] shrink-0 text-slate-400" /></a>}
                </div>
              </div>
            )}
          </div>
        </section>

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
