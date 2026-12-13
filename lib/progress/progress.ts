"use client";
import { useSyncExternalStore } from "react";
import { dayKey, trimDays, type Progress } from "./progressMerge";
export type { Progress };

const KEY = "kompyuter-progress-v1";
const EMPTY: Progress = { visited: [], quiz: {}, typing: {}, scores: {}, days: {}, mastery: {} };
let cur: Progress = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const s = localStorage.getItem(KEY);
    if (s) { const j = JSON.parse(s); cur = { ...EMPTY, ...j, days: j.days && typeof j.days === "object" ? j.days : {}, mastery: j.mastery && typeof j.mastery === "object" ? j.mastery : {} }; }
  } catch {}
}

function save(p: Progress) {
  cur = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      cur = EMPTY;
      load();
      f();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return cur;
    },
    () => EMPTY,
  );
}

/** Bugungi faollikni +1 qiladi (streak va kunlik maqsad uchun) */
const withDay = (p: Progress): Progress => {
  const k = dayKey();
  return { ...p, days: trimDays({ ...(p.days ?? {}), [k]: ((p.days ?? {})[k] ?? 0) + 1 }) };
};

export function markVisited(id: string) {
  load();
  if (!cur.visited.includes(id)) save(withDay({ ...cur, visited: [...cur.visited, id] }));
}

export function saveQuiz(id: string, score: number, total: number) {
  load();
  const o = cur.quiz[id];
  const next = !o || score / total > o.best / o.total ? { ...cur, quiz: { ...cur.quiz, [id]: { best: score, total } } } : cur;
  save(withDay(next));
}

export function resetProgress() {
  load();
  save({ visited: [], quiz: {}, typing: {}, scores: {}, days: {}, mastery: {} });
}

export function saveTyping(id: string, r: { stars: number; wpm: number; acc: number }) {
  load();
  const o = cur.typing[id];
  const best = !o ? r : { stars: Math.max(o.stars, r.stars), wpm: Math.max(o.wpm, r.wpm), acc: Math.max(o.acc, r.acc) };
  save(withDay({ ...cur, typing: { ...cur.typing, [id]: best } }));
}

export function saveScore(id: string, score: number) {
  load();
  // har bir o'ynalgan o'yin — faollik; rekord bo'lsa ball ham yangilanadi
  save(withDay(score > (cur.scores[id] ?? 0) ? { ...cur, scores: { ...cur.scores, [id]: score } } : cur));
}

/* ───── Serverga sinxronlash uchun (lib/sync.ts ishlatadi) ───── */

export function getProgress(): Progress {
  load();
  return cur;
}

/** Butun progressni almashtiradi (merge natijasini yozish uchun). */
export function replaceProgress(p: Progress) {
  load();
  save(p);
}

/** Progress o'zgarganda chaqiriladi. */
export function subscribeProgress(f: () => void) {
  return subscribe(f);
}

/** Dars tekshiruvi natijasi (serverdan kelgan yoki mehmon uchun — faqat test) */
export function saveMastery(key: string, m: import("./progressMerge").Mastery) {
  load();
  save(withDay({ ...cur, mastery: { ...(cur.mastery ?? {}), [key]: m } }));
}
