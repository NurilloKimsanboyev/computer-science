// Ingliz tili: to'liq reja A1 → C2. Tayyor darajalarda darslar bor, qolganlari — rejadagi mavzular ro'yxati (keyingi bosqichlarda qo'shiladi).
import type { GUnit, Level } from "./types";
import { A1 } from "./grammar/a1";
import { A2 } from "./grammar/a2";
import { balance } from "./q";

for (const u of [...A1, ...A2]) u.quiz = balance(u.id, u.quiz);

export type GLevel = { level: Level; about: string; units: GUnit[]; planned: string[] };

export const GRAMMAR: GLevel[] = [
  { level: "A1", about: "Noldan: to be, olmoshlar, Present Simple va Continuous, can, predloglar.", units: A1, planned: [] },
  { level: "A2", about: "O'tgan zamon, solishtirish, kelasi zamon, Present Perfect, modal fe'llar.", units: A2, planned: [] },
  { level: "B1", about: "Zamonlarni erkin ishlatish va murakkab gaplar.", units: [], planned: ["Past Continuous va Past Simple", "Present Perfect Continuous", "Used to va would", "Shart gaplar: 0, 1, 2-tur", "Passive voice (oddiy zamonlar)", "Relative clauses: who, which, that, where", "Gerund va infinitive", "Reported speech (asoslar)", "Modal fe'llar: taxmin (might, must, can't)", "Question tags va indirect questions"] },
  { level: "B2", about: "Murakkab zamonlar, shartlar va akademik uslub.", units: [], planned: ["Past Perfect va Past Perfect Continuous", "Future Continuous va Future Perfect", "3-tur va aralash shart gaplar", "Passive: barcha zamonlar, have something done", "Reported speech: so'roq va buyruqlar", "Wish / If only", "Modal perfect: should have, must have", "Relative clauses: non-defining", "Linking words va kontrast"] },
  { level: "C1", about: "Nozik ma'no farqlari va uslub.", units: [], planned: ["Inversion (Never have I…, Not only…)", "Cleft sentences (It is… that, What I need is…)", "Participle clauses", "Advanced modals va taxmin darajalari", "Nominalisation va akademik yozuv", "Ellipsis va substitution"] },
  { level: "C2", about: "Ona tili darajasiga yaqin aniqlik.", units: [], planned: ["Idiomatic grammar va kollokatsiyalar", "Subjunctive va formal tuzilmalar", "Murakkab inversiya va urg'u", "Diskurs belgilari va matn bog'lanishi"] },
];

export const allGrammar = (): GUnit[] => GRAMMAR.flatMap((l) => l.units);
export const grammarById = (id: string) => allGrammar().find((u) => u.id === id);
