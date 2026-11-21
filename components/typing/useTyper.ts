"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type CharState = "" | "o" | "x";

export type TyperResult = { ok: number; bad: number; ms: number; okChars: number };

export function useTyper(text: string, opts: { strict?: boolean; active?: boolean; onFinish?: (r: TyperResult) => void } = {}) {
  const { strict = true, active = true, onFinish } = opts;
  const [pos, setPos] = useState(0);
  const [states, setStates] = useState<CharState[]>([]);
  const [ok, setOk] = useState(0);
  const [bad, setBad] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [now, setNow] = useState(0);
  const [last, setLast] = useState<{ key: string; good: boolean; n: number } | null>(null);
  const startRef = useRef(0);
  const endRef = useRef(0);
  const live = useRef({ pos: 0, ok: 0, bad: 0, states: [] as CharState[], done: false, text });
  const cb = useRef(onFinish);
  cb.current = onFinish;

  const reset = useCallback(() => {
    live.current = { pos: 0, ok: 0, bad: 0, states: [], done: false, text: live.current.text };
    startRef.current = 0;
    endRef.current = 0;
    setPos(0);
    setStates([]);
    setOk(0);
    setBad(0);
    setStarted(false);
    setDone(false);
    setNow(0);
    setLast(null);
  }, []);

  useEffect(() => {
    live.current.text = text;
    reset();
  }, [text, reset]);

  const finish = useCallback(() => {
    const L = live.current;
    if (L.done) return;
    L.done = true;
    endRef.current = performance.now();
    setDone(true);
    setNow(endRef.current);
    const ms = startRef.current ? endRef.current - startRef.current : 0;
    cb.current?.({ ok: L.ok, bad: L.bad, ms, okChars: L.states.filter((s) => s === "o").length });
  }, []);

  useEffect(() => {
    if (!active || done) return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input,textarea,select,[contenteditable='true']")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const L = live.current;
      if (L.done) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        if (!strict && L.pos > 0) {
          L.pos -= 1;
          L.states = L.states.slice(0, L.pos);
          setPos(L.pos);
          setStates(L.states);
        }
        return;
      }
      if (e.key.length !== 1) return;
      e.preventDefault();
      if (!startRef.current) {
        startRef.current = performance.now();
        setStarted(true);
      }
      const expected = L.text[L.pos];
      const good = e.key === expected;
      setLast({ key: e.key, good, n: Math.random() });
      if (good) {
        L.ok += 1;
        L.states = [...L.states, "o"];
        L.pos += 1;
      } else {
        L.bad += 1;
        if (!strict) {
          L.states = [...L.states, "x"];
          L.pos += 1;
        }
      }
      setOk(L.ok);
      setBad(L.bad);
      setPos(L.pos);
      setStates(L.states);
      if (L.pos >= L.text.length) finish();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, done, strict, finish]);

  useEffect(() => {
    if (!started || done) return;
    const id = setInterval(() => setNow(performance.now()), 200);
    return () => clearInterval(id);
  }, [started, done]);

  const ms = !started ? 0 : (done ? endRef.current : now || performance.now()) - startRef.current;
  return { pos, states, ok, bad, started, done, ms, last, reset, finish, okChars: states.filter((s) => s === "o").length };
}
