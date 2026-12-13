"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import TextView from "./TextView";
import Stats from "./Stats";
import { useTyper } from "./useTyper";
import { calcAcc, calcWpm, makeTestText, rankFor, ranks, TestMode } from "@/lib/content/lessons/typing";
import type { Lang } from "@/lib/content/lessons/typingText";
import { saveScore, useProgress } from "@/lib/progress/progress";

type Res = { wpm: number; raw: number; acc: number; ok: number; bad: number; series: number[] };

export default function TestRunner() {
  const [lang, setLang] = useState<Lang>("uz");
  const [dur, setDur] = useState(30);
  const [mode, setMode] = useState<TestMode>("words");
  const [text, setText] = useState("");
  const [res, setRes] = useState<Res | null>(null);
  const series = useRef<number[]>([]);
  const live = useRef({ okChars: 0, ms: 0 });
  const prog = useProgress();
  const bestKey = `test:${dur}`;

  const regen = useCallback(() => setText(makeTestText(lang, mode)), [lang, mode]);
  useEffect(() => regen(), [regen]);

  const t = useTyper(text, {
    strict: false,
    active: !res && !!text,
    onFinish: (r) => {
      const ms = Math.min(r.ms, dur * 1000);
      const wpm = calcWpm(r.okChars, ms);
      saveScore(bestKey, Math.round(wpm));
      setRes({ wpm, raw: calcWpm(r.ok + r.bad, ms), acc: calcAcc(r.ok, r.bad), ok: r.ok, bad: r.bad, series: [...series.current] });
    },
  });
  live.current = { okChars: t.okChars, ms: t.ms };

  useEffect(() => {
    if (!t.started || t.done) return;
    series.current = [];
    const id = setInterval(() => {
      const { okChars, ms } = live.current;
      series.current.push(calcWpm(okChars, ms));
      if (ms >= dur * 1000) t.finish();
    }, 1000);
    const fast = setInterval(() => {
      if (live.current.ms >= dur * 1000) t.finish();
    }, 100);
    return () => {
      clearInterval(id);
      clearInterval(fast);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t.started, t.done, dur]);

  const restart = () => {
    setRes(null);
    series.current = [];
    regen();
    t.reset();
  };

  const left = Math.max(0, dur - Math.floor(t.ms / 1000));
  const rank = res ? rankFor(res.wpm) : null;
  const best = prog.scores[bestKey];

  const chart = (s: number[]) => {
    if (s.length < 2) return null;
    const max = Math.max(10, ...s) * 1.15;
    const pts = s.map((v, i) => `${20 + (i / (s.length - 1)) * 440},${130 - (v / max) * 110}`).join(" ");
    return (
      <svg viewBox="0 0 480 150" className="viz" style={{ marginTop: 12 }}>
        <line x1="20" y1="130" x2="460" y2="130" className="sl" />
        <polyline points={pts} className="nofill sa" strokeWidth="3" strokeLinejoin="round" />
        <text x="20" y="144" className="vs">0s</text>
        <text x="460" y="144" textAnchor="end" className="vs">{s.length}s</text>
        <text x="24" y="16" className="vs">{Math.round(max)} WPM</text>
      </svg>
    );
  };

  return (
    <div>
      <div className="row" style={{ gap: 20 }}>
        <div className="chips" style={{ margin: 0 }}>
          {[15, 30, 60, 120].map((d) => (
            <button key={d} className={`chip${dur === d ? " on" : ""}`} onClick={() => { setDur(d); restart(); }}>{d} soniya</button>
          ))}
        </div>
        <div className="chips" style={{ margin: 0 }}>
          {([["words", "So'zlar"], ["sentences", "Jumlalar"], ["mixed", "Aralash (Aa 1 .)"]] as [TestMode, string][]).map(([m, l]) => (
            <button key={m} className={`chip${mode === m ? " on" : ""}`} onClick={() => { setMode(m); setRes(null); }}>{l}</button>
          ))}
        </div>
        <div className="chips" style={{ margin: 0 }}>
          {(["uz", "en"] as Lang[]).map((l) => (
            <button key={l} className={`chip${lang === l ? " on" : ""}`} onClick={() => { setLang(l); setRes(null); }}>{l === "uz" ? "O'zbek" : "English"}</button>
          ))}
        </div>
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".9rem" }}>
        {best ? `${dur} soniyalik eng yaxshi natijangiz: ${best} WPM. ` : ""}Xatolarni Backspace bilan to'g'rilash mumkin.
      </p>

      {!res ? (
        <>
          <Stats
            items={[
              { label: "Qolgan vaqt", value: t.started ? `${left}s` : `${dur}s` },
              { label: "WPM", value: t.started ? Math.round(calcWpm(t.okChars, t.ms)) : 0 },
              { label: "Aniqlik", value: `${calcAcc(t.ok, t.bad)}%` },
            ]}
          />
          <div style={{ marginTop: 14 }}>
            <TextView text={text} pos={t.pos} states={t.states} pend={t.pend} flash={t.last && !t.last.good ? t.last.n : 0} height={132} />
          </div>
          {!t.started && <p style={{ textAlign: "center", color: "var(--a)", fontWeight: 700 }}>⌨️ Boshlash uchun yozishni boshlang</p>}
          <div className="ctrls"><button className="btn" onClick={restart}>↺ Yangi matn</button></div>
        </>
      ) : (
        <div className="quiz" style={{ maxWidth: "none", textAlign: "center", marginTop: 14 }}>
          <div style={{ fontSize: "3rem" }}>{rank!.emoji}</div>
          <h2 style={{ margin: "4px 0" }}>{Math.round(res.wpm)} WPM · {rank!.name}</h2>
          <p style={{ color: "var(--muted)" }}>{rank!.note}</p>
          <div className="tstats" style={{ justifyContent: "center" }}>
            <div><b>{Math.round(res.wpm)}</b><small>WPM</small></div>
            <div><b>{Math.round(res.raw)}</b><small>Xom tezlik</small></div>
            <div><b>{res.acc}%</b><small>Aniqlik</small></div>
            <div><b>{res.ok}/{res.bad}</b><small>To'g'ri / xato</small></div>
          </div>
          {chart(res.series)}
          <div className="ctrls" style={{ justifyContent: "center" }}>
            <button className="btn pri" onClick={restart}>↺ Yana</button>
          </div>
        </div>
      )}

      <h3 style={{ marginTop: 24 }}>Darajalar (WPM)</h3>
      <div className="specs">
        {ranks.map((r) => (
          <div className="spec" key={r.name}>
            <small>{r.emoji} {r.min}+ WPM</small>
            <b>{r.name}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
