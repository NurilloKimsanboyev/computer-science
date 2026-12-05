/* =====================================================================
   Arena — yangi typing o'yinlari uchun umumiy turlar va yordamchilar.
   Har bir o'yin TypeGame interfeysini bajaradi, qobiq (Arena.tsx) esa
   menyu, pauza, natija, reyting, ovoz va to'liq ekranni boshqaradi.
   ===================================================================== */

export type Mode = "letters" | "words";
export type Diff = "easy" | "normal" | "hard";
export type Phase = "menu" | "play" | "pause" | "over";
export type SfxKind =
  | "jump" | "coin" | "stomp" | "orb" | "bonk" | "whack" | "shot" | "dry" | "reload"
  | "hit" | "miss" | "hurt" | "level" | "life" | "pop" | "enemy" | "tick";
export type Sfx = (k: SfxKind) => void;

/** mini — kartadagi kichik jonli namoyish (HUD va bannerlarsiz) */
export type Env = { mode: Mode; diff: Diff; pool: string[]; sfx: Sfx; reduce: boolean; mini?: boolean };

export type Stats = {
  score: number;
  /** jon / HP / soniya — qaysi biri ekanini `life` belgilaydi */
  lives: number;
  life: "hearts" | "hp" | "time";
  level: number;
  levelLabel?: string;
  ok: number;
  miss: number;
  kills: number;
  combo: number;
  maxCombo: number;
  time: number;
  over: boolean;
};

export interface TypeGame {
  resize(W: number, H: number): void;
  key(k: string): void;
  /** Backspace — tanlangan so'zni bekor qilish */
  clear(): void;
  /** Probel (masalan, qayta o'qlash) */
  space?(): void;
  update(dt: number): void;
  draw(c: CanvasRenderingContext2D, t: number, phase: Phase): void;
  stats(): Stats;
  /**
   * MAJBURIY: o'yin tugaganda (va pauzada) barcha effektlarni to'xtatadi —
   * silkinish (shake), qizil chaqnash, vinyetka, banner. update() o'yin tugagach
   * ishlamaydi, shuning uchun bu qiymatlar o'z-o'zidan so'nmaydi va fon qaltirab qoladi.
   * Qoida: draw() ichida silkinish va qizil effektlar faqat phase === "play" bo'lganda chiziladi.
   */
  calm(): void;
  /** Kartadagi jonli namoyish uchun: "avtopilot" bosadigan keyingi to'g'ri tugma */
  demoKey(): string | null;
}

/** Avtopilot: nishonga olingan so'zning keyingi harfi yoki eng xavfli nishonning birinchi harfi */
export function demoPick<T extends Tgt>(list: T[], lock: { id: number }, prio: (t: T) => number): string | null {
  const locked = lock.id >= 0 ? list.find((x) => x.id === lock.id && !x.doomed) : undefined;
  if (locked) return locked.text[locked.typed] ?? null;
  const best = list.filter((x) => !x.doomed).sort((a, b) => prio(b) - prio(a))[0];
  return best ? best.text[0] : null;
}

export const LETTER_SETS = ["asdfjkl", "ghruei", "wotyqp", "zxcvbnm"];
export const SET_NAMES = ["Bosh qator", "Ko'rsatkich barmoqlar", "Yuqori qator", "Pastki qator"];
export const DIFF: Record<Diff, { speed: number; gap: number; lives: number; label: string }> = {
  easy: { speed: 0.72, gap: 1.3, lives: 5, label: "Oson" },
  normal: { speed: 1, gap: 1, lives: 3, label: "O'rta" },
  hard: { speed: 1.3, gap: 0.8, lives: 3, label: "Qiyin" },
};

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lettersFor = (level: number) => LETTER_SETS.slice(0, Math.min(level, LETTER_SETS.length)).join("");

/** Daraja oshganda chiqadigan izoh */
export function levelSub(mode: Mode, lv: number) {
  if (mode === "letters" && lv <= LETTER_SETS.length) return `Yangi harflar — ${SET_NAMES[lv - 1]}: ${LETTER_SETS[lv - 1].toUpperCase().split("").join(" ")}`;
  if (mode === "words") return lv === 2 ? "So'zlar uzunlashdi" : lv === 3 ? "Uzun so'zlar" : "Tezlik oshdi";
  return "Tezlik oshdi";
}

/** Yangi nishon uchun harf yoki so'z (ekrandagilar bilan bosh harfi takrorlanmasin) */
export function nextText(mode: Mode, level: number, pool: string[], alive: { text: string; doomed?: boolean }[]) {
  if (mode === "letters") {
    const set = lettersFor(level).split("");
    const used = new Set(alive.filter((a) => !a.doomed).map((a) => a.text));
    const free = set.filter((c) => !used.has(c));
    return pick(free.length ? free : set);
  }
  const max = level <= 1 ? 4 : level === 2 ? 5 : level === 3 ? 7 : 99;
  const firsts = new Set(alive.filter((a) => !a.doomed).map((a) => a.text[0]));
  const c1 = pool.filter((w) => w.length <= max);
  const c2 = c1.filter((w) => !firsts.has(w[0]));
  return pick(c2.length ? c2 : c1.length ? c1 : pool.length ? pool : ["olma"]);
}

export type Tgt = { id: number; text: string; typed: number; doomed: boolean };
export type TypeResult<T> = { r: "miss" } | { r: "part" | "done"; t: T };

/**
 * Bosilgan tugmani nishonlarga qo'llaydi.
 * Harflar rejimi: shu harfli eng xavfli nishon darhol "doomed".
 * So'zlar rejimi: birinchi harf bilan nishon tanlanadi, keyin oxirigacha yoziladi.
 */
export function applyKey<T extends Tgt>(list: T[], raw: string, mode: Mode, lock: { id: number }, prio: (t: T) => number): TypeResult<T> {
  let k = raw.toLowerCase();
  if ("ʻʼ‘’`".includes(k)) k = "'";
  if (mode === "letters") {
    const c = list.filter((f) => !f.doomed && f.text === k).sort((a, b) => prio(b) - prio(a))[0];
    if (!c) return { r: "miss" };
    c.doomed = true;
    c.typed = 1;
    return { r: "done", t: c };
  }
  let f = lock.id >= 0 ? list.find((x) => x.id === lock.id && !x.doomed) : undefined;
  if (!f) {
    lock.id = -1;
    f = list.filter((x) => !x.doomed && x.text[0] === k).sort((a, b) => prio(b) - prio(a))[0];
    if (!f) return { r: "miss" };
    lock.id = f.id;
    f.typed = 0;
  }
  if (f.text[f.typed] !== k) return { r: "miss" };
  f.typed++;
  if (f.typed >= f.text.length) {
    f.doomed = true;
    lock.id = -1;
    return { r: "done", t: f };
  }
  return { r: "part", t: f };
}

/** Ball: kombo ×1…×3; bitta to'g'ri bosish uchun ko'pi bilan ~60 ball (server tekshiruvi 90 gacha ruxsat beradi) */
export const comboMult = (combo: number) => 1 + Math.min(combo, 20) * 0.1;

/* ---------------- chizish yordamchilari ---------------- */
export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}

/** Harf/so'z yorlig'i: yozilgan qism yashil, faol nishon yorqin hoshiyali */
export function tag(
  c: CanvasRenderingContext2D, x: number, y: number, text: string, typed: number,
  o: { active?: boolean; fill?: string; ink?: string; size?: number; ring?: number; ringColor?: string; alpha?: number } = {},
) {
  const size = o.size ?? 18;
  c.save();
  c.globalAlpha = o.alpha ?? 1;
  c.font = `800 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  c.textBaseline = "middle";
  c.textAlign = "left";
  const up = text.length === 1 ? text.toUpperCase() : text;
  const w = Math.max(size * 1.5, c.measureText(up).width + size * 0.9);
  const h = size * 1.55;
  const bx = x - w / 2, by = y - h / 2;
  c.shadowColor = o.active ? "rgba(250,204,21,.9)" : "rgba(0,0,0,.35)";
  c.shadowBlur = o.active ? 16 : 6;
  c.shadowOffsetY = o.active ? 0 : 2;
  rr(c, bx, by, w, h, h * 0.36);
  c.fillStyle = o.fill ?? "rgba(15,23,42,.88)";
  c.fill();
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.lineWidth = o.active ? 2.5 : 1.5;
  c.strokeStyle = o.active ? "#facc15" : "rgba(255,255,255,.35)";
  c.stroke();
  if (o.ring !== undefined) {
    // xavf halqasi (0..1)
    c.lineWidth = 3;
    c.strokeStyle = o.ringColor ?? "#ef4444";
    c.beginPath();
    const p = clamp(o.ring, 0, 1);
    c.moveTo(bx + h * 0.36, by + h + 4);
    c.lineTo(bx + h * 0.36 + (w - h * 0.72) * p, by + h + 4);
    c.stroke();
  }
  const done = up.slice(0, typed), rest = up.slice(typed);
  const tw = c.measureText(up).width;
  let tx = x - tw / 2;
  c.fillStyle = "#4ade80";
  c.fillText(done, tx, y + 1);
  tx += c.measureText(done).width;
  c.fillStyle = o.ink ?? "#ffffff";
  c.fillText(rest, tx, y + 1);
  c.restore();
}

export type Part = { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; size: number; color: string; kind: "dot" | "sq" | "text" | "ring" | "star"; text?: string; rot?: number; vr?: number };

export function stepParts(ps: Part[], dt: number) {
  for (const p of ps) {
    p.life -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.vr) p.rot = (p.rot ?? 0) + p.vr * dt;
  }
  return ps.filter((p) => p.life > 0);
}

export function drawParts(c: CanvasRenderingContext2D, ps: Part[]) {
  for (const p of ps) {
    const a = clamp(p.life / p.max, 0, 1);
    c.save();
    c.globalAlpha = p.kind === "text" ? Math.min(1, a * 1.6) : a;
    c.fillStyle = p.color;
    c.strokeStyle = p.color;
    if (p.kind === "dot") { c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2); c.fill(); }
    else if (p.kind === "sq") { c.translate(p.x, p.y); c.rotate(p.rot ?? 0); c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6); }
    else if (p.kind === "ring") { c.lineWidth = 3 * a + 1; c.beginPath(); c.arc(p.x, p.y, p.size * (1.15 - a), 0, Math.PI * 2); c.stroke(); }
    else if (p.kind === "star") { c.translate(p.x, p.y); c.rotate(p.rot ?? 0); star(c, 0, 0, p.size, p.size * 0.45, 5); c.fill(); }
    else if (p.kind === "text") {
      c.font = `900 ${p.size}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineWidth = 4;
      c.strokeStyle = "rgba(0,0,0,.55)";
      c.strokeText(p.text ?? "", p.x, p.y);
      c.fillText(p.text ?? "", p.x, p.y);
    }
    c.restore();
  }
}

export function star(c: CanvasRenderingContext2D, x: number, y: number, R: number, r: number, n: number) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const q = i % 2 ? r : R;
    if (i === 0) c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    else c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
}

export function burst(ps: Part[], x: number, y: number, n: number, colors: string[], o: { speed?: number; g?: number; size?: number; kind?: Part["kind"]; life?: number } = {}) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(0.3, 1) * (o.speed ?? 260);
    ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.g ? 80 : 0), g: o.g ?? 0, life: rand(0.4, 1) * (o.life ?? 0.9), max: o.life ?? 0.9, size: rand(0.6, 1.2) * (o.size ?? 3), color: pick(colors), kind: o.kind ?? "dot", rot: rand(0, 6), vr: rand(-10, 10) });
  }
}

export function floatText(ps: Part[], x: number, y: number, text: string, color = "#fff", size = 18) {
  ps.push({ x, y, vx: 0, vy: -60, g: 0, life: 0.9, max: 0.9, size, color, kind: "text", text });
}

/** Daraja banneri (o'yin maydoni o'rtasida) */
export function drawBanner(c: CanvasRenderingContext2D, W: number, H: number, b: { text: string; sub?: string; t: number } | null) {
  if (!b) return;
  const a = clamp(Math.min(b.t, 2.4 - b.t + 0.2) * 3, 0, 1);
  c.save();
  c.globalAlpha = a;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `900 ${Math.round(Math.min(W, 900) / 15)}px system-ui, sans-serif`;
  c.lineWidth = 7;
  c.strokeStyle = "rgba(0,0,0,.5)";
  c.strokeText(b.text, W / 2, H * 0.34);
  c.fillStyle = "#fff";
  c.fillText(b.text, W / 2, H * 0.34);
  if (b.sub) {
    c.font = `700 ${Math.round(Math.min(W, 900) / 40)}px system-ui, sans-serif`;
    c.lineWidth = 5;
    c.strokeText(b.sub, W / 2, H * 0.34 + Math.min(W, 900) / 18);
    c.fillStyle = "#fde68a";
    c.fillText(b.sub, W / 2, H * 0.34 + Math.min(W, 900) / 18);
  }
  c.restore();
}
