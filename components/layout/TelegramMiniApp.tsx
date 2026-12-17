"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { homeOf, refreshMe, useMe } from "@/lib/progress/account";
import { refreshUnlocks } from "@/lib/content/catalog/unlocks";
import { getTg, isMiniApp } from "@/lib/telegram/miniapp";

/**
 * Telegram Mini App rejimi (faqat <html class="tg-app"> bo'lganda ishlaydi, oddiy brauzerda hech narsa qilmaydi):
 *  - SDK'ni ishga tushiradi: ready, expand, vertikal surishni o'chirish, sarlavha rangini mavzuga moslash;
 *  - Telegram «Orqaga» tugmasi bosh sahifadan boshqa joyda ko'rinadi;
 *  - initData orqali avtomatik kirish (parol/bot havolasi kerak emas);
 *  - Typing bo'limi Mini App'da yo'q (telefon klaviaturasida bu mashq ma'nosiz) — /typing ochilsa kurslarga yo'naltiradi;
 *  - pastki navigatsiya paneli.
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
      paint();
      mo = new MutationObserver(paint);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      setReady(true);
    };
    init();
    return () => { if (timer) clearTimeout(timer); mo?.disconnect(); };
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
  const items = [
    { href: "/", t: "Bosh", i: "🏠" },
    { href: "/yonalish", t: "Kurslar", i: "🧭" },
    { href: "/speaking", t: "Speaking", i: "🎤" },
    { href: me ? homeOf(me) : "/login", t: me ? "Profil" : "Kirish", i: me ? "👤" : "🔑" },
  ];
  const active = (h: string) => (h === "/" ? path === "/" : path === h || path.startsWith(h + "/"));
  return (
    <nav className="mini-nav" aria-label="Asosiy bo'limlar">
      {items.map((x) => (
        <Link key={x.t} href={x.href} className={active(x.href) ? "on" : undefined} aria-current={active(x.href) ? "page" : undefined}>
          <span aria-hidden>{x.i}</span>
          <b>{x.t}</b>
        </Link>
      ))}
    </nav>
  );
}
