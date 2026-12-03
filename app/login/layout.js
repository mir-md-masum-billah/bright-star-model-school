import SiteHeader from "@/components/SiteHeader";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

// লগইন পাতার ওপরে সাধারণ হেডার (⋮ ও ☰ মেনুসহ)
export default async function LoginLayout({ children }) {
  const school = await getSite(await getLang());
  return (
    <div className="min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="account" />
      {children}
    </div>
  );
}
