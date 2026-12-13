"use client";
import { useEffect, useRef, useState } from "react";
import { gameWords } from "@/lib/content/lessons/typing";
import type { Lang } from "@/lib/content/lessons/typingText";
import { saveScore, useProgress } from "@/lib/progress/progress";

type W = { id: number; text: string; x: number; y: number; v: number; typed: number };
const H = 420;

export default function WordRain() {
  const [lang, setLang] = useState<Lang>("uz");
  const [phase, setPhase] = useState<"menu" | "play" | "over">("menu");
  const [, setTick] = useState(0);
  const prog = useProgress();
  const g = useRef({ words: [] as W[], target: -1, lives: 3, score: 0, level: 1, killed: 0, combo: 0, spawn: 0, id: 0, typedAll: 0, miss: 0 });
  const pool = useRef<string[]>([]);

  const start = () => {
    pool.current = gameWords(lang);
    g.current = { words: [], target: -1, lives: 3, score: 0, level: 1, killed: 0, combo: 0, spawn: 99, id: 0, typedAll: 0, miss: 0 };
    setPhase("play");
  };

  useEffect(() => {
    if (phase !== "play") return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = g.current;
      s.spawn += dt;
      const gap = Math.max(0.9, 2.4 - 0.12 * s.level);
      if (s.spawn >= gap) {
        s.spawn = 0;
        const p = pool.current;
        let text = p[Math.floor(Math.random() * p.length)];
        for (let i = 0; i < 5 && s.words.some((w) => w.text[0] === text[0]); i++) text = p[Math.floor(Math.random() * p.length)];
        s.words.push({ id: s.id++, text, x: 6 + Math.random() * 72, y: -24, v: 34 + s.level * 7 + Math.random() * 10, typed: 0 });
      }
      for (const w of s.words) w.y += w.v * dt;
      const fell = s.words.filter((w) => w.y > H - 34);
      if (fell.length) {
        s.lives -= fell.length;
        s.combo = 0;
        if (fell.some((w) => w.id === s.target)) s.target = -1;
        s.words = s.words.filter((w) => w.y <= H - 34);
      }
      if (s.lives <= 0) {
        saveScore("rain", s.score);
        setPhase("over");
        return;
      }
      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input,textarea,select")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const s = g.current;
      if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        if (s.target >= 0) {
          const w = s.words.find((x) => x.id === s.target);
          if (w) w.typed = 0;
          s.target = -1;
        }
        return;
      }
      if (e.key.length !== 1) return;
      e.preventDefault();
      const k = e.key.toLowerCase();
      if (s.target < 0) {
        const cands = s.words.filter((w) => w.text[0] === k).sort((a, b) => b.y - a.y);
        if (cands[0]) {
          s.target = cands[0].id;
          cands[0].typed = 1;
          s.typedAll++;
        } else {
          s.miss++;
          s.combo = 0;
        }
      } else {
        const w = s.words.find((x) => x.id === s.target);
        if (!w) {
          s.target = -1;
          return;
        }
        if (w.text[w.typed] === k) {
          w.typed++;
          s.typedAll++;
        } else {
          s.miss++;
          s.combo = 0;
        }
      }
      const w = s.words.find((x) => x.id === s.target);
      if (w && w.typed >= w.text.length) {
        s.score += Math.round(w.text.length * 10 * (1 + Math.min(s.combo, 10) * 0.1));
        s.combo++;
        s.killed++;
        s.level = 1 + Math.floor(s.killed / 8);
        s.words = s.words.filter((x) => x.id !== w.id);
        s.target = -1;
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", key);
    };
  }, [phase]);

  const s = g.current;
  const best = prog.scores["rain"] ?? 0;

  return (
    <div>
      <div className="gamebar">
        <span>❤️ {"❤️".repeat(Math.max(0, s.lives - 1))}</span>
        <span>⭐ {s.score}</span>
        <span>🔥 x{(1 + Math.min(s.combo, 10) * 0.1).toFixed(1)}</span>
        <span>📈 {s.level}-daraja</span>
        <span>🏆 {best}</span>
      </div>
      <div className="wr-field rain" style={{ height: H }}>
        {phase === "play" &&
          s.words.map((w) => (
            <div key={w.id} className={`fword${w.id === s.target ? " tg" : ""}`} style={{ left: `${w.x}%`, top: w.y }}>
              <span className="done">{w.text.slice(0, w.typed)}</span>
              {w.text.slice(w.typed)}
            </div>
          ))}
        <div className="ground" />
        {phase !== "play" && (
          <div className="gover">
            <h2 style={{ margin: 0 }}>{phase === "over" ? "O'yin tugadi" : "🌧️ So'z yomg'iri"}</h2>
            {phase === "over" && <p style={{ margin: 0 }}>Natija: <b>{s.score}</b> ball · {s.killed} so'z · {s.level}-daraja</p>}
            {phase === "menu" && <p style={{ margin: 0, color: "var(--muted)", maxWidth: 420, textAlign: "center" }}>So'zlar yerga tushishidan oldin ularni yozib yo'q qiling. Har bir tushgan so'z bitta jonni oladi. Esc — tanlangan so'zni bekor qilish.</p>}
            <div className="chips" style={{ margin: 0 }}>
              {(["uz", "en"] as Lang[]).map((l) => (
                <button key={l} className={`chip${lang === l ? " on" : ""}`} onClick={() => setLang(l)}>{l === "uz" ? "O'zbek" : "English"}</button>
              ))}
            </div>
            <button className="btn pri" onClick={start}>{phase === "over" ? "↺ Qayta o'ynash" : "▶ Boshlash"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
