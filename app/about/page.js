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
  return (
    <div className="has-tabbar min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="about" />
      <main className="mx-auto max-w-5xl px-4 pt-5">
        <h1 className="text-2xl sm:text-3xl">{t.about.title}</h1>
        <section className="card mt-4">
          <div className="flex items-center gap-3"><img src={school.logo || "/logo.webp"} alt="" className="h-14 w-14 shrink-0 object-contain" /><div className="min-w-0"><p className="font-bold text-ink">{school.name}</p><p className="text-sm text-slate-600">{school.tagline}</p></div></div>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">{school.about}</p>
          {school.founderName && <div className="mt-4 flex items-center gap-3 rounded-xl bg-leaf-light p-3"><span className="icon-chip leaf !bg-white"><Icon name="users" className="h-5 w-5" strokeWidth={1.7} /></span><div><p className="text-sm text-slate-600">{en && school.founderTitle === "প্রতিষ্ঠাতা প্রধান শিক্ষক" ? schoolEn.founderTitle : school.founderTitle}</p><p className="font-bold text-ink">{school.founderName}</p></div></div>}
        </section>

        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {school.features.map((f, i) => (
            <li key={f.t} className="card flex gap-3 !p-3.5"><span className="icon-chip"><Icon name={featureIcons[i % featureIcons.length]} className="h-5 w-5" strokeWidth={1.7} /></span><div className="min-w-0"><h2 className="text-base font-bold text-ink">{f.t}</h2><p className="mt-0.5 text-[15px] leading-7 text-slate-600">{f.d}</p></div></li>
          ))}
        </ul>

        {(school.groups.length > 0 || classes.length > 0) && (
          <section id="classes" className="scroll-mt-20">
            <div className="sec-head"><h2>{en ? "Classes and groups" : "শ্রেণি ও বিভাগ"}</h2></div>
            {classes.length > 0 && <ul className="flex flex-wrap gap-2">{classes.map((c) => <li key={c} className="rounded-lg border border-brand/15 bg-brand-light px-3 py-1.5 text-[15px] font-semibold text-brand">{c}</li>)}</ul>}
            {school.groups.length > 0 && <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">{school.groups.map((g) => <li key={g} className="tile"><Icon name="book" className="h-5 w-5 shrink-0" strokeWidth={1.7} />{gname(g)}</li>)}</ul>}
          </section>
        )}

        <section id="portal" className="scroll-mt-20">
          <div className="sec-head"><h2>{t.digital.title}</h2></div>
          <p className="max-w-3xl text-base leading-8 text-slate-700">{t.digital.lead} {t.digital.body}</p>
          <ul className="list-card mt-3">
            {t.digital.items.map((it, i) => (
              <li key={it.t} className="flex gap-3 p-3.5">
                <span className="icon-chip leaf"><Icon name={digitalIcons[i]} className="h-5 w-5" strokeWidth={1.7} /></span>
                <div className="min-w-0"><h3 className="text-base font-bold text-ink">{it.t}</h3><p className="text-[15px] leading-7 text-slate-600">{it.d}</p></div>
              </li>
            ))}
          </ul>
          <h3 className="mb-3 mt-6 text-base font-bold text-ink">{t.digital.stepsTitle}</h3>
          <ol className="card space-y-4 !p-4">
            {t.digital.steps.map((s, i) => (
              <li key={s.t} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{en ? i + 1 : ["১", "২", "৩", "৪"][i]}</span><div><p className="font-semibold text-slate-800">{s.t}</p><p className="text-[15px] text-slate-600">{s.d}</p></div></li>
            ))}
          </ol>
          <Link href={dash || "/login"} className="btn-primary mt-4 w-full sm:w-auto">{dash ? t.nav.dashboard : t.digital.cta}</Link>
        </section>

        <div id="contact" className="scroll-mt-20">
          <ContactStrip contacts={contacts.filter((c) => c.phone).map((c) => ({ name: c.name, role: c.role, phone: c.phone, photo: c.photo }))} title={en ? "Contact numbers" : "যোগাযোগের ফোন নম্বর"} />
          {(school.address || school.phone) && (
            <div className="list-card mt-4">
              {school.address && <a href={mapHref} target="_blank" rel="noopener noreferrer" className="list-row"><span className="icon-chip"><Icon name="pin" className="h-5 w-5" strokeWidth={1.7} /></span><span className="min-w-0 flex-1 font-normal text-slate-800">{school.address}</span><Icon name="chevronRight" className="h-[18px] w-[18px] shrink-0 text-slate-400" /></a>}
              {school.phone && <a href={telHref(school.phone)} className="list-row"><span className="icon-chip leaf"><Icon name="phone" className="h-5 w-5" strokeWidth={1.7} /></span><span className="min-w-0 flex-1">{school.phone}</span><Icon name="chevronRight" className="h-[18px] w-[18px] shrink-0 text-slate-400" /></a>}
            </div>
          )}
        </div>

        <section className="panel mt-8 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:!p-5">
          <div className="max-w-xl"><h2 className="text-lg font-bold text-leaf-deep">{t.cta.title}</h2><p className="mt-1 text-[15px] text-slate-700">{t.cta.body}</p></div>
          <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-0"><Link href="/admission" className="btn-primary">{t.cta.apply}</Link><Link href="/notices" className="btn-ghost">{t.cta.notices}</Link></div>
        </section>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
