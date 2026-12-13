"use client";
import { useEffect, useRef, useState } from "react";
import { gameWords } from "@/lib/content/lessons/typing";
import type { Lang } from "@/lib/content/lessons/typingText";
import { getProgress, saveScore } from "@/lib/progress/progress";
import Leaderboard from "@/features/typing/games/Leaderboard";
import { DIFF, type Diff, type Env, type Mode, type Phase, type SfxKind, type Stats, type TypeGame } from "./core";
import { JumpGame } from "./jump";
import { MoleGame } from "./mole";
import { StrikeGame } from "./strike";

/* =====================================================================
   Arena — yangi typing o'yinlari qobig'i: menyu, HUD, pauza, natija,
   reyting, ovoz (faylsiz WebAudio), to'liq ekran va mobil klaviatura.
   ===================================================================== */

export type ArenaId = "jump" | "mole" | "strike";

const META: Record<ArenaId, { title: string; icon: string; desc: string; help: string; make: (e: Env) => TypeGame }> = {
  jump: {
    title: "Super Mario",
    icon: "🏃",
    desc: "Qahramoningiz o'zi yuguradi. To'siq, chuqur yoki robot ustidagi harfni bossangiz — u sakrab o'tadi va robotni yanchadi. Uchar dronni energiya shari bilan urasiz. Vaqtida yozilmasa — bitta jon ketadi.",
    help: "💎 Havodagi kristallar — qo'shimcha ball (oltin kristall +1 jon). Qizil chiziq to'lsa — to'siq yaqin.",
    make: (e) => new JumpGame(e),
  },
  mole: {
    title: "Whack-A-Mole",
    icon: "🔨",
    desc: "9 ta inidan ko'rsichqonlar chiqib turadi. Kaskasidagi harfni bossangiz, virtual bolg'a o'sha inga tushadi. 60 soniyada iloji boricha ko'p ko'rsichqon uring!",
    help: "⏱ Qochib ketgan ko'rsichqon −1 soniya. 👑 Tojli oltin ko'rsichqon — ×2 ball va +2 soniya.",
    make: (e) => new MoleGame(e),
  },
  strike: {
    title: "Counter Strike",
    icon: "🎯",
    desc: "Taktik otishma: dushmanlar eshik, deraza, yashik va bochkalar ortidan chiqadi. Nishon o'zi dushmanga buriladi — ustidagi harfni bossangiz, o'q uziladi. Ulgurmasangiz, dushman sizga o'q uzadi. Raunddan raundga dushmanlar ko'payadi.",
    help: "🔫 O'qdonda 30 ta o'q: noto'g'ri tugma ham o'q sarflaydi. Probel — qayta o'qlash. Tez otilgan dushman — HEADSHOT (×1.5).",
    make: (e) => new StrikeGame(e),
  },
};

/* ---------------- ovoz ---------------- */
function useSfx() {
  const ctx = useRef<AudioContext | null>(null);
  const noise = useRef<AudioBuffer | null>(null);
  const [on, setOn] = useState(true);
  const onRef = useRef(true);
  useEffect(() => {
    try { if (localStorage.getItem("arcade-sfx") === "0") { setOn(false); onRef.current = false; } } catch {}
  }, []);
  const toggle = () => {
    const v = !onRef.current;
    onRef.current = v;
    setOn(v);
    try { localStorage.setItem("arcade-sfx", v ? "1" : "0"); } catch {}
  };
  const play = (kind: SfxKind) => {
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
      const hiss = (dur: number, vol: number, freq: number, q = 0.8, delay = 0) => {
        if (!noise.current) {
          const b = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate);
          const d = b.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          noise.current = b;
        }
        const src = c.createBufferSource();
        src.buffer = noise.current;
        const f = c.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = freq;
        f.Q.value = q;
        const g = c.createGain();
        g.gain.setValueAtTime(vol, now + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        src.connect(f).connect(g).connect(c.destination);
        src.start(now + delay);
        src.stop(now + delay + dur + 0.02);
      };
      switch (kind) {
        case "jump": tone("square", 300, 760, 0.16, 0.035); break;
        case "coin": tone("square", 988, 988, 0.07, 0.03); tone("square", 1319, 1319, 0.18, 0.03, 0.07); break;
        case "stomp": tone("triangle", 260, 60, 0.18, 0.08); hiss(0.08, 0.06, 900); break;
        case "orb": tone("sine", 500, 1400, 0.14, 0.05); break;
        case "bonk": case "whack": tone("triangle", 320, 90, 0.12, 0.12); hiss(0.06, 0.08, 1800, 1.4); break;
        case "shot": hiss(0.16, 0.22, 1200, 0.6); tone("square", 140, 50, 0.09, 0.06); break;
        case "enemy": hiss(0.12, 0.1, 700, 0.7); break;
        case "dry": tone("square", 1800, 1600, 0.025, 0.02); break;
        case "reload": hiss(0.05, 0.08, 2500, 2); hiss(0.05, 0.08, 1800, 2, 0.45); hiss(0.06, 0.1, 2200, 2, 1.25); break;
        case "hit": tone("sawtooth", 220, 40, 0.2, 0.05); hiss(0.08, 0.05, 1500); break;
        case "pop": tone("triangle", 700, 200, 0.1, 0.05); break;
        case "tick": tone("square", 1500, 1500, 0.03, 0.02); break;
        case "miss": tone("sawtooth", 140, 90, 0.12, 0.035); break;
        case "hurt": tone("sawtooth", 200, 50, 0.35, 0.06); break;
        case "level": [523, 659, 784, 1046].forEach((f, i) => tone("triangle", f, f, 0.14, 0.05, i * 0.09)); break;
        case "life": [660, 990].forEach((f, i) => tone("sine", f, f, 0.16, 0.06, i * 0.1)); break;
      }
    } catch {}
  };
  return { on, toggle, play };
}

const ZERO: Stats = { score: 0, lives: 0, life: "hearts", level: 1, ok: 0, miss: 0, kills: 0, combo: 0, maxCombo: 0, time: 0, over: false };

export default function Arena({ id }: { id: ArenaId }) {
  const meta = META[id];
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
  const [hud, setHud] = useState<Stats>(ZERO);
  const [full, setFull] = useState(false);
  const [lbKey, setLbKey] = useState(0);
  const [sent, setSent] = useState<"" | "wait" | "saved" | "same" | "guest" | "err">("");
  const size = useRef({ W: 800, H: 500, dpr: 1 });
  const reduce = useRef(false);
  const env = (m: Mode, d: Diff, pool: string[]): Env => ({ mode: m, diff: d, pool, sfx: (k) => sfxRef.current(k), reduce: reduce.current });
  const game = useRef<TypeGame | null>(null);

  const go = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  useEffect(() => {
    setBest(getProgress().scores[id] ?? 0);
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    game.current = meta.make(env("letters", "normal", []));
    game.current.resize(size.current.W, size.current.H);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const start = () => {
    const g = meta.make(env(mode, diff, gameWords(lang)));
    g.resize(size.current.W, size.current.H);
    game.current = g;
    setHud(g.stats());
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
  const startRef = useRef(start);
  startRef.current = start;

  const finish = () => {
    const g = game.current;
    if (!g) return;
    g.calm(); // tugagach fon qimirlamasin (silkinish, qizil chaqnash o'chadi)
    const s = g.stats();
    setHud(s);
    const prev = getProgress().scores[id] ?? 0;
    saveScore(id, s.score);
    if (s.score > prev) { setNewBest(true); setBest(s.score); }
    go("over");
    setSent("wait");
    fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: id, score: s.score, ok: s.ok, time: Math.round(s.time * 10) / 10 }),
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
  const finishRef = useRef(finish);
  finishRef.current = finish;

  /* ---------------- o'lcham ---------------- */
  useEffect(() => {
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
      game.current?.resize(W, H);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(st);
    return () => ro.disconnect();
  }, []);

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
        if (p === "menu" || p === "over") { e.preventDefault(); startRef.current(); }
        else if (p === "pause") { e.preventDefault(); go("play"); }
        return;
      }
      if (p !== "play") return;
      const g = game.current;
      if (!g) return;
      if (e.key === "Backspace") { e.preventDefault(); g.clear(); return; }
      if (e.key === " ") { e.preventDefault(); g.space?.(); return; }
      if (e.key.length !== 1) return;
      e.preventDefault();
      if (e.repeat) return;
      g.key(e.key);
    };
    const vis = () => { if (document.hidden && phaseRef.current === "play") go("pause"); };
    window.addEventListener("keydown", h);
    document.addEventListener("visibilitychange", vis);
    return () => { window.removeEventListener("keydown", h); document.removeEventListener("visibilitychange", vis); };
  }, []);

  /* ---------------- asosiy sikl ---------------- */
  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let hudT = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const g = game.current;
      if (g) {
        if (phaseRef.current === "play") {
          g.update(dt);
          if (g.stats().over) finishRef.current();
        }
        const { W, H, dpr } = size.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        g.draw(ctx, clock, phaseRef.current);
        hudT += dt;
        if (hudT > 0.1 && phaseRef.current === "play") { hudT = 0; setHud(g.stats()); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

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

  const s = hud;
  const speedUnit = mode === "words" ? "WPM" : "harf/daq";
  const speed = s.time > 3 ? Math.round(((s.ok / s.time) * 60) / (mode === "words" ? 5 : 1)) : 0;
  const acc = s.ok + s.miss ? Math.round((s.ok / (s.ok + s.miss)) * 100) : 100;
  const mult = 1 + Math.min(s.combo, 20) * 0.1;

  return (
    <div
      ref={wrapRef}
      className={`arc arc-${id}${full ? " full" : ""}`}
      onBlur={(e) => {
        const to = e.relatedTarget as Node | null;
        if (phaseRef.current === "play" && to && !e.currentTarget.contains(to)) go("pause");
      }}
    >
      <div className="arc-hud" aria-live="off">
        <div className="arc-stat"><small>Ball</small><b>{s.score}</b></div>
        {s.life === "hearts" && (
          <div className="arc-stat"><small>Jon</small><b className="arc-hearts" aria-label={`${s.lives} ta jon`}>{Array.from({ length: Math.max(s.lives, 1) }, (_, i) => <i key={i} className={i < s.lives ? "on" : ""}>♥</i>)}</b></div>
        )}
        {s.life === "time" && <div className={`arc-stat${s.lives <= 10 && phase === "play" ? " hot" : ""}`}><small>Vaqt</small><b>{s.lives} s</b></div>}
        {s.life === "hp" && <div className={`arc-stat${s.lives <= 30 && phase === "play" ? " hot" : ""}`}><small>HP</small><b>{s.lives}</b></div>}
        <div className={`arc-stat${mult >= 2 ? " hot" : ""}`}><small>Kombo</small><b>×{mult.toFixed(1)}</b></div>
        <div className="arc-stat"><small>{s.levelLabel ?? "Daraja"}</small><b>{s.level}</b></div>
        <div className="arc-stat"><small>Aniqlik</small><b>{acc}%</b></div>
        <div className="arc-stat"><small>{speedUnit}</small><b>{speed}</b></div>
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
            if (phaseRef.current !== "play") return;
            for (const ch of v) {
              if (ch === " ") game.current?.space?.();
              else if (ch.trim()) game.current?.key(ch);
            }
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
                    <button type="button" className={mode === "words" ? "on" : ""} onClick={() => setMode("words")}>So&apos;zlar</button>
                  </div>
                </div>
                {mode === "words" && (
                  <div className="arc-opt">
                    <span>Til</span>
                    <div className="arc-seg" role="group" aria-label="Til">
                      <button type="button" className={lang === "uz" ? "on" : ""} onClick={() => setLang("uz")}>O&apos;zbek</button>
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
                  ? <>Bosh qatordan boshlanadi: <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd> · <kbd>J</kbd><kbd>K</kbd><kbd>L</kbd>. Har darajada yangi harflar qo&apos;shiladi.</>
                  : <>So&apos;zning birinchi harfini bosing — u nishonga olinadi, keyin oxirigacha yozing. <kbd>⌫</kbd> — nishonni bekor qilish.</>}
                <br />{meta.help} <kbd>Esc</kbd> — pauza.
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
              <p className="arc-desc">Ball: <b>{s.score}</b> · {s.level}-{(s.levelLabel ?? "daraja").toLowerCase()}</p>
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
              <div className="arc-title">{newBest ? "🏆 Yangi rekord!" : id === "mole" ? "⏱ Vaqt tugadi" : "O'yin tugadi"}</div>
              <div className="arc-res">
                <div><small>Ball</small><b>{s.score}</b></div>
                <div><small>{id === "mole" ? "Urildi" : id === "strike" ? "Zararsizlantirildi" : "O'tildi"}</small><b>{s.kills}</b></div>
                <div><small>Maks. kombo</small><b>{s.maxCombo}</b></div>
                <div><small>Aniqlik</small><b>{acc}%</b></div>
                <div><small>{speedUnit}</small><b>{speed}</b></div>
                <div><small>{s.levelLabel ?? "Daraja"}</small><b>{s.level}</b></div>
              </div>
              <p className="arc-desc">{tip(s, mode)}</p>
              {sent && sent !== "wait" && (
                <p className={`arc-lbmsg ${sent}`}>
                  {sent === "saved" && "✅ Natija bugungi reytingga yozildi — pastdagi ro'yxatga qarang."}
                  {sent === "same" && "Bugungi rekordingiz bundan yuqori — reytingda o'sha natija turibdi."}
                  {sent === "guest" && "Reytingda qatnashish uchun tizimga kiring."}
                  {sent === "err" && "Natijani reytingga yuborib bo'lmadi."}
                </p>
              )}
              <div className="arc-actions">
                <button type="button" className="btn pri arc-go" onClick={start}>↺ Qayta o&apos;ynash <kbd>Enter</kbd></button>
                <button type="button" className="btn" onClick={() => go("menu")}>Sozlamalar</button>
              </div>
            </div>
          </div>
        )}
      </div>
      {!full && <Leaderboard game={id} refresh={lbKey} />}
    </div>
  );
}

function tip(s: Stats, mode: Mode) {
  const total = s.ok + s.miss;
  const acc = total ? s.ok / total : 1;
  if (acc < 0.85) return "Maslahat: shoshilmang — aniqlik 90% dan oshsa, kombo uzilmaydi va ball tezroq o'sadi.";
  if (s.maxCombo < 10) return "Maslahat: xatosiz ketma-ket urishlar kombo ko'paytirgichini ×3 gacha oshiradi.";
  if (mode === "letters" && s.level < 4) return "Maslahat: barmoqlarni bosh qatorda saqlang va klaviaturaga qaramang.";
  return "Zo'r natija! Keyingi safar qiyinlikni oshirib ko'ring yoki «So'zlar» rejimini sinang.";
}
