/** @type {import('next').NextConfig} */
const PROD = process.env.NODE_ENV === "production";

// Xavfsizlik sarlavhalari — har bir sahifa va API javobiga qo'shiladi.
// Content-Security-Policy middleware.ts da (har so'rovga yangi nonce bilan) qo'yiladi.
// Clickjacking'dan himoya CSP frame-ancestors orqali (X-Frame-Options o'rniga — /run sandbox sayt ichida ochilishi kerak).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Origin-Agent-Cluster", value: "?1" },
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
      { source: "/en-audio/:file([a-z0-9]+\\.mp3)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Ingliz tili markazi (3D zal): fayl o'zgarsa hubScene.ts dagi HUB_VER oshiriladi; kitob matnlari deyarli o'zgarmaydi
      { source: "/en-hub/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Video darslar: brauzer qayta-qayta yuklamasin. Fayl almashsa, nomini ham o'zgartiring
      { source: "/videos/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      // PDF ochuvchi va ovoz modeli: hajmi katta, deyarli o'zgarmaydi
      { source: "/pdfjs/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/tts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/en-books/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};
export default nextConfig;
