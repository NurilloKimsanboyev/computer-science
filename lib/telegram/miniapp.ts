"use client";
import { useEffect, useState } from "react";

/** Telegram Mini App (WebApp) SDK'ning biz ishlatadigan qismi */
export type TgWebApp = {
  initData: string;
  colorScheme?: "light" | "dark";
  ready(): void;
  expand?(): void;
  disableVerticalSwipes?(): void;
  setHeaderColor?(c: string): void;
  setBackgroundColor?(c: string): void;
  setBottomBarColor?(c: string): void;
  openLink?(url: string, opts?: { try_instant_view?: boolean }): void;
  BackButton?: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
};

export const getTg = (): TgWebApp | null =>
  typeof window === "undefined" ? null : ((window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp ?? null);

/** <html class="tg-app"> — layout'dagi bootstrap skript Telegram ichida ochilganda qo'yadi */
export const isMiniApp = () => typeof document !== "undefined" && document.documentElement.classList.contains("tg-app");

/** Hydration xavfsiz: birinchi renderda false, mount'dan keyin haqiqiy qiymat */
export function useMiniApp(): boolean {
  const [v, set] = useState(false);
  useEffect(() => set(isMiniApp()), []);
  return v;
}

/** Havolani tashqi brauzerda ochadi (Telegram ichida — openLink, aks holda yangi oyna) */
export function openExternal(url: string) {
  const tg = getTg();
  if (tg?.openLink) tg.openLink(url, { try_instant_view: false });
  else window.open(url, "_blank", "noopener");
}
