// সব লোডিংয়ের একটাই চেহারা: ঘূর্ণায়মান নীল-সবুজ বলয়, মাঝখানে স্পন্দিত তারা, নিচে চলন্ত বার।
//  <Loader compact label="…" />            → পেজ/টেবিলের ভেতরে
//  <Loader full name="…" tagline="…" />    → পুরো স্ক্রিন, নীল জমিনে স্কুলের নামসহ
export default function Loader({ label = "", name = "", tagline = "", logo = "", full = false, compact = false, className = "" }) {
  const body = (
    <div role="status" aria-live="polite" className={`ld ${compact ? "ld-sm" : ""} ${className}`}>
      <div className="ld-ring">
        <svg viewBox="0 0 24 24" className="ld-star" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" /></svg>
      </div>
      {full && logo && <span className="ld-logo"><img src={logo} alt="" /></span>}
      {full && name && <h2 className="ld-name">{name}</h2>}
      {full && tagline && <p className="ld-tag">{tagline}</p>}
      <div className="ld-bar" aria-hidden="true"><span /></div>
      {label && <p className="ld-label">{label}</p>}
    </div>
  );
  if (full) return <div className="ld-full">{body}</div>;
  return compact ? <div className="grid place-items-center py-10">{body}</div> : <div className="grid min-h-[50vh] place-items-center">{body}</div>;
}
