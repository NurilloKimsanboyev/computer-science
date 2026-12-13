"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { judgeKey, NEW_COMBO } from "@/lib/content/lessons/typing";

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
  // yangi alifbo harfi ikki tugma bilan yozilayotgan bo'lsa (s → h = ş), birinchi tugma shu yerda turadi
  const [pend, setPend] = useState("");
  const startRef = useRef(0);
  const endRef = useRef(0);
  const live = useRef({ pos: 0, ok: 0, bad: 0, states: [] as CharState[], done: false, text, pend: "" });
  const cb = useRef(onFinish);
  cb.current = onFinish;

  const reset = useCallback(() => {
    live.current = { pos: 0, ok: 0, bad: 0, states: [], done: false, text: live.current.text, pend: "" };
    setPend("");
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
        if (L.pend) { L.pend = ""; setPend(""); return; }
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
      // Yangi harflar: ş = s+h, ç = c+h, ö = o+', ğ = g+', ʼ = ' (klaviaturada alohida tugma bo'lmasa)
      const verdict = judgeKey(expected, L.pend, e.key);
      if (verdict === "wait") {
        L.pend = e.key;
        setPend(e.key);
        setLast({ key: e.key, good: true, n: Math.random() });
        return;
      }
      const good = verdict === "ok";
      if (L.pend) {
        L.pend = "";
        setPend("");
      }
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
  // klaviatura ko'rsatmasi uchun keyingi tugma (ikki tugmali harfning ikkinchi qismi ham)
  const exp = text[pos];
  const combo = pend && exp && NEW_COMBO[exp] ? NEW_COMBO[exp].find((c) => c[0] === pend) : undefined;
  const next = combo ? combo[1] : exp;
  return { pos, states, ok, bad, started, done, ms, last, reset, finish, pend, next, okChars: states.filter((s) => s === "o").length };
}
