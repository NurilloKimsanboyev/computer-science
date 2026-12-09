"use client";
// Savollar ketma-ket: javob → «Tekshirish» → izoh → keyingisi. Oxirida natija qaytariladi.
import { useState } from "react";
import Md from "@/components/sat/Md";
import { Combo } from "./Fx";
import { gqCorrect } from "@/lib/english/q";
import type { GQ } from "@/lib/english/types";

export const say = (text: string) => {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {}
};

export default function Quiz({ qs, title, onDone, onAnswer, combo = 0 }: { qs: GQ[]; title: string; combo?: number; onDone: (correct: number, total: number, wrong: number[]) => void; onAnswer?: (i: number, ok: boolean) => void }) {
  const [i, setI] = useState(0);
  const [val, setVal] = useState<number | string | null>(null);
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const q = qs[i];
  const ok = checked && gqCorrect(q, val);
  const check = () => {
    const good = gqCorrect(q, val);
    setChecked(true);
    if (good) setRight((r) => r + 1);
    else setWrong((w) => [...w, i]);
    onAnswer?.(i, good);
  };
  const next = () => {
    if (i < qs.length - 1) {
      setI(i + 1);
      setVal(null);
      setChecked(false);
    } else onDone(right, qs.length, wrong);
  };
  return (
    <div className="eq" data-no-translit>
      <div className="eq-h"><b>{title}</b><span><Combo n={combo} /> {i + 1} / {qs.length}</span></div>
      <div className="eq-bar"><i style={{ width: `${(100 * (i + (checked ? 1 : 0))) / qs.length}%` }} /></div>
      <div className="eq-q" data-no-translit><Md text={q.q} /></div>
      {q.k === "mc" ? (
        <div className="eq-opts">
          {q.o.map((o, j) => (
            <button key={j} type="button" disabled={checked} onClick={() => setVal(j)}
              className={["eq-o", val === j && "on", checked && j === q.a && "right", checked && val === j && j !== q.a && "wrong"].filter(Boolean).join(" ")}>
              <span>{"ABCD"[j]}</span> <span data-no-translit>{o}</span>
            </button>
          ))}
        </div>
      ) : (
        <input className={`eq-in${checked ? (ok ? " right" : " wrong") : ""}`} value={typeof val === "string" ? val : ""} readOnly={checked} autoFocus spellCheck={false} autoCapitalize="off" autoComplete="off" data-no-translit
          onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !checked && val) check(); else if (e.key === "Enter" && checked) next(); }} placeholder="Javobni yozing…" />
      )}
      {checked && (
        <div className={`eq-why ${ok ? "ok" : "no"}`}>
          <b>{ok ? "✓ To'g'ri" : "✗ Noto'g'ri"}</b>
          {!ok && q.k === "tp" && <span> — to&apos;g&apos;ri javob: <b data-no-translit>{q.a[0]}</b></span>}
          <Md text={q.why} />
        </div>
      )}
      <div className="eq-act">
        {!checked ? (
          <button className="btn pri" disabled={val === null || val === ""} onClick={check}>Tekshirish</button>
        ) : (
          <button className="btn pri" onClick={next} autoFocus>{i < qs.length - 1 ? "Keyingisi →" : "Natija"}</button>
        )}
      </div>
    </div>
  );
}
