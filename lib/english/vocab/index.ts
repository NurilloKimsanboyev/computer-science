// Lug'at bo'limi: 20 so'zli unitlar. So'z kaliti — "so'z|turkum" (masalan "light|adj").
import type { Level, VUnit, Word } from "../types";
import { VOCAB_A1 } from "./a1";
import { VOCAB_A2 } from "./a2";
import { VOCAB_B1 } from "./b1";
import { VOCAB_B2 } from "./b2";
import { DEFS_A } from "./defs-a";
import { DEFS_B } from "./defs-b";

/** Inglizcha izohlar: "so'z|turkum" → ta'rif */
export const DEFS = new Map(
  (DEFS_A + DEFS_B).split("\n").filter((l) => l.includes("|")).map((l) => { const [w, pos, ...d] = l.split("|"); return [`${w.trim()}|${pos.trim()}`, d.join("|").trim()] as const; })
);

const parse = (raw: string): Word[] =>
  raw.trim().split("\n").map((l) => {
    const [w, pos, uz, ex] = l.split("|").map((x) => x.trim());
    return { w, pos, uz, ex, def: DEFS.get(`${w}|${pos}`) };
  });

const build = (src: { title: string; raw: string }[], level: Level, start: number): VUnit[] =>
  src.map((u, i) => ({ id: `v${String(start + i).padStart(2, "0")}`, n: start + i, level, title: u.title, words: parse(u.raw) }));

const S_A2 = VOCAB_A1.length + 1, S_B1 = S_A2 + VOCAB_A2.length, S_B2 = S_B1 + VOCAB_B1.length;
export const VUNITS: VUnit[] = [...build(VOCAB_A1, "A1", 1), ...build(VOCAB_A2, "A2", S_A2), ...build(VOCAB_B1, "B1", S_B1), ...build(VOCAB_B2, "B2", S_B2)];
export const wordKey = (w: Word) => `${w.w}|${w.pos}`;
export const ALL_WORDS: (Word & { key: string; unit: string })[] = VUNITS.flatMap((u) => u.words.map((w) => ({ ...w, key: wordKey(w), unit: u.id })));
export const wordByKey = new Map(ALL_WORDS.map((w) => [w.key, w]));
export const vunitById = (id: string) => VUNITS.find((u) => u.id === id);
export const POS_UZ: Record<string, string> = { n: "ot", v: "fe'l", adj: "sifat", adv: "ravish", prep: "predlog", conj: "bog'lovchi" };

/** Rejadagi keyingi bosqichlar (C1–C2) */
export const VOCAB_PLANNED: { level: Level; words: number; about: string }[] = [
  { level: "C1", words: 700, about: "Akademik lug'at va nozik ma'no farqlari" },
  { level: "C2", words: 500, about: "Idiomalar, frazali fe'llar va uslubiy so'zlar" },
];
