import PublicChrome from "./app/PublicChrome";
import { getDashboardHref } from "@/lib/session";
import { telHref } from "@/lib/phone";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";

// পাবলিক পেজের অ্যাপ-শেল (ওপরের বার + নিচের ট্যাব বার + ড্রয়ার)। current: home | notices | admission | about | account
// আগের মতোই <SiteHeader name logo current /> দিয়ে ডাকা যায়; ফোন ও ম্যাপের লিংক নিজে স্কুলের তথ্য থেকে নেয়
export default async function SiteHeader({ name, logo, current }) {
  const dash = await getDashboardHref();
  const s = await getSite(await getLang());
  const mapHref = s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : "";
  return <PublicChrome name={name || s.name} logo={logo || s.logo} current={current} dash={dash} phone={s.phone ? telHref(s.phone) : ""} mapHref={mapHref} />;
}

// লোগো-চিপ: পুরনো ইমপোর্টের জন্য (লোগোর বৃত্তাকার ফ্রেম)
export function Mark({ logo, size = "h-11 w-11" }) {
  return <img src={logo || "/logo.webp"} alt="" className={`${size} shrink-0 object-contain`} />;
}
