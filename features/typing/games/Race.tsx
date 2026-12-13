"use client";
import { useEffect, useRef, useState } from "react";
import TextView from "@/features/typing/TextView";
import Stats from "@/features/typing/Stats";
import { useTyper } from "@/features/typing/useTyper";
import { calcAcc, calcWpm, makeText, typingLessons } from "@/lib/content/lessons/typing";
import type { Lang } from "@/lib/content/lessons/typingText";
import { saveScore, useProgress } from "@/lib/progress/progress";

const DIFF = {
  oson: { label: "Oson", bots: [18, 25, 32] },
  orta: { label: "O'rta", bots: [30, 42, 52] },
  qiyin: { label: "Qiyin", bots: [50, 65, 82] },
} as const;
type D = keyof typeof DIFF;
const BOTS = [
  { name: "Ali", emoji: "🚙" },
  { name: "Vali", emoji: "🚕" },
  { name: "Sara", emoji: "🚓" },
];

export default function Race() {
  const [lang, setLang] = useState<Lang>("uz");
  const [diff, setDiff] = useState<D>("oson");
  const [phase, setPhase] = useState<"menu" | "count" | "go" | "done">("menu");
  const [count, setCount] = useState(3);
  const [text, setText] = useState("");
  const [, setTick] = useState(0);
  const [res, setRes] = useState<null | { rank: number; wpm: number; acc: number }>(null);
  const goAt = useRef(0);
  const fin = useRef<Record<number, number>>({});
  const prog = useProgress();
  const len = text.length;

  const t = useTyper(text, {
    strict: true,
    active: phase === "go",
    onFinish: (r) => {
      const el = performance.now() - goAt.current;
      const rank = 1 + Object.keys(fin.current).length;
      const wpm = calcWpm(len, el);
      saveScore("race", Math.round(wpm));
      setRes({ rank, wpm, acc: calcAcc(r.ok, r.bad) });
      setPhase("done");
    },
  });

  const botProgress = (i: number) => {
    const el = (performance.now() - goAt.current) / 1000;
    if (phase !== "go" && phase !== "done") return 0;
    const wpm = DIFF[diff].bots[i];
    const cps = (wpm * 5) / 60;
    const p = (cps * el * (1 + 0.1 * Math.sin(el * 0.8 + i * 2))) / Math.max(len, 1);
    return Math.min(1, p);
  };

  const start = () => {
    const base = typingLessons.find((l) => l.id === "sentences")!;
    setText(makeText({ ...base, len: 170 }, lang));
    fin.current = {};
    setRes(null);
    setCount(3);
    setPhase("count");
  };

  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      goAt.current = performance.now();
      setPhase("go");
      return;
    }
    const id = setTimeout(() => setCount((c) => c - 1), 800);
    return () => clearTimeout(id);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== "go") return;
    const id = setInterval(() => {
      BOTS.forEach((_, i) => {
        if (fin.current[i] === undefined && botProgress(i) >= 1) fin.current[i] = performance.now();
      });
      setTick((x) => x + 1);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const me = len ? t.pos / len : 0;
  const lanes = [
    { name: "Siz", emoji: "🏎️", p: me, you: true },
    ...BOTS.map((b, i) => ({ name: b.name, emoji: b.emoji, p: botProgress(i), you: false })),
  ];
  const best = prog.scores["race"] ?? 0;

  return (
    <div>
      {phase === "menu" && (
        <div className="panel" style={{ textAlign: "center" }}>
          <h2 style={{ marginTop: 0 }}>Typing poygasi</h2>
          <p style={{ color: "var(--muted)" }}>Matnni qancha tez yozsangiz, mashinangiz shuncha oldinga yuradi. Botlardan oldin marraga yeting!</p>
          <div className="chips" style={{ justifyContent: "center" }}>
            {(Object.keys(DIFF) as D[]).map((d) => (
              <button key={d} className={`chip${diff === d ? " on" : ""}`} onClick={() => setDiff(d)}>{DIFF[d].label} ({DIFF[d].bots.join("/")} WPM)</button>
            ))}
          </div>
          <div className="chips" style={{ justifyContent: "center" }}>
            {(["uz", "en"] as Lang[]).map((l) => (
              <button key={l} className={`chip${lang === l ? " on" : ""}`} onClick={() => setLang(l)}>{l === "uz" ? "O'zbek" : "English"}</button>
            ))}
          </div>
          <button className="btn pri" onClick={start}>▶ Poygani boshlash</button>
          {best > 0 && <p style={{ color: "var(--muted)" }}>Eng yaxshi tezligingiz: {best} WPM</p>}
        </div>
      )}

      {phase !== "menu" && (
        <>
          <div className="track">
            {lanes.map((l) => (
              <div key={l.name} className={`lane${l.you ? " you" : ""}`}>
                <span className="lname">{l.name}</span>
                <div className="road">
                  <span className="car" style={{ left: `calc(${l.p * 100}% - ${l.p * 34}px)` }}>{l.emoji}</span>
                  <span className="flag">🏁</span>
                </div>
              </div>
            ))}
          </div>
          {phase === "count" && <div className="countdown">{count > 0 ? count : "GO!"}</div>}
          {(phase === "go" || phase === "done") && (
            <>
              <Stats items={[{ label: "WPM", value: t.started ? Math.round(calcWpm(t.pos, t.ms)) : 0 }, { label: "Aniqlik", value: `${calcAcc(t.ok, t.bad)}%` }, { label: "Jarayon", value: `${Math.round(me * 100)}%` }]} />
              <div style={{ marginTop: 12 }}>
                <TextView text={text} pos={t.pos} states={t.states} pend={t.pend} flash={t.last && !t.last.good ? t.last.n : 0} height={110} />
              </div>
            </>
          )}
          {phase === "done" && res && (
            <div className="quiz" style={{ maxWidth: "none", textAlign: "center", marginTop: 14 }}>
              <div style={{ fontSize: "3rem" }}>{res.rank === 1 ? "🥇" : res.rank === 2 ? "🥈" : res.rank === 3 ? "🥉" : "🏁"}</div>
              <h2 style={{ margin: "4px 0" }}>{res.rank}-o'rin · {Math.round(res.wpm)} WPM</h2>
              <p style={{ color: "var(--muted)" }}>Aniqlik: {res.acc}%{res.rank === 1 ? " · G'alaba!" : " · Yana urinib ko'ring"}</p>
              <button className="btn pri" onClick={start}>↺ Yana poyga</button>
              <button className="btn" style={{ marginLeft: 8 }} onClick={() => setPhase("menu")}>Sozlamalar</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
