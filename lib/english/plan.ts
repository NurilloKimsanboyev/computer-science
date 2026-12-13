// Ingliz tili: to'liq reja A1 → C2. A1–B2 darslari tayyor, qolganlari — rejadagi mavzular ro'yxati (keyingi bosqichlarda qo'shiladi).
import type { GUnit, Level } from "./types";
import { A1 } from "./grammar/a1";
import { A2 } from "./grammar/a2";
import { B1 } from "./grammar/b1";
import { B2 } from "./grammar/b2";
import { balance } from "./q";

for (const u of [...A1, ...A2, ...B1, ...B2]) u.quiz = balance(u.id, u.quiz);

export type GLevel = { level: Level; about: string; units: GUnit[]; planned: string[] };

export const GRAMMAR: GLevel[] = [
  { level: "A1", about: "Noldan: to be, olmoshlar, Present Simple va Continuous, can, predloglar.", units: A1, planned: [] },
  { level: "A2", about: "O'tgan zamon, solishtirish, kelasi zamon, Present Perfect, modal fe'llar.", units: A2, planned: [] },
  { level: "B1", about: "Zamonlarni erkin ishlatish: davomli o'tmish, shart gaplar, majhul nisbat, nisbiy gaplar va ko'chirma gap.", units: B1, planned: [] },
  { level: "B2", about: "Murakkab zamonlar, 3-tur va aralash shartlar, wish, modal perfect va akademik bog'lovchilar.", units: B2, planned: [] },
  { level: "C1", about: "Nozik ma'no farqlari va uslub.", units: [], planned: ["Inversion (Never have I…, Not only…)", "Cleft sentences (It is… that, What I need is…)", "Participle clauses", "Advanced modals va taxmin darajalari", "Nominalisation va akademik yozuv", "Ellipsis va substitution"] },
  { level: "C2", about: "Ona tili darajasiga yaqin aniqlik.", units: [], planned: ["Idiomatic grammar va kollokatsiyalar", "Subjunctive va formal tuzilmalar", "Murakkab inversiya va urg'u", "Diskurs belgilari va matn bog'lanishi"] },
];

export const allGrammar = (): GUnit[] => GRAMMAR.flatMap((l) => l.units);
export const grammarById = (id: string) => allGrammar().find((u) => u.id === id);
