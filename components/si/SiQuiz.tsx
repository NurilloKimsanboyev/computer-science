"use client";
import { useEffect, useRef, useState } from "react";
import { inline } from "@/components/ai/Markdownish";
import type { PlannedQ } from "@/lib/si/engine";

export type QuizResult = { correct: number; total: number; missed: string[]; sure: number; sureRight: number; bossWin?: boolean };

/**
 * Bitta-bitta savol: javob → ishonch darajasi (metakognitsiya) → darhol izoh (feedback).
 * Boss rejimida: bossning \"jon\"i va o'quvchining 3 ta yuragi bor.
 */
export default function SiQuiz({ qs, onDone, hints, boss }: { qs: PlannedQ[]; onDone: (r: QuizResult) => void; hints?: boolean; boss?: { name: string; icon: string } }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [res, setRes] = useState<null | { ok: boolean; sure: boolean }>(null);
  const [showHint, setShowHint] = useState(false);
  const [combo, setCombo] = useState(0);
  const [hearts, setHearts] = useState(3);
  const acc = useRef<QuizResult>({ correct: 0, total: qs.length, missed: [], sure: 0, sureRight: 0 });
  const top = useRef<HTMLDivElement>(null);
  const q = qs[i];

  useEffect(() => {
    top.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [i]);

  if (!q) return null;
  const submit = (sure: boolean) => {
    if (pick === null) return;
    const ok = pick === q.answer;
    const a = acc.current;
    if (ok) a.correct++;
    else if (!q.review) a.missed.push(q.q);
    if (sure) {
      a.sure++;
      if (ok) a.sureRight++;
    }
    setCombo((c) => (ok ? c + 1 : 0));
    if (boss && !ok) setHearts((h) => h - 1);
    setRes({ ok, sure });
  };
  const next = () => {
    const lost = boss && hearts <= 0;
    if (i + 1 >= qs.length || lost) {
      const r = { ...acc.current };
      if (lost) r.total = qs.length;
      if (boss) r.bossWin = !lost && r.correct / r.total >= 0.7;
      onDone(r);
      return;
    }
    setI(i + 1);
    setPick(null);
    setRes(null);
    setShowHint(false);
  };
  const bossHp = boss ? Math.max(0, 100 - Math.round((acc.current.correct / qs.length) * 100)) : 0;

  return (
    <div className="si-quiz" ref={top}>
      <div className="si-qtop">
        <div className="si-qprog"><i style={{ width: `${((i + (res ? 1 : 0)) / qs.length) * 100}%` }} /></div>
        <span className="si-mute">{i + 1}/{qs.length}</span>
        {combo >= 2 && <span className="si-combo">🔥 x{combo}</span>}
      </div>
      {boss && (
        <div className="si-boss">
          <span className="si-boss-ic" data-hit={res?.ok ? "1" : undefined} key={`${i}-${res?.ok}`}>{boss.icon}</span>
          <div className="si-boss-hp"><b>{boss.name}</b><div className="si-meter"><i style={{ width: `${bossHp}%`, background: "#ef4444" }} /></div></div>
          <span className="si-hearts" aria-label={`${hearts} ta yurak`}>{"❤️".repeat(Math.max(0, hearts))}{"🖤".repeat(3 - Math.max(0, hearts))}</span>
        </div>
      )}
      {q.review && <div className="si-review">🔁 Takrorlash: «{q.review}» darsidan</div>}
      <h3 className="si-q">{inline(q.q, "q")}</h3>
      <div className="si-opts">
        {q.options.map((o, j) => {
          const cls = res ? (j === q.answer ? " right" : j === pick ? " wrong" : " dim") : j === pick ? " picked" : "";
          return (
            <button key={j} className={`si-opt${cls}`} disabled={!!res} onClick={() => setPick(j)}>
              <span className="si-optl">{String.fromCharCode(65 + j)}</span> {inline(o, `o${j}`)}
            </button>
          );
        })}
      </div>
      {!res && q.hint && (hints || showHint ? <div className="si-hint">💡 {q.hint}</div> : <button className="btn ghost si-hintbtn" onClick={() => setShowHint(true)}>💡 Maslahat</button>)}
      {!res ? (
        <div className="si-conf">
          <span className="si-mute">{pick === null ? "Javobni tanlang" : "Qanchalik ishonchingiz komil?"}</span>
          <button className="btn primary" disabled={pick === null} onClick={() => submit(true)}>✅ Aniq bilaman</button>
          <button className="btn" disabled={pick === null} onClick={() => submit(false)}>🤔 Taxmin qilyapman</button>
        </div>
      ) : (
        <div className={`si-fb ${res.ok ? "ok" : "bad"}`}>
          <b>{res.ok ? (combo >= 3 ? "Ajoyib seriya! " : "To'g'ri! ") : "Xato. "}</b>
          {inline(q.why, "w")}
          {!res.ok && res.sure && <div className="si-meta">🎯 Ishonchingiz komil edi, lekin javob xato — bu «yashirin bo'shliq». Aynan shunday joylarni qayta ko'rib chiqish eng foydali.</div>}
          {res.ok && !res.sure && <div className="si-meta">👍 Taxmin to'g'ri chiqdi — izohni o'qib, bilimni mustahkamlang.</div>}
          <div><button className="btn primary" onClick={next} autoFocus>{i + 1 >= qs.length || (boss && hearts <= 0) ? "Natijani ko'rish →" : "Keyingi savol →"}</button></div>
        </div>
      )}
    </div>
  );
}
