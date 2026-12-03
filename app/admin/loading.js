// অ্যাডমিন প্যানেলের ভেতরে পেজ বদলালে মেনু ঠিক থাকে, শুধু ভেতরের অংশে হালকা কাঠামো (কোনো সার্ভার কাজ নেই)
export default function AdminLoading() {
  return (
    <div aria-busy="true">
      <div className="topbar" aria-hidden="true" />
      <div className="skeleton h-9 w-64" />
      <span className="rule mt-4" />
      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}</div>
      <div className="skeleton mt-6 h-64" />
    </div>
  );
}
