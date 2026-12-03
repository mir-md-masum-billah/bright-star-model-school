// ডিফল্ট লোগো হলে ছোট সংস্করণ দেয় (হেডার/ড্রয়ারের ৩৬–৪৪px জায়গায় ১২KB, মূল ফাইল ১০২KB)।
// সেটিংস থেকে অন্য লোগো দিলে সেটাই থাকে।
export const smallLogo = (src) => (!src || src === "/logo.webp" ? "/logo-sm.webp" : src);
export const mediumLogo = (src) => (!src || src === "/logo.webp" ? "/logo-md.webp" : src);
