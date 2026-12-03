// স্কুলের প্রতীকের তারা — একমাত্র অলংকার: "নতুন" চিহ্নে ও মোটো-রেখায়
export default function Star({ className = "h-3.5 w-3.5" }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" /></svg>;
}
