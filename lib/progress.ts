"use client";
import { useSyncExternalStore } from "react";

export type Progress = {
  visited: string[];
  quiz: Record<string, { best: number; total: number }>;
  typing: Record<string, { stars: number; wpm: number; acc: number }>;
  scores: Record<string, number>;
};

const KEY = "kompyuter-progress-v1";
const EMPTY: Progress = { visited: [], quiz: {}, typing: {}, scores: {} };
let cur: Progress = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const s = localStorage.getItem(KEY);
    if (s) cur = { ...EMPTY, ...JSON.parse(s) };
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

export function markVisited(id: string) {
  load();
  if (!cur.visited.includes(id)) save({ ...cur, visited: [...cur.visited, id] });
}

export function saveQuiz(id: string, score: number, total: number) {
  load();
  const o = cur.quiz[id];
  if (!o || score / total > o.best / o.total) save({ ...cur, quiz: { ...cur.quiz, [id]: { best: score, total } } });
}

export function resetProgress() {
  load();
  save({ visited: [], quiz: {}, typing: {}, scores: {} });
}

export function saveTyping(id: string, r: { stars: number; wpm: number; acc: number }) {
  load();
  const o = cur.typing[id];
  const best = !o ? r : { stars: Math.max(o.stars, r.stars), wpm: Math.max(o.wpm, r.wpm), acc: Math.max(o.acc, r.acc) };
  save({ ...cur, typing: { ...cur.typing, [id]: best } });
}

export function saveScore(id: string, score: number) {
  load();
  if (score > (cur.scores[id] ?? 0)) save({ ...cur, scores: { ...cur.scores, [id]: score } });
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
