import type { Metadata, Viewport } from "next";
import { ReactNode } from "react";
import { headers } from "next/headers";
import "./ui.css";
import "./globals.css";
import "./mobile.css";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Shell from "@/components/layout/Shell";
import DevGuard from "@/components/layout/DevGuard";
import TelegramMiniApp from "@/components/layout/TelegramMiniApp";
import VisitTracker from "@/components/layout/VisitTracker";
import { BRAND } from "@/lib/utils/brand";
import { KEYWORDS, SITE_URL } from "@/lib/utils/seo";

/**
 * Umumiy meta. og:title / og:description / twitter ataylab berilmagan: Next ularni har bir sahifaning
 * o'z title va description'idan to'ldiradi (aks holda Telegram /speaking havolasida ham bosh sahifa matnini ko'rsatardi).
 * canonical va og:url — joriy manzil (middleware x-pathname), sahifa o'zinikini bersa, o'shanisi ustun.
 */
export async function generateMetadata(): Promise<Metadata> {
  const path = (await headers()).get("x-pathname") ?? "/";
  return {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} — kompyuter savodxonligi va IT kurslar o'zbek tilida`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  keywords: KEYWORDS,
  authors: [{ name: BRAND.name, url: SITE_URL }],
  creator: BRAND.name,
  category: "education",
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "uz_UZ",
    alternateLocale: ["ru_RU", "en_US"],
    url: path,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } : undefined,
  },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#3B82F6" }, { media: "(prefers-color-scheme: dark)", color: "#0b1020" }] };

// Qidiruv tizimlari uchun tuzilgan ma'lumot (Google: tashkilot, sayt va qidiruv)
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#org`,
      name: BRAND.name,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.svg`,
      description: BRAND.about,
      slogan: BRAND.motto,
      areaServed: "UZ",
      knowsAbout: ["Kompyuter savodxonligi", "Tez yozish (typing)", "Microsoft Excel", "Dasturlash", "Python", "JavaScript", "Sun'iy intellekt", "Kompyuter tarmoqlari", "Kiberxavfsizlik", "Ingliz tili", "CEFR Multilevel Speaking", "SAT"],
      inLanguage: ["uz", "ru", "en"],
      sameAs: [BRAND.telegram],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      url: SITE_URL,
      name: BRAND.name,
      inLanguage: "uz",
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ],
};

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
// Logotip yozuvi: dumaloq uchli geometrik shrift — U belgisiga mos
const brandFont = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["800"], variable: "--font-brand", display: "swap" });

// Standart — kun (yorug') rejimi; foydalanuvchi tanlovi localStorage'da saqlanadi.
// Telegram Mini App ichida (URL hash'ida tgWebApp... bor) <html class="tg-app"> qo'yiladi, mavzu Telegram'dan olinadi (☰ menyuda Kun/Tun tanlangan bo'lsa — o'sha)
// va Telegram SDK yuklanadi (nonce'li skript yaratgan skript 'strict-dynamic' bilan ruxsat etiladi).
const themeScript = `try{var d=document.documentElement,t=localStorage.getItem('theme'),h=location.hash,ss=sessionStorage;if(/[#&]tgWebApp(Data|Platform|Version)=/.test(h)||ss.getItem('kn-tg')==='1'){ss.setItem('kn-tg','1');d.classList.add('tg-app');var m=/tgWebAppThemeParams=([^&]+)/.exec(h),tt=null;if(m){try{var n=parseInt((JSON.parse(decodeURIComponent(m[1])).bg_color||'#ffffff').slice(1),16);tt=(((n>>16)&255)*.299+((n>>8)&255)*.587+(n&255)*.114)<128?'dark':'light';ss.setItem('kn-tg-theme',tt)}catch(e){}}t=tt||ss.getItem('kn-tg-theme')||t;var q=localStorage.getItem('kn-tg-mode');if(q==='dark'||q==='light')t=q;var sc=document.createElement('script');sc.src='https://telegram.org/js/telegram-web-app.js';document.head.appendChild(sc)}if(!t){t='light'}d.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  // middleware har so'rovga yangi nonce beradi (qat'iy CSP)
  const h = await headers();
  const nonce = h.get("x-nonce") ?? undefined;
  // hreflang: sahifaning o'zbekcha (asosiy) versiyasi; ru/en interfeys tarjimasi shu manzilda ishlaydi
  const path = h.get("x-pathname") ?? "/";
  const href = `${SITE_URL}${path === "/" ? "" : path}`;
  return (
    <html lang="uz" data-theme="light" className={`${inter.variable} ${brandFont.variable}`} suppressHydrationWarning>
      <head>
        <link rel="alternate" hrefLang="uz" href={href} />
        <link rel="alternate" hrefLang="x-default" href={href} />
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script nonce={nonce} suppressHydrationWarning type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <Shell>{children}</Shell>
        <VisitTracker />
        <DevGuard />
        <TelegramMiniApp />
      </body>
    </html>
  );
}
