"use client";
// Oldindan yozib olingan o'zbekcha ovoz fayllari (public/si-audio) — SI ustoz shularni ijro etadi.
// Ovoz balandligi WebAudio analizatori bilan o'lchanadi → avatarning lablari haqiqiy nutqqa mos harakatlanadi.
let manifest: Promise<Set<string>> | null = null;
export function loadManifest(): Promise<Set<string>> {
  manifest ??= fetch("/si-audio/manifest.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : { keys: [] }))
    .then((j) => new Set<string>(Array.isArray(j?.keys) ? j.keys : []))
    .catch(() => new Set<string>());
  return manifest;
}

const url = (key: string) => `/si-audio/${key}.mp3`;
let el: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let an: AnalyserNode | null = null;

function setup() {
  if (el) return el;
  el = new Audio();
  el.preload = "auto";
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ctx = new AC();
    const src = ctx.createMediaElementSource(el);
    an = ctx.createAnalyser();
    an.fftSize = 512;
    src.connect(an);
    an.connect(ctx.destination);
  } catch {
    ctx = null;
    an = null;
  }
  return el;
}

/** Keyingi faylni oldindan yuklab qo'yadi */
export function prefetch(key: string) {
  const a = new Audio();
  a.preload = "auto";
  a.src = url(key);
}

export function playClip(key: string, rate: number, onLevel: (v: number) => void): { done: Promise<boolean>; stop: () => void } {
  const a = setup();
  let fin: (ok: boolean) => void = () => {};
  const done = new Promise<boolean>((r) => (fin = r));
  let raf = 0;
  let last = -1;
  const buf = an ? new Uint8Array(an.fftSize) : null;
  const tick = () => {
    if (an && buf) {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const v = Math.min(1, Math.sqrt(sum / buf.length) * 7);
      if (Math.abs(v - last) > 0.06) onLevel((last = v));
    } else onLevel(0.3 + Math.random() * 0.6);
    raf = requestAnimationFrame(tick);
  };
  const end = (ok: boolean) => {
    cancelAnimationFrame(raf);
    onLevel(0);
    a.onended = a.onerror = null;
    fin(ok);
  };
  a.onended = () => end(true);
  a.onerror = () => end(true); // fayl topilmasa — keyingi gapga o'tiladi
  a.src = url(key);
  a.playbackRate = rate;
  ctx?.resume().catch(() => {});
  a.play().then(() => (raf = requestAnimationFrame(tick)), () => end(false));
  return {
    done,
    stop: () => {
      a.pause();
      end(false);
    },
  };
}

export function stopClip() {
  el?.pause();
}
