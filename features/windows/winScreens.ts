// Windows darslari uchun ekran sahnalari. Har bir qadam 2D canvas'da (1280×800 koordinatada) chiziladi
// va 3D noutbuk ekraniga tekstura bo'lib tushadi. t — shu qadam boshlanganidan beri o'tgan soniya.
export const W = 1280;
export const H = 800;
const TB = 56;
type G = CanvasRenderingContext2D;
type P = [number, number];
type R = { x: number; y: number; w: number; h: number };
export type ScreenStep = { draw: (g: G, t: number) => void; keys?: string[]; power?: boolean; print?: boolean; scan?: boolean };

const F = '"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif';
const BLUE = "#0067c0";

/* ---------------- yordamchilar ---------------- */
function txt(g: G, s: string, x: number, y: number, size = 16, color = "#111827", weight = 400, align: CanvasTextAlign = "left") {
  g.font = `${weight} ${size}px ${F}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
}
function tw(g: G, s: string, size = 16, weight = 400) {
  g.font = `${weight} ${size}px ${F}`;
  return g.measureText(s).width;
}
function box(g: G, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.5;
    g.stroke();
  }
}
function shadowBox(g: G, x: number, y: number, w: number, h: number, r: number, fill: string) {
  g.save();
  g.shadowColor = "rgba(0,0,0,.35)";
  g.shadowBlur = 28;
  g.shadowOffsetY = 8;
  box(g, x, y, w, h, r, fill);
  g.restore();
}
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const pulse = (t: number) => 0.5 + 0.5 * Math.sin(t * 5);
/** pts bo'ylab dur soniyada bir marta harakat (keyin oxirgi nuqtada turadi) */
function go(t: number, pts: P[], dur = 2.5): P {
  const n = pts.length - 1;
  if (n <= 0) return pts[0];
  const k = clamp01(t / dur);
  const s = Math.min(n - 1, Math.floor(k * n));
  const f = ease(clamp01(k * n - s));
  return [lerp(pts[s][0], pts[s + 1][0], f), lerp(pts[s][1], pts[s + 1][1], f)];
}
const clickAt = (t: number, at: number) => t > at && t < at + 0.3;

function hl(g: G, x: number, y: number, w: number, h: number, t: number, r = 8) {
  g.save();
  g.strokeStyle = `rgba(250,204,21,${0.5 + 0.5 * pulse(t)})`;
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(x - 5, y - 5, w + 10, h + 10, r + 4);
  g.stroke();
  g.restore();
}
function spinner(g: G, x: number, y: number, t: number, r = 18, color = "#fff") {
  for (let i = 0; i < 6; i++) {
    const a = t * 5 - i * 0.42;
    g.beginPath();
    g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4 - i * 0.45, 0, Math.PI * 2);
    g.fillStyle = color;
    g.globalAlpha = 1 - i * 0.14;
    g.fill();
  }
  g.globalAlpha = 1;
}
function cursor(g: G, [x, y]: P, click = false, busy = false, t = 0) {
  if (click) {
    g.beginPath();
    g.arc(x, y, 22, 0, Math.PI * 2);
    g.fillStyle = "rgba(96,165,250,.45)";
    g.fill();
  }
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 28);
  g.lineTo(7, 21);
  g.lineTo(12, 33);
  g.lineTo(18, 30);
  g.lineTo(13, 19);
  g.lineTo(22, 19);
  g.closePath();
  g.fillStyle = "#fff";
  g.fill();
  g.strokeStyle = "#111";
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  if (busy) spinner(g, x + 30, y + 34, t, 9, "#2563eb");
}
/** Ekran tepasida klaviatura birikmasi (masalan Win + I) */
export function keyHint(g: G, keys: string[], t: number) {
  const pad = 18, gap = 34, h = 46;
  const ws = keys.map((k) => tw(g, k, 20, 600) + pad * 2);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (keys.length - 1);
  let x = W / 2 - total / 2;
  const y = 22;
  const press = Math.floor(t * 1.25) % 2 === 0;
  keys.forEach((k, i) => {
    shadowBox(g, x, y + (press ? 3 : 0), ws[i], h, 10, press ? "#1e3a8a" : "#111827");
    txt(g, k, x + ws[i] / 2, y + h / 2 + (press ? 3 : 0), 20, "#fff", 600, "center");
    x += ws[i];
    if (i < keys.length - 1) {
      g.beginPath();
      g.arc(x + gap / 2, y + h / 2, 13, 0, Math.PI * 2);
      g.fillStyle = "#111827";
      g.fill();
      txt(g, "+", x + gap / 2, y + h / 2 + 1, 20, "#fff", 700, "center");
      x += gap;
    }
  });
}

/* ---------------- Windows elementlari ---------------- */
function wall(g: G) {
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, "#0a2a6b");
  gr.addColorStop(0.5, "#1257c7");
  gr.addColorStop(1, "#6fb1ff");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.save();
  g.translate(W * 0.58, H * 0.5);
  const cols = ["rgba(147,197,253,.5)", "rgba(59,130,246,.5)", "rgba(191,219,254,.42)", "rgba(37,99,235,.55)"];
  for (let i = 0; i < 4; i++) {
    g.rotate(0.45);
    g.fillStyle = cols[i];
    g.beginPath();
    g.ellipse(40, 0, 300 - i * 30, 90, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
function winLogo(g: G, x: number, y: number, s: number, c = "#4cc2ff") {
  const q = s / 2 - 2;
  g.fillStyle = c;
  g.fillRect(x - q - 2, y - q - 2, q, q);
  g.fillRect(x + 2, y - q - 2, q, q);
  g.fillRect(x - q - 2, y + 2, q, q);
  g.fillRect(x + 2, y + 2, q, q);
}
const APPS: Record<string, [string, string]> = {
  files: ["#f5b301", "▤"],
  edge: ["#0ea5a4", "e"],
  store: ["#2563eb", "S"],
  word: ["#2b579a", "W"],
  excel: ["#217346", "X"],
  settings: ["#64748b", "⚙"],
  chrome: ["#ea4335", "◎"],
  taskmgr: ["#16a34a", "≋"],
  vlc: ["#f97316", "▲"],
  scan: ["#0891b2", "⎙"],
  shield: ["#1d4ed8", "✓"],
  photos: ["#db2777", "▣"],
  mail: ["#0284c7", "✉"],
  calc: ["#475569", "="],
  terminal: ["#111827", ">_"],
  paint: ["#e11d48", "✎"],
  bin: ["#94a3b8", "♲"],
  pc: ["#3b82f6", "▭"],
  devmgr: ["#6366f1", "⚒"],
  tg: ["#229ed9", "➤"],
};
function app(g: G, k: string, x: number, y: number, s = 44) {
  if (k === "start") return winLogo(g, x, y, s * 0.62, BLUE);
  const [bg, gl] = APPS[k] ?? ["#334155", "?"];
  box(g, x - s / 2, y - s / 2, s, s, s * 0.22, bg);
  txt(g, gl, x, y + 1, s * 0.5, "#fff", 700, "center");
}
function deskIcons(g: G) {
  const L: [string, string][] = [["pc", "Bu kompyuter"], ["bin", "Savat"], ["edge", "Edge"], ["files", "Hujjatlar"]];
  L.forEach(([k, s], i) => {
    app(g, k, 60, 60 + i * 100, 48);
    txt(g, s, 60, 104 + i * 100, 13, "#fff", 500, "center");
  });
}
function taskbar(g: G, extra: string[] = [], active: string[] = []): Record<string, P> {
  g.fillStyle = "rgba(243,244,246,.9)";
  g.fillRect(0, H - TB, W, TB);
  const icons = ["start", "search", "files", "edge", "store", ...extra];
  const s = 40, gap = 10;
  const tot = icons.length * (s + gap) - gap;
  let x = W / 2 - tot / 2 + s / 2;
  const pos: Record<string, P> = {};
  const y = H - TB / 2;
  for (const k of icons) {
    if (k === "search") {
      g.strokeStyle = "#111";
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(x - 3, y - 3, 9, 0, Math.PI * 2);
      g.moveTo(x + 4, y + 4);
      g.lineTo(x + 11, y + 11);
      g.stroke();
    } else app(g, k, x, y, k === "start" ? 40 : 32);
    if (active.includes(k)) box(g, x - 9, H - 7, 18, 4, 2, BLUE);
    pos[k] = [x, y];
    x += s + gap;
  }
  txt(g, "14:32", W - 64, y - 9, 14, "#111", 500, "center");
  txt(g, "19.12.2026", W - 64, y + 10, 12, "#374151", 400, "center");
  txt(g, "UZB", W - 140, y, 13, "#111", 500, "center");
  return pos;
}
function desktop(g: G, extra: string[] = [], active: string[] = []) {
  wall(g);
  deskIcons(g);
  return taskbar(g, extra, active);
}
function win(g: G, x: number, y: number, w: number, h: number, title: string, icon?: string, bg = "#fff", dialog = false) {
  shadowBox(g, x, y, w, h, 10, bg);
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.clip();
  g.fillStyle = dialog ? "#fff" : "#f3f4f6";
  g.fillRect(x, y, w, 40);
  g.restore();
  if (icon) app(g, icon, x + 22, y + 20, 20);
  txt(g, title, x + (icon ? 40 : 18), y + 20, 14, "#111");
  const close: P = [x + w - 23, y + 20], max: P = [x + w - 69, y + 20], min: P = [x + w - 115, y + 20];
  txt(g, "✕", close[0], close[1], 15, "#111", 400, "center");
  if (!dialog) {
    g.strokeStyle = "#111";
    g.lineWidth = 1.4;
    g.strokeRect(max[0] - 6, max[1] - 6, 12, 12);
    g.beginPath();
    g.moveTo(min[0] - 6, min[1]);
    g.lineTo(min[0] + 6, min[1]);
    g.stroke();
  }
  return { c: { x, y: y + 40, w, h: h - 40 } as R, close, max, min, bar: [x + w / 2, y + 20] as P };
}
function button(g: G, label: string, x: number, y: number, primary = false, t = 0, light = false, size = 14): R {
  const w = tw(g, label, size, 600) + 32, h = 34;
  box(g, x, y, w, h, 6, primary ? BLUE : "#fff", primary ? undefined : "#d1d5db");
  txt(g, label, x + w / 2, y + h / 2, size, primary ? "#fff" : "#111", 600, "center");
  if (light) hl(g, x, y, w, h, t, 6);
  return { x, y, w, h };
}
const mid = (r: R): P => [r.x + r.w / 2, r.y + r.h / 2];
function bar(g: G, x: number, y: number, w: number, k: number, color = BLUE, h = 8) {
  box(g, x, y, w, h, h / 2, "#e5e7eb");
  if (k > 0) box(g, x, y, Math.max(h, w * clamp01(k)), h, h / 2, color);
}
function toggle(g: G, x: number, y: number, on: boolean) {
  box(g, x, y, 44, 22, 11, on ? BLUE : "#fff", on ? undefined : "#6b7280");
  g.beginPath();
  g.arc(on ? x + 33 : x + 11, y + 11, 6, 0, Math.PI * 2);
  g.fillStyle = on ? "#fff" : "#6b7280";
  g.fill();
}
function check(g: G, x: number, y: number, on: boolean) {
  box(g, x, y, 22, 22, 4, on ? BLUE : "#fff", on ? undefined : "#6b7280");
  if (on) txt(g, "✓", x + 11, y + 12, 16, "#fff", 700, "center");
}
function menu(g: G, x: number, y: number, items: string[], hi: number, t: number, w = 280) {
  const h = items.length * 40 + 12;
  shadowBox(g, x, y, w, h, 8, "#f9fafb");
  const pos: P[] = [];
  items.forEach((s, i) => {
    const iy = y + 6 + i * 40;
    if (i === hi) {
      box(g, x + 6, iy, w - 12, 38, 6, "#dbeafe");
      hl(g, x + 6, iy, w - 12, 38, t, 6);
    }
    txt(g, s, x + 22, iy + 19, 15, "#111");
    pos.push([x + w / 2, iy + 19]);
  });
  return pos;
}

/* ---------------- Boshlash menyusi ---------------- */
const SM = { x: W / 2 - 310, y: 140, w: 620, h: 560 };
const SM_POWER: P = [SM.x + SM.w - 48, SM.y + SM.h - 34];
const SM_USER: P = [SM.x + 52, SM.y + SM.h - 34];
const PINNED: [string, string][] = [
  ["edge", "Edge"], ["word", "Word"], ["excel", "Excel"], ["store", "Store"], ["photos", "Rasmlar"], ["settings", "Sozlamalar"],
  ["mail", "Pochta"], ["calc", "Kalkulyator"], ["files", "Fayllar"], ["paint", "Paint"], ["terminal", "Terminal"], ["tg", "Telegram"],
];
function startMenu(g: G, q = "", t = 0) {
  const { x, y, w, h } = SM;
  shadowBox(g, x, y, w, h, 14, "rgba(243,244,246,.97)");
  box(g, x + 28, y + 24, w - 56, 42, 21, "#fff", q ? BLUE : "#d1d5db");
  g.strokeStyle = "#374151";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x + 52, y + 44, 7, 0, Math.PI * 2);
  g.moveTo(x + 57, y + 49);
  g.lineTo(x + 62, y + 54);
  g.stroke();
  txt(g, q || "Ilovalar, sozlamalar va hujjatlarni qidiring", x + 74, y + 45, 15, q ? "#111" : "#6b7280");
  if (q && Math.floor(t * 2) % 2 === 0) g.fillRect(x + 76 + tw(g, q, 15), y + 34, 2, 22);
  if (q) {
    const names: [string, string, string][] = [["word", "Word", "Ilova"], ["word", "WordPad", "Ilova"], ["settings", "Windows Update sozlamalari", "Sozlama"], ["edge", "Word darsligi — vebda qidirish", "Veb"]];
    const list = names.filter(([, n]) => n.toLowerCase().startsWith(q.toLowerCase()) || q.length < 2);
    txt(g, "Eng mos natija", x + 40, y + 100, 14, "#111", 600);
    list.slice(0, 4).forEach(([k, n, s], i) => {
      const iy = y + 122 + i * 62;
      if (i === 0) box(g, x + 28, iy, 290, 56, 8, "#dbeafe");
      app(g, k, x + 58, iy + 28, 34);
      txt(g, n, x + 86, iy + 20, 15, "#111", i === 0 ? 600 : 400);
      txt(g, s, x + 86, iy + 40, 12, "#4b5563");
    });
    if (list.length) {
      box(g, x + 330, y + 122, w - 358, 300, 10, "#fff");
      app(g, list[0][0], x + 330 + (w - 358) / 2, y + 190, 64);
      txt(g, list[0][1], x + 330 + (w - 358) / 2, y + 252, 18, "#111", 600, "center");
      txt(g, list[0][2], x + 330 + (w - 358) / 2, y + 276, 13, "#4b5563", 400, "center");
      txt(g, "↗  Ochish", x + 360, y + 330, 15, BLUE, 600);
    }
    return { power: SM_POWER, user: SM_USER, first: [x + 170, y + 150] as P };
  }
  txt(g, "Mahkamlangan", x + 40, y + 98, 15, "#111", 600);
  const cw = (w - 80) / 6;
  PINNED.forEach(([k, n], i) => {
    const cx = x + 40 + cw * (i % 6) + cw / 2;
    const cy = y + 150 + Math.floor(i / 6) * 100;
    app(g, k, cx, cy, 42);
    txt(g, n, cx, cy + 40, 12, "#111", 400, "center");
  });
  txt(g, "Tavsiya etiladi", x + 40, y + 360, 15, "#111", 600);
  [["Hisobot.docx", "Kecha"], ["Byudjet.xlsx", "2 kun oldin"]].forEach(([n, s], i) => {
    app(g, i ? "excel" : "word", x + 60 + i * 280, y + 410, 30);
    txt(g, n, x + 86 + i * 280, y + 402, 14, "#111");
    txt(g, s, x + 86 + i * 280, y + 420, 12, "#6b7280");
  });
  g.fillStyle = "#e5e7eb";
  g.fillRect(x, y + h - 68, w, 68);
  g.beginPath();
  g.arc(SM_USER[0], SM_USER[1], 17, 0, Math.PI * 2);
  g.fillStyle = "#94a3b8";
  g.fill();
  txt(g, "A", SM_USER[0], SM_USER[1] + 1, 15, "#fff", 700, "center");
  txt(g, "Ali", SM_USER[0] + 30, SM_USER[1], 15, "#111");
  g.strokeStyle = "#111";
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(SM_POWER[0], SM_POWER[1] + 1, 10, -Math.PI * 0.3, Math.PI * 1.3);
  g.moveTo(SM_POWER[0], SM_POWER[1] - 12);
  g.lineTo(SM_POWER[0], SM_POWER[1] - 1);
  g.stroke();
  return { power: SM_POWER, user: SM_USER, first: [x + 40 + cw * 1.5, y + 150] as P };
}
const POWER_ITEMS = ["Qulflash", "Uyqu", "O'chirish", "Qayta ishga tushirish"];
const pmX = SM_POWER[0] - 250, pmY = SM_POWER[1] - 20 - (POWER_ITEMS.length * 40 + 12);
const pmItem = (i: number): P => [pmX + 140, pmY + 6 + i * 40 + 19];

/* ---------------- tayyor oynalar ---------------- */
function boot(g: G, t: number) {
  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);
  if (t < 1.4) {
    txt(g, "Quvvat tugmasi bosildi…", W / 2, H / 2, 22, "#475569", 400, "center");
    return;
  }
  if (t < 4.6) {
    winLogo(g, W / 2, H / 2 - 60, 120, "#4cc2ff");
    spinner(g, W / 2, H / 2 + 120, t, 22);
    return;
  }
  lock(g, t, false);
}
function lock(g: G, t: number, pin: boolean) {
  wall(g);
  g.fillStyle = "rgba(0,0,0,.35)";
  g.fillRect(0, 0, W, H);
  if (!pin) {
    txt(g, "14:32", W / 2, H * 0.3, 120, "#fff", 600, "center");
    txt(g, "Shanba, 19-dekabr", W / 2, H * 0.3 + 90, 26, "#fff", 400, "center");
    return;
  }
  g.beginPath();
  g.arc(W / 2, H / 2 - 120, 72, 0, Math.PI * 2);
  g.fillStyle = "#94a3b8";
  g.fill();
  txt(g, "A", W / 2, H / 2 - 118, 60, "#fff", 600, "center");
  txt(g, "Ali", W / 2, H / 2 - 20, 30, "#fff", 600, "center");
  const n = Math.min(4, Math.floor(Math.max(0, t - 0.8) / 0.55));
  box(g, W / 2 - 150, H / 2 + 20, 300, 46, 6, "rgba(255,255,255,.9)");
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.arc(W / 2 - 45 + i * 30, H / 2 + 43, 7, 0, Math.PI * 2);
    g.fillStyle = "#111";
    g.fill();
  }
  if (!n) txt(g, "PIN", W / 2 - 130, H / 2 + 43, 16, "#6b7280");
  txt(g, n === 4 ? "Xush kelibsiz!" : "PIN kodni kiriting", W / 2, H / 2 + 92, 16, "#fff", 400, "center");
  if (n === 4) spinner(g, W / 2, H / 2 + 140, t, 14);
}
function explorer(g: G, c: R) {
  g.fillStyle = "#f9fafb";
  g.fillRect(c.x, c.y, 160, c.h);
  ["Asosiy", "Ish stoli", "Yuklanmalar", "Hujjatlar", "Rasmlar", "Musiqa"].forEach((s, i) => txt(g, "▸ " + s, c.x + 14, c.y + 26 + i * 32, 13, "#111"));
  const cols = Math.max(1, Math.floor((c.w - 180) / 110));
  ["Darslar", "Rasmlar", "Hisobot", "Musiqa", "Video", "Loyiha"].forEach((s, i) => {
    const x = c.x + 180 + (i % cols) * 110, y = c.y + 20 + Math.floor(i / cols) * 100;
    if (y + 80 > c.y + c.h) return;
    box(g, x + 18, y + 8, 64, 48, 6, "#f5b301");
    txt(g, s, x + 50, y + 72, 13, "#111", 400, "center");
  });
}
function wordWin(g: G, x: number, y: number, w: number, h: number, t: number, typed = "") {
  const r = win(g, x, y, w, h, "Hujjat1 — Word", "word");
  g.fillStyle = "#2b579a";
  g.fillRect(r.c.x, r.c.y, r.c.w, 34);
  ["Fayl", "Asosiy", "Qo'yish", "Dizayn", "Ko'rinish"].forEach((s, i) => txt(g, s, r.c.x + 20 + i * 90, r.c.y + 17, 13, "#fff"));
  g.fillStyle = "#f3f4f6";
  g.fillRect(r.c.x, r.c.y + 34, r.c.w, 56);
  g.fillStyle = "#e5e7eb";
  g.fillRect(r.c.x, r.c.y + 90, r.c.w, r.c.h - 90);
  const pw = Math.min(520, r.c.w - 80);
  const px = r.c.x + r.c.w / 2 - pw / 2;
  g.fillStyle = "#fff";
  g.fillRect(px, r.c.y + 110, pw, r.c.h - 110);
  txt(g, typed, px + 50, r.c.y + 160, 18, "#111");
  if (Math.floor(t * 2) % 2 === 0) {
    g.fillStyle = "#111";
    g.fillRect(px + 52 + tw(g, typed, 18), r.c.y + 148, 2, 24);
  }
  for (let i = 0; i < 5; i++) box(g, px + 50, r.c.y + 200 + i * 26, pw - 100 - (i % 3) * 60, 8, 4, "#e5e7eb");
  return r;
}

/* ---------------- Sozlamalar ---------------- */
const SIDE = ["Tizim", "Bluetooth va qurilmalar", "Tarmoq va Internet", "Shaxsiylashtirish", "Ilovalar", "Hisoblar", "Vaqt va til", "O'yinlar", "Kirish imkoniyatlari", "Maxfiylik va xavfsizlik", "Windows Update"];
type Row = { t: string; s?: string; v?: string; btn?: string; hl?: boolean; bar?: number; prog?: number; red?: boolean; tog?: boolean };
function settings(g: G, t: number, side: string, crumb: string, rows: Row[], q = "") {
  desktop(g, ["settings"], ["settings"]);
  const { c } = win(g, 110, 40, 1060, 680, "Sozlamalar", "settings", "#f3f4f6");
  g.beginPath();
  g.arc(c.x + 46, c.y + 42, 24, 0, Math.PI * 2);
  g.fillStyle = "#94a3b8";
  g.fill();
  txt(g, "A", c.x + 46, c.y + 43, 20, "#fff", 700, "center");
  txt(g, "Ali Valiyev", c.x + 82, c.y + 34, 15, "#111", 600);
  txt(g, "Mahalliy hisob", c.x + 82, c.y + 54, 12, "#4b5563");
  box(g, c.x + 20, c.y + 82, 262, 36, 6, "#fff", q ? BLUE : "#d1d5db");
  txt(g, q || "Sozlamani toping", c.x + 34, c.y + 100, 14, q ? "#111" : "#6b7280");
  if (q && Math.floor(t * 2) % 2 === 0) g.fillRect(c.x + 36 + tw(g, q, 14), c.y + 90, 2, 20);
  SIDE.forEach((s, i) => {
    const yy = c.y + 150 + i * 42;
    if (s === side) {
      box(g, c.x + 14, yy - 17, 274, 36, 6, "#e5e7eb");
      box(g, c.x + 16, yy - 8, 3, 18, 2, BLUE);
    }
    txt(g, s, c.x + 44, yy, 14, "#111", s === side ? 600 : 400);
  });
  const rx = c.x + 310, rw = c.w - 340;
  txt(g, crumb, rx, c.y + 44, 26, "#111", 600);
  let yy = c.y + 90;
  const out: { r: R; btn: P | null }[] = [];
  for (const row of rows) {
    const h = row.prog != null ? 86 : 66;
    box(g, rx, yy, rw, h, 8, "#fff", "#e5e7eb");
    const ty = row.s ? yy + 24 : yy + h / 2;
    txt(g, row.t, rx + 20, row.prog != null ? yy + 22 : ty, 15, "#111", 500);
    if (row.s) txt(g, row.s, rx + 20, row.prog != null ? yy + 44 : yy + 45, 13, row.red ? "#b91c1c" : "#4b5563");
    let btn: P | null = null;
    if (row.btn) {
      const bw = tw(g, row.btn, 14, 600) + 32;
      const b = button(g, row.btn, rx + rw - 20 - bw, yy + (row.prog != null ? 14 : h / 2 - 17), true, t, !!row.hl);
      btn = mid(b);
    } else if (row.v) txt(g, row.v, rx + rw - 24, yy + h / 2, 14, "#374151", 400, "right");
    if (row.bar != null) {
      const bx = rx + rw - 280;
      bar(g, bx, yy + h / 2 - 3, 240, row.bar, BLUE, 6);
      g.beginPath();
      g.arc(bx + 240 * clamp01(row.bar), yy + h / 2, 10, 0, Math.PI * 2);
      g.fillStyle = BLUE;
      g.fill();
      g.strokeStyle = "#fff";
      g.lineWidth = 3;
      g.stroke();
    }
    if (row.tog != null) toggle(g, rx + rw - 70, yy + h / 2 - 11, row.tog);
    if (row.prog != null) bar(g, rx + 20, yy + 64, rw - 40, row.prog, row.red ? "#dc2626" : BLUE, 8);
    if (row.hl && !row.btn) hl(g, rx, yy, rw, h, t);
    out.push({ r: { x: rx, y: yy, w: rw, h }, btn });
    yy += h + 8;
  }
  return { c, rows: out, search: { x: c.x + 20, y: c.y + 82, w: 262, h: 36 } as R };
}

/* ---------------- Dispetcher ---------------- */
const TM_TABS = ["Jarayonlar", "Samaradorlik", "Ilovalar tarixi", "Ishga tushirish ilovalari", "Foydalanuvchilar", "Tafsilotlar", "Xizmatlar"];
function taskMgr(g: G, t: number, tab: 0 | 1 | 3, o: { sort?: boolean; hang?: boolean; hiMem?: boolean } = {}) {
  desktop(g, ["word", "chrome", "taskmgr"], ["word", "chrome", "taskmgr"]);
  const { c } = win(g, 100, 34, 1080, 690, "Dispetcher", "taskmgr");
  g.fillStyle = "#f3f4f6";
  g.fillRect(c.x, c.y, 220, c.h);
  TM_TABS.forEach((s, i) => {
    const yy = c.y + 30 + i * 44;
    if (i === tab) {
      box(g, c.x + 8, yy - 18, 204, 38, 6, "#e5e7eb");
      box(g, c.x + 10, yy - 8, 3, 18, 2, BLUE);
    }
    txt(g, s, c.x + 26, yy, 14, "#111", i === tab ? 600 : 400);
  });
  const ax = c.x + 240, aw = c.w - 260;
  const res: { end?: R; cpu?: P; row0?: P; dis?: R } = {};
  if (tab === 0) {
    txt(g, "Jarayonlar", ax, c.y + 32, 22, "#111", 600);
    const end = button(g, "Vazifani tugatish", ax + aw - 170, c.y + 16, false, t, !!o.hang && t > 2.2);
    res.end = end;
    const cols = ["Nomi", "Holat", "CPU", "Xotira", "Disk", "Tarmoq"];
    const cx = [ax, ax + 300, ax + 440, ax + 540, ax + 660, ax + 760];
    const cpuT = o.hiMem ? 87 : 34, memT = o.hiMem ? 92 : 48;
    cols.forEach((s, i) => {
      const big = i === 2 ? `${cpuT}%` : i === 3 ? `${memT}%` : i === 4 ? "12%" : i === 5 ? "1%" : "";
      if (big) txt(g, big, cx[i], c.y + 74, 18, i === 3 && o.hiMem ? "#b91c1c" : "#111", 600);
      txt(g, s, cx[i], c.y + 98, 13, "#4b5563", 500);
    });
    res.cpu = [cx[2] + 20, c.y + 86];
    if (o.sort) hl(g, cx[2] - 8, c.y + 60, 80, 50, t);
    let data: [string, number, number, string][] = [
      ["Microsoft Word", 4, 310, "word"], ["Google Chrome", 41, 1840, "chrome"], ["Telegram", 2, 240, "tg"],
      ["Windows Explorer", 1, 120, "files"], ["Antivirus xizmati", 9, 180, "shield"], ["Spotify", 3, 260, "vlc"],
    ];
    if (o.hiMem) data[1][2] = 4120;
    if (o.hang) data.splice(1, 0, ["Paint", 0, 520, "paint"]);
    if (o.sort) data = [...data].sort((a, b) => b[1] - a[1]);
    data.forEach(([n, cpu, mem, ic], i) => {
      const yy = c.y + 122 + i * 46;
      const live = Math.max(0, Math.round(cpu + Math.sin(t * 2 + i) * (cpu > 10 ? 6 : 1)));
      const hung = o.hang && n === "Paint";
      if (hung) {
        box(g, ax - 6, yy, aw + 6, 42, 4, "#dbeafe");
        if (t < 2.2) hl(g, ax - 6, yy, aw + 6, 42, t, 4);
      }
      app(g, ic, ax + 14, yy + 21, 24);
      txt(g, n, ax + 36, yy + 21, 14, "#111");
      if (hung) txt(g, "Javob bermayapti", cx[1], yy + 21, 13, "#b91c1c");
      const heat = Math.min(0.75, live / 70);
      box(g, cx[2] - 8, yy + 4, 90, 34, 0, `rgba(251,191,36,${heat})`);
      txt(g, `${live}%`, cx[2], yy + 21, 14, "#111");
      box(g, cx[3] - 8, yy + 4, 110, 34, 0, `rgba(251,191,36,${Math.min(0.75, mem / 4200)})`);
      txt(g, `${mem} MB`, cx[3], yy + 21, 14, "#111");
      txt(g, "0,1 MB/s", cx[4], yy + 21, 14, "#111");
      txt(g, "0 Mbit/s", cx[5], yy + 21, 14, "#111");
      if (i === 0) res.row0 = [ax + 120, yy + 21];
      if (hung) res.row0 = [ax + 120, yy + 21];
    });
  } else if (tab === 1) {
    txt(g, "Samaradorlik", ax, c.y + 32, 22, "#111", 600);
    const items: [string, string, string, number][] = [["CPU", "38%  2,9 GGs", "#2563eb", 0], ["Xotira", "6,1/8,0 GB (76%)", "#7c3aed", 1], ["Disk 0 (C:)", "SSD  12%", "#16a34a", 2], ["Ethernet", "Q: 0,4 Q: 2,1 Mbit/s", "#ea580c", 3]];
    const sel = Math.floor(t / 1.6) % 4;
    const series = (k: number, j: number) => 0.35 + 0.25 * Math.sin(t * 1.3 + j * 0.35 + k) + 0.12 * Math.sin(t * 3.1 + j * 0.9 + k * 2);
    items.forEach(([n, s, col, k], i) => {
      const yy = c.y + 70 + i * 96;
      if (i === sel) box(g, ax - 6, yy - 6, 290, 86, 6, "#dbeafe");
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.strokeRect(ax, yy, 90, 60);
      g.beginPath();
      for (let j = 0; j < 30; j++) g.lineTo(ax + j * 3, yy + 60 - 60 * clamp01(series(k, j)));
      g.stroke();
      txt(g, n, ax + 104, yy + 18, 15, "#111", 600);
      txt(g, s, ax + 104, yy + 42, 13, "#4b5563");
    });
    const [n, s, col, k] = items[sel];
    const gx = ax + 320, gy = c.y + 90, gw = aw - 330, gh = 400;
    txt(g, n, gx, c.y + 46, 26, "#111", 600);
    txt(g, s, gx + gw, c.y + 46, 15, "#4b5563", 400, "right");
    g.strokeStyle = col;
    g.lineWidth = 1.5;
    g.strokeRect(gx, gy, gw, gh);
    g.strokeStyle = "rgba(0,0,0,.07)";
    for (let i = 1; i < 10; i++) {
      g.beginPath();
      g.moveTo(gx + (gw * i) / 10, gy);
      g.lineTo(gx + (gw * i) / 10, gy + gh);
      g.moveTo(gx, gy + (gh * i) / 10);
      g.lineTo(gx + gw, gy + (gh * i) / 10);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(gx, gy + gh);
    for (let j = 0; j <= 60; j++) g.lineTo(gx + (gw * j) / 60, gy + gh - gh * clamp01(series(k, j)));
    g.lineTo(gx + gw, gy + gh);
    g.closePath();
    g.fillStyle = col + "33";
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = 2.5;
    g.stroke();
    txt(g, "60 soniya", gx, gy + gh + 18, 12, "#6b7280");
  } else {
    txt(g, "Ishga tushirish ilovalari", ax, c.y + 32, 22, "#111", 600);
    const dis = button(g, "O'chirish", ax + aw - 110, c.y + 16, false, t, t < 2.6);
    res.dis = dis;
    const heads = ["Nomi", "Nashriyotchi", "Holat", "Ishga tushishga ta'siri"];
    const hx = [ax, ax + 260, ax + 470, ax + 620];
    heads.forEach((s, i) => txt(g, s, hx[i], c.y + 86, 13, "#4b5563", 500));
    const rows: [string, string, string, string, string][] = [
      ["Spotify", "Spotify AB", t > 2.6 ? "O'chirilgan" : "Yoqilgan", "Yuqori", "vlc"],
      ["Microsoft Teams", "Microsoft", "Yoqilgan", "Yuqori", "store"],
      ["OneDrive", "Microsoft", "Yoqilgan", "O'rtacha", "edge"],
      ["Antivirus", "Security", "Yoqilgan", "Past", "shield"],
      ["Discord", "Discord Inc.", "O'chirilgan", "Yuqori", "tg"],
    ];
    rows.forEach(([n, p, st, im, ic], i) => {
      const yy = c.y + 108 + i * 50;
      if (i === 0) box(g, ax - 6, yy, aw + 6, 44, 4, "#dbeafe");
      app(g, ic, ax + 14, yy + 22, 24);
      txt(g, n, ax + 36, yy + 22, 14, "#111");
      txt(g, p, hx[1], yy + 22, 14, "#111");
      txt(g, st, hx[2], yy + 22, 14, st === "Yoqilgan" ? "#111" : "#6b7280", st === "Yoqilgan" ? 600 : 400);
      txt(g, im, hx[3], yy + 22, 14, im === "Yuqori" ? "#b91c1c" : "#111");
      if (i === 0) res.row0 = [ax + 120, yy + 22];
    });
  }
  return res;
}

/* ---------------- Qurilmalar dispetcheri ---------------- */
function devmgr(g: G, t: number) {
  desktop(g, ["devmgr"], ["devmgr"]);
  const { c } = win(g, 200, 60, 880, 640, "Qurilmalar dispetcheri", "devmgr");
  const cats = ["Audio kirish va chiqish", "Bluetooth", "Diskli qurilmalar", "Displey adapterlari", "Klaviaturalar", "Sichqonchalar", "Tarmoq adapterlari", "Protsessorlar", "USB kontrollerlari"];
  let yy = c.y + 30;
  let dev: P = [0, 0];
  cats.forEach((s) => {
    const open = s === "Displey adapterlari";
    txt(g, (open ? "▾ " : "▸ ") + s, c.x + 30, yy, 15, "#111");
    yy += 36;
    if (open) {
      box(g, c.x + 50, yy - 17, 300, 34, 4, "#dbeafe");
      g.beginPath();
      g.moveTo(c.x + 70, yy - 10);
      g.lineTo(c.x + 80, yy + 9);
      g.lineTo(c.x + 60, yy + 9);
      g.closePath();
      g.fillStyle = "#f59e0b";
      g.fill();
      txt(g, "!", c.x + 70, yy + 2, 12, "#111", 700, "center");
      txt(g, "NVIDIA GeForce (drayver yo'q)", c.x + 92, yy, 15, "#111");
      hl(g, c.x + 50, yy - 17, 300, 34, t, 4);
      dev = [c.x + 200, yy];
      yy += 36;
    }
  });
  return dev;
}

/* ---------------- sahnalar ---------------- */
function startScenes(): ScreenStep[] {
  return [
    { power: true, draw: (g, t) => boot(g, t) },
    { draw: (g, t) => lock(g, t, true) },
    {
      keys: ["Win"],
      draw: (g, t) => {
        const pos = desktop(g);
        if (t > 2.1) startMenu(g);
        cursor(g, go(t, [[760, 430], pos.start], 2), clickAt(t, 2));
      },
    },
    {
      draw: (g, t) => {
        desktop(g);
        const m = startMenu(g);
        if (t > 1.7) menu(g, pmX, pmY, POWER_ITEMS, t > 3.2 ? 2 : -1, t, 280);
        cursor(g, go(t, [[640, 380], m.power, pmItem(2)], 3.2), clickAt(t, 1.6) || clickAt(t, 3.3));
      },
    },
    {
      power: true,
      draw: (g, t) => {
        const k = clamp01((t - 1) / 5);
        if (k >= 1) {
          g.fillStyle = "#000";
          g.fillRect(0, 0, W, H);
          txt(g, "Kompyuter majburan o'chirildi", W / 2, H / 2, 22, "#64748b", 400, "center");
          return;
        }
        desktop(g, ["word"], ["word"]);
        wordWin(g, 160, 60, 900, 600, t, "Hisobot");
        g.fillStyle = "rgba(255,255,255,.55)";
        g.fillRect(160, 60, 900, 600);
        g.fillStyle = "#f3f4f6";
        g.fillRect(170, 64, 600, 34);
        app(g, "word", 182, 80, 20);
        txt(g, "Hujjat1 — Word (Javob bermayapti)", 200, 80, 14, "#111");
        cursor(g, [620, 380], false, true, t);
        shadowBox(g, W / 2 - 330, 690 - 70, 660, 56, 12, "rgba(17,24,39,.92)");
        txt(g, "Oxirgi chora: quvvat tugmasini 5–10 soniya ushlab turing", W / 2 + 20, 690 - 42, 17, "#fff", 500, "center");
        g.lineWidth = 6;
        g.strokeStyle = "#374151";
        g.beginPath();
        g.arc(W / 2 - 300, 648, 16, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = "#f59e0b";
        g.beginPath();
        g.arc(W / 2 - 300, 648, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
        g.stroke();
      },
    },
  ];
}
function desktopScenes(): ScreenStep[] {
  return [
    {
      keys: ["Win"],
      draw: (g, t) => {
        desktop(g);
        if (t > 1) startMenu(g);
      },
    },
    {
      draw: (g, t) => {
        desktop(g);
        startMenu(g, "Word".slice(0, Math.min(4, Math.floor(t / 0.6))), t);
      },
    },
    {
      keys: ["Enter"],
      draw: (g, t) => {
        if (t < 1.2) {
          desktop(g);
          startMenu(g, "Word", t);
          return;
        }
        desktop(g, ["word"], ["word"]);
        const s = "Salom, Windows!";
        wordWin(g, 90, 40, 1100, 650, t, s.slice(0, Math.floor((t - 1.6) * 6)));
      },
    },
    {
      draw: (g, t) => {
        const pos = desktop(g, ["word"], ["word"]);
        const w = pos.word;
        if (t > 1.8) {
          const items = ["Word", "Vazifalar paneliga mahkamlash", "Oynani yopish"];
          menu(g, w[0] - 150, H - TB - 150, items, t > 3 ? 1 : -1, t, 300);
        }
        cursor(g, go(t, [[700, 380], w, [w[0], H - TB - 150 + 6 + 40 + 19]], 3), clickAt(t, 1.5) || clickAt(t, 3.1));
        if (t > 3.6) {
          shadowBox(g, W - 360, H - TB - 90, 330, 64, 10, "#fff");
          txt(g, "✓  Word vazifalar paneliga mahkamlandi", W - 344, H - TB - 58, 14, "#15803d", 600);
        }
      },
    },
    {
      keys: ["Win", "Tab"],
      draw: (g, t) => {
        desktop(g, ["word", "chrome"], ["files", "word", "chrome"]);
        g.fillStyle = "rgba(15,23,42,.55)";
        g.fillRect(0, 0, W, H - TB);
        const cards: [string, string, string][] = [["word", "Hujjat1 — Word", "#2b579a"], ["chrome", "Google — Chrome", "#ea4335"], ["files", "Fayllar", "#f5b301"]];
        const sel = Math.floor(t / 1.3) % 3;
        cards.forEach(([ic, n, col], i) => {
          const x = 120 + i * 360, y = 230;
          app(g, ic, x + 14, y - 22, 24);
          txt(g, n, x + 34, y - 22, 15, "#fff", 500);
          box(g, x, y, 320, 220, 8, "#fff");
          g.fillStyle = col;
          g.fillRect(x, y, 320, 26);
          for (let j = 0; j < 5; j++) box(g, x + 24, y + 50 + j * 28, 270 - (j % 2) * 80, 10, 5, "#e5e7eb");
          if (i === sel) hl(g, x, y, 320, 220, t);
        });
        txt(g, "Ish stoli 1", W / 2, 560, 15, "#fff", 500, "center");
      },
    },
  ];
}
function windowScenes(): ScreenStep[] {
  return [
    {
      draw: (g, t) => {
        desktop(g, [], ["files"]);
        const p = go(t, [[300, 150], [560, 230], [380, 120], [420, 160]], 4.5);
        const r = win(g, p[0], p[1], 560, 380, "Fayllar", "files");
        explorer(g, r.c);
        cursor(g, [p[0] + 200, p[1] + 20], t > 0.2 && t < 4.6);
      },
    },
    {
      keys: ["Win", "←"],
      draw: (g, t) => {
        desktop(g, [], ["files"]);
        const k = ease(clamp01((t - 1.2) / 0.7));
        const r = win(g, lerp(360, 0, k), lerp(160, 0, k), lerp(560, 640, k), lerp(380, H - TB, k), "Fayllar", "files");
        explorer(g, r.c);
      },
    },
    {
      draw: (g, t) => {
        desktop(g, [], ["files"]);
        const snapped = t > 3.2;
        const p = go(t, [[360, 180], [900, 240], [1260, 300]], 3);
        if (!snapped && p[0] > 1100) {
          g.fillStyle = "rgba(255,255,255,.35)";
          g.strokeStyle = "rgba(255,255,255,.9)";
          g.lineWidth = 2;
          g.beginPath();
          g.roundRect(648, 8, 624, H - TB - 16, 10);
          g.fill();
          g.stroke();
        }
        const r = snapped ? win(g, 640, 0, 640, H - TB, "Fayllar", "files") : win(g, p[0] - 200, p[1] - 20, 560, 380, "Fayllar", "files");
        explorer(g, r.c);
        cursor(g, snapped ? [1000, 20] : p, !snapped);
      },
    },
    {
      keys: ["Win", "Z"],
      draw: (g, t) => {
        desktop(g, [], ["files"]);
        const r = win(g, 200, 90, 820, 520, "Fayllar", "files");
        explorer(g, r.c);
        const fx = r.max[0] - 260, fy = r.max[1] + 26;
        if (t > 1.2) {
          shadowBox(g, fx, fy, 300, 140, 10, "#f9fafb");
          const lay = [[[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]], [[0, 0, 0.66, 1], [0.66, 0, 0.34, 1]], [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]], [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]];
          const sel = Math.floor(t / 0.9) % 4;
          lay.forEach((L, i) => {
            const bx = fx + 16 + (i % 2) * 140, by = fy + 14 + Math.floor(i / 2) * 60;
            L.forEach(([a, b, w, h], j) => box(g, bx + a * 124 + 1, by + b * 50 + 1, w * 124 - 3, h * 50 - 3, 4, i === sel && j === 0 ? BLUE : "#cbd5e1"));
          });
        }
        cursor(g, go(t, [[600, 400], r.max], 1.1));
      },
    },
    {
      keys: ["Alt", "F4"],
      draw: (g, t) => {
        desktop(g, [], t > 4 ? [] : ["files"]);
        if (t > 4) {
          shadowBox(g, W / 2 - 220, 330, 440, 70, 12, "rgba(17,24,39,.9)");
          txt(g, "Dastur butunlay yopildi", W / 2, 365, 18, "#fff", 500, "center");
          return;
        }
        const r = win(g, 240, 110, 800, 500, "Fayllar", "files");
        explorer(g, r.c);
        box(g, r.close[0] - 22, r.close[1] - 20, 46, 40, 4, "#e81123");
        txt(g, "✕", r.close[0], r.close[1], 15, "#fff", 400, "center");
        shadowBox(g, r.min[0] - 230, r.min[1] + 34, 250, 52, 8, "#111827");
        txt(g, "—  Kichraytirish: dastur", r.min[0] - 216, r.min[1] + 50, 13, "#fff");
        txt(g, "     yopilmaydi, panelda qoladi", r.min[0] - 216, r.min[1] + 70, 13, "#cbd5e1");
        shadowBox(g, r.close[0] - 90, r.close[1] + 100, 120, 40, 8, "#b91c1c");
        txt(g, "✕  Yopish", r.close[0] - 30, r.close[1] + 120, 14, "#fff", 600, "center");
        cursor(g, go(t, [[640, 420], r.close], 2.5), clickAt(t, 3.6));
      },
    },
  ];
}
function programScenes(): ScreenStep[] {
  return [
    {
      draw: (g, t) => {
        desktop(g, [], ["store"]);
        const { c } = win(g, 120, 50, 1040, 660, "Microsoft Store", "store", "#f9fafb");
        box(g, c.x + c.w / 2 - 240, c.y + 16, 480, 40, 20, "#fff", BLUE);
        txt(g, "VLC".slice(0, Math.min(3, Math.floor(t / 0.4))), c.x + c.w / 2 - 216, c.y + 36, 15, "#111");
        ["Asosiy", "Ilovalar", "O'yinlar", "Kutubxona"].forEach((s, i) => txt(g, s, c.x + 30, c.y + 110 + i * 50, 14, "#374151"));
        box(g, c.x + 160, c.y + 80, c.w - 200, 300, 12, "#fff", "#e5e7eb");
        app(g, "vlc", c.x + 260, c.y + 190, 120);
        txt(g, "VLC media player", c.x + 360, c.y + 150, 30, "#111", 700);
        txt(g, "VideoLAN · Bepul", c.x + 360, c.y + 190, 15, "#4b5563");
        txt(g, "★★★★☆  Video va musiqa pleyeri", c.x + 360, c.y + 218, 14, "#4b5563");
        if (t < 2.5) button(g, "Olish", c.x + 360, c.y + 250, true, t, true, 16);
        else if (t < 5.5) {
          bar(g, c.x + 360, c.y + 262, 260, (t - 2.5) / 3);
          txt(g, `Yuklanmoqda… ${Math.round(clamp01((t - 2.5) / 3) * 100)}%`, c.x + 640, c.y + 266, 14, "#374151");
        } else button(g, "Ochish", c.x + 360, c.y + 250, true, t, false, 16);
        cursor(g, go(t, [[700, 600], [c.x + 400, c.y + 268]], 2.2), clickAt(t, 2.3));
      },
    },
    {
      draw: (g, t) => {
        desktop(g, [], ["edge"]);
        const { c } = win(g, 90, 40, 1100, 670, "VideoLAN — Edge", "edge");
        box(g, c.x + 16, c.y + 10, c.w - 32, 36, 18, "#f3f4f6");
        txt(g, "🔒  https://www.videolan.org", c.x + 36, c.y + 28, 14, "#111");
        g.fillStyle = "#f97316";
        g.fillRect(c.x, c.y + 56, c.w, 70);
        txt(g, "VideoLAN — rasmiy sayt", c.x + 30, c.y + 91, 22, "#fff", 700);
        app(g, "vlc", c.x + c.w / 2, c.y + 230, 120);
        txt(g, "VLC media player", c.x + c.w / 2, c.y + 330, 32, "#111", 700, "center");
        const b = button(g, "⬇  VLC ni yuklab olish", c.x + c.w / 2 - 130, c.y + 370, true, t, t < 2.2, 18);
        cursor(g, go(t, [[700, 650], mid(b)], 1.9), clickAt(t, 2));
        if (t > 2.3) {
          shadowBox(g, c.x + c.w - 390, c.y + 52, 370, 120, 10, "#fff");
          txt(g, "Yuklanmalar", c.x + c.w - 370, c.y + 76, 15, "#111", 600);
          txt(g, "vlc-3.0-win64.exe", c.x + c.w - 370, c.y + 108, 14, "#111");
          const k = clamp01((t - 2.3) / 2.5);
          bar(g, c.x + c.w - 370, c.y + 128, 330, k);
          txt(g, k >= 1 ? "Faylni ochish" : `${Math.round(k * 42)} / 42 MB`, c.x + c.w - 370, c.y + 152, 13, k >= 1 ? BLUE : "#4b5563", k >= 1 ? 600 : 400);
        }
      },
    },
    {
      draw: (g, t) => {
        desktop(g);
        const { c } = win(g, W / 2 - 340, 120, 680, 480, "VLC o'rnatish", "vlc", "#fff", true);
        g.fillStyle = "#f97316";
        g.fillRect(c.x, c.y, 190, c.h);
        app(g, "vlc", c.x + 95, c.y + 120, 90);
        const ph = Math.min(2, Math.floor(t / 2.2));
        const titles = ["O'rnatish ustasiga xush kelibsiz", "Litsenziya shartnomasi", "O'rnatilmoqda…"];
        const body = ["Bu usta VLC media player ni kompyuteringizga o'rnatadi.", "Davom etishdan oldin shartlarni o'qib chiqing.", "Fayllar nusxalanmoqda: C:\\Program Files\\VideoLAN"];
        txt(g, titles[ph], c.x + 220, c.y + 50, 22, "#111", 700);
        txt(g, body[ph], c.x + 220, c.y + 96, 14, "#374151");
        txt(g, `${ph + 1}-qadam / 3`, c.x + 220, c.y + 130, 13, "#6b7280");
        if (ph === 1) for (let i = 0; i < 6; i++) box(g, c.x + 220, c.y + 160 + i * 22, 400 - (i % 3) * 50, 8, 4, "#e5e7eb");
        if (ph === 2) bar(g, c.x + 220, c.y + 180, 420, (t - 4.4) / 2.4, "#16a34a", 12);
        button(g, "< Orqaga", c.x + 250, c.y + c.h - 60);
        const nx = button(g, ph === 2 ? "Tugatish" : "Keyingi >", c.x + 370, c.y + c.h - 60, true, t, true);
        button(g, "Bekor qilish", c.x + 500, c.y + c.h - 60);
        cursor(g, go(t % 2.2, [[700, 300], mid(nx)], 1.4), clickAt(t % 2.2, 1.6));
      },
    },
    {
      draw: (g, t) => {
        desktop(g);
        const { c } = win(g, W / 2 - 340, 120, 680, 480, "VLC o'rnatish", "vlc", "#fff", true);
        txt(g, "Qo'shimcha komponentlarni tanlang", c.x + 30, c.y + 46, 22, "#111", 700);
        const rows: [string, boolean, boolean][] = [
          ["VLC media player (zarur)", true, false],
          ["Ish stoliga yorliq", true, false],
          ["«Super Browser» brauzerini o'rnatish (tavsiya etiladi)", t < 2.4, true],
          ["Bosh sahifani «search-best.com» ga o'zgartirish", t < 3.8, true],
        ];
        rows.forEach(([s, on, bad], i) => {
          const yy = c.y + 100 + i * 56;
          if (bad) box(g, c.x + 20, yy - 6, c.w - 40, 46, 6, on ? "#fee2e2" : "#f0fdf4");
          check(g, c.x + 36, yy + 6, on);
          txt(g, s, c.x + 72, yy + 17, 15, bad ? (on ? "#b91c1c" : "#15803d") : "#111", bad ? 600 : 400);
          if (bad && on) hl(g, c.x + 20, yy - 6, c.w - 40, 46, t, 6);
        });
        box(g, c.x + 20, c.y + 330, c.w - 40, 46, 6, "#fef3c7");
        txt(g, "⚠  Keraksiz qo'shimcha dasturlar belgisini olib tashlang!", c.x + 36, c.y + 353, 14, "#92400e", 600);
        button(g, "Keyingi >", c.x + c.w - 140, c.y + c.h - 54, true);
        cursor(g, go(t, [[640, 650], [c.x + 47, c.y + 100 + 2 * 56 + 17], [c.x + 47, c.y + 100 + 3 * 56 + 17]], 3.6), clickAt(t, 2.1) || clickAt(t, 3.6));
      },
    },
    {
      draw: (g, t) => {
        const s = settings(g, t, "Ilovalar", "Ilovalar › O'rnatilgan ilovalar", [
          { t: "Microsoft Word", s: "Microsoft · 1,2 GB", v: "⋯" },
          { t: "VLC media player", s: "VideoLAN · 156 MB", v: "⋯", hl: t < 1.6 },
          { t: "Telegram Desktop", s: "Telegram · 210 MB", v: "⋯" },
          { t: "Spotify", s: "Spotify AB · 340 MB", v: "⋯" },
        ]);
        const r = s.rows[1].r;
        const dot: P = [r.x + r.w - 30, r.y + r.h / 2];
        if (t > 1.7) menu(g, dot[0] - 200, r.y + r.h - 4, ["O'zgartirish", "O'chirish"], t > 2.9 ? 1 : -1, t, 200);
        cursor(g, go(t, [[700, 600], dot, [dot[0] - 100, r.y + r.h - 4 + 6 + 40 + 19]], 2.9), clickAt(t, 1.5) || clickAt(t, 3));
      },
    },
  ];
}
function settingsScenes(): ScreenStep[] {
  const sys: Row[] = [
    { t: "Ekran", s: "Monitorlar, yorqinlik, tungi yorug'lik", v: "›" },
    { t: "Tovush", s: "Ovoz balandligi, chiqish, kirish", v: "›" },
    { t: "Bildirishnomalar", s: "Ilovalar va tizimdan ogohlantirishlar", v: "›" },
    { t: "Quvvat va batareya", s: "Uyqu, batareya tejash", v: "›" },
    { t: "Xotira", s: "Disk joyi, vaqtinchalik fayllar", v: "›" },
  ];
  return [
    { keys: ["Win", "I"], draw: (g, t) => (t < 1 ? void desktop(g) : void settings(g, t, "Tizim", "Tizim", sys)) },
    {
      draw: (g, t) => {
        const q = "ekran yorqinligi".slice(0, Math.floor(t / 0.18));
        const s = settings(g, t, "Tizim", "Tizim", sys, q);
        if (q.length > 3) {
          const sx = s.search.x, sy = s.search.y + s.search.h + 4;
          menu(g, sx, sy, ["Ekran yorqinligini o'zgartirish", "Tungi yorug'lik", "Ekran o'lchami va ruxsati"], q.length > 12 ? 0 : -1, t, 330);
        }
      },
    },
    {
      draw: (g, t) =>
        void settings(g, t, "Vaqt va til", "Vaqt va til › Til va mintaqa", [
          { t: "Windows interfeysi tili", v: "O'zbek ⌄" },
          { t: "Afzal tillar", s: "O'zbek, English (United States)", btn: "Til qo'shish", hl: true },
          { t: "Mamlakat yoki mintaqa", v: "O'zbekiston ⌄" },
          { t: "Mintaqaviy format", v: "O'zbek (lotin) ⌄" },
        ]),
    },
    {
      draw: (g, t) =>
        void settings(g, t, "Tizim", "Tizim › Ekran", [
          { t: "Yorqinlik", bar: 0.55 + 0.25 * Math.sin(t * 1.2) },
          { t: "Masshtab", s: "Matn, ilovalar va boshqa elementlar o'lchami", v: ["100%", "125% (tavsiya etiladi)", "150%"][Math.min(2, Math.floor(t / 1.4)) === 2 ? 1 : Math.min(2, Math.floor(t / 1.4))] + " ⌄", hl: true },
          { t: "Ekran ruxsati", v: "1920 × 1080 (tavsiya etiladi) ⌄" },
          { t: "Ekran yo'nalishi", v: "Albom ⌄" },
        ]),
    },
    {
      draw: (g, t) => {
        const s = settings(g, t, "Tizim", "Tizim › Tovush", [
          { t: "Chiqish qurilmasi", s: "Dinamiklar (Realtek Audio)", v: "⌄", hl: t < 2 },
          { t: "Ovoz balandligi", bar: 0.35 + 0.3 * clamp01((t - 1) / 2) },
          { t: "Kirish qurilmasi", s: "Mikrofon massivi", v: "⌄" },
          { t: "Ovozni sinash", btn: "Sinash", hl: t >= 2 },
        ]);
        const b = s.rows[3].btn;
        if (b && t > 3)
          for (let i = 1; i <= 3; i++) {
            g.strokeStyle = `rgba(0,103,192,${0.8 - i * 0.2 + 0.2 * Math.sin(t * 6)})`;
            g.lineWidth = 3;
            g.beginPath();
            g.arc(b[0] - 120, b[1], 8 + i * 10, -0.7, 0.7);
            g.stroke();
          }
      },
    },
  ];
}
function accountScenes(): ScreenStep[] {
  const dialogBase = (g: G, t: number) => {
    settings(g, t, "Hisoblar", "Hisoblar › Boshqa foydalanuvchilar", [{ t: "Boshqa foydalanuvchi qo'shish", btn: "Hisob qo'shish" }]);
    g.fillStyle = "rgba(0,0,0,.35)";
    g.fillRect(0, 0, W, H);
    return win(g, W / 2 - 300, 150, 600, 460, "Microsoft hisobi", undefined, "#fff", true).c;
  };
  return [
    {
      draw: (g, t) => {
        const s = settings(g, t, "Hisoblar", "Hisoblar › Boshqa foydalanuvchilar", [
          { t: "Boshqa foydalanuvchi qo'shish", btn: "Hisob qo'shish", hl: true },
          { t: "Malika", s: "Mahalliy hisob · Standart", v: "⌄" },
          { t: "Oila", s: "Oila a'zolarini va ruxsatlarni boshqarish", v: "›" },
        ]);
        cursor(g, go(t, [[600, 600], s.rows[0].btn ?? [0, 0]], 2), clickAt(t, 2.1));
      },
    },
    {
      draw: (g, t) => {
        const c = dialogBase(g, t);
        const p2 = t > 3.2;
        txt(g, p2 ? "Hisob yarating" : "Bu odam qanday tizimga kiradi?", c.x + 30, c.y + 40, 22, "#111", 600);
        box(g, c.x + 30, c.y + 80, c.w - 60, 40, 4, "#fff", "#9ca3af");
        txt(g, p2 ? "someone@example.com" : "Email yoki telefon raqami", c.x + 44, c.y + 100, 14, "#6b7280");
        const link = p2 ? "Microsoft hisobisiz foydalanuvchi qo'shish" : "Menda bu odamning kirish ma'lumotlari yo'q";
        txt(g, link, c.x + 30, c.y + 160, 15, BLUE, 600);
        hl(g, c.x + 24, c.y + 144, tw(g, link, 15, 600) + 12, 32, t, 4);
        button(g, "Keyingi", c.x + c.w - 130, c.y + c.h - 60, true);
        cursor(g, go(t % 3.2, [[700, 650], [c.x + 120, c.y + 160]], 2), clickAt(t % 3.2, 2.2));
      },
    },
    {
      draw: (g, t) => {
        settings(g, t, "Hisoblar", "Hisoblar › Boshqa foydalanuvchilar", [{ t: "Malika", s: "Mahalliy hisob", v: "⌄" }]);
        g.fillStyle = "rgba(0,0,0,.35)";
        g.fillRect(0, 0, W, H);
        const { c } = win(g, W / 2 - 300, 160, 600, 420, "Hisob turini o'zgartirish", undefined, "#fff", true);
        g.beginPath();
        g.arc(c.x + 60, c.y + 60, 30, 0, Math.PI * 2);
        g.fillStyle = "#f472b6";
        g.fill();
        txt(g, "M", c.x + 60, c.y + 61, 24, "#fff", 700, "center");
        txt(g, "Malika", c.x + 104, c.y + 52, 18, "#111", 600);
        txt(g, "Mahalliy hisob", c.x + 104, c.y + 74, 13, "#4b5563");
        txt(g, "Hisob turi", c.x + 30, c.y + 130, 15, "#111", 600);
        const std = Math.floor(t / 2) % 2 === 0;
        const opts: [string, string][] = [["Standart", "kundalik ish: o'qish, internet, hujjatlar"], ["Administrator", "dastur o'rnatish va tizimni boshqarish"]];
        opts.forEach(([n, d], i) => {
          const yy = c.y + 160 + i * 70;
          const on = std ? i === 0 : i === 1;
          box(g, c.x + 30, yy, c.w - 60, 60, 6, on ? "#dbeafe" : "#fff", on ? BLUE : "#d1d5db");
          txt(g, n, c.x + 50, yy + 22, 16, "#111", 600);
          txt(g, d, c.x + 50, yy + 42, 13, "#4b5563");
          if (on) hl(g, c.x + 30, yy, c.w - 60, 60, t, 6);
        });
        button(g, "OK", c.x + c.w - 200, c.y + c.h - 56, true);
        button(g, "Bekor qilish", c.x + c.w - 140, c.y + c.h - 56);
      },
    },
    {
      draw: (g, t) => {
        desktop(g);
        const m = startMenu(g);
        if (t > 1.6) menu(g, m.user[0] - 20, m.user[1] - 190, ["Hisob sozlamalarini o'zgartirish", "Qulflash", "Chiqish", "Malika"], t > 2.8 ? 3 : -1, t, 300);
        cursor(g, go(t, [[640, 380], m.user, [m.user[0] + 130, m.user[1] - 190 + 6 + 3 * 40 + 19]], 2.8), clickAt(t, 1.5) || clickAt(t, 2.9));
      },
    },
    {
      draw: (g, t) =>
        void settings(g, t, "Hisoblar", "Hisoblar › Kirish parametrlari", [
          { t: "Yuzni tanish (Windows Hello)", s: "Bu qurilmada mavjud emas", v: "⌄" },
          { t: "Barmoq izi (Windows Hello)", s: "Bu qurilmada mavjud emas", v: "⌄" },
          { t: "PIN (Windows Hello)", s: "PIN kod bilan tez va xavfsiz kirish", btn: "Sozlash", hl: true },
          { t: "Parol", s: "Hisob paroli bilan kirish", v: "⌄" },
        ]),
    },
  ];
}
function updateScenes(): ScreenStep[] {
  return [
    {
      draw: (g, t) => {
        const busy = t > 2.4;
        const s = settings(g, t, "Windows Update", "Windows Update", [
          { t: busy ? "Yangilanishlar tekshirilmoqda…" : "Siz eng so'nggi versiyadasiz", s: "Oxirgi tekshiruv: bugun, 09:12", btn: "Yangilanishlarni tekshirish", hl: !busy },
          { t: "Yangilanishlarni to'xtatish", v: "1 hafta ⌄" },
          { t: "Yangilanishlar tarixi", v: "›" },
          { t: "Kengaytirilgan parametrlar", s: "Faol soatlar, qo'shimcha yangilanishlar", v: "›" },
        ]);
        if (busy) spinner(g, s.rows[0].r.x + 470, s.rows[0].r.y + 24, t, 10, BLUE);
        cursor(g, go(t, [[600, 600], s.rows[0].btn ?? [0, 0]], 2.1), clickAt(t, 2.2));
      },
    },
    {
      draw: (g, t) => {
        const k = clamp01(t / 3);
        settings(g, t, "Windows Update", "Windows Update", [
          { t: "2026-12 Yig'ma yangilanish (KB5050000)", s: k < 1 ? `Yuklab olinmoqda — ${Math.round(k * 100)}%` : "Tayyor: qayta ishga tushirish kerak", prog: k },
          { t: "Qayta ishga tushirish kerak", s: "Ishingizni saqlang, so'ng bosing", btn: "Hozir qayta ishga tushirish", hl: k >= 1 },
          { t: "Yangilanishlar tarixi", v: "›" },
        ]);
      },
    },
    {
      draw: (g, t) =>
        void settings(g, t, "Windows Update", "Windows Update › Kengaytirilgan parametrlar", [
          { t: "Faol soatlar", s: "Shu vaqtda kompyuter o'zi qayta yonmaydi", v: "08:00 – 23:00 ⌄", hl: true },
          { t: "Boshqa Microsoft mahsulotlarini yangilash", tog: true },
          { t: "Qayta ishga tushirish uchun xabar berish", tog: Math.floor(t / 1.5) % 2 === 0 },
          { t: "Ixtiyoriy yangilanishlar", s: "Drayverlar va qo'shimcha funksiyalar", v: "›" },
        ]),
    },
    {
      keys: ["Win", "X"],
      draw: (g, t) => {
        if (t < 2.2) {
          const pos = desktop(g);
          menu(g, pos.start[0] - 20, H - TB - 420, ["Ilovalar va xususiyatlar", "Quvvat parametrlari", "Qurilmalar dispetcheri", "Tarmoq ulanishlari", "Disklarni boshqarish", "Terminal", "Dispetcher", "Sozlamalar", "Ish stoli"].slice(0, 9), t > 1 ? 2 : -1, t, 280);
          return;
        }
        devmgr(g, t);
      },
    },
    {
      draw: (g, t) => {
        const dev = devmgr(g, t);
        if (t > 1.2 && t < 3) menu(g, dev[0], dev[1] + 14, ["Drayverni yangilash", "Qurilmani o'chirish", "Xususiyatlar"], t > 2.2 ? 0 : -1, t, 260);
        if (t >= 3) {
          g.fillStyle = "rgba(0,0,0,.3)";
          g.fillRect(0, 0, W, H);
          const { c } = win(g, W / 2 - 300, 200, 600, 360, "Drayverlarni yangilash — NVIDIA GeForce", undefined, "#fff", true);
          txt(g, "Drayverlarni qanday qidiramiz?", c.x + 30, c.y + 40, 20, "#111", 600);
          box(g, c.x + 30, c.y + 80, c.w - 60, 70, 6, "#dbeafe", BLUE);
          txt(g, "→  Drayverlarni avtomatik qidirish", c.x + 50, c.y + 104, 16, "#111", 600);
          txt(g, "Windows eng mos drayverni o'zi topib o'rnatadi", c.x + 74, c.y + 128, 13, "#4b5563");
          hl(g, c.x + 30, c.y + 80, c.w - 60, 70, t, 6);
          box(g, c.x + 30, c.y + 166, c.w - 60, 60, 6, "#fff", "#d1d5db");
          txt(g, "→  Kompyuterdan drayver tanlash", c.x + 50, c.y + 196, 16, "#111");
          if (t > 4.5) {
            spinner(g, c.x + 50, c.y + 266, t, 9, BLUE);
            txt(g, "Qidirilmoqda…", c.x + 74, c.y + 266, 14, "#374151");
          }
        }
        cursor(g, go(t, [[640, 600], dev, [dev[0] + 100, dev[1] + 14 + 6 + 19]], 2.2), clickAt(t, 1.1) || clickAt(t, 2.3));
      },
    },
  ];
}
function tmScenes(): ScreenStep[] {
  return [
    { keys: ["Ctrl", "Shift", "Esc"], draw: (g, t) => (t < 1 ? void desktop(g, ["word", "chrome"], ["word", "chrome"]) : void taskMgr(g, t, 0)) },
    {
      draw: (g, t) => {
        const r = taskMgr(g, t, 0, { sort: t > 1.8 });
        if (r.cpu) cursor(g, go(t, [[700, 600], r.cpu], 1.6), clickAt(t, 1.7));
      },
    },
    {
      draw: (g, t) => {
        if (t > 4) {
          taskMgr(g, t, 0);
          shadowBox(g, W / 2 - 200, H - TB - 100, 400, 56, 10, "#111827");
          txt(g, "✓  «Paint» jarayoni tugatildi", W / 2, H - TB - 72, 16, "#86efac", 600, "center");
          return;
        }
        const r = taskMgr(g, t, 0, { hang: true });
        if (r.row0 && r.end) cursor(g, go(t, [[700, 650], r.row0, mid(r.end)], 3.2), clickAt(t, 1.6) || clickAt(t, 3.3));
      },
    },
    { draw: (g, t) => void taskMgr(g, t, 1) },
    {
      draw: (g, t) => {
        const r = taskMgr(g, t, 3);
        if (r.row0 && r.dis) cursor(g, go(t, [[700, 650], r.row0, mid(r.dis)], 2.4), clickAt(t, 1.2) || clickAt(t, 2.5));
      },
    },
  ];
}
function printerScenes(): ScreenStep[] {
  const printersRows = (t: number, phase: number): Row[] => [
    { t: "Printer yoki skaner qo'shish", s: phase === 1 && t < 2 ? "Qidirilmoqda…" : undefined, btn: phase === 0 ? "Qurilma qo'shish" : "Yangilash", hl: phase === 0 },
    ...(phase === 1
      ? [{ t: "HP LaserJet M110", s: t < 2 ? "Topildi" : t < 4.5 ? "O'rnatilmoqda…" : "Tayyor ✓", btn: t < 4.5 ? "Qurilma qo'shish" : undefined, hl: t < 2.2, prog: t >= 2 ? clamp01((t - 2) / 2.5) : undefined } as Row]
      : []),
    { t: "Microsoft Print to PDF", v: "›" },
    { t: "OneNote (Desktop)", v: "›" },
  ];
  return [
    {
      draw: (g, t) => {
        desktop(g);
        if (t > 1.5) {
          const k = ease(clamp01((t - 1.5) / 0.5));
          shadowBox(g, W - 400 + (1 - k) * 420, H - TB - 130, 380, 110, 12, "#fff");
          txt(g, "🖨  Yangi qurilma ulandi", W - 380 + (1 - k) * 420, H - TB - 102, 16, "#111", 600);
          txt(g, "HP LaserJet M110 — USB orqali", W - 380 + (1 - k) * 420, H - TB - 74, 14, "#4b5563");
          txt(g, "Drayver o'rnatilmoqda…", W - 380 + (1 - k) * 420, H - TB - 48, 13, BLUE);
        }
      },
    },
    {
      draw: (g, t) => {
        const s = settings(g, t, "Bluetooth va qurilmalar", "Bluetooth va qurilmalar › Printerlar va skanerlar", printersRows(t, 0));
        cursor(g, go(t, [[600, 600], s.rows[0].btn ?? [0, 0]], 2), clickAt(t, 2.1));
      },
    },
    { print: false, draw: (g, t) => void settings(g, t, "Bluetooth va qurilmalar", "Bluetooth va qurilmalar › Printerlar va skanerlar", printersRows(t, 1)) },
    {
      keys: ["Ctrl", "P"],
      print: true,
      draw: (g, t) => {
        desktop(g, ["word"], ["word"]);
        wordWin(g, 90, 40, 1100, 650, t, "Hisobot — 2026");
        g.fillStyle = "rgba(0,0,0,.3)";
        g.fillRect(0, 0, W, H);
        const { c } = win(g, 200, 90, 880, 560, "Chop etish", undefined, "#fff", true);
        box(g, c.x + 30, c.y + 20, 300, c.h - 40, 4, "#e5e7eb");
        g.fillStyle = "#fff";
        g.fillRect(c.x + 60, c.y + 40, 240, c.h - 80);
        txt(g, "Hisobot — 2026", c.x + 80, c.y + 70, 14, "#111", 600);
        for (let i = 0; i < 10; i++) box(g, c.x + 80, c.y + 96 + i * 22, 190 - (i % 3) * 40, 7, 3, "#e5e7eb");
        const fx = c.x + 370;
        const fields: [string, string][] = [["Printer", "HP LaserJet M110 ⌄"], ["Nusxalar", "2"], ["Sahifalar", "Hammasi ⌄"], ["Rang", "Oq-qora ⌄"], ["Yo'nalish", "Kitob ⌄"]];
        fields.forEach(([k, v], i) => {
          txt(g, k, fx, c.y + 44 + i * 64, 14, "#374151", 600);
          box(g, fx + 150, c.y + 26 + i * 64, 300, 38, 4, "#fff", "#9ca3af");
          txt(g, v, fx + 164, c.y + 45 + i * 64, 14, "#111");
        });
        const b = button(g, "Chop etish", c.x + c.w - 260, c.y + c.h - 56, true, t, t < 2.2);
        button(g, "Bekor qilish", c.x + c.w - 130, c.y + c.h - 56);
        cursor(g, go(t, [[640, 300], mid(b)], 2), clickAt(t, 2.1));
        if (t > 2.4) {
          shadowBox(g, W - 360, 30, 330, 60, 10, "#111827");
          txt(g, "🖨  Chop etilmoqda: 2 nusxa", W - 340, 60, 15, "#fff", 500);
        }
      },
    },
    {
      scan: true,
      draw: (g, t) => {
        desktop(g, ["scan"], ["scan"]);
        const { c } = win(g, 120, 50, 1040, 650, "Windows Scan", "scan");
        box(g, c.x + 30, c.y + 30, 560, c.h - 60, 6, "#e5e7eb");
        g.fillStyle = "#fff";
        g.fillRect(c.x + 140, c.y + 50, 340, c.h - 100);
        const k = clamp01((t - 2) / 3.5);
        if (t > 2) {
          for (let i = 0; i < 14; i++) if (c.y + 80 + i * 30 < c.y + 50 + (c.h - 100) * k) box(g, c.x + 170, c.y + 80 + i * 30, 280 - (i % 4) * 50, 8, 4, "#9ca3af");
          if (k < 1) {
            g.fillStyle = "rgba(34,197,94,.7)";
            g.fillRect(c.x + 130, c.y + 50 + (c.h - 100) * k, 360, 4);
          }
        }
        const fx = c.x + 630;
        const fields: [string, string, boolean][] = [["Skaner", "HP LaserJet M110 ⌄", false], ["Manba", "Planshet ⌄", false], ["Fayl turi", "PDF ⌄", true], ["Saqlash joyi", "Skanerlangan hujjatlar", false]];
        fields.forEach(([n, v, h], i) => {
          txt(g, n, fx, c.y + 46 + i * 76, 14, "#374151", 600);
          box(g, fx, c.y + 62 + i * 76, 340, 38, 4, "#fff", "#9ca3af");
          txt(g, v, fx + 14, c.y + 81 + i * 76, 14, "#111");
          if (h && t < 1.5) hl(g, fx, c.y + 62 + i * 76, 340, 38, t, 4);
        });
        const b = button(g, k >= 1 ? "✓ Saqlandi: scan.pdf" : "Skanerlash", fx, c.y + c.h - 70, true, t, t >= 1.5 && t < 2.2, 15);
        cursor(g, go(t, [[700, 300], [fx + 170, c.y + 81 + 2 * 76], mid(b)], 1.9), clickAt(t, 1.2) || clickAt(t, 2));
      },
    },
  ];
}
function slowScenes(): ScreenStep[] {
  return [
    {
      draw: (g, t) => {
        if (t > 4) {
          g.fillStyle = "#000";
          g.fillRect(0, 0, W, H);
          winLogo(g, W / 2, H / 2 - 60, 110, "#4cc2ff");
          spinner(g, W / 2, H / 2 + 110, t, 20);
          txt(g, "Qayta ishga tushirilmoqda", W / 2, H / 2 + 170, 20, "#fff", 400, "center");
          return;
        }
        desktop(g);
        const m = startMenu(g);
        if (t > 1.7) menu(g, pmX, pmY, POWER_ITEMS, t > 3.2 ? 3 : -1, t, 280);
        cursor(g, go(t, [[640, 380], m.power, pmItem(3)], 3.2), clickAt(t, 1.6) || clickAt(t, 3.3));
      },
    },
    {
      draw: (g, t) => {
        taskMgr(g, t, 1);
        shadowBox(g, W / 2 - 300, H - TB - 96, 600, 60, 12, "rgba(17,24,39,.92)");
        txt(g, "Qaysi biri doim 90–100% da? — sabab o'sha yerda", W / 2, H - TB - 66, 17, "#fff", 500, "center");
      },
    },
    {
      draw: (g, t) =>
        void settings(g, t, "Tizim", "Tizim › Quvvat va batareya", [
          { t: "Ekran va uyqu", s: "Ekran o'chishi va uyqu vaqti", v: "›" },
          { t: "Quvvat rejimi", s: "Samaradorlik va batareya muvozanati", v: (t < 2.2 ? "Muvozanatli" : "Eng yaxshi samaradorlik") + " ⌄", hl: true },
          { t: "Batareya tejash", s: "Batareya 20% dan kamayganda yoqiladi", tog: false },
          { t: "Batareya darajasi", s: "Zaryadlanmoqda — 64%", prog: 0.64 },
        ]),
    },
    {
      draw: (g, t) => {
        const freed = t > 3;
        settings(g, t, "Tizim", "Tizim › Xotira", [
          { t: "Lokal disk (C:)", s: freed ? "208 GB / 256 GB band — 19% bo'sh ✓" : "220 GB / 256 GB band — atigi 14% bo'sh", prog: freed ? 0.81 : 0.86, red: !freed },
          { t: "Vaqtinchalik fayllar", s: freed ? "0,3 GB" : "12,4 GB — o'chirish mumkin", btn: "Tozalash", hl: !freed },
          { t: "Ilovalar va xususiyatlar", s: "86 GB", v: "›" },
          { t: "Xotira nazorati (Storage Sense)", s: "Keraksiz fayllarni o'zi tozalaydi", tog: true },
        ]);
      },
    },
    {
      draw: (g, t) =>
        void settings(g, t, "Kirish imkoniyatlari", "Kirish imkoniyatlari › Vizual effektlar", [
          { t: "Shaffoflik effektlari", s: "Oyna va menyu fonlari biroz shaffof", tog: t < 1.8, hl: t < 1.8 },
          { t: "Animatsiya effektlari", s: "Oynalar ochilib-yopilishidagi harakat", tog: t < 3.4, hl: t >= 1.8 && t < 3.4 },
          { t: "Aylantirish panellarini doim ko'rsatish", tog: false },
          { t: "Bildirishnomalarni yopish vaqti", v: "5 soniya ⌄" },
        ]),
    },
    {
      draw: (g, t) => {
        wall(g);
        g.fillStyle = "rgba(15,23,42,.7)";
        g.fillRect(0, 0, W, H);
        shadowBox(g, 140, 70, 1000, 640, 18, "#fff");
        txt(g, "Baribir sekinmi? Oxirgi ikki qadam", W / 2, 118, 30, "#111", 700, "center");
        box(g, 190, 160, 900, 92, 12, "#eff6ff", "#bfdbfe");
        app(g, "shield", 240, 206, 46);
        txt(g, "1. Viruslarga tekshiring", 286, 192, 18, "#111", 700);
        txt(g, "Batafsil: Xavfsizlik › «Viruslar va antivirus» darsi", 286, 222, 15, "#1d4ed8");
        txt(g, "2. Qismni yangilang", 190, 290, 18, "#111", 700);
        txt(g, "Batafsil: «Kompyuter qismlari» › Doimiy xotira, Tezkor xotira", 410, 290, 15, "#1d4ed8");
        const k = ease(clamp01((t - 0.5) / 2));
        txt(g, "Yuklanish: HDD", 190, 342, 16, "#374151");
        box(g, 380, 327, 560 * k, 30, 6, "#ef4444");
        txt(g, "≈ 60 s", 390 + 560 * k, 342, 16, "#b91c1c", 700);
        txt(g, "Yuklanish: SSD", 190, 390, 16, "#374151");
        box(g, 380, 375, 140 * k, 30, 6, "#22c55e");
        txt(g, "≈ 15 s", 390 + 140 * k, 390, 16, "#15803d", 700);
        const m = ease(clamp01((t - 2) / 1.5));
        txt(g, "Tezkor xotira", 190, 452, 16, "#374151");
        for (let i = 0; i < 4; i++) {
          const on = i < 2 || m > (i - 1) / 2;
          box(g, 380 + i * 120, 425, 100, 54, 6, on ? "#3b82f6" : "#e5e7eb");
          txt(g, "4 GB", 430 + i * 120, 452, 16, on ? "#fff" : "#9ca3af", 600, "center");
        }
        txt(g, m >= 1 ? "8 GB → 16 GB" : "8 GB", 880, 452, 16, "#111", 600);
        box(g, 190, 520, 900, 140, 12, "#fef3c7");
        txt(g, "Avval 1–5 qadamlarni bajaring.", 220, 560, 17, "#92400e", 700);
        txt(g, "Ko'p hollarda qayta yoqish, joy bo'shatish va quvvat rejimi", 220, 595, 16, "#92400e");
        txt(g, "muammoni hal qiladi — yangi qism sotib olish shart bo'lmaydi.", 220, 625, 16, "#92400e");
      },
    },
  ];
}
export const SCENES: Record<string, ScreenStep[]> = {
  start: startScenes(),
  desktop: desktopScenes(),
  window: windowScenes(),
  programs: programScenes(),
  settings: settingsScenes(),
  accounts: accountScenes(),
  update: updateScenes(),
  "task-manager": tmScenes(),
  printer: printerScenes(),
  slow: slowScenes(),
};
