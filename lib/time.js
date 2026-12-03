// "14:30" → "2:30 PM" (পরীক্ষা ও রুটিনের সময় দেখানোর জন্য)।
// আলাদা ছোট ফাইলে — যাতে হোমপেজের জাভাস্ক্রিপ্টে AdmitCardView/CrudPage/A4Doc ঢুকে না পড়ে
export const fmtTime = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${ap}`; };
