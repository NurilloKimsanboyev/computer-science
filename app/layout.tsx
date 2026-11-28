import type { Metadata } from "next";
import { ReactNode } from "react";
import "./globals.css";
import { Inter } from "next/font/google";
import Shell from "@/components/Shell";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — ${BRAND.tagline}`, template: `%s — ${BRAND.name}` },
  description: BRAND.description,
};

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });

// Standart — kun (yorug') rejimi; foydalanuvchi tanlovi localStorage'da saqlanadi
const themeScript = `try{var t=localStorage.getItem('theme');if(!t){t='light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz" data-theme="light" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
