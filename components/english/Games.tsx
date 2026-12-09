"use client";
// Lug'at o'yinlari: juftlash, gap tuzish, eshitib yozish, 60 soniyalik tezkor raund.
// Hammasi tizimning o'z ma'lumotidan ishlaydi — AI kerak emas.
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_WORDS, POS_UZ } from "@/lib/english/vocab";
import { ICON, POS_COLOR } from "@/lib/english/vocab/icons";
import { pick, shuffle } from "@/lib/english/gen";
import { sfx, speak } from "@/lib/english/game";
import { normAns } from "@/lib/english/q";
import type { Word } from "@/lib/english/types";
import { Combo, Sentence } from "./Fx";

type Hit = (ok: boolean) => void;
type Props = { words: Word[]; hit: Hit; combo: number; onAgain: () => void; onEnd?: (score: number) => void };
export const iconOf = (w: Word) => ICON[w.w];

function End({ title, big, sub, onAgain }: { title: string; big: string; sub: string; onAgain: () => void }) {
  useEffect(() => sfx("win"), []);
  return (
    <div className="eg-end">
      <div className="eg-end-big">{big}</div>
      <h3>{title}</h3>
      <p>{sub}</p>
      <button className="btn pri" onClick={onAgain}>↻ Yana o&apos;ynash</button>
    </div>
  );
}

/* ───────── 1. Juftlash ───────── */
export function Match({ words, hit, combo, onAgain }: Props) {
  const [{ round, L, R }] = useState(() => { const round = pick(words, Math.min(6, words.length)); return { round, L: shuffle(round), R: shuffle(round) }; });
  const [sel, setSel] = useState<{ s: "l" | "r"; w: string } | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);
  const t0 = useRef(Date.now());
  const [sec, setSec] = useState(0);
  const finished = done.length === round.length;
  useEffect(() => {
    if (finished) return;
    const i = setInterval(() => setSec(Math.floor((Date.now() - t0.current) / 1000)), 250);
    return () => clearInterval(i);
  }, [finished]);
  const tap = (s: "l" | "r", w: string) => {
    if (done.includes(w)) return;
    if (!sel || sel.s === s) { setSel({ s, w }); if (s === "l") speak(w, { rate: 0.9 }); return; }
    if (sel.w === w) { setDone((d) => [...d, w]); hit(true); }
    else { setBad([`${sel.s}:${sel.w}`, `${s}:${w}`]); setMiss((m) => m + 1); hit(false); setTimeout(() => setBad([]), 500); }
    setSel(null);
  };
  if (finished) return <End title="Hammasi juftlandi!" big={`⏱ ${sec} s`} sub={miss === 0 ? "Birorta ham xatosiz — a'lo!" : `${miss} ta xato. Yana bir bor urinib, vaqtni qisqartiring.`} onAgain={onAgain} />;
  const cls = (s: "l" | "r", w: string) => ["eg-tile", done.includes(w) && "gone", sel?.s === s && sel.w === w && "on", bad.includes(`${s}:${w}`) && "bad"].filter(Boolean).join(" ");
  return (
    <div className="eg">
      <div className="eg-h"><span>So&apos;zni ma&apos;nosi bilan juftlang</span><span><Combo n={combo} /> ⏱ {sec} s · {done.length}/{round.length}</span></div>
      <div className="eg-match">
        <div>{L.map((w) => <button key={w.w} type="button" className={cls("l", w.w)} onClick={() => tap("l", w.w)} data-no-translit><i>{iconOf(w) ?? "🔤"}</i>{w.w}</button>)}</div>
        <div>{R.map((w) => <button key={w.w} type="button" className={cls("r", w.w)} onClick={() => tap("r", w.w)}>{w.uz}</button>)}</div>
      </div>
    </div>
  );
}

/* ───────── 2. Gap tuzish ───────── */
const toks = (s: string) => s.split(/\s+/).filter(Boolean);
export function Build({ words, hit, combo, onAgain }: Props) {
  const [list] = useState(() => pick(words.filter((w) => { const n = toks(w.ex).length; return n >= 3 && n <= 12; }), 5));
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<number[]>([]);
  const [state, setState] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  const w = list[i];
  const t = useMemo(() => (w ? toks(w.ex) : []), [w]);
  const pool = useMemo(() => { let s = shuffle(t.map((_, k) => k)); if (t.length > 1 && s.every((x, k) => x === k)) s = [...s.slice(1), s[0]]; return s; }, [t]);
  if (!w) return <End title="Gap tuzish tugadi" big={`${score}/${list.length}`} sub="To'g'ri tuzilgan gaplar soni." onAgain={onAgain} />;
  const put = (k: number) => {
    if (state !== null) return;
    const next = [...ans, k];
    setAns(next);
    if (next.length === t.length) {
      const ok = next.map((x) => t[x]).join(" ") === t.join(" ");
      setState(ok);
      hit(ok);
      if (ok) setScore((s) => s + 1);
    }
  };
  const go = () => { setI(i + 1); setAns([]); setState(null); };
  return (
    <div className="eg">
      <div className="eg-h"><span>So&apos;zlarni bosib gapni tuzing</span><span><Combo n={combo} /> {i + 1}/{list.length}</span></div>
      <div className="eg-hint"><span className="eg-ic">{iconOf(w) ?? "🔤"}</span> <b data-no-translit>{w.w}</b> — {w.uz}<button type="button" className="en-play" onClick={() => speak(w.ex, { rate: 0.85 })} title="Gapni tinglash">🔊</button></div>
      <div className={`eg-line${state === true ? " ok" : state === false ? " no" : ""}`} data-no-translit>
        {ans.length === 0 && <span className="muted">…</span>}
        {ans.map((k, j) => <button key={j} type="button" className="eg-chip" onClick={() => state === null && setAns(ans.filter((_, x) => x !== j))}>{t[k]}</button>)}
      </div>
      <div className="eg-pool" data-no-translit>
        {pool.map((k) => <button key={k} type="button" className="eg-chip" disabled={ans.includes(k)} onClick={() => put(k)}>{t[k]}</button>)}
      </div>
      {state !== null && (
        <div className={`eq-why ${state ? "ok" : "no"}`}>
          <b>{state ? "✓ To'g'ri!" : "✗ Tartib boshqacha. To'g'ri gap:"}</b> <Sentence text={w.ex} target={w.w} />
        </div>
      )}
      <div className="el-act">
        {state === null ? <button className="btn" onClick={() => setAns([])} disabled={!ans.length}>Tozalash</button> : <button className="btn pri" onClick={go} autoFocus>{i < list.length - 1 ? "Keyingisi →" : "Natija"}</button>}
      </div>
    </div>
  );
}

/* ───────── 3. Eshitib yozish ───────── */
export function Listen({ words, hit, combo, onAgain }: Props) {
  const [list] = useState(() => pick(words, Math.min(8, words.length)));
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [state, setState] = useState<null | boolean>(null);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState(0);
  const w = list[i];
  useEffect(() => { if (w) { const t = setTimeout(() => speak(w.w, { rate: 0.8 }), 250); return () => clearTimeout(t); } }, [w]);
  if (!w) return <End title="Eshitib yozish tugadi" big={`${score}/${list.length}`} sub="Quloq bilan tanish — so'zni to'g'ri talaffuz qilishning yarmi." onAgain={onAgain} />;
  const check = () => { const ok = normAns(val) === normAns(w.w); setState(ok); hit(ok); if (ok) setScore((s) => s + 1); };
  const go = () => { setI(i + 1); setVal(""); setState(null); setHint(false); };
  return (
    <div className="eg">
      <div className="eg-h"><span>Eshiting va yozing</span><span><Combo n={combo} /> {i + 1}/{list.length}</span></div>
      <div className="eg-listen">
        <button type="button" className="eg-big-play" onClick={() => speak(w.w, { rate: 0.8 })} aria-label="Tinglash">🔊</button>
        <button type="button" className="btn" onClick={() => speak(w.w, { rate: 0.5 })}>🐢 Sekin</button>
        {!hint && state === null && <button type="button" className="btn" onClick={() => setHint(true)}>💡 Yordam</button>}
      </div>
      {hint && state === null && <p className="eg-hint">{w.uz} · {w.w.length} harf · «{w.w[0]}…»</p>}
      <input className={`eq-in${state === null ? "" : state ? " right" : " wrong"}`} value={val} readOnly={state !== null} autoFocus spellCheck={false} autoCapitalize="off" autoComplete="off" data-no-translit placeholder="Eshitgan so'zingiz…"
        onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { if (state === null && val.trim()) check(); else if (state !== null) go(); } }} />
      {state !== null && (
        <div className={`eq-why ${state ? "ok" : "no"}`}>
          <b>{state ? "✓ To'g'ri" : "✗ To'g'risi:"}</b> <span className="eg-ic">{iconOf(w) ?? ""}</span> <b data-no-translit>{w.w}</b> — {w.uz}
          <div><Sentence text={w.ex} target={w.w} /></div>
        </div>
      )}
      <div className="el-act">
        {state === null ? <button className="btn pri" disabled={!val.trim()} onClick={check}>Tekshirish</button> : <button className="btn pri" onClick={go}>{i < list.length - 1 ? "Keyingisi →" : "Natija"}</button>}
      </div>
    </div>
  );
}

/* ───────── 4. 60 soniya ───────── */
const SPEED_SEC = 60;
function speedQ(pool: Word[], last?: string) {
  const w = pick(pool.filter((x) => x.w !== last), 1)[0] ?? pool[0];
  const rev = Math.random() < 0.4;
  const others = pick(ALL_WORDS.filter((x) => x.w !== w.w && x.uz !== w.uz && x.pos === w.pos), 3);
  const opts = shuffle([w, ...others]);
  return { w, rev, opts };
}
export function Speed({ words, hit, combo, onAgain, onEnd }: Props) {
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(SPEED_SEC);
  const [q, setQ] = useState(() => speedQ(words));
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const reported = useRef(false);
  useEffect(() => {
    if (!started || left <= 0) return;
    const t = setTimeout(() => { setLeft((l) => l - 1); if (left <= 6) sfx("tick"); }, 1000);
    return () => clearTimeout(t);
  }, [started, left]);
  useEffect(() => { if (left <= 0 && !reported.current) { reported.current = true; onEnd?.(score); } }, [left, score, onEnd]);
  if (!started) return (
    <div className="eg eg-start">
      <div className="eg-end-big">⚡ 60</div>
      <p>60 soniyada iloji boricha ko&apos;p to&apos;g&apos;ri javob bering. Har ketma-ket to&apos;g&apos;ri javob kombo bonusini oshiradi.</p>
      <button className="btn pri big" onClick={() => setStarted(true)}>Boshlash</button>
    </div>
  );
  if (left <= 0) return <End title="Vaqt tugadi!" big={`${score} ✓`} sub={`${miss} ta xato. Rekordingizni yangilashga harakat qiling.`} onAgain={onAgain} />;
  const answer = (o: Word) => {
    const ok = o.w === q.w.w;
    hit(ok);
    if (ok) setScore((s) => s + 1); else setMiss((m) => m + 1);
    setFlash(ok ? "ok" : "no");
    setTimeout(() => { setFlash(null); setQ(speedQ(words, q.w.w)); }, ok ? 180 : 650);
  };
  return (
    <div className={`eg eg-speed${flash ? " " + flash : ""}`}>
      <div className="eg-h"><span className="eg-timer"><i style={{ width: `${(left / SPEED_SEC) * 100}%` }} /></span><span><Combo n={combo} /> ⏱ {left} · ✓ {score}</span></div>
      <div className="eg-q" data-no-translit={!q.rev || undefined}>
        {q.rev ? <>{q.w.uz} <small>({POS_UZ[q.w.pos] ?? q.w.pos})</small></> : <><span className="eg-ic">{iconOf(q.w) ?? ""}</span> {q.w.w}</>}
      </div>
      <div className="eg-opts">
        {q.opts.map((o) => (
          <button key={o.w + o.pos} type="button" disabled={!!flash} className={`eq-o${flash && o.w === q.w.w ? " right" : ""}`} onClick={() => answer(o)} data-no-translit={q.rev || undefined}>
            {q.rev ? o.w : o.uz}
          </button>
        ))}
      </div>
    </div>
  );
}

/** So'z turkumi rangi */
export const posColor = (pos: string) => POS_COLOR[pos] ?? "#64748b";
