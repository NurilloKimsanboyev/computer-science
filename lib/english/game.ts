"use client";
// Geymifikatsiya: XP, daraja, kunlik streak, nishonlar, kombo; ovozli signal va konfetti
import { loadEnVoice, playEn } from "./voice";
import { allGrammar } from "./plan";
import { addDays, today } from "./progress";
import type { EnProgress } from "./types";

export const XP = { correct: 10, comboBonus: 2, wordLearned: 5, grammarDone: 50, review: 4, perfect: 30 };

/** Daraja: har keyingi daraja oldingisidan ko'proq XP talab qiladi */
export function levelOf(xp: number) {
  let lv = 1, need = 100, acc = 0;
  while (xp >= acc + need) { acc += need; lv++; need = Math.round(need * 1.25); }
  return { lv, into: xp - acc, need, pct: Math.round(((xp - acc) / need) * 100) };
}
export const LEVEL_TITLE = (lv: number) => (lv < 3 ? "Yangi boshlovchi" : lv < 6 ? "Izlanuvchi" : lv < 10 ? "Bilimdon" : lv < 15 ? "Ustamon" : lv < 20 ? "Ekspert" : "Afsona");

/** Ketma-ket faol kunlar (bugun yoki kechagacha) */
export function streakOf(p: EnProgress) {
  const active = (d: string) => { const x = p.days[d]; return !!x && (x.words + x.reviews + x.grammar + (x.xp ?? 0)) > 0; };
  let d = today();
  if (!active(d)) d = addDays(d, -1);
  let n = 0;
  while (active(d)) { n++; d = addDays(d, -1); }
  return { n, today: active(today()) };
}

export const BADGES: { id: string; icon: string; name: string; desc: string; test: (p: EnProgress) => boolean }[] = [
  { id: "first_word", icon: "🌱", name: "Birinchi qadam", desc: "Birinchi so'zni o'rgandingiz", test: (p) => Object.keys(p.words).length >= 1 },
  { id: "words_50", icon: "📗", name: "50 so'z", desc: "50 ta so'z o'rganildi", test: (p) => Object.keys(p.words).length >= 50 },
  { id: "words_100", icon: "📘", name: "100 so'z", desc: "100 ta so'z o'rganildi", test: (p) => Object.keys(p.words).length >= 100 },
  { id: "words_250", icon: "📙", name: "250 so'z", desc: "250 ta so'z o'rganildi", test: (p) => Object.keys(p.words).length >= 250 },
  { id: "words_500", icon: "🏆", name: "500 so'z", desc: "500 ta so'z o'rganildi", test: (p) => Object.keys(p.words).length >= 500 },
  { id: "words_750", icon: "📕", name: "750 so'z", desc: "750 ta so'z o'rganildi", test: (p) => Object.keys(p.words).length >= 750 },
  { id: "words_950", icon: "🎖️", name: "950 so'z", desc: "A1–B2 lug'atining deyarli hammasi", test: (p) => Object.keys(p.words).length >= 950 },
  { id: "strong_50", icon: "🧠", name: "Mustahkam xotira", desc: "50 ta so'z 3-qutiga yetdi", test: (p) => Object.values(p.words).filter((w) => w.b >= 3).length >= 50 },
  { id: "streak_3", icon: "🔥", name: "3 kun ketma-ket", desc: "Uch kun to'xtamay", test: (p) => streakOf(p).n >= 3 },
  { id: "streak_7", icon: "⚡", name: "Bir hafta", desc: "7 kun ketma-ket", test: (p) => streakOf(p).n >= 7 },
  { id: "streak_30", icon: "👑", name: "Bir oy", desc: "30 kun ketma-ket", test: (p) => streakOf(p).n >= 30 },
  { id: "grammar_a1", icon: "🅰️", name: "A1 grammatika", desc: "A1 ning barcha mavzulari", test: (p) => allGrammar().filter((u) => u.level === "A1").every((u) => p.grammar[u.id]?.done) },
  { id: "grammar_a2", icon: "🅱️", name: "A2 grammatika", desc: "A2 ning barcha mavzulari", test: (p) => allGrammar().filter((u) => u.level === "A2").every((u) => p.grammar[u.id]?.done) },
  { id: "grammar_b1", icon: "🥉", name: "B1 grammatika", desc: "B1 ning barcha mavzulari", test: (p) => allGrammar().filter((u) => u.level === "B1").every((u) => p.grammar[u.id]?.done) },
  { id: "grammar_b2", icon: "🥈", name: "B2 grammatika", desc: "B2 ning barcha mavzulari", test: (p) => allGrammar().filter((u) => u.level === "B2").every((u) => p.grammar[u.id]?.done) },
  { id: "combo_10", icon: "🎯", name: "Kombo ×10", desc: "10 ta ketma-ket to'g'ri javob", test: (p) => p.best.combo >= 10 },
  { id: "combo_25", icon: "💎", name: "Kombo ×25", desc: "25 ta ketma-ket to'g'ri javob", test: (p) => p.best.combo >= 25 },
  { id: "speed_15", icon: "⏱️", name: "Chaqqon", desc: "Tezkor raundda 15+ to'g'ri", test: (p) => p.best.speed >= 15 },
  { id: "speed_30", icon: "🚀", name: "Raketa", desc: "Tezkor raundda 30+ to'g'ri", test: (p) => p.best.speed >= 30 },
];

/** XP qo'shish va yangi nishonlarni tekshirish (update ichida ishlatiladi) */
export function gain(p: EnProgress, xp: number): EnProgress {
  const d = today();
  const log = p.days[d] ?? { words: 0, reviews: 0, grammar: 0, xp: 0 };
  p.days[d] = { ...log, xp: (log.xp ?? 0) + xp };
  const before = levelOf(p.xp).lv;
  p.xp += xp;
  const fresh = BADGES.filter((b) => !p.badges.includes(b.id) && b.test(p));
  p.badges = [...p.badges, ...fresh.map((b) => b.id)];
  if (typeof window !== "undefined") {
    if (xp > 0) toast({ kind: "xp", text: `+${xp} XP` });
    const after = levelOf(p.xp).lv;
    if (after > before) { toast({ kind: "level", text: `🎉 ${after}-daraja: ${LEVEL_TITLE(after)}` }); confetti(); }
    fresh.forEach((b) => { toast({ kind: "badge", text: `${b.icon} Yangi nishon: ${b.name}` }); confetti(); });
  }
  return p;
}

/* ───────── toast ───────── */
export type Toast = { kind: "xp" | "level" | "badge" | "info"; text: string };
export const toast = (t: Toast) => window.dispatchEvent(new CustomEvent("en-toast", { detail: t }));

/* ───────── ovoz ───────── */
let ctx: AudioContext | null = null;
export const muted = () => { try { return localStorage.getItem("ub-en-mute") === "1"; } catch { return false; } };
export const setMuted = (m: boolean) => { try { localStorage.setItem("ub-en-mute", m ? "1" : "0"); } catch {} };
export function sfx(kind: "ok" | "no" | "win" | "tick") {
  if (muted()) return;
  try {
    ctx ??= new AudioContext();
    const notes = kind === "ok" ? [660, 880] : kind === "no" ? [220, 180] : kind === "win" ? [523, 659, 784, 1046] : [880];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = kind === "no" ? "sawtooth" : "sine";
      o.frequency.value = f;
      const t = ctx!.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(kind === "no" ? 0.05 : 0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "tick" ? 0.06 : 0.18));
      o.connect(g).connect(ctx!.destination);
      o.start(t);
      o.stop(t + 0.2);
    });
  } catch {}
}

/* ───────── konfetti ───────── */
export function confetti() {
  if (typeof document === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "en-confetti";
  const colors = ["#f97316", "#22c55e", "#3b82f6", "#eab308", "#ec4899", "#14b8a6"];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i");
    s.style.left = `${50 + (Math.random() - 0.5) * 30}%`;
    s.style.background = colors[i % colors.length];
    s.style.setProperty("--dx", `${(Math.random() - 0.5) * 120}vw`);
    s.style.setProperty("--dy", `${40 + Math.random() * 60}vh`);
    s.style.setProperty("--r", `${Math.random() * 720}deg`);
    s.style.animationDelay = `${Math.random() * 0.15}s`;
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1800);
}

/* ───────── nutq: so'z / gapni o'qish, o'qilayotgan so'zni yoritish ───────── */
type SpeakOpts = { rate?: number; onWord?: (charIndex: number) => void; onEnd?: () => void };
/** Avval yozib olingan ovoz (Telegram'da ham eshitiladi), fayli bo'lmasa — brauzerning ovozi */
export function speak(text: string, opts: SpeakOpts = {}) {
  void loadEnVoice();
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  playEn(text, opts, () => browserSpeak(text, opts));
}
function browserSpeak(text: string, opts: SpeakOpts) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = opts.rate ?? 0.9;
    const v = speechSynthesis.getVoices().find((x) => /^en(-|_)(US|GB)/i.test(x.lang) && /natural|google|samantha|daniel|aria|jenny/i.test(x.name)) ?? speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    if (opts.onWord) u.onboundary = (e) => { if (e.name === "word" || e.name === undefined) opts.onWord!(e.charIndex); };
    u.onend = () => opts.onEnd?.();
    u.onerror = () => opts.onEnd?.();
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {
    opts.onEnd?.();
  }
}
