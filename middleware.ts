import { NextRequest, NextResponse } from "next/server";
import { crossSiteBlocked } from "@/lib/server/csrf";

const PROD = process.env.NODE_ENV === "production";
const STORAGE = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : "";
  } catch {
    return "";
  }
})();

/**
 * Qat'iy Content Security Policy: har so'rovga yangi nonce.
 * Faqat shu nonce'li skriptlar (va ular yuklagan skriptlar — 'strict-dynamic') ishlaydi:
 * XSS orqali kiritilgan begona <script> yoki inline kod bajarilmaydi.
 * O'quvchi kodi alohida /run sandbox sahifasida ishlaydi (o'z CSP'si bilan).
 */
function csp(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${PROD ? "" : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    // Fayl studiyasi: fayl brauzerdan to'g'ridan-to'g'ri Supabase Storage'ga yuklanadi
    `connect-src 'self'${STORAGE ? " " + STORAGE : ""}`,
    "media-src 'self' data: blob:",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    // faqat Telegram Web (Mini App iframe) ichida ochilishi mumkin; boshqa saytlar ichida — yo'q (clickjacking himoyasi)
    "frame-ancestors https://web.telegram.org https://webk.telegram.org https://webz.telegram.org",
    ...(PROD ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (path.startsWith("/api/")) {
    if (crossSiteBlocked(req.method, req.headers)) {
      return NextResponse.json({ error: "Bu so'rov boshqa saytdan yuborilgan va rad etildi." }, { status: 403 });
    }
    return NextResponse.next();
  }
  if (path === "/run") return NextResponse.next(); // sandbox o'z CSP'sini o'zi qo'yadi

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = btoa(String.fromCharCode(...bytes));
  const policy = csp(nonce);
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("x-pathname", path); // hreflang havolalari uchun (layout)
  headers.set("Content-Security-Policy", policy); // Next.js o'z skriptlariga shu nonce'ni qo'yadi
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", policy);
  return res;
}

export const config = {
  matcher: [
    "/api/:path*",
    {
      source: "/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon|opengraph-image|robots.txt|sitemap.xml|manifest.webmanifest|img/|videos/|si-audio/|en-audio/|en-hub/|en-books/|pdfjs/|tts/|logo).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
