/** @type {import('next').NextConfig} */
const PROD = process.env.NODE_ENV === "production";

// Xavfsizlik sarlavhalari — har bir sahifa va API javobiga qo'shiladi.
// CSP ataylab "yumshoq": kod maydoni (Pyodide, foydalanuvchi JS'i) va Telegram vidjeti buzilmasligi uchun
// script-src cheklanmagan, lekin boshqa saytga joylash (clickjacking), plaginlar va formani begona manzilga yuborish yopilgan.
const csp = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  PROD ? "upgrade-insecure-requests" : "",
].filter(Boolean).join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  ...(PROD ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // "X-Powered-By: Next.js" yashiriladi
  productionBrowserSourceMaps: false, // brauzerda asl kod (source map) ko'rinmaydi
  compiler: PROD ? { removeConsole: { exclude: ["error"] } } : undefined, // serverda console.log'lar olib tashlanadi
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      // SI ustoz ovoz fayllari: nomi matn xeshi, shuning uchun o'zgarmaydi — uzoq keshlash
      { source: "/si-audio/:file([a-z0-9]+\\.mp3)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};
export default nextConfig;
