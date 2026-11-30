import Icon from "./Icon";
import { telHref } from "@/lib/phone";

// সেটিংস থেকে যোগ করা মানুষের ফোন নম্বর: সারিতে ট্যাপ করলেই কল
export default function ContactStrip({ contacts, title }) {
  if (!contacts?.length) return null;
  return (
    <section id="phones" className="scroll-mt-20">
      <div className="sec-head"><h2>{title}</h2></div>
      <ul className="list-card">
        {contacts.map((c, i) => (
          <li key={i}>
            <a href={telHref(c.phone)} className="list-row !py-3">
              {c.photo
                ? <img src={c.photo} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover object-top" />
                : <span className="icon-chip !h-11 !w-11 !rounded-full"><Icon name="user" className="h-5 w-5" strokeWidth={1.7} /></span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{c.name || c.role}</span>
                <span className="block truncate text-[13px] font-normal text-slate-500">{c.name && c.role ? c.role : ""}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm font-bold" style={{ color: "var(--primary-text)" }}><Icon name="phone" className="h-4 w-4" strokeWidth={2} />{c.phone}</span>
            </a>
          </li>))}
      </ul>
    </section>
  );
}
