"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { homeOf, refreshMe, useMe } from "@/lib/progress/account";
import { refreshUnlocks } from "@/lib/content/catalog/unlocks";
import { getTg, haptic, isMiniApp } from "@/lib/telegram/miniapp";

/**
 * Telegram Mini App rejimi (faqat <html class="tg-app"> bo'lganda ishlaydi, oddiy brauzerda hech narsa qilmaydi):
 *  - SDK'ni ishga tushiradi: ready, expand, vertikal surishni o'chirish, sarlavha rangini mavzuga moslash;
 *  - Telegram «Orqaga» tugmasi bosh sahifadan boshqa joyda ko'rinadi;
 *  - initData orqali avtomatik kirish (parol/bot havolasi kerak emas);
 *  - Typing bo'limi Mini App'da yo'q (telefon klaviaturasida bu mashq ma'nosiz) — /typing ochilsa kurslarga yo'naltiradi;
 *  - mavzu (kun/tun) doim Telegram'nikiga teng va u o'zgarsa darhol almashadi;
 *  - pastki navigatsiya paneli: Bosh · Kurslar · AI ustoz · Speaking · Profil (yengil tebranish bilan).
 */
export default function TelegramMiniApp() {
  const path = usePathname();
  const router = useRouter();
  const me = useMe();
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const tried = useRef(false);

  useEffect(() => {
    if (!isMiniApp()) return;
    setOn(true);
    let n = 0;
    let timer: number | undefined;
    let mo: MutationObserver | undefined;
    let offTheme: (() => void) | undefined;
    const init = () => {
      const tg = getTg();
      if (!tg) {
        if (n++ < 80) timer = window.setTimeout(init, 100); // SDK skripti yuklanishini kutamiz (~8 s)
        return;
      }
      try { tg.ready(); tg.expand?.(); tg.disableVerticalSwipes?.(); } catch {}
      const paint = () => {
        const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
        if (!/^#[0-9a-f]{6}$/i.test(bg)) return;
        try { tg.setHeaderColor?.(bg); tg.setBackgroundColor?.(bg); tg.setBottomBarColor?.(bg); } catch {}
      };
      // mavzu Telegram'nikiga teng (sozlamadagi qo'lda tanlov Mini App'da ishlatilmaydi)
      const sync = () => {
        const cs = getTg()?.colorScheme;
        if (cs === "dark" || cs === "light") document.documentElement.dataset.theme = cs;
      };
      sync();
      offTheme = () => tg.offEvent?.("themeChanged", sync);
      tg.onEvent?.("themeChanged", sync);
      paint();
      mo = new MutationObserver(paint);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      setReady(true);
    };
    init();
    return () => { if (timer) clearTimeout(timer); mo?.disconnect(); offTheme?.(); };
  }, []);

  // «Orqaga» tugmasi
  useEffect(() => {
    const bb = ready ? getTg()?.BackButton : undefined;
    if (!bb) return;
    const back = () => (window.history.length > 1 ? router.back() : router.push("/"));
    if (path === "/") bb.hide(); else bb.show();
    bb.onClick(back);
    return () => bb.offClick(back);
  }, [ready, path, router]);

  // Avtomatik kirish
  useEffect(() => {
    if (!ready || me !== null || tried.current) return;
    const initData = getTg()?.initData;
    if (!initData) return;
    tried.current = true;
    fetch("/api/auth/telegram/webapp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData }), cache: "no-store" })
      .then((r) => r.json())
      .then((j) => { if (j?.student) return refreshMe().then(() => refreshUnlocks(true)); })
      .catch(() => undefined);
  }, [ready, me]);

  // Typing bu yerda yo'q
  useEffect(() => {
    if (on && path.startsWith("/typing")) router.replace("/yonalish");
  }, [on, path, router]);

  if (!on) return null;
  const items: { href: string; t: string; i: keyof typeof ICONS }[] = [
    { href: "/", t: "Bosh", i: "home" },
    { href: "/yonalish", t: "Kurslar", i: "book" },
    { href: "/speaking", t: "Speaking", i: "mic" },
    { href: me ? homeOf(me) : "/login", t: me ? "Profil" : "Kirish", i: me ? "user" : "login" },
  ];
  const active = (h: string) => (h === "/" ? path === "/" : path === h || path.startsWith(h + "/"));
  // AI ustoz — o'zining suzuvchi tugmasi Mini App'da yashirin; shu tugma uni ochadi
  const openAi = () => {
    haptic("light");
    document.querySelector<HTMLButtonElement>(".ai-fab")?.click();
  };
  const link = (x: (typeof items)[number]) => (
    <Link key={x.t} href={x.href} className={active(x.href) ? "on" : undefined} aria-current={active(x.href) ? "page" : undefined} onClick={() => haptic("select")}>
      <Icon d={ICONS[x.i]} />
      <b>{x.t}</b>
    </Link>
  );
  return (
    <nav className="mini-nav" aria-label="Asosiy bo'limlar">
      {items.slice(0, 2).map(link)}
      <button type="button" className="mini-ai" onClick={openAi} aria-label="AI ustoz">
        <span className="mini-ai-dot"><Icon d={ICONS.spark} /></span>
        <b>AI ustoz</b>
      </button>
      {items.slice(2).map(link)}
    </nav>
  );
}

/** Chiziqli ikonkalar (emoji o'rniga — barcha qurilmada bir xil, aniq va mavzuga mos rangda) */
const ICONS = {
  home: <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />,
  book: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" /><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>,
  user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
  login: <><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  spark: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />,
};
const Icon = ({ d }: { d: ReactNode }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);
