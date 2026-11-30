import { getSettings } from "@/lib/settings";
import { logosOf } from "@/lib/school";

// ওয়েবসাইটের ফেভিকন: সেটিংসের ওয়েবসাইট-লোগো (না থাকলে ডিফল্ট লোগো)। URL-এ ?v=<লোগোর হ্যাশ> থাকে, তাই দীর্ঘ সময় ক্যাশ করা নিরাপদ।
export const dynamic = "force-dynamic";
const LONG = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";
const SHORT = "public, max-age=300, s-maxage=300";

export async function GET(req) {
  const cc = new URL(req.url).searchParams.has("v") ? LONG : SHORT;
  let logo = "";
  try { logo = String(logosOf(await getSettings()).logo || "").trim(); } catch { logo = "/logo.webp"; }
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(logo);
  if (m) return new Response(Buffer.from(m[2], "base64"), { headers: { "Content-Type": m[1], "Cache-Control": cc } });
  const target = /^https?:\/\//.test(logo) ? logo : new URL(logo.startsWith("/") ? logo : "/logo.webp", req.url).toString();
  return Response.redirect(target, 302);
}
