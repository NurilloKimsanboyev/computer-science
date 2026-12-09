import type { GQ } from "./types";
export const mc = (q: string, o: string[], a: number, why: string): GQ => ({ k: "mc", q, o, a, why });
export const tp = (q: string, a: string[], why: string): GQ => ({ k: "tp", q, a, why });

/** Yozma javobni solishtirish: katta-kichik harf, ortiqcha bo'sh joy, oxirgi nuqta va apostrof turi farq qilmaydi */
export const normAns = (s: string) =>
  s.toLowerCase().replace(/[‘’ʼ`]/g, "'").replace(/[.!?]+$/g, "").replace(/\s+/g, " ").trim();
export const gqCorrect = (q: GQ, v: number | string | null | undefined) =>
  v === null || v === undefined || v === "" ? false : q.k === "mc" ? v === q.a : q.a.some((x) => normAns(x) === normAns(String(v)));

/** To'g'ri variant o'rnini barqaror aralashtirish (A–D bo'ylab teng taqsimlansin) */
function h(s: string) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
  return x >>> 0;
}
export function balance(id: string, qs: GQ[]): GQ[] {
  return qs.map((q, i) => {
    if (q.k !== "mc" || q.o.length !== 4) return q;
    const target = h(id + ":" + i) % 4;
    const rest = q.o.filter((_, j) => j !== q.a);
    rest.splice(target, 0, q.o[q.a]);
    return { ...q, o: rest, a: target };
  });
}
