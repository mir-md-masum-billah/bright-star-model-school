import Link from "next/link";
import Icon from "./Icon";
import Star from "./Star";
import { getLang } from "@/lib/lang";
import { tr, digits, toEnDigits } from "@/lib/translations";
import { telHref } from "@/lib/phone";
import { smallLogo } from "@/lib/logo";

// ফুটার: গভীর নেভি, ওপরে পিতলের রেখা। ঠিকানা, ফোন, কোড ও দ্রুত লিংক
export default async function SiteFooter({ school }) {
  const lang = await getLang();
  const t = tr(lang);
  const en = lang === "en";
  const D = (v) => (en ? toEnDigits(v) : v);
  const mapHref = school.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(school.address)}` : "";
  const links = [["/", t.app.home], ["/notices", t.app.notices], ["/admission", t.app.apply], ["/about", t.app.about], ["/login", t.nav.login]];
  return (
    <footer id="contact" className="site-footer print:hidden">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr] md:py-16">
        <div>
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white ring-1 ring-brass/60"><img src={smallLogo(school.logo)} alt="" width="40" height="45" loading="lazy" className="h-10 w-10 object-contain" /></span>
            <div className="min-w-0"><p className="font-display text-[1.35rem] leading-snug text-white">{school.name}</p>{school.tagline && <p className="flex items-center gap-2 text-sm text-brass"><Star className="h-3 w-3" />{school.tagline}</p>}</div>
          </div>
          <ul className="mt-6 space-y-2.5 text-[15px]">
            {school.address && <li><a href={mapHref} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-white"><Icon name="pin" className="mt-1 h-4 w-4 shrink-0 text-brass" />{school.address}</a></li>}
            {school.phone && <li><a href={telHref(school.phone)} className="flex items-center gap-3 font-semibold text-white"><Icon name="phone" className="h-4 w-4 shrink-0 text-brass" />{school.phone}</a></li>}
            {school.email && <li><a href={`mailto:${school.email}`} className="flex items-center gap-3 break-all hover:text-white"><Icon name="mail" className="h-4 w-4 shrink-0 text-brass" />{school.email}</a></li>}
          </ul>
        </div>
        <nav aria-label={t.nav.menu}>
          <ul className="grid grid-cols-2 gap-x-6">
            {links.map(([href, label]) => <li key={href}><Link href={href} className="block border-b border-white/10 py-3 text-[15px] hover:text-white">{label}</Link></li>)}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 text-[13px] text-white/60">
          <p>© {digits(new Date().getFullYear(), lang)} {school.name}। {t.footer.rights}</p>
          {(school.emesCode || school.schoolCode) && <p>{school.emesCode && <span className="mr-4">EMES {D(school.emesCode)}</span>}{school.schoolCode && <span>{en ? "School code" : "বিদ্যালয় কোড"} {D(school.schoolCode)}</span>}</p>}
        </div>
      </div>
    </footer>
  );
}
