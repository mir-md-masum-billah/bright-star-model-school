import LoginForm from "@/components/LoginForm";
import { getSite } from "@/lib/site";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

export default async function Login() {
  const s = await getSite(await getLang());
  return <LoginForm name={s.name} logo={s.logo} tagline={s.tagline} />;
}
