import { connectDB } from "@/lib/db";
import { Notice } from "@/lib/models";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { tr, dateParts } from "@/lib/translations";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Icon from "@/components/Icon";
import { EmptyState } from "@/components/PageKit";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return { title: tr(await getLang()).notices.meta }; }

export default async function Notices() {
  const lang = await getLang();
  const t = tr(lang);
  const school = await getSite(lang);
  let list = [];
  try { await connectDB(); list = await Notice.find().sort({ date: -1, createdAt: -1 }).lean(); } catch {}
  // মাস ধরে ভাগ: নতুন মাস ওপরে
  const groups = [];
  for (const n of list) {
    const d = dateParts(n.date, lang);
    const key = d ? `${d.month} ${d.year}` : "";
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) { g = { key, items: [] }; groups.push(g); }
    g.items.push({ n, d });
  }
  return (
    <div className="min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="notices" />
      <main>
        <header className="page-top"><div className="wrap max-w-4xl"><h1>{t.notices.title}</h1><span className="rule mt-4" /><p className="mt-4 text-slate-600">{t.notices.sub}</p></div></header>
        <div className="wrap max-w-4xl pb-16">
          {list.length === 0 && <div className="card mt-8"><EmptyState icon="megaphone">{t.notices.empty}</EmptyState></div>}
          {groups.map((g) => (
            <section key={g.key || "none"}>
              {g.key && <div className="sec-head"><h2>{g.key}</h2></div>}
              <ul className="ledger">
                {g.items.map(({ n, d }) => (
                  <li key={String(n._id)} className="ledger-row">
                    <span className="ledger-date"><b>{d ? d.day : "—"}</b><span>{d ? d.month : ""}</span></span>
                    <article className="min-w-0">
                      {!d && n.date && <p className="mb-0.5 text-sm text-slate-500">{n.date}</p>}
                      <h2 className="font-sans text-[1.1rem] leading-snug text-ink sm:text-[1.2rem]">{n.title}</h2>
                      {n.body && <p className="mt-2 whitespace-pre-line text-[15px] leading-7 text-slate-700">{n.body}</p>}
                      {n.fileUrl && <a href={n.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm mt-3"><Icon name="file" className="h-4 w-4" /> {t.notices.file}</a>}
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
