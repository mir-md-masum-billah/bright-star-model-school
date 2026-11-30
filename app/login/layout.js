import SiteHeader from "@/components/SiteHeader";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

// লগইন পাতাও অ্যাপের একটি ট্যাব ("অ্যাকাউন্ট"): ওপরে অ্যাপ-বার, নিচে ট্যাব বার
export default async function LoginLayout({ children }) {
  const school = await getSite(await getLang());
  return (
    <div className="has-tabbar min-h-screen">
      <SiteHeader name={school.name} logo={school.logo} current="account" />
      {children}
    </div>
  );
}
