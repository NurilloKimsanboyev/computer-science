// Ingliz tili kursi (UniBilim): barcha tushuntirishlar, mashqlar va misollar UniBilim tomonidan noldan yozilgan.
export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const LEVEL_UZ: Record<Level, string> = {
  A1: "Boshlang'ich", A2: "Elementar", B1: "O'rta", B2: "O'rtadan yuqori", C1: "Yuqori", C2: "Professional",
};

export type Block =
  | { t: "text"; md: string }
  | { t: "rule"; title: string; md: string }
  | { t: "table"; title?: string; head: string[]; rows: string[][] }
  | { t: "example"; title?: string; items: { en: string; uz: string }[] }
  | { t: "tip"; md: string }
  | { t: "trap"; md: string };

/** mc — variant tanlash; tp — javobni yozish (bir nechta to'g'ri variant mumkin) */
export type GQ =
  | { k: "mc"; q: string; o: string[]; a: number; why: string }
  | { k: "tp"; q: string; a: string[]; why: string };

export type GUnit = {
  id: string; // "a1-01"
  level: Level;
  title: string; // o'zbekcha
  en: string; // inglizcha nomi
  minutes: number;
  goal: string;
  blocks: Block[];
  quiz: GQ[];
};

/** def — inglizcha izoh (English–English) */
export type Word = { w: string; pos: string; uz: string; ex: string; def?: string };
export type VUnit = { id: string; n: number; level: Level; title: string; words: Word[] };

/* ───────── o'quvchi holati ───────── */
/** Leitner qutilari: 0 — yangi o'rganilgan … 5 — mustahkam. due — keyingi takrorlash sanasi (YYYY-MM-DD) */
export type WordState = { b: number; due: string; ok: number; no: number };
export type UnitState = { best: number; first: number | null; tries: number; done: boolean; at: string };
export type TestResult = { kind: "placement" | "grammar" | "vocab"; at: string; score: number; of: number; level?: Level };
export type DayLog = { words: number; reviews: number; grammar: number; xp?: number };
export type EnProgress = {
  v: 1;
  goal: { words: number; grammar: number }; // kunlik maqsad (o'quvchi tanlaydi)
  level: Level | null; // daraja testidan
  grammar: Record<string, UnitState>;
  words: Record<string, WordState>; // kalit — so'z
  tests: TestResult[];
  days: Record<string, DayLog>;
  xp: number; // to'plangan tajriba ballari
  badges: string[]; // olingan nishonlar
  best: { combo: number; speed: number }; // rekordlar
};
export const emptyEn = (): EnProgress => ({ v: 1, goal: { words: 10, grammar: 1 }, level: null, grammar: {}, words: {}, tests: [], days: {}, xp: 0, badges: [], best: { combo: 0, speed: 0 } });

/** Tavsiya va chegaralar: kuniga yangi so'zlar 5–30 (tavsiya 10), grammatika 1–3 dars (tavsiya 1) */
export const WORD_GOALS = [5, 10, 15, 20, 30];
export const GRAMMAR_GOALS = [1, 2, 3];
export const MAX_WORDS_PER_DAY = 30;
export const MAX_GRAMMAR_PER_DAY = 3;
/** Leitner oraliqlari (kun): b=0 → ertaga, 1 → 2 kun, 2 → 4, 3 → 7, 4 → 15, 5 → 30 */
export const BOX_DAYS = [1, 2, 4, 7, 15, 30];
