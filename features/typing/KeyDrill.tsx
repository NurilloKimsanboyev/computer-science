"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Kbd from "@/components/shared/Kbd";
import { drillItems } from "@/lib/content/lessons/quiz";
import { saveQuiz } from "@/lib/progress/progress";

const MODS = ["Control", "Shift", "Alt", "Meta", "AltGraph", "CapsLock"];

function combo(e: KeyboardEvent): string {
  const p: string[] = [];
  if (e.ctrlKey || e.metaKey) p.push("Ctrl");
  if (e.shiftKey) p.push("Shift");
  if (e.altKey) p.push("Alt");
  p.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
  return p.join(" + ");
}

export default function KeyDrill() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [state, setState] = useState<"wait" | "ok" | "bad">("wait");
  const [last, setLast] = useState("");
  const [done, setDone] = useState(false);
  const [tries, setTries] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const item = drillItems[i];
  const total = drillItems.length;

  const advance = useCallback(
    (gain: number) => {
      const ns = score + gain;
      setScore(ns);
      setTimeout(() => {
        if (i + 1 >= total) {
          saveQuiz("drill", ns, total);
          setDone(true);
        } else {
          setI(i + 1);
          setState("wait");
          setLast("");
          setTries(0);
        }
      }, 700);
    },
    [i, score, total],
  );

  useEffect(() => {
    if (done) return;
    const h = (e: KeyboardEvent) => {
      if (MODS.includes(e.key) || state === "ok") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") return;
      e.preventDefault();
      const c = combo(e);
      setLast(c);
      if (c.toLowerCase() === item.keys.toLowerCase()) {
        setState("ok");
        advance(tries === 0 ? 1 : 0);
      } else {
        setState("bad");
        setTries((t) => t + 1);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [item, state, tries, advance, done]);

  const restart = () => {
    setI(0);
    setScore(0);
    setState("wait");
    setLast("");
    setDone(false);
    setTries(0);
  };

  if (done) {
    return (
      <div className="quiz" style={{ textAlign: "center" }}>
        <div className="score" style={{ ["--p" as string]: `${Math.round((score / total) * 100)}%` }}>
          <b>{score}</b>
        </div>
        <h2>
          {score} / {total} ta shortkey birinchi urinishda topildi
        </h2>
        <button className="btn pri" onClick={restart}>↺ Qayta mashq qilish</button>
      </div>
    );
  }

  return (
    <div className="quiz" ref={box}>
      <div className="dots">
        {drillItems.map((_, n) => (
          <i key={n} className={n < i ? "d" : n === i ? "c" : ""} />
        ))}
      </div>
      <span className="badge">
        {i + 1} / {total}
      </span>
      <h2 style={{ marginTop: 12 }}>{item.task}</h2>
      <p style={{ color: "var(--muted)" }}>Klaviaturada kerakli tugmalar birikmasini bosing.</p>
      <div className={`drillbox ${state}`}>
        {last ? <Kbd keys={last} /> : <span style={{ color: "var(--muted)" }}>Tugmalarni bosing…</span>}
        <div style={{ marginTop: 10, fontWeight: 700 }}>
          {state === "ok" && "✅ To'g'ri!"}
          {state === "bad" && "❌ Yana urinib ko'ring"}
        </div>
      </div>
      <div className="ctrls">
        <button
          className="btn"
          onClick={() => {
            setLast(item.keys);
            setState("ok");
            advance(0);
          }}
        >
          Bilmayman — javobni ko'rsat
        </button>
      </div>
    </div>
  );
}
