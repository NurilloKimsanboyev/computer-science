"use client";
// SI kursi holati: brauzerda (localStorage) saqlanadi, tizimga kirgan o'quvchida server bilan sinxronlanadi.
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { dayKey, emptyProgress, mergeProgress, totalXp } from "@/lib/si/engine";
import type { LessonState, SiProgress } from "@/lib/si/types";

const KEY = "unibilim-si-v1";
let state: SiProgress = emptyProgress();
let loaded = false;
let online: "unknown" | "guest" | "student" = "unknown";
const subs = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;
let lastGain: { xp: number; at: number } | null = null;

function read(): SiProgress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const j = JSON.parse(raw);
      if (j && j.v === 1) return { ...emptyProgress(), ...j };
    }
  } catch {
    /* brauzer xotirasi yopiq bo'lishi mumkin */
  }
  return emptyProgress();
}
function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* e'tiborsiz */
  }
}
const emit = () => subs.forEach((f) => f());

async function push() {
  if (online !== "student") return;
  try {
    const r = await fetch("/api/si/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: state }), keepalive: true });
    if (r.ok) {
      const j = await r.json();
      if (j?.data) {
        state = mergeProgress(j.data, { ...state, lessons: Object.fromEntries(Object.entries(state.lessons).map(([k, v]) => [k, { ...v, mastered: j.data.lessons?.[k]?.mastered ?? v.mastered }])) });
        write();
        emit();
      }
    }
  } catch {
    /* tarmoq yo'q — keyingi safar */
  }
}
const schedule = () => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(push, 1200);
};

function init() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = read();
  fetch("/api/si/progress", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j) return;
      if (j.guest) {
        online = "guest";
      } else {
        online = "student";
        if (j.data) state = mergeProgress(state, j.data);
        write();
        schedule();
      }
      state = { ...state };
      emit();
    })
    .catch(() => {});
}

/** Holatni o'zgartiradi; qo'lga kiritilgan XP bugungi kunga yoziladi */
export function updateSi(fn: (p: SiProgress) => SiProgress | void) {
  const before = totalXp(state);
  const copy: SiProgress = JSON.parse(JSON.stringify(state));
  state = (fn(copy) as SiProgress) ?? copy;
  const after = totalXp(state);
  const today = dayKey();
  if (after > before) {
    state.days[today] = (state.days[today] ?? 0) + (after - before);
    lastGain = { xp: after - before, at: Date.now() };
  } else if (!(today in state.days)) state.days[today] = state.days[today] ?? 0;
  write();
  emit();
  schedule();
}

export function patchLesson(id: string, fn: (s: LessonState) => LessonState | void) {
  updateSi((p) => {
    const cur = { ...(p.lessons[id] ?? {}) };
    p.lessons[id] = (fn(cur) as LessonState) ?? cur;
  });
}

const snap = () => state;
const server = () => state;

export function useSi() {
  useEffect(init, []);
  const p = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    snap,
    server,
  );
  const gain = useCallback(() => (lastGain && Date.now() - lastGain.at < 4000 ? lastGain.xp : 0), []);
  return { p, online, gain, ready: loaded };
}

export const siOnline = () => online;
