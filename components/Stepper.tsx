"use client";
import { ReactNode, useEffect, useState } from "react";
import Kbd from "./Kbd";

export type Step = {
  title: string;
  body: string;
  bullets?: string[];
  code?: string[];
  tip?: string;
  warn?: string;
  keys?: string;
  visual?: ReactNode;
};

export default function Stepper({ steps, autoMs = 6000 }: { steps: Step[]; autoMs?: number }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const last = steps.length - 1;

  useEffect(() => {
    if (!play) return;
    if (i >= last) {
      setPlay(false);
      return;
    }
    const t = setTimeout(() => {
      setDir(1);
      setI((v) => Math.min(v + 1, last));
    }, autoMs);
    return () => clearTimeout(t);
  }, [play, i, last, autoMs]);

  const s = steps[i];
  const go = (n: number) => {
    const v = Math.max(0, Math.min(last, n));
    setDir(v >= i ? 1 : -1);
    setI(v);
  };

  return (
    <div
      className="stepper"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
    >
      <div className="steplist" style={{ ["--sp" as string]: i / Math.max(1, last) }}>
        {steps.map((st, n) => (
          <button
            key={n}
            className={`stepitem${n === i ? " on" : ""}${n < i ? " done" : ""}`}
            style={{ ["--k" as string]: n }}
            onClick={() => {
              setPlay(false);
              go(n);
            }}
          >
            <span className="n">{n < i ? "✓" : n + 1}</span>
            <span>{st.title}</span>
          </button>
        ))}
      </div>
      <div>
        <div className="progress">
          <i style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
        </div>
        {play && i < last && <div className="autobar" key={`a${i}`} style={{ animationDuration: `${autoMs}ms` }} />}
        <div className={`stepbody ${dir > 0 ? "from-r" : "from-l"}`} key={i}>
          <span className="badge">
            {i + 1} / {steps.length}
          </span>
          <h2 style={{ marginTop: 10 }}>{s.title}</h2>
          {s.visual && <div style={{ margin: "12px 0 16px" }}>{s.visual}</div>}
          <p>{s.body}</p>
          {s.keys && (
            <p>
              Tugma: <Kbd keys={s.keys} anim />
            </p>
          )}
          {s.bullets && (
            <ul className="bullets">
              {s.bullets.map((b, n) => (
                <li key={n}>{b}</li>
              ))}
            </ul>
          )}
          {s.code && <pre className="code">{s.code.join("\n")}</pre>}
          {s.tip && (
            <div className="note">
              <b>💡 Maslahat</b>
              {s.tip}
            </div>
          )}
          {s.warn && (
            <div className="note bad">
              <b>⚠️ Diqqat</b>
              {s.warn}
            </div>
          )}
        </div>
        <div className="ctrls">
          <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>
            ← Oldingi
          </button>
          <button className="btn" onClick={() => setPlay((p) => !p)}>
            {play ? "⏸ To'xtatish" : "▶ Avto-ijro"}
          </button>
          <button className="btn pri" onClick={() => go(i + 1)} disabled={i === last}>
            Keyingi →
          </button>
          <button className="btn" onClick={() => { setPlay(false); go(0); }}>
            ↺ Boshidan
          </button>
        </div>
      </div>
    </div>
  );
}
