// So'zlardan avtomatik savollar (lug'at mashqi, takrorlash va testlar uchun)
import { ALL_WORDS, POS_UZ, wordByKey } from "./vocab";
import type { GQ } from "./types";

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const pick = <T,>(a: T[], n: number) => shuffle(a).slice(0, n);

/** inglizcha so'z → o'zbekcha ma'no (4 variant) */
export function enToUz(key: string): GQ {
  const w = wordByKey.get(key)!;
  const others = pick(ALL_WORDS.filter((x) => x.key !== key && x.uz !== w.uz && (x.pos === w.pos || Math.random() < 0.3)), 3).map((x) => x.uz);
  const o = shuffle([w.uz, ...others]);
  return { k: "mc", q: `**${w.w}** (${POS_UZ[w.pos] ?? w.pos}) — ma'nosi?`, o, a: o.indexOf(w.uz), why: `${w.w} — ${w.uz}. Misol: *${w.ex}*` };
}
/** o'zbekcha ma'no → inglizcha so'zni yozish */
export function uzToEn(key: string): GQ {
  const w = wordByKey.get(key)!;
  return { k: "tp", q: `Inglizcha yozing: **${w.uz}** (${POS_UZ[w.pos] ?? w.pos}, ${w.w.length} harf, «${w.w[0]}…»)`, a: [w.w], why: `${w.uz} — ${w.w}. Misol: *${w.ex}*` };
}
/** misoldagi bo'sh joyni to'ldirish (so'z gapda aynan shu shaklda bo'lsa) */
export function gap(key: string): GQ | null {
  const w = wordByKey.get(key)!;
  const re = new RegExp(`\\b${w.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  if (!re.test(w.ex)) return null;
  const others = pick(ALL_WORDS.filter((x) => x.key !== key && x.pos === w.pos && x.w !== w.w), 3).map((x) => x.w);
  if (others.length < 3) return null;
  const o = shuffle([w.w, ...others]);
  return { k: "mc", q: `Bo'sh joyga mos so'z: *${w.ex.replace(re, "_____")}*`, o, a: o.indexOf(w.w), why: `${w.w} — ${w.uz}.` };
}
/** inglizcha izoh (English–English) → so'zni tanlash */
export function defToEn(key: string): GQ | null {
  const w = wordByKey.get(key)!;
  if (!w.def) return null;
  const others = pick(ALL_WORDS.filter((x) => x.key !== key && x.pos === w.pos && x.w !== w.w), 3).map((x) => x.w);
  if (others.length < 3) return null;
  const o = shuffle([w.w, ...others]);
  return { k: "mc", q: `Qaysi so'z? *${w.def}*`, o, a: o.indexOf(w.w), why: `${w.w} — ${w.uz}. Misol: *${w.ex}*` };
}
export function mixedQuestions(keys: string[], n: number): GQ[] {
  return pick(keys, n).map((k, i) => (i % 4 === 0 ? uzToEn(k) : i % 4 === 1 ? gap(k) ?? enToUz(k) : i % 4 === 2 ? defToEn(k) ?? enToUz(k) : enToUz(k)));
}
export { shuffle, pick };
