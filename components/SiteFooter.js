import Icon from "./Icon";
import { getLang } from "@/lib/lang";
import { tr, digits, toEnDigits } from "@/lib/translations";
import { telHref } from "@/lib/phone";

// ছোট ফুটার: ঠিকানা, ফোন, কোড; বাকি যোগাযোগ ড্রয়ার ও "পরিচিতি" পাতায়
export default async function SiteFooter({ school }) {
  const lang = await getLang();
  const t = tr(lang);
  const D = (v) => (lang === "en" ? toEnDigits(v) : v);
  return (
    <footer id="contact" className="mx-auto max-w-5xl px-4 pb-6 pt-2 text-sm text-slate-600">
      <div className="border-t pt-5" style={{ borderColor: "var(--line)" }}>
        <p className="font-bold text-ink">{school.name}</p>
        <ul className="mt-2 space-y-1.5">
          {school.address && <li className="flex items-start gap-2"><Icon name="pin" className="mt-1 h-4 w-4 shrink-0" />{school.address}</li>}
          {school.phone && <li className="flex items-center gap-2"><Icon name="phone" className="h-4 w-4 shrink-0" /><a href={telHref(school.phone)} className="font-semibold text-ink">{school.phone}</a></li>}
          {school.email && <li className="flex items-center gap-2"><Icon name="mail" className="h-4 w-4 shrink-0" /><a href={`mailto:${school.email}`} className="break-all">{school.email}</a></li>}
        </ul>
        {(school.emesCode || school.schoolCode) && <p className="mt-3 text-xs text-slate-500">{school.emesCode && <span className="mr-4">EMES {D(school.emesCode)}</span>}{school.schoolCode && <span>{lang === "en" ? "School code" : "বিদ্যালয় কোড"} {D(school.schoolCode)}</span>}</p>}
        <p className="mt-3 text-xs text-slate-500">© {digits(new Date().getFullYear(), lang)} {school.name}। {t.footer.rights}</p>
      </div>
    </footer>
  );
}
