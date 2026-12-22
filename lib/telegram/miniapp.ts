"use client";
import { useEffect, useState } from "react";

/** Telegram Mini App (WebApp) SDK'ning biz ishlatadigan qismi */
export type TgWebApp = {
  initData: string;
  colorScheme?: "light" | "dark";
  ready(): void;
  expand?(): void;
  disableVerticalSwipes?(): void;
  enableClosingConfirmation?(): void;
  disableClosingConfirmation?(): void;
  setHeaderColor?(c: string): void;
  setBackgroundColor?(c: string): void;
  setBottomBarColor?(c: string): void;
  openLink?(url: string, opts?: { try_instant_view?: boolean }): void;
  BackButton?: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  HapticFeedback?: { selectionChanged(): void; impactOccurred(style: "light" | "medium" | "heavy" | "rigid" | "soft"): void; notificationOccurred(t: "error" | "success" | "warning"): void };
  onEvent?(ev: string, cb: () => void): void;
  offEvent?(ev: string, cb: () => void): void;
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

/** Mini App mavzusi: auto — Telegram'niki, light/dark — foydalanuvchi tanlovi (layout'dagi bootstrap skript ham shu kalitni o'qiydi) */
export type ThemeMode = "auto" | "light" | "dark";
const THEME_KEY = "kn-tg-mode";
export function getThemeMode(): ThemeMode {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "auto";
  } catch {
    return "auto";
  }
}
/** Amaldagi mavzuni sahifaga qo'yadi */
export function applyTheme(mode: ThemeMode = getThemeMode()) {
  let t: string | null | undefined = mode;
  if (mode === "auto") {
    t = getTg()?.colorScheme;
    try {
      t ??= sessionStorage.getItem("kn-tg-theme");
    } catch {}
  }
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
}
export function setThemeMode(mode: ThemeMode) {
  try {
    if (mode === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, mode);
  } catch {}
  applyTheme(mode);
}

/** Havolani tashqi brauzerda ochadi (Telegram ichida — openLink, aks holda yangi oyna) */
export function openExternal(url: string) {
  const tg = getTg();
  if (tg?.openLink) tg.openLink(url, { try_instant_view: false });
  else window.open(url, "_blank", "noopener");
}

/** Telegram'ning yengil tebranishi (faqat Mini App ichida; boshqa joyda hech narsa qilmaydi) */
export function haptic(kind: "select" | "light" | "success" | "error" = "select") {
  const h = getTg()?.HapticFeedback;
  if (!h) return;
  try {
    if (kind === "select") h.selectionChanged();
    else if (kind === "light") h.impactOccurred("light");
    else h.notificationOccurred(kind);
  } catch {
    /* eski Telegram versiyasi */
  }
}
