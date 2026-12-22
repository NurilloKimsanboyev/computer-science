"use client";
// Inglizcha ovoz: oldindan yozib olingan fayllar (public/en-audio, `npm run en:voice`).
// Telegram ichida (ayniqsa Android) brauzerning ovozli o'qishi yo'q — fayllar esa hamma telefonda bir xil eshitiladi.
// Fayli yo'q matn uchun chaqiruvchi tomon brauzer ovoziga (speechSynthesis) qaytadi.
import { enKey } from "./voiceKey";

/** Fayllar shu tezlikda yozilgan: rate=0.9 → playbackRate 1 */
const BASE_RATE = 0.9;
const url = (key: string) => `/en-audio/${key}.mp3`;

let keys: Set<string> | null = null;
let loading: Promise<Set<string>> | null = null;
/** Ro'yxat bir marta yuklanadi; xato bo'lsa keyingi chaqiruvda qayta urinadi */
export function loadEnVoice(): Promise<Set<string>> {
  if (typeof window === "undefined") return Promise.resolve(new Set());
  loading ??= fetch("/en-audio/manifest.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j) => (keys = new Set<string>(Array.isArray(j?.keys) ? j.keys : [])))
    .catch(() => {
      loading = null;
      return new Set<string>();
    });
  return loading;
}

let el: HTMLAudioElement | null = null;
let stopNow: (() => void) | null = null;
const audio = () => {
  if (!el) {
    el = new Audio();
    el.preload = "auto";
  }
  return el;
};

export function stopEn() {
  stopNow?.();
}

type Opts = { rate?: number; exam?: boolean; onWord?: (charIndex: number) => void; onEnd?: () => void };

/**
 * Matnning ovoz faylini ijro etadi. BOSISH paytida chaqiring: play() shu yerning o'zida (kutmasdan) boshlanadi,
 * aks holda iPhone ruxsat bermaydi. `fallback` — fayl yo'q yoki yuklanmasa.
 */
export function playEn(text: string, opts: Opts, fallback: () => void) {
  stopEn();
  const key = enKey(text, opts.exam);
  if (keys && !keys.has(key)) return fallback();
  const a = audio();
  let raf = 0;
  let over = false;
  const end = (next?: () => void) => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    a.onended = a.onerror = null;
    if (stopNow === stop) stopNow = null;
    (next ?? opts.onEnd)?.();
  };
  const stop = () => {
    a.pause();
    end();
  };
  stopNow = stop;
  a.onended = () => end();
  a.onerror = () => end(fallback);
  a.src = url(key);
  a.playbackRate = a.defaultPlaybackRate = Math.min(1.5, Math.max(0.5, (opts.rate ?? BASE_RATE) / BASE_RATE));
  a.play().then(
    () => {
      if (!opts.onWord || over) return;
      // so'z yoritilishi: vaqt ulushi ≈ harf ulushi (gap boshi/oxiridagi jimlik ayriladi)
      const tick = () => {
        const d = a.duration;
        if (d > 0) opts.onWord!(Math.min(text.length - 1, Math.max(0, Math.floor(((a.currentTime - 0.1) / Math.max(0.3, d - 0.35)) * text.length))));
        raf = requestAnimationFrame(tick);
      };
      tick();
    },
    (e: Error) => {
      if (over) return;
      // AbortError — boshqa so'z bosildi; NotAllowedError — bosishsiz ijro taqiqlangan
      if (e?.name === "AbortError") end();
      else end(fallback);
    },
  );
}

/* ───────── imtihon: fayllar boshlashdan oldin yuklab olinadi va mikrofonning AudioContext'ida ijro etiladi ───────── */
const cache = new Map<string, Promise<AudioBuffer | null>>();
function clip(ctx: BaseAudioContext, text: string): Promise<AudioBuffer | null> {
  const key = enKey(text, true);
  let p = cache.get(key);
  if (!p) {
    p = loadEnVoice()
      .then(async (ks) => {
        if (!ks.has(key)) return null;
        const r = await fetch(url(key), { signal: AbortSignal.timeout(12_000) });
        if (!r.ok) throw new Error(String(r.status));
        return ctx.decodeAudioData(await r.arrayBuffer());
      })
      .catch(() => {
        cache.delete(key); // keyingi safar qayta urinadi
        return null;
      });
    cache.set(key, p);
  }
  return p;
}
export const preloadExam = (ctx: BaseAudioContext, texts: string[]) => texts.forEach((t) => void clip(ctx, t));

/** Matnlarni ketma-ket o'qiydi. false — birontasining fayli yo'q (chaqiruvchi boshqa yo'lni tanlaydi) */
export async function playExam(ctx: AudioContext, texts: string[], onAbort: (fn: () => void) => void): Promise<boolean> {
  let cut: (() => void) | null = null;
  let aborted = false;
  onAbort(() => {
    aborted = true;
    cut?.();
  });
  const bufs = await Promise.all(texts.map((t) => clip(ctx, t)));
  if (aborted) throw new Error("abort");
  if (bufs.some((b) => !b)) return false;
  if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 800))]);
  if (aborted) throw new Error("abort");
  if (ctx.state !== "running") return false;
  for (const b of bufs as AudioBuffer[]) {
    await new Promise<void>((resolve, reject) => {
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.connect(ctx.destination);
      const guard = setTimeout(resolve, b.duration * 1000 + 1500);
      src.onended = () => { clearTimeout(guard); resolve(); };
      cut = () => {
        clearTimeout(guard);
        src.onended = null;
        try { src.stop(); } catch { /* tugagan */ }
        reject(new Error("abort"));
      };
      src.start();
    });
    cut = null;
    if (aborted) throw new Error("abort");
  }
  return true;
}
