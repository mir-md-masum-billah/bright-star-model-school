import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { tr, digits } from "@/lib/translations";

export async function generateMetadata() { return { title: tr(await getLang()).notFound.meta }; }

export default async function NotFound() {
  const lang = await getLang();
  const t = tr(lang).notFound;
  const school = await getSite(lang);
  return (
    <div className="has-tabbar min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} />
      <main className="mx-auto max-w-md px-4 py-14 text-center">
        <p className="text-7xl font-bold leading-none" style={{ color: "var(--primary-text)" }}>{digits(404, lang)}</p>
        <h1 className="mt-5 text-2xl sm:text-3xl">{t.title}</h1>
        <p className="mt-3 leading-8 text-slate-600">{t.body}</p>
        <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
          <Link href="/" className="btn-primary">{t.home}</Link>
          <Link href="/notices" className="btn-ghost">{t.notices}</Link>
          <Link href="/login" className="btn-ghost">{t.login}</Link>
        </div>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
