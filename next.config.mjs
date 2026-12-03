// নিরাপত্তা হেডার সব পেজ ও API-তে। CSP বাদ — হোমপেজের ইনলাইন থিম-স্ক্রিপ্ট (app/layout.js) ভেঙে যেত
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// লোগো ও ছোট ছবিগুলো এক দিন ব্রাউজারে থাকে, তারপর পেছনে নতুন করে যাচাই (ফাইল বদলালেও আটকে থাকে না)
const imageCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/logo.webp", headers: imageCache },
      { source: "/logo-sm.webp", headers: imageCache },
      { source: "/logo-md.webp", headers: imageCache },
    ];
  },
};
