// পেজ বদলের সময় (ডেটা আনতে যতক্ষণ লাগে): ওপরে সরু চলমান রেখা + হালকা কাঠামো।
// ডেটাবেজ বা কুকি ছোঁয় না, তাই চাপার সঙ্গে সঙ্গেই দেখা যায় — আগের পুরো-স্ক্রিন লোডারের জায়গায়
export default function Loading() {
  return (
    <div aria-busy="true">
      <div className="topbar" aria-hidden="true" />
      <div className="appbar"><div className="appbar-in"><span className="skeleton h-10 w-10 !rounded-full" /><span className="skeleton ml-2 h-5 w-44" /></div></div>
      <main className="wrap py-10" aria-hidden="true">
        <div className="skeleton h-9 w-2/3 max-w-md" />
        <div className="skeleton mt-4 h-4 w-full max-w-xl" />
        <div className="skeleton mt-2 h-4 w-4/5 max-w-lg" />
        <div className="mt-8 grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-28" />)}</div>
        <div className="skeleton mt-6 h-56" />
      </main>
    </div>
  );
}
