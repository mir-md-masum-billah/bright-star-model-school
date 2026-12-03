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
    <div className="min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} />
      <main className="wrap max-w-lg py-20 text-center md:py-28">
        <p className="font-display text-[6.5rem] leading-none text-brass-deep">{digits(404, lang)}</p>
        <span className="rule mx-auto mt-6" />
        <h1 className="mt-6 text-3xl">{t.title}</h1>
        <p className="mt-4 leading-8 text-slate-600">{t.body}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Link href="/" className="btn-primary">{t.home}</Link>
          <Link href="/notices" className="btn-ghost">{t.notices}</Link>
          <Link href="/login" className="btn-ghost">{t.login}</Link>
        </div>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
