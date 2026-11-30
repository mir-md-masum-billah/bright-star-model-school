"use client";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
const out = async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/login"; };
// row: অ্যাপের "আরও" শিটের তালিকা-সারি হিসেবে দেখায়
export default function LogoutButton({ className = "btn-ghost", row = false }) {
  const { t } = useLang();
  if (row) return (
    <button type="button" className="list-row" onClick={out}><span className="icon-chip !bg-red-100 !text-red-600"><Icon name="logout" className="h-5 w-5" strokeWidth={1.7} /></span><span className="min-w-0 flex-1 text-red-700">{t.shell.logout}</span></button>
  );
  return (
    <button className={className} onClick={out}>
      <Icon name="logout" className="h-4 w-4" /> {t.shell.logout}
    </button>
  );
}
