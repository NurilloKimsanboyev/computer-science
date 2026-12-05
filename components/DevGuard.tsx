"use client";
import { useEffect, useState } from "react";

/**
 * Faqat serverda (production) ishlaydi: DevTools ochilsa sayt yopiladi.
 * Lokal (npm run dev, localhost) da o'chiq — xatolarni bemalol ko'rib tuzatish uchun.
 * Eslatma: bu faqat to'siq (deterrent). Brauzerga yuborilgan kodni 100% yashirib bo'lmaydi —
 * haqiqiy himoya serverda: darslar ruxsatsiz umuman yuborilmaydi (lib/server/gate.ts).
 */
const OFF =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEVGUARD === "off";

function isLocalHost() {
  const h = location.hostname;
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h.endsWith(".local") || h.endsWith(".localhost");
}

export default function DevGuard() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (OFF || isLocalHost()) return;

    // 1) Klaviatura: F12, Ctrl/Cmd+Shift+I/J/C, Ctrl/Cmd+U (manba kodi), Ctrl/Cmd+S (saqlash)
    const onKey = (e: KeyboardEvent) => {
      const k = e.key?.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (
        k === "f12" ||
        (mod && e.shiftKey && ["i", "j", "c", "k"].includes(k)) ||
        (e.metaKey && e.altKey && ["i", "j", "c", "u"].includes(k)) ||
        (mod && !e.shiftKey && (k === "u" || k === "s"))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    // 2) O'ng tugma menyusi ("Inspect") — matn maydonlari va kod muharririda qoldiriladi
    const onCtx = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [contenteditable='true'], .cm-editor, .monaco-editor")) return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("contextmenu", onCtx, true);

    // 3) DevTools ochiqligini aniqlash
    const desktop = matchMedia("(pointer: fine)").matches && !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    let strikes = 0;
    // "debugger" faqat DevTools ochiq bo'lsa to'xtaydi — vaqt farqi bilan aniqlanadi (minifikator o'chirmasligi uchun Function orqali)
    let trap: (() => void) | null = null;
    try {
      trap = new Function("debugger") as () => void;
    } catch {
      trap = null;
    }
    const check = () => {
      let hit = false;
      if (trap) {
        const t = performance.now();
        trap();
        if (performance.now() - t > 120) hit = true;
      }
      if (!hit && desktop) {
        // oyna o'lchami farqi (yon yoki pastga yopishtirilgan panel); brauzer masshtabi hisobga olinadi
        const dpr = window.devicePixelRatio || 1;
        const zoom = dpr / (dpr >= 1.75 ? 2 : 1);
        const w = window.outerWidth - window.innerWidth * Math.max(1, zoom);
        const h = window.outerHeight - window.innerHeight * Math.max(1, zoom);
        if (w > 220 || h > 300) hit = true;
      }
      strikes = hit ? strikes + 1 : 0;
      setOpen((was) => {
        if (strikes >= 2 && !was) return true;
        if (!hit && was) {
          location.reload(); // panel yopildi — sahifa toza holatda qayta ochiladi
          return false;
        }
        return was;
      });
    };
    const id = window.setInterval(check, 1000);
    window.addEventListener("resize", check);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", check);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("contextmenu", onCtx, true);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("dg-lock");
    return () => document.documentElement.classList.remove("dg-lock");
  }, [open]);

  if (!open) return null;
  return (
    <div className="dg-wall" role="alertdialog" aria-live="assertive">
      <div className="dg-card">
        <div className="dg-ico" aria-hidden>🛡️</div>
        <h2>Sahifa vaqtincha yopildi</h2>
        <p>Dasturchi vositalari (DevTools) ochilgani aniqlandi. Davom etish uchun uni yoping — sahifa o&apos;zi qayta ochiladi.</p>
      </div>
    </div>
  );
}
