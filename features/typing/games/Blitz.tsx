"use client";
import { useEffect, useRef, useState } from "react";
import Keyboard from "@/features/typing/Keyboard";
import { saveScore, useProgress } from "@/lib/progress/progress";

const SETS = {
  home: { label: "Bosh qator", keys: "asdfjkl;" },
  letters: { label: "Harflar", keys: "abcdefghijklmnopqrstuvwxyz" },
  nums: { label: "Raqamlar", keys: "1234567890" },
  mixed: { label: "Aralash", keys: "abcdefghijklmnopqrstuvwxyz1234567890,." },
} as const;
type S = keyof typeof SETS;
const TIME = 60;

export default function Blitz() {
  const [set, setSet] = useState<S>("home");
  const [help, setHelp] = useState(true);
  const [phase, setPhase] = useState<"menu" | "play" | "over">("menu");
  const [target, setTarget] = useState("f");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [miss, setMiss] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [flash, setFlash] = useState<"" | "ok" | "bad">("");
  const [last, setLast] = useState<{ key: string; good: boolean; n: number } | null>(null);
  const st = useRef({ target: "f", score: 0, combo: 0, hits: 0, miss: 0 });
  const prog = useProgress();

  const newTarget = (prev: string) => {
    const keys = SETS[set].keys;
    let k = prev;
    while (k === prev) k = keys[Math.floor(Math.random() * keys.length)];
    return k;
  };

  const start = () => {
    const t = newTarget("");
    st.current = { target: t, score: 0, combo: 0, hits: 0, miss: 0 };
    setTarget(t);
    setScore(0);
    setCombo(0);
    setHits(0);
    setMiss(0);
    setLeft(TIME);
    setPhase("play");
  };

  useEffect(() => {
    if (phase !== "play") return;
    const begin = performance.now();
    const timer = setInterval(() => {
      const l = Math.max(0, TIME - (performance.now() - begin) / 1000);
      setLeft(l);
      if (l <= 0) {
        saveScore("blitz", st.current.score);
        setPhase("over");
      }
    }, 100);
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input,textarea,select")) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      e.preventDefault();
      const s = st.current;
      const k = e.key.toLowerCase();
      const good = k === s.target;
      setLast({ key: k, good, n: Math.random() });
      if (good) {
        s.combo++;
        s.hits++;
        s.score += 10 * Math.min(5, 1 + Math.floor(s.combo / 5));
        s.target = newTarget(s.target);
        setTarget(s.target);
        setFlash("ok");
      } else {
        s.combo = 0;
        s.miss++;
        setFlash("bad");
      }
      setScore(s.score);
      setCombo(s.combo);
      setHits(s.hits);
      setMiss(s.miss);
      setTimeout(() => setFlash(""), 160);
    };
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, set]);

  const best = prog.scores["blitz"] ?? 0;
  const mult = Math.min(5, 1 + Math.floor(combo / 5));
  const acc = hits + miss ? Math.round((hits / (hits + miss)) * 100) : 100;

  if (phase === "menu" || phase === "over") {
    return (
      <div className="panel" style={{ textAlign: "center" }}>
        <h2 style={{ marginTop: 0 }}>{phase === "over" ? "⏱ Vaqt tugadi!" : "⚡ Harf blitsi"}</h2>
        {phase === "over" ? (
          <div className="tstats" style={{ justifyContent: "center" }}>
            <div><b>{score}</b><small>Ball</small></div>
            <div><b>{hits}</b><small>To'g'ri (tugma/daqiqa)</small></div>
            <div><b>{acc}%</b><small>Aniqlik</small></div>
          </div>
        ) : (
          <p style={{ color: "var(--muted)" }}>60 soniyada ko'rsatilgan tugmani iloji boricha tez bosing. Ketma-ket to'g'ri javoblar ko'paytirgichni (x5 gacha) oshiradi, xato esa uni nolga tushiradi.</p>
        )}
        <div className="chips" style={{ justifyContent: "center" }}>
          {(Object.keys(SETS) as S[]).map((k) => (
            <button key={k} className={`chip${set === k ? " on" : ""}`} onClick={() => setSet(k)}>{SETS[k].label}</button>
          ))}
        </div>
        <label style={{ color: "var(--muted)" }}>
          <input type="checkbox" checked={help} onChange={(e) => setHelp(e.target.checked)} /> Klaviatura yordami
        </label>
        <div style={{ marginTop: 12 }}>
          <button className="btn pri" onClick={start}>{phase === "over" ? "↺ Qayta" : "▶ Boshlash"}</button>
        </div>
        {best > 0 && <p style={{ color: "var(--muted)" }}>🏆 Eng yaxshi: {best}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="gamebar">
        <span>⏱ {Math.ceil(left)}s</span>
        <span>⭐ {score}</span>
        <span>🔥 x{mult} ({combo})</span>
        <span>🎯 {acc}%</span>
      </div>
      <div className="progress"><i style={{ width: `${(left / TIME) * 100}%`, transition: "none" }} /></div>
      <div className={`bigkey${flash ? ` ${flash}` : ""}`}>{target === ";" || target === "," || target === "." ? target : target.toUpperCase()}</div>
      {help && <Keyboard next={target} pressed={last} legend />}
    </div>
  );
}
