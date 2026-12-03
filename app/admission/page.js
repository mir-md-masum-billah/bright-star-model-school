import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";
import { tr } from "@/lib/translations";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdmissionForm from "@/components/AdmissionForm";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return { title: tr(await getLang()).admission.meta }; }

export default async function Admission() {
  const lang = await getLang();
  const t = tr(lang);
  const school = await getSite(lang);
  return (
    <div className="min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="admission" />
      <main>
        <header className="page-top"><div className="wrap max-w-3xl"><h1>{t.admission.title}</h1><span className="rule mt-4" /><p className="mt-4 text-slate-600">{t.admission.note}</p></div></header>
        <div className="wrap max-w-3xl py-10 md:py-14"><AdmissionForm /></div>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
