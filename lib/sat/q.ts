// Savollarni ixcham yozish uchun yordamchilar
import type { Domain, SatQuestion } from "./types";

type Extra = { passage?: string; table?: SatQuestion["table"]; hint?: string };

/** 4 variantli savol. ans — 0..3 (A..D) */
export const mc = (id: string, domain: Domain, skill: string, diff: 1 | 2 | 3, q: string, choices: string[], ans: number, why: string, x: Extra = {}): SatQuestion => ({
  id, type: "mcq", domain, skill, diff, q, choices, answer: ans, why, ...x,
});

/** Javobni o'zi yozadigan savol (student-produced response) */
export const spr = (id: string, domain: Domain, skill: string, diff: 1 | 2 | 3, q: string, answers: string[], why: string, x: Extra = {}): SatQuestion => ({
  id, type: "spr", domain, skill, diff, q, answer: answers, why, ...x,
});

/** R&W: matn + savol */
export const rw = (id: string, domain: Domain, skill: string, diff: 1 | 2 | 3, passage: string, q: string, choices: string[], ans: number, why: string): SatQuestion => ({
  id, type: "mcq", domain, skill, diff, passage, q, choices, answer: ans, why,
});

/** SPR javobini solishtirish: "3/4" = ".75" = "0.75"; bo'sh joylar e'tiborsiz */
export function sprCorrect(given: string, accepted: string[]): boolean {
  const g = norm(given);
  if (g === null) return false;
  return accepted.some((a) => {
    const v = norm(a);
    return v !== null && Math.abs(v - g) < 1e-9 * Math.max(1, Math.abs(v));
  }) || accepted.some((a) => a.replace(/\s/g, "") === given.replace(/\s/g, ""));
}
function norm(s: string): number | null {
  const t = s.replace(/\s/g, "").replace(",", ".").replace("−", "-");
  if (!t) return null;
  const f = /^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/.exec(t);
  if (f) {
    const d = Number(f[2]);
    return d === 0 ? null : Number(f[1]) / d;
  }
  return /^-?\d*\.?\d+$/.test(t) ? Number(t) : null;
}

export const isCorrect = (q: SatQuestion, given: number | string | null | undefined): boolean =>
  given === null || given === undefined || given === ""
    ? false
    : q.type === "mcq"
      ? given === q.answer
      : sprCorrect(String(given), q.answer as string[]);

/* ───────── javob o'rinlarini muvozanatlash ─────────
   Rasmiy imtihonda to'g'ri javob A–D bo'ylab teng taqsimlangan; sonli variantlar o'sish tartibida beriladi.
   Shu sababli: sonli variantlar — tartiblanadi, qolganlari — id'ga bog'liq barqaror (deterministik) o'ringa ko'chiriladi.
   Tushuntirishdagi «A —», «Faqat C» kabi harflar ham yangi o'ringa moslab o'zgartiriladi. */
const KEEP = new Set(["mk1-r1-12"]); // variantlar o'zi harf (Household A…) bo'lgan savollar

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const numOf = (c: string): number | null => {
  const t = c.replace(/\\\$/g, "").replace(/,/g, "").replace(/\$/g, "").trim();
  const f = /^(-?)\\frac\{(\d+)\}\{(\d+)\}$/.exec(t);
  if (f) return (f[1] ? -1 : 1) * (Number(f[2]) / Number(f[3]));
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};

export function arrange(q: SatQuestion): SatQuestion {
  if (q.type !== "mcq" || !q.choices || q.choices.length !== 4 || KEEP.has(q.id)) return q;
  const n = q.choices.map(numOf);
  let order: number[]; // order[newIdx] = oldIdx
  if (n.every((x) => x !== null)) {
    order = [0, 1, 2, 3].sort((a, b) => (n[a] as number) - (n[b] as number));
  } else {
    const target = hash(q.id) % 4;
    const others = [0, 1, 2, 3].filter((i) => i !== q.answer);
    order = [...others];
    order.splice(target, 0, q.answer as number);
  }
  const newOf: number[] = [];
  order.forEach((old, i) => (newOf[old] = i));
  const L = "ABCD";
  const why = q.why.replace(/(?<![A-Za-z'’°])([A-D])(?![A-Za-z'’])/g, (m) => L[newOf[L.indexOf(m)]]);
  return { ...q, choices: order.map((i) => q.choices![i]), answer: newOf[q.answer as number], why };
}
