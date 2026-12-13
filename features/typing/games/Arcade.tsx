"use client";
import { useEffect, useRef, useState } from "react";
import { gameWords } from "@/lib/content/lessons/typing";
import type { Lang } from "@/lib/content/lessons/typingText";
import { getProgress, saveScore } from "@/lib/progress/progress";
import Leaderboard from "./Leaderboard";

/* =====================================================================
   Arcade — canvas'dagi typing o'yinlari dvigateli.
   variant "space"   — kema harfli yulduzlarni lazer bilan uradi
   variant "archery" — kamonchi harfli sharlarni o'q bilan yoradi
   ===================================================================== */

export type Variant = "space" | "archery";
type Mode = "letters" | "words";
type Diff = "easy" | "normal" | "hard";
type Phase = "menu" | "play" | "pause" | "over";

type Foe = { id: number; text: string; typed: number; x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; hue: number; gold: boolean; doomed: boolean; t: number; hitT: number };
type Shot = { sx: number; sy: number; x: number; y: number; px: number; py: number; tx: number; ty: number; foe: number; t: number; dur: number; kill: boolean; arc: number };
type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string; kind: "spark" | "ring" | "text" | "bit"; text?: string; rot?: number; vr?: number };
type Star = { x: number; y: number; s: number; l: number; tw: number };
type Cloud = { x: number; y: number; s: number; v: number };

type G = {
  foes: Foe[]; shots: Shot[]; parts: Part[];
  target: number; aimAt: number; lives: number; score: number; level: number; kills: number;
  combo: number; maxCombo: number; spawn: number; id: number; ok: number; miss: number; time: number;
  shake: number; flash: number; hurt: number; recoil: number; aim: number;
  banner: { text: string; sub?: string; t: number } | null;
  mode: Mode; diff: Diff; pool: string[];
};

const LETTER_SETS = ["asdfjkl", "ghruei", "wotyqp", "zxcvbnm"];
const SET_NAMES = ["Bosh qator", "Ko'rsatkich barmoqlar", "Yuqori qator", "Pastki qator"];
const DIFF: Record<Diff, { speed: number; gap: number; lives: number; label: string }> = {
  easy: { speed: 0.72, gap: 1.3, lives: 5, label: "Oson" },
  normal: { speed: 1, gap: 1, lives: 3, label: "O'rta" },
  hard: { speed: 1.32, gap: 0.78, lives: 3, label: "Qiyin" },
};
const HUES = [195, 265, 320, 160, 25, 220];
const CONFETTI = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#14b8a6"];

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const lettersFor = (level: number) => LETTER_SETS.slice(0, Math.min(level, LETTER_SETS.length)).join("");

const META: Record<Variant, { id: string; title: string; icon: string; desc: string; foe: string }> = {
  space: { id: "stars", title: "Yulduz otish", icon: "🚀", foe: "yulduz", desc: "Harfli yulduzlar kemangizga yaqinlashmoqda. Yulduzdagi harfni bossangiz, kema lazer otadi. Yulduz himoya chizig'iga yetsa — bitta jon ketadi." },
  archery: { id: "archer", title: "Kamonchi", icon: "🏹", foe: "shar", desc: "Harfli sharlar osmonga ko'tarilmoqda. Shardagi harfni bossangiz, kamonchi o'q uzadi. Shar ekrandan uchib ketsa — bitta jon ketadi." },
};

/* ---------------- ovoz (WebAudio, faylsiz) ---------------- */
function useSfx() {
  const ctx = useRef<AudioContext | null>(null);
  const [on, setOn] = useState(true);
  const onRef = useRef(true);
  useEffect(() => {
    try { const v = localStorage.getItem("arcade-sfx"); if (v === "0") { setOn(false); onRef.current = false; } } catch {}
  }, []);
  const toggle = () => {
    const v = !onRef.current;
    onRef.current = v;
    setOn(v);
    try { localStorage.setItem("arcade-sfx", v ? "1" : "0"); } catch {}
  };
  const play = (kind: "shoot" | "arrow" | "hit" | "pop" | "miss" | "hurt" | "level" | "life") => {
    if (!onRef.current) return;
    try {
      if (!ctx.current) ctx.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const c = ctx.current;
      if (c.state === "suspended") void c.resume();
      const now = c.currentTime;
      const tone = (type: OscillatorType, f1: number, f2: number, dur: number, vol: number, delay = 0) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f1, now + delay);
        o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + delay + dur);
        g.gain.setValueAtTime(vol, now + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        o.connect(g).connect(c.destination);
        o.start(now + delay);
        o.stop(now + delay + dur + 0.02);
      };
      if (kind === "shoot") tone("square", 1250, 260, 0.09, 0.03);
      if (kind === "arrow") tone("triangle", 520, 160, 0.12, 0.05);
      if (kind === "hit") { tone("sawtooth", 220, 40, 0.22, 0.05); tone("square", 900, 300, 0.06, 0.02); }
      if (kind === "pop") { tone("triangle", 900, 120, 0.1, 0.07); tone("square", 1800, 600, 0.04, 0.02); }
      if (kind === "miss") tone("sawtooth", 140, 90, 0.12, 0.035);
      if (kind === "hurt") tone("sawtooth", 200, 50, 0.35, 0.06);
      if (kind === "level") [523, 659, 784, 1046].forEach((f, i) => tone("triangle", f, f, 0.14, 0.05, i * 0.09));
      if (kind === "life") [660, 990].forEach((f, i) => tone("sine", f, f, 0.16, 0.06, i * 0.1));
    } catch {}
  };
  return { on, toggle, play };
}

export default function Arcade({ variant }: { variant: Variant }) {
  const meta = META[variant];
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sfx = useSfx();
  const sfxRef = useRef(sfx.play);
  sfxRef.current = sfx.play;

  const [phase, setPhase] = useState<Phase>("menu");
  const phaseRef = useRef<Phase>("menu");
  const [mode, setMode] = useState<Mode>("letters");
  const [lang, setLang] = useState<Lang>("uz");
  const [diff, setDiff] = useState<Diff>("normal");
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const [hud, setHud] = useState({ score: 0, lives: 3, mult: 1, level: 1, acc: 100, speed: 0, kills: 0, maxCombo: 0, time: 0 });
  const [full, setFull] = useState(false);
  const [lbKey, setLbKey] = useState(0);
  const [sent, setSent] = useState<"" | "wait" | "saved" | "same" | "guest" | "err">("");

  const size = useRef({ W: 800, H: 500, dpr: 1 });
  const bg = useRef<HTMLCanvasElement | null>(null);
  const stars = useRef<Star[]>([]);
  const clouds = useRef<Cloud[]>([]);
  const reduce = useRef(false);
  const g = useRef<G>(fresh("letters", "normal", []));

  function fresh(m: Mode, d: Diff, pool: string[]): G {
    return {
      foes: [], shots: [], parts: [], target: -1, aimAt: -1, lives: DIFF[d].lives, score: 0, level: 1, kills: 0,
      combo: 0, maxCombo: 0, spawn: 0, id: 0, ok: 0, miss: 0, time: 0, shake: 0, flash: 0, hurt: 0, recoil: 0,
      aim: variant === "space" ? -Math.PI / 2 : -0.5, banner: null, mode: m, diff: d, pool,
    };
  }

  const go = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  useEffect(() => { setBest(getProgress().scores[meta.id] ?? 0); }, [meta.id]);

  const start = () => {
    const pool = gameWords(lang);
    g.current = fresh(mode, diff, pool);
    g.current.banner = mode === "letters"
      ? { text: "1-daraja", sub: `${SET_NAMES[0]}: ${LETTER_SETS[0].toUpperCase().split("").join(" ")}`, t: 2.4 }
      : { text: "1-daraja", sub: "Qisqa so'zlar", t: 2.4 };
    g.current.spawn = -1.2;
    setNewBest(false);
    setSent("");
    go("play");
    setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
      const r = stageRef.current?.getBoundingClientRect();
      if (r && !document.fullscreenElement && (r.top < 60 || r.bottom > window.innerHeight)) {
        stageRef.current?.scrollIntoView({ behavior: reduce.current ? "auto" : "smooth", block: "center" });
      }
    }, 30);
  };

  const finish = () => {
    const s = g.current;
    // o'yin tugaganda fon tinch turadi: silkinish, qizil chaqnash va banner o'chiriladi
    s.shake = 0;
    s.hurt = 0;
    s.flash = 0;
    s.banner = null;
    setHud((h) => ({ ...h, lives: 0, score: s.score, level: s.level }));
    const prev = getProgress().scores[meta.id] ?? 0;
    saveScore(meta.id, s.score);
    if (s.score > prev) { setNewBest(true); setBest(s.score); }
    go("over");
    // reytingga yuborish (faqat tizimga kirgan o'quvchi uchun saqlanadi)
    setSent("wait");
    fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: meta.id, score: s.score, ok: s.ok, time: Math.round(s.time * 10) / 10 }),
    })
      .then(async (r) => {
        if (r.status === 401) return setSent("guest");
        if (!r.ok) return setSent("err");
        const d = await r.json();
        setSent(d.saved ? "saved" : "same");
        setLbKey((k) => k + 1);
      })
      .catch(() => setSent("err"));
  };

  /* ---------------- o'lcham va fon ---------------- */
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = stageRef.current;
    const cv = canvasRef.current;
    if (!st || !cv) return;
    const fit = () => {
      const W = Math.max(300, st.clientWidth);
      const H = Math.max(280, st.clientHeight);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size.current = { W, H, dpr };
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      bg.current = paintBg(W, H, dpr);
      if (variant === "space") {
        stars.current = Array.from({ length: Math.round((W * H) / 2600) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: rand(0.4, 1.8), l: Math.floor(rand(0, 3)), tw: rand(0, 6) }));
      } else {
        clouds.current = Array.from({ length: 5 }, (_, i) => ({ x: rand(0, W), y: rand(20, H * 0.38), s: rand(0.6, 1.3), v: rand(6, 16) * (i % 2 ? 1 : 0.7) }));
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(st);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  function paintBg(W: number, H: number, dpr: number) {
    const c = document.createElement("canvas");
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    const x = c.getContext("2d")!;
    x.scale(dpr, dpr);
    if (variant === "space") {
      const gr = x.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#030616");
      gr.addColorStop(0.6, "#0a1033");
      gr.addColorStop(1, "#140a2e");
      x.fillStyle = gr;
      x.fillRect(0, 0, W, H);
      const neb = (cx: number, cy: number, r: number, col: string) => {
        const n = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        n.addColorStop(0, col);
        n.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = n;
        x.fillRect(0, 0, W, H);
      };
      neb(W * 0.2, H * 0.25, W * 0.35, "rgba(99,102,241,.28)");
      neb(W * 0.85, H * 0.15, W * 0.3, "rgba(236,72,153,.18)");
      neb(W * 0.6, H * 0.7, W * 0.4, "rgba(14,165,233,.14)");
      // uzoqdagi sayyora
      const px = W * 0.88, py = H * 0.82, pr = Math.min(W, H) * 0.12;
      const pg = x.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.1, px, py, pr);
      pg.addColorStop(0, "#a78bfa");
      pg.addColorStop(1, "#312e81");
      x.fillStyle = pg;
      x.beginPath(); x.arc(px, py, pr, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "rgba(196,181,253,.45)";
      x.lineWidth = 3;
      x.beginPath(); x.ellipse(px, py, pr * 1.7, pr * 0.38, -0.35, 0, Math.PI * 2); x.stroke();
    } else {
      const gr = x.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#38bdf8");
      gr.addColorStop(0.55, "#bae6fd");
      gr.addColorStop(1, "#fef3c7");
      x.fillStyle = gr;
      x.fillRect(0, 0, W, H);
      const sx = W * 0.82, sy = H * 0.2;
      const sg = x.createRadialGradient(sx, sy, 0, sx, sy, 110);
      sg.addColorStop(0, "rgba(255,247,200,1)");
      sg.addColorStop(0.25, "rgba(253,224,71,.9)");
      sg.addColorStop(1, "rgba(253,224,71,0)");
      x.fillStyle = sg;
      x.fillRect(0, 0, W, H);
      const hill = (base: number, amp: number, col: string, ph: number) => {
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(0, H);
        for (let i = 0; i <= W; i += 10) x.lineTo(i, base + Math.sin(i / 140 + ph) * amp + Math.sin(i / 53 + ph * 2) * amp * 0.3);
        x.lineTo(W, H);
        x.fill();
      };
      hill(H * 0.74, 26, "#86efac", 1);
      hill(H * 0.82, 18, "#4ade80", 2.5);
      hill(H * 0.9, 8, "#22c55e", 4);
    }
    return c;
  }

  /* ---------------- o'yin mantig'i ---------------- */
  const shooter = () => {
    const { W, H } = size.current;
    return variant === "space" ? { x: W / 2, y: H - 46 } : { x: 92, y: H - 116 };
  };
  const danger = (f: Foe) => (variant === "space" ? f.y : -f.y);

  const fire = (f: Foe, kill: boolean) => {
    const s = g.current;
    const o = shooter();
    const ox = o.x + Math.cos(s.aim) * (variant === "space" ? 24 : 6);
    const oy = o.y + Math.sin(s.aim) * (variant === "space" ? 24 : 6);
    const d = Math.hypot(f.x - ox, f.y - oy);
    s.shots.push({ sx: ox, sy: oy, x: ox, y: oy, px: ox, py: oy, tx: f.x, ty: f.y, foe: f.id, t: 0, kill, dur: variant === "space" ? Math.max(0.08, d / 1600) : Math.max(0.22, d / 1250), arc: variant === "space" ? 0 : Math.min(110, d * 0.22) });
    s.aimAt = f.id;
    s.recoil = 1;
    sfxRef.current(variant === "space" ? "shoot" : "arrow");
  };

  const miss = () => {
    const s = g.current;
    s.miss++;
    s.combo = 0;
    s.flash = 1;
    if (!reduce.current) s.shake = Math.max(s.shake, 4);
    const o = shooter();
    s.parts.push({ x: o.x + rand(-10, 10), y: o.y - 40, vx: 0, vy: -50, life: 0.7, max: 0.7, size: 20, color: "#ef4444", kind: "text", text: "✕" });
    sfxRef.current("miss");
  };

  const explode = (f: Foe) => {
    const s = g.current;
    const n = reduce.current ? 10 : 26;
    if (variant === "space") {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), v = rand(60, 340);
        s.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.35, 0.9), max: 0.9, size: rand(1.4, 3.6), color: `hsl(${f.hue + rand(-20, 20)},100%,${rand(55, 80)}%)`, kind: "spark" });
      }
      for (let i = 0; i < 5; i++) {
        const a = rand(0, Math.PI * 2), v = rand(40, 160);
        s.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.8, max: 0.8, size: rand(5, 8), color: `hsl(${f.hue},90%,65%)`, kind: "bit", rot: rand(0, 6), vr: rand(-8, 8) });
      }
      s.parts.push({ x: f.x, y: f.y, vx: 0, vy: 0, life: 0.45, max: 0.45, size: f.r * 2.4, color: `hsl(${f.hue},100%,75%)`, kind: "ring" });
    } else {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), v = rand(80, 300);
        s.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rand(0.7, 1.3), max: 1.3, size: rand(4, 7), color: pick(CONFETTI), kind: "bit", rot: rand(0, 6), vr: rand(-10, 10) });
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2, v = rand(90, 160);
        s.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5, max: 0.5, size: rand(8, 12), color: `hsl(${f.hue},85%,58%)`, kind: "bit", rot: a, vr: rand(-6, 6) });
      }
      s.parts.push({ x: f.x, y: f.y, vx: 0, vy: 0, life: 0.3, max: 0.3, size: f.r * 2.2, color: "#ffffff", kind: "ring" });
    }
  };

  const kill = (f: Foe) => {
    const s = g.current;
    s.foes = s.foes.filter((x) => x.id !== f.id);
    const mult = 1 + Math.min(s.combo, 20) * 0.1;
    const base = s.mode === "letters" ? 10 : f.text.length * 10;
    const pts = Math.round(base * mult * (f.gold ? 3 : 1));
    s.score += pts;
    s.combo++;
    s.maxCombo = Math.max(s.maxCombo, s.combo);
    s.kills++;
    explode(f);
    sfxRef.current(variant === "space" ? "hit" : "pop");
    s.parts.push({ x: f.x, y: f.y - f.r - 6, vx: 0, vy: -55, life: 0.9, max: 0.9, size: f.gold ? 22 : 17, color: f.gold ? "#fbbf24" : "#ffffff", kind: "text", text: `+${pts}` });
    if (s.combo > 0 && s.combo % 10 === 0) {
      s.parts.push({ x: f.x, y: f.y - f.r - 32, vx: 0, vy: -40, life: 1.1, max: 1.1, size: 20, color: "#f472b6", kind: "text", text: `🔥 ${s.combo} kombo!` });
    }
    if (f.gold) {
      if (s.lives < 6) s.lives++;
      s.parts.push({ x: f.x, y: f.y + f.r + 10, vx: 0, vy: -30, life: 1.1, max: 1.1, size: 20, color: "#f43f5e", kind: "text", text: "+❤" });
      sfxRef.current("life");
    }
    const per = s.mode === "letters" ? 12 : 6;
    const lv = 1 + Math.floor(s.kills / per);
    if (lv > s.level) {
      s.level = lv;
      let sub = "Tezlik oshdi";
      if (s.mode === "letters" && lv <= LETTER_SETS.length) sub = `Yangi harflar — ${SET_NAMES[lv - 1]}: ${LETTER_SETS[lv - 1].toUpperCase().split("").join(" ")}`;
      if (s.mode === "words") sub = lv === 2 ? "So'zlar uzunlashdi" : lv === 3 ? "Uzun so'zlar" : "Tezlik oshdi";
      s.banner = { text: `${lv}-daraja!`, sub, t: 2.4 };
      sfxRef.current("level");
    }
  };

  const spawnFoe = () => {
    const s = g.current;
    const { W, H } = size.current;
    const alive = s.foes.filter((f) => !f.doomed);
    let text = "";
    if (s.mode === "letters") {
      const set = lettersFor(s.level).split("");
      const used = new Set(alive.map((f) => f.text));
      const free = set.filter((c) => !used.has(c));
      text = pick(free.length ? free : set);
    } else {
      const max = s.level <= 1 ? 4 : s.level === 2 ? 5 : s.level === 3 ? 7 : 99;
      const firsts = new Set(alive.map((f) => f.text[0]));
      const c1 = s.pool.filter((w) => w.length <= max);
      const c2 = c1.filter((w) => !firsts.has(w[0]));
      text = pick(c2.length ? c2 : c1.length ? c1 : s.pool);
    }
    const gold = s.kills > 6 && Math.random() < 0.06;
    const D = DIFF[s.diff];
    const r = s.mode === "letters" ? rand(22, 27) : 19;
    const sp = (s.mode === "letters" ? 42 + s.level * 7 : 28 + s.level * 4.5) * D.speed * (gold ? 1.25 : 1) * (H / 520);
    const pad = s.mode === "words" ? 70 : r + 16;
    const f: Foe = { id: s.id++, text, typed: 0, r, rot: rand(0, 6), vr: rand(-0.7, 0.7), hue: gold ? 45 : pick(HUES), gold, doomed: false, t: rand(0, 10), hitT: 0, x: 0, y: 0, vx: 0, vy: 0 };
    if (variant === "space") {
      f.x = rand(pad, W - pad); f.y = -r - 10; f.vx = rand(-12, 12); f.vy = sp;
    } else {
      f.x = rand(Math.max(W * 0.3, 190), W - pad); f.y = H + r + 20; f.vx = 0; f.vy = -sp;
    }
    s.foes.push(f);
  };

  const onKey = (raw: string) => {
    if (phaseRef.current !== "play") return;
    const s = g.current;
    let k = raw.toLowerCase();
    if ("ʻʼ‘’`".includes(k)) k = "'";
    if (s.mode === "letters") {
      const c = s.foes.filter((f) => !f.doomed && f.text === k).sort((a, b) => danger(b) - danger(a))[0];
      if (!c) return miss();
      c.doomed = true;
      s.ok++;
      fire(c, true);
      return;
    }
    let f = s.target >= 0 ? s.foes.find((x) => x.id === s.target) : undefined;
    if (!f) {
      s.target = -1;
      f = s.foes.filter((x) => !x.doomed && x.text[0] === k).sort((a, b) => danger(b) - danger(a))[0];
      if (!f) return miss();
      s.target = f.id;
      f.typed = 0;
    }
    if (f.text[f.typed] !== k) return miss();
    f.typed++;
    s.ok++;
    if (f.typed >= f.text.length) {
      f.doomed = true;
      s.target = -1;
      fire(f, true);
    } else fire(f, false);
  };
  const onKeyRef = useRef(onKey);
  onKeyRef.current = onKey;

  /* ---------------- klaviatura ---------------- */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input,textarea,select,[contenteditable]") && !t.classList.contains("arc-input")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const p = phaseRef.current;
      const inGame = !!wrapRef.current && (wrapRef.current.contains(document.activeElement) || document.activeElement === document.body);
      if (e.key === "Escape") {
        if (p === "play") { e.preventDefault(); go("pause"); }
        else if (p === "pause") { e.preventDefault(); go("play"); }
        return;
      }
      if (e.key === "Enter" && inGame) {
        if (p === "menu" || p === "over") { e.preventDefault(); start(); }
        else if (p === "pause") { e.preventDefault(); go("play"); }
        return;
      }
      if (p !== "play") return;
      if (e.key === "Backspace") {
        e.preventDefault();
        const s = g.current;
        const f = s.foes.find((x) => x.id === s.target);
        if (f) f.typed = 0;
        s.target = -1;
        return;
      }
      if (e.key.length !== 1 || e.key === " ") { if (e.key === " ") e.preventDefault(); return; }
      e.preventDefault();
      onKeyRef.current(e.key);
    };
    const vis = () => { if (document.hidden && phaseRef.current === "play") go("pause"); };
    window.addEventListener("keydown", h);
    document.addEventListener("visibilitychange", vis);
    return () => { window.removeEventListener("keydown", h); document.removeEventListener("visibilitychange", vis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lang, diff]);

  /* ---------------- asosiy sikl ---------------- */
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let hudT = 0;
    let clock = 0;

    const update = (dt: number) => {
      const s = g.current;
      const { W, H } = size.current;
      s.time += dt;
      s.spawn += dt;
      const D = DIFF[s.diff];
      const gap = Math.max(0.42, (s.mode === "letters" ? 1.25 : 2.3) - s.level * 0.09) * D.gap;
      if (s.spawn >= gap && s.foes.length < 14) { s.spawn = 0; spawnFoe(); }

      for (const f of s.foes) {
        f.t += dt;
        f.x += f.vx * dt + Math.sin(f.t * (variant === "space" ? 1.3 : 2)) * (variant === "space" ? 10 : 16) * dt;
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        f.hitT = Math.max(0, f.hitT - dt);
        if (f.x < f.r + 6) f.vx = Math.abs(f.vx);
        if (f.x > W - f.r - 6) f.vx = -Math.abs(f.vx);
      }
      const gone = s.foes.filter((f) => !f.doomed && (variant === "space" ? f.y > H - 66 : f.y < -f.r - 46));
      if (gone.length) {
        s.foes = s.foes.filter((f) => !gone.includes(f));
        s.lives -= gone.length;
        s.combo = 0;
        s.hurt = 1;
        if (!reduce.current) s.shake = 12;
        if (gone.some((f) => f.id === s.target)) s.target = -1;
        for (const f of gone) {
          s.parts.push({ x: f.x, y: variant === "space" ? H - 66 : 30, vx: 0, vy: 0, life: 0.5, max: 0.5, size: 70, color: "#ef4444", kind: "ring" });
        }
        sfxRef.current("hurt");
        if (s.lives <= 0) { s.lives = 0; finish(); }
      }

      for (const sh of s.shots) {
        const f = s.foes.find((x) => x.id === sh.foe);
        if (f) { sh.tx = f.x; sh.ty = f.y; }
        sh.t = Math.min(1, sh.t + dt / sh.dur);
        sh.px = sh.x; sh.py = sh.y;
        sh.x = sh.sx + (sh.tx - sh.sx) * sh.t;
        sh.y = sh.sy + (sh.ty - sh.sy) * sh.t - sh.arc * 4 * sh.t * (1 - sh.t);
      }
      const landed = s.shots.filter((sh) => sh.t >= 1);
      s.shots = s.shots.filter((sh) => sh.t < 1);
      for (const sh of landed) {
        const f = s.foes.find((x) => x.id === sh.foe);
        if (!f) continue;
        if (sh.kill) kill(f);
        else {
          f.hitT = 0.15;
          if (variant === "space") f.y -= 5; else f.y += 5;
          for (let i = 0; i < (reduce.current ? 2 : 6); i++) {
            const a = rand(0, Math.PI * 2);
            s.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.3, max: 0.3, size: 2, color: variant === "space" ? "#67e8f9" : "#fde68a", kind: "spark" });
          }
        }
      }

      for (const p of s.parts) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "spark") { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; }
        if (p.kind === "bit") { p.vy += (variant === "space" ? 0 : 420) * dt; p.vx *= 1 - 0.8 * dt; p.rot = (p.rot ?? 0) + (p.vr ?? 0) * dt; }
      }
      s.parts = s.parts.filter((p) => p.life > 0);
      if (s.banner) { s.banner.t -= dt; if (s.banner.t <= 0) s.banner = null; }
      s.shake = Math.max(0, s.shake - 40 * dt);
      s.flash = Math.max(0, s.flash - 4 * dt);
      s.hurt = Math.max(0, s.hurt - 2 * dt);
      s.recoil = Math.max(0, s.recoil - 7 * dt);

      // nishonga burilish
      const o = shooter();
      const tf = s.foes.find((x) => x.id === (s.target >= 0 ? s.target : s.aimAt));
      let want = variant === "space" ? -Math.PI / 2 : -0.55;
      if (tf) want = Math.atan2(tf.y - o.y, tf.x - o.x);
      if (variant === "space") want = Math.max(-Math.PI + 0.25, Math.min(-0.25, want));
      else want = Math.max(-1.45, Math.min(0.35, want));
      s.aim += (want - s.aim) * Math.min(1, dt * 14);
    };

    const render = () => {
      const s = g.current;
      const { W, H, dpr } = size.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (bg.current) ctx.drawImage(bg.current, 0, 0, W, H);
      ctx.save();
      if (s.shake > 0 && phaseRef.current === "play") ctx.translate(rand(-s.shake, s.shake), rand(-s.shake, s.shake));

      if (variant === "space") drawStars(ctx, W, H);
      else drawClouds(ctx, W);

      // himoya chizig'i
      if (variant === "space") {
        ctx.save();
        ctx.strokeStyle = s.hurt > 0 ? `rgba(239,68,68,${0.4 + s.hurt * 0.6})` : "rgba(34,211,238,.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -clock * 40;
        ctx.beginPath(); ctx.moveTo(0, H - 66); ctx.lineTo(W, H - 66); ctx.stroke();
        ctx.restore();
      }

      for (const f of s.foes) variant === "space" ? drawStarFoe(ctx, f, s) : drawBalloon(ctx, f, s);
      for (const sh of s.shots) variant === "space" ? drawLaser(ctx, sh) : drawArrow(ctx, sh.x, sh.y, Math.atan2(sh.y - sh.py, sh.x - sh.px));
      drawParts(ctx, s);
      variant === "space" ? drawShip(ctx, s) : drawArcher(ctx, s);
      ctx.restore();

      if (s.flash > 0 && phaseRef.current === "play") { ctx.fillStyle = `rgba(239,68,68,${s.flash * 0.12})`; ctx.fillRect(0, 0, W, H); }
      if (s.hurt > 0 && phaseRef.current === "play") {
        const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
        v.addColorStop(0, "rgba(239,68,68,0)");
        v.addColorStop(1, `rgba(239,68,68,${s.hurt * 0.35})`);
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, W, H);
      }
      if (s.banner && phaseRef.current === "play") {
        const a = Math.min(1, s.banner.t / 0.4, (2.4 - s.banner.t) / 0.3 + 0.001);
        const sc = 1 + Math.max(0, (s.banner.t - 2.1)) * 1.2;
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        ctx.translate(W / 2, H * 0.4);
        ctx.scale(sc, sc);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `800 ${Math.round(Math.min(54, W / 12))}px Inter, system-ui, sans-serif`;
        ctx.lineWidth = 6;
        ctx.strokeStyle = variant === "space" ? "rgba(15,23,42,.8)" : "rgba(30,64,175,.55)";
        ctx.strokeText(s.banner.text, 0, 0);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(s.banner.text, 0, 0);
        if (s.banner.sub) {
          ctx.font = `600 ${Math.round(Math.min(19, W / 32))}px Inter, system-ui, sans-serif`;
          ctx.lineWidth = 4;
          ctx.strokeText(s.banner.sub, 0, 42);
          ctx.fillStyle = variant === "space" ? "#a5f3fc" : "#fef9c3";
          ctx.fillText(s.banner.sub, 0, 42);
        }
        ctx.restore();
      }
    };

    const drawStars = (c: CanvasRenderingContext2D, W: number, H: number) => {
      const sp = [8, 22, 55];
      const moving = phaseRef.current === "play" || phaseRef.current === "menu" || phaseRef.current === "over";
      for (const st of stars.current) {
        if (moving) { st.y += sp[st.l] * (1 / 60); if (st.y > H) { st.y = -2; st.x = Math.random() * W; } }
        const a = 0.45 + 0.55 * Math.abs(Math.sin(clock * 1.5 + st.tw));
        c.fillStyle = `rgba(255,255,255,${a * (0.4 + st.l * 0.3)})`;
        if (st.l === 2) c.fillRect(st.x, st.y, st.s, st.s * 3.2);
        else c.fillRect(st.x, st.y, st.s, st.s);
      }
    };

    const drawClouds = (c: CanvasRenderingContext2D, W: number) => {
      for (const cl of clouds.current) {
        if (phaseRef.current !== "pause") { cl.x += cl.v / 60; if (cl.x > W + 120) cl.x = -140; }
        c.save();
        c.translate(cl.x, cl.y);
        c.scale(cl.s, cl.s);
        c.fillStyle = "rgba(255,255,255,.85)";
        c.beginPath();
        c.arc(0, 0, 22, 0, Math.PI * 2); c.arc(26, -10, 28, 0, Math.PI * 2); c.arc(56, 0, 22, 0, Math.PI * 2); c.arc(28, 8, 22, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    };

    const starPath = (c: CanvasRenderingContext2D, r: number, inner: number) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * inner : r;
        if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath();
    };

    const label = (c: CanvasRenderingContext2D, f: Foe, y: number, dark: boolean, target: boolean) => {
      c.font = "700 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      const done = f.text.slice(0, f.typed);
      const rest = f.text.slice(f.typed);
      const w1 = c.measureText(done).width;
      const w = c.measureText(f.text).width + 18;
      const x0 = f.x - w / 2;
      c.fillStyle = dark ? "rgba(15,23,42,.82)" : "rgba(255,255,255,.92)";
      c.strokeStyle = target ? (dark ? "#22d3ee" : "#2563eb") : dark ? "rgba(148,163,184,.4)" : "rgba(15,23,42,.15)";
      c.lineWidth = target ? 2 : 1;
      c.beginPath();
      c.roundRect(x0, y, w, 26, 13);
      c.fill(); c.stroke();
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.fillStyle = dark ? "#4ade80" : "#16a34a";
      c.fillText(done, x0 + 9, y + 13.5);
      c.fillStyle = dark ? "#f8fafc" : "#0f172a";
      c.fillText(rest, x0 + 9 + w1, y + 13.5);
    };

    const drawStarFoe = (c: CanvasRenderingContext2D, f: Foe, s: G) => {
      const isT = s.target === f.id;
      c.save();
      c.translate(f.x, f.y);
      // dum (iz)
      const tail = c.createLinearGradient(0, -f.r * 3.2, 0, 0);
      tail.addColorStop(0, `hsla(${f.hue},100%,70%,0)`);
      tail.addColorStop(1, `hsla(${f.hue},100%,70%,.35)`);
      c.fillStyle = tail;
      c.beginPath(); c.moveTo(-f.r * 0.5, 0); c.lineTo(0, -f.r * 3.2); c.lineTo(f.r * 0.5, 0); c.fill();
      c.save();
      c.rotate(f.rot);
      const sc = 1 + f.hitT * 1.5;
      c.scale(sc, sc);
      c.shadowColor = `hsl(${f.hue},100%,60%)`;
      c.shadowBlur = f.gold ? 28 : 18;
      const gr = c.createRadialGradient(0, 0, 2, 0, 0, f.r);
      gr.addColorStop(0, `hsl(${f.hue},100%,88%)`);
      gr.addColorStop(1, `hsl(${f.hue},90%,${f.gold ? 50 : 52}%)`);
      c.fillStyle = gr;
      starPath(c, f.r, 0.56);
      c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = `hsla(${f.hue},100%,92%,.9)`;
      c.lineWidth = 1.5;
      c.stroke();
      c.restore();
      if (isT) {
        c.strokeStyle = "#22d3ee";
        c.lineWidth = 2;
        c.setLineDash([5, 6]);
        c.lineDashOffset = -clock * 30;
        c.beginPath(); c.arc(0, 0, f.r + 9, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);
      }
      if (s.mode === "letters") {
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = `800 ${Math.round(f.r * 0.82)}px Inter, system-ui, sans-serif`;
        c.lineWidth = 3;
        c.strokeStyle = "rgba(15,23,42,.55)";
        c.strokeText(f.text.toUpperCase(), 0, 1);
        c.fillStyle = "#ffffff";
        c.fillText(f.text.toUpperCase(), 0, 1);
      }
      c.restore();
      if (s.mode === "words") label(c, f, f.y + f.r + 6, true, isT);
    };

    const drawBalloon = (c: CanvasRenderingContext2D, f: Foe, s: G) => {
      const isT = s.target === f.id;
      const rx = f.r * 0.92, ry = f.r * 1.14;
      const sway = Math.sin(f.t * 2.2) * 0.08;
      c.save();
      c.translate(f.x, f.y);
      // ip
      c.strokeStyle = "rgba(71,85,105,.7)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(0, ry + 4);
      c.bezierCurveTo(Math.sin(f.t * 3) * 8, ry + 20, -Math.sin(f.t * 3) * 8, ry + 34, Math.sin(f.t * 2) * 5, ry + 48);
      c.stroke();
      c.rotate(sway);
      const sc = 1 + f.hitT * 1.2;
      c.scale(sc, sc);
      c.shadowColor = "rgba(15,23,42,.25)";
      c.shadowBlur = 10;
      c.shadowOffsetY = 6;
      const gr = c.createRadialGradient(-rx * 0.35, -ry * 0.4, 2, 0, 0, ry * 1.1);
      gr.addColorStop(0, f.gold ? "#fff7cc" : `hsl(${f.hue},100%,82%)`);
      gr.addColorStop(0.5, f.gold ? "#fbbf24" : `hsl(${f.hue},85%,60%)`);
      gr.addColorStop(1, f.gold ? "#b45309" : `hsl(${f.hue},80%,42%)`);
      c.fillStyle = gr;
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.shadowColor = "transparent";
      c.fillStyle = f.gold ? "#b45309" : `hsl(${f.hue},80%,42%)`;
      c.beginPath(); c.moveTo(-4, ry - 1); c.lineTo(4, ry - 1); c.lineTo(0, ry + 6); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.55)";
      c.beginPath(); c.ellipse(-rx * 0.38, -ry * 0.42, rx * 0.18, ry * 0.26, -0.5, 0, Math.PI * 2); c.fill();
      if (isT) {
        c.strokeStyle = "#1d4ed8";
        c.lineWidth = 2;
        c.setLineDash([5, 6]);
        c.lineDashOffset = -clock * 30;
        c.beginPath(); c.ellipse(0, 0, rx + 8, ry + 8, 0, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);
      }
      if (s.mode === "letters") {
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = `800 ${Math.round(f.r * 0.9)}px Inter, system-ui, sans-serif`;
        c.lineWidth = 3;
        c.strokeStyle = "rgba(15,23,42,.35)";
        c.strokeText(f.text.toUpperCase(), 0, 1);
        c.fillStyle = "#ffffff";
        c.fillText(f.text.toUpperCase(), 0, 1);
      }
      c.restore();
      if (s.mode === "words") label(c, f, f.y + ry + 10, false, isT);
    };

    const drawLaser = (c: CanvasRenderingContext2D, sh: Shot) => {
      const a = Math.atan2(sh.ty - sh.sy, sh.tx - sh.sx);
      c.save();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = sh.kill ? "#67e8f9" : "#a5f3fc";
      c.shadowColor = "#22d3ee";
      c.shadowBlur = 14;
      c.lineWidth = sh.kill ? 4 : 2.5;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(sh.x - Math.cos(a) * 26, sh.y - Math.sin(a) * 26);
      c.lineTo(sh.x, sh.y);
      c.stroke();
      c.fillStyle = "#ffffff";
      c.beginPath(); c.arc(sh.x, sh.y, 2.5, 0, Math.PI * 2); c.fill();
      c.restore();
    };

    const drawArrow = (c: CanvasRenderingContext2D, x: number, y: number, a: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.strokeStyle = "#7c2d12";
      c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-34, 0); c.lineTo(0, 0); c.stroke();
      c.fillStyle = "#475569";
      c.beginPath(); c.moveTo(6, 0); c.lineTo(-5, -4.5); c.lineTo(-5, 4.5); c.closePath(); c.fill();
      c.fillStyle = "#ef4444";
      c.beginPath(); c.moveTo(-34, 0); c.lineTo(-42, -5); c.lineTo(-28, 0); c.lineTo(-42, 5); c.closePath(); c.fill();
      c.restore();
    };

    const drawParts = (c: CanvasRenderingContext2D, s: G) => {
      for (const p of s.parts) {
        const a = Math.max(0, p.life / p.max);
        c.save();
        c.globalAlpha = Math.min(1, a * 1.4);
        if (p.kind === "spark") {
          c.globalCompositeOperation = variant === "space" ? "lighter" : "source-over";
          c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, Math.PI * 2); c.fill();
        } else if (p.kind === "ring") {
          c.strokeStyle = p.color;
          c.lineWidth = 3 * a + 0.5;
          c.beginPath(); c.arc(p.x, p.y, p.size * (1 - a) * 0.6 + 4, 0, Math.PI * 2); c.stroke();
        } else if (p.kind === "bit") {
          c.translate(p.x, p.y);
          c.rotate(p.rot ?? 0);
          c.fillStyle = p.color;
          if (variant === "space") { starPath(c, p.size * 0.6, 0.5); c.fill(); }
          else c.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        } else if (p.kind === "text" && p.text) {
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.font = `800 ${p.size}px Inter, system-ui, sans-serif`;
          c.lineWidth = 4;
          c.strokeStyle = variant === "space" ? "rgba(2,6,23,.7)" : "rgba(15,23,42,.45)";
          c.strokeText(p.text, p.x, p.y);
          c.fillStyle = p.color;
          c.fillText(p.text, p.x, p.y);
        }
        c.restore();
      }
    };

    const drawShip = (c: CanvasRenderingContext2D, s: G) => {
      const o = shooter();
      c.save();
      c.translate(o.x, o.y + s.recoil * 4);
      c.rotate(s.aim + Math.PI / 2);
      // olov
      const fl = 14 + Math.random() * 9;
      const fg = c.createLinearGradient(0, 12, 0, 14 + fl);
      fg.addColorStop(0, "#fde68a");
      fg.addColorStop(0.5, "#fb923c");
      fg.addColorStop(1, "rgba(239,68,68,0)");
      c.fillStyle = fg;
      c.beginPath(); c.moveTo(-7, 13); c.quadraticCurveTo(0, 18 + fl, 7, 13); c.fill();
      // korpus
      c.shadowColor = "#38bdf8";
      c.shadowBlur = 16;
      const bgr = c.createLinearGradient(-18, 0, 18, 0);
      bgr.addColorStop(0, "#64748b");
      bgr.addColorStop(0.5, "#f1f5f9");
      bgr.addColorStop(1, "#64748b");
      c.fillStyle = bgr;
      c.beginPath();
      c.moveTo(0, -26); c.lineTo(9, -6); c.lineTo(20, 10); c.lineTo(8, 14); c.lineTo(-8, 14); c.lineTo(-20, 10); c.lineTo(-9, -6);
      c.closePath(); c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#6366f1";
      c.beginPath(); c.moveTo(-20, 10); c.lineTo(-12, 2); c.lineTo(-10, 12); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(20, 10); c.lineTo(12, 2); c.lineTo(10, 12); c.closePath(); c.fill();
      const cg = c.createLinearGradient(0, -14, 0, 2);
      cg.addColorStop(0, "#e0f2fe");
      cg.addColorStop(1, "#0284c7");
      c.fillStyle = cg;
      c.beginPath(); c.ellipse(0, -6, 4.5, 8, 0, 0, Math.PI * 2); c.fill();
      if (s.recoil > 0.3) {
        c.globalCompositeOperation = "lighter";
        c.fillStyle = `rgba(103,232,249,${s.recoil})`;
        c.beginPath(); c.arc(0, -28, 6 * s.recoil, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    };

    const drawArcher = (c: CanvasRenderingContext2D, s: G) => {
      const o = shooter();
      const gx = o.x - 26, gy = o.y + 62;
      c.save();
      // soya
      c.fillStyle = "rgba(15,23,42,.18)";
      c.beginPath(); c.ellipse(gx, gy + 4, 26, 6, 0, 0, Math.PI * 2); c.fill();
      // oyoqlar
      c.strokeStyle = "#1e3a8a";
      c.lineWidth = 6;
      c.lineCap = "round";
      c.beginPath(); c.moveTo(gx, gy - 30); c.lineTo(gx - 10, gy); c.moveTo(gx, gy - 30); c.lineTo(gx + 10, gy); c.stroke();
      // tana
      c.strokeStyle = "#15803d";
      c.lineWidth = 12;
      c.beginPath(); c.moveTo(gx, gy - 30); c.lineTo(gx + 4, gy - 62); c.stroke();
      // o'qdon
      c.fillStyle = "#92400e";
      c.save(); c.translate(gx - 8, gy - 58); c.rotate(-0.35); c.fillRect(-4, -16, 8, 26);
      c.fillStyle = "#ef4444"; c.fillRect(-4, -22, 3, 6); c.fillRect(1, -22, 3, 6); c.restore();
      // bosh
      c.fillStyle = "#fcd9b6";
      c.beginPath(); c.arc(gx + 5, gy - 74, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#166534";
      c.beginPath(); c.arc(gx + 5, gy - 77, 11, Math.PI, Math.PI * 2); c.lineTo(gx - 10, gy - 70); c.fill();
      c.restore();
      // kamon
      const pull = 1 - s.recoil;
      c.save();
      c.translate(o.x, o.y);
      c.rotate(s.aim);
      c.strokeStyle = "#1e293b";
      c.lineWidth = 2.5;
      c.lineCap = "round";
      c.beginPath(); c.moveTo(Math.cos(-1.15) * 30 - 8, Math.sin(-1.15) * 30); c.lineTo(-8 - 14 * pull, 0); c.lineTo(Math.cos(1.15) * 30 - 8, Math.sin(1.15) * 30); c.stroke();
      // qo'llar
      c.strokeStyle = "#fcd9b6";
      c.lineWidth = 5;
      c.beginPath(); c.moveTo(-34, 10); c.lineTo(-8 - 14 * pull, 0); c.moveTo(-30, 12); c.lineTo(2, 0); c.stroke();
      c.strokeStyle = "#7c2d12";
      c.lineWidth = 5;
      c.beginPath(); c.arc(-8, 0, 30, -1.15, 1.15); c.stroke();
      if (pull > 0.6 && phaseRef.current !== "over") {
        c.restore();
        drawArrow(c, o.x + Math.cos(s.aim) * 12, o.y + Math.sin(s.aim) * 12, s.aim);
      } else c.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      if (phaseRef.current === "play") update(dt);
      else if (phaseRef.current === "over") {
        const s = g.current;
        for (const p of s.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        s.parts = s.parts.filter((p) => p.life > 0);
      }
      render();
      hudT += dt;
      if (hudT > 0.12 && phaseRef.current === "play") {
        hudT = 0;
        const s = g.current;
        const total = s.ok + s.miss;
        setHud({
          score: s.score, lives: s.lives, mult: 1 + Math.min(s.combo, 20) * 0.1, level: s.level, kills: s.kills, maxCombo: s.maxCombo, time: s.time,
          acc: total ? Math.round((s.ok / total) * 100) : 100,
          speed: s.time > 3 ? Math.round((s.ok / s.time) * 60 / (s.mode === "words" ? 5 : 1)) : 0,
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    const f = () => setFull(document.fullscreenElement === wrapRef.current);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  const toggleFull = () => {
    const w = wrapRef.current;
    if (!w) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void w.requestFullscreen?.().catch(() => {});
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
  };

  const s = g.current;
  const speedUnit = s.mode === "words" ? "WPM" : "harf/daq";
  const lives = Math.max(0, hud.lives);

  return (
    <div
      ref={wrapRef}
      className={`arc arc-${variant}${full ? " full" : ""}`}
      onBlur={(e) => {
        // o'yindan tashqariga chiqilsa (qidiruv, boshqa tugma) — avtomatik pauza
        const to = e.relatedTarget as Node | null;
        if (phaseRef.current === "play" && to && !e.currentTarget.contains(to)) go("pause");
      }}
    >
      <div className="arc-hud" aria-live="off">
        <div className="arc-stat"><small>Ball</small><b>{hud.score}</b></div>
        <div className="arc-stat"><small>Jon</small><b className="arc-hearts" aria-label={`${lives} ta jon`}>{Array.from({ length: Math.max(lives, 1) }, (_, i) => <i key={i} className={i < lives ? "on" : ""}>♥</i>)}</b></div>
        <div className={`arc-stat${hud.mult >= 2 ? " hot" : ""}`}><small>Kombo</small><b>×{hud.mult.toFixed(1)}</b></div>
        <div className="arc-stat"><small>Daraja</small><b>{hud.level}</b></div>
        <div className="arc-stat"><small>Aniqlik</small><b>{hud.acc}%</b></div>
        <div className="arc-stat"><small>{speedUnit}</small><b>{hud.speed}</b></div>
        <div className="arc-tools">
          <button type="button" className="arc-ib" onClick={sfx.toggle} aria-pressed={sfx.on} title={sfx.on ? "Ovozni o'chirish" : "Ovozni yoqish"}>{sfx.on ? "🔊" : "🔇"}</button>
          <button type="button" className="arc-ib" onClick={() => go(phase === "play" ? "pause" : "play")} disabled={phase !== "play" && phase !== "pause"} title="Pauza (Esc)">{phase === "pause" ? "▶" : "❚❚"}</button>
          <button type="button" className="arc-ib" onClick={toggleFull} title="To'liq ekran">{full ? "🗗" : "⛶"}</button>
        </div>
      </div>

      <div ref={stageRef} className="arc-stage" onPointerDown={() => inputRef.current?.focus({ preventScroll: true })}>
        <canvas ref={canvasRef} className="arc-canvas" aria-label={`${meta.title} o'yini maydoni`} />
        <input
          ref={inputRef}
          className="arc-input"
          aria-label="O'yin uchun klaviatura kiritish"
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          onInput={(e) => {
            const v = e.currentTarget.value;
            e.currentTarget.value = "";
            for (const ch of v) if (ch.trim()) onKeyRef.current(ch);
          }}
        />

        {phase === "menu" && (
          <div className="arc-ov">
            <div className="arc-card">
              <div className="arc-title"><span>{meta.icon}</span>{meta.title}</div>
              <p className="arc-desc">{meta.desc}</p>
              <div className="arc-opts">
                <div className="arc-opt">
                  <span>Rejim</span>
                  <div className="arc-seg" role="group" aria-label="Rejim">
                    <button type="button" className={mode === "letters" ? "on" : ""} onClick={() => setMode("letters")}>Harflar</button>
                    <button type="button" className={mode === "words" ? "on" : ""} onClick={() => setMode("words")}>So'zlar</button>
                  </div>
                </div>
                {mode === "words" && (
                  <div className="arc-opt">
                    <span>Til</span>
                    <div className="arc-seg" role="group" aria-label="Til">
                      <button type="button" className={lang === "uz" ? "on" : ""} onClick={() => setLang("uz")}>O'zbek</button>
                      <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
                    </div>
                  </div>
                )}
                <div className="arc-opt">
                  <span>Qiyinlik</span>
                  <div className="arc-seg" role="group" aria-label="Qiyinlik">
                    {(Object.keys(DIFF) as Diff[]).map((d) => (
                      <button type="button" key={d} className={diff === d ? "on" : ""} onClick={() => setDiff(d)}>{DIFF[d].label}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="arc-help">
                {mode === "letters"
                  ? <>Bosh qatordan boshlanadi: <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd> · <kbd>J</kbd><kbd>K</kbd><kbd>L</kbd>. Har darajada yangi harflar qo'shiladi.</>
                  : <>So'zning birinchi harfini bosing — u nishonga olinadi, keyin oxirigacha yozing. <kbd>⌫</kbd> — nishonni bekor qilish.</>}
                <br />🌟 Oltin {meta.foe} — ×3 ball va +1 jon. <kbd>Esc</kbd> — pauza.
              </div>
              <div className="arc-actions">
                <button type="button" className="btn pri arc-go" onClick={start}>▶ Boshlash <kbd>Enter</kbd></button>
                {best > 0 && <span className="arc-best">🏆 Rekord: <b>{best}</b></span>}
              </div>
            </div>
          </div>
        )}

        {phase === "pause" && (
          <div className="arc-ov">
            <div className="arc-card sm">
              <div className="arc-title">⏸ Pauza</div>
              <p className="arc-desc">Ball: <b>{hud.score}</b> · {hud.level}-daraja</p>
              <div className="arc-actions">
                <button type="button" className="btn pri" onClick={() => { go("play"); inputRef.current?.focus({ preventScroll: true }); }}>▶ Davom etish</button>
                <button type="button" className="btn" onClick={() => go("menu")}>Menyu</button>
              </div>
            </div>
          </div>
        )}

        {phase === "over" && (
          <div className="arc-ov">
            <div className="arc-card">
              <div className="arc-title">{newBest ? "🏆 Yangi rekord!" : "O'yin tugadi"}</div>
              <div className="arc-res">
                <div><small>Ball</small><b>{s.score}</b></div>
                <div><small>Urildi</small><b>{s.kills}</b></div>
                <div><small>Maks. kombo</small><b>{s.maxCombo}</b></div>
                <div><small>Aniqlik</small><b>{s.ok + s.miss ? Math.round((s.ok / (s.ok + s.miss)) * 100) : 100}%</b></div>
                <div><small>{speedUnit}</small><b>{s.time > 3 ? Math.round((s.ok / s.time) * 60 / (s.mode === "words" ? 5 : 1)) : 0}</b></div>
                <div><small>Daraja</small><b>{s.level}</b></div>
              </div>
              <p className="arc-desc">{tip(s)}</p>
              {sent && sent !== "wait" && (
                <p className={`arc-lbmsg ${sent}`}>
                  {sent === "saved" && "✅ Natija bugungi reytingga yozildi — pastdagi ro'yxatga qarang."}
                  {sent === "same" && "Bugungi rekordingiz bundan yuqori — reytingda o'sha natija turibdi."}
                  {sent === "guest" && "Reytingda qatnashish uchun tizimga kiring."}
                  {sent === "err" && "Natijani reytingga yuborib bo'lmadi."}
                </p>
              )}
              <div className="arc-actions">
                <button type="button" className="btn pri arc-go" onClick={start}>↺ Qayta o'ynash <kbd>Enter</kbd></button>
                <button type="button" className="btn" onClick={() => go("menu")}>Sozlamalar</button>
              </div>
            </div>
          </div>
        )}
      </div>
      {!full && <Leaderboard game={meta.id} refresh={lbKey} />}
    </div>
  );
}

function tip(s: G) {
  const total = s.ok + s.miss;
  const acc = total ? s.ok / total : 1;
  if (acc < 0.85) return "Maslahat: shoshilmang — aniqlik 90% dan oshsa, kombo uzilmaydi va ball tezroq o'sadi.";
  if (s.maxCombo < 10) return "Maslahat: xatosiz ketma-ket urishlar kombo ko'paytirgichini ×3 gacha oshiradi.";
  if (s.mode === "letters" && s.level < 4) return "Maslahat: barmoqlarni bosh qatorda saqlang va klaviaturaga qaramang.";
  return "Zo'r natija! Keyingi safar qiyinlikni oshirib ko'ring yoki «So'zlar» rejimini sinang.";
}
