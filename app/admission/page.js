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
    <div className="has-tabbar min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="admission" />
      <main className="mx-auto max-w-2xl px-4 pb-10 pt-5">
        <h1 className="text-2xl sm:text-3xl">{t.admission.title}</h1>
        <p className="mt-1 text-slate-600">{t.admission.note}</p>
        <div className="mt-5"><AdmissionForm /></div>
      </main>
      <SiteFooter school={school} />
    </div>
  );
}
