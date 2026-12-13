"use client";
// Umumiy interaktiv elementlar: toastlar, XP paneli, karaoke gap, ovozni o'chirish
import { useEffect, useRef, useState } from "react";
import { LEVEL_TITLE, XP, gain, levelOf, muted, setMuted, sfx, speak, streakOf, type Toast } from "@/lib/english/game";
import type { EnProgress } from "@/lib/english/types";

export function Toasts() {
  const [list, setList] = useState<(Toast & { id: number })[]>([]);
  useEffect(() => {
    let n = 0;
    const h = (e: Event) => {
      const t = { ...(e as CustomEvent<Toast>).detail, id: ++n + Date.now() };
      setList((l) => [...l.slice(-3), t]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), t.kind === "xp" ? 1200 : 3200);
    };
    window.addEventListener("en-toast", h);
    return () => window.removeEventListener("en-toast", h);
  }, []);
  return (
    <div className="en-toasts" aria-live="polite">
      {list.map((t) => <div key={t.id} className={`en-toast ${t.kind}`}>{t.text}</div>)}
    </div>
  );
}

export function XpBar({ p, compact }: { p: EnProgress; compact?: boolean }) {
  const l = levelOf(p.xp);
  const s = streakOf(p);
  const [m, setM] = useState(false);
  useEffect(() => setM(muted()), []);
  return (
    <div className={`en-xp${compact ? " compact" : ""}`}>
      <div className="en-xp-lv" title={LEVEL_TITLE(l.lv)}>
        <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15.5" className="bg" /><circle cx="18" cy="18" r="15.5" className="fg" strokeDasharray={`${l.pct} 100`} pathLength={100} /></svg>
        <b>{l.lv}</b>
      </div>
      <div className="en-xp-txt">
        <b>{LEVEL_TITLE(l.lv)}</b>
        <span>{l.into}/{l.need} XP · jami {p.xp}</span>
      </div>
      <div className={`en-streak${s.today ? " on" : ""}`} title={s.today ? "Bugun faol bo'ldingiz" : "Bugun hali mashq qilmadingiz"}>🔥 <b>{s.n}</b><span>kun</span></div>
      <button type="button" className="en-mute" onClick={() => { setMuted(!m); setM(!m); }} title={m ? "Ovozni yoqish" : "Ovozni o'chirish"}>{m ? "🔇" : "🔊"}</button>
    </div>
  );
}

/** Gapni o'qib berish: o'qilayotgan so'z yoritiladi, maqsadli so'z doim ajralib turadi */
export function Sentence({ text, target, className }: { text: string; target?: string; className?: string }) {
  const [cur, setCur] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const parts = useRef<{ t: string; start: number }[]>([]);
  const toks: { t: string; start: number }[] = [];
  let i = 0;
  for (const t of text.split(/(\s+)/)) { toks.push({ t, start: i }); i += t.length; }
  parts.current = toks;
  const tl = target?.toLowerCase();
  const isTarget = (t: string) => {
    if (!tl) return false;
    const w = t.toLowerCase().replace(/[^a-z']/g, "");
    return w === tl || (w.startsWith(tl) && w.length - tl.length <= 3) || (tl.length > 4 && w.startsWith(tl.slice(0, -1)) && w.length - tl.length <= 3);
  };
  const play = (rate = 0.85) => {
    setPlaying(true);
    speak(text, {
      rate,
      onWord: (ci) => setCur(parts.current.findIndex((p, k) => ci >= p.start && ci < (parts.current[k + 1]?.start ?? Infinity))),
      onEnd: () => { setPlaying(false); setCur(-1); },
    });
  };
  return (
    <span className={`en-sent${playing ? " playing" : ""}${className ? " " + className : ""}`} data-no-translit>
      <button type="button" className="en-play" onClick={() => play()} title="Gapni tinglash" aria-label="Gapni tinglash">{playing ? "◼" : "▶"}</button>
      <button type="button" className="en-play slow" onClick={() => play(0.6)} title="Sekin tinglash" aria-label="Sekin tinglash">🐢</button>
      <span className="en-sent-t">
        {toks.map((x, k) => (/^\s+$/.test(x.t) ? x.t : <span key={k} className={`${k === cur ? "hl" : ""}${isTarget(x.t) ? " tg" : ""}`}>{x.t}</span>))}
      </span>
    </span>
  );
}

/** Kombo hisoblagich: to'g'ri javob → XP (+kombo bonusi) va ovoz; xato → kombo nolga */
export function useCombo(update: (fn: (p: EnProgress) => EnProgress) => void) {
  const [combo, setCombo] = useState(0);
  const ref = useRef(0);
  const hit = (ok: boolean, base: number = XP.correct) => {
    if (ok) {
      ref.current++;
      sfx("ok");
      const c = ref.current;
      update((x) => { x.best.combo = Math.max(x.best.combo, c); return gain(x, base + Math.min(c - 1, 10) * XP.comboBonus); });
    } else {
      ref.current = 0;
      sfx("no");
    }
    setCombo(ref.current);
  };
  return { combo, hit };
}
export function Combo({ n }: { n: number }) {
  if (n < 2) return null;
  return <span key={n} className={`en-combo${n >= 10 ? " hot" : ""}`}>🔥 ×{n}</span>;
}
