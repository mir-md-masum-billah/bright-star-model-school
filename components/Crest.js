// ডিফল্ট প্রতীক (লোগো ছবি না থাকলে): নীল বলয় + তারা + লরেল। রং আসে currentColor থেকে।
export default function Crest({ className = "h-10 w-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" stroke="currentColor" strokeWidth="3" />
      <circle cx="32" cy="32" r="21" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.2" strokeDasharray="2 3" />
      <path d="M32 17l3.5 7.6 8.3 1-6.1 5.7 1.6 8.2-7.3-4.1-7.3 4.1 1.6-8.2-6.1-5.7 8.3-1z" fill="currentColor" />
      <path d="M13 46c9 9 29 9 38 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
