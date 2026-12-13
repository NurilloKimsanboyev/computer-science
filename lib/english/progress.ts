// Ingliz tili progressi: tozalash, birlashtirish va kunlik hisob (brauzer va server uchun umumiy, sof funksiyalar)
import { BOX_DAYS, emptyEn, GRAMMAR_GOALS, LEVELS, MAX_GRAMMAR_PER_DAY, MAX_WORDS_PER_DAY, type DayLog, type EnProgress, type Level, type TestResult, type UnitState, type WordState } from "./types";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const num = (v: unknown, lo: number, hi: number, d = 0) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
/** Mahalliy sana (YYYY-MM-DD) */
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (day: string, n: number) => {
  const [y, m, d] = day.split("-").map(Number);
  return today(new Date(y, m - 1, d + n));
};

export function cleanEn(raw: unknown): EnProgress {
  const r = (raw && typeof raw === "object" ? raw : {}) as any;
  const out = emptyEn();
  out.goal = { words: num(r.goal?.words, 5, MAX_WORDS_PER_DAY, 10), grammar: num(r.goal?.grammar, 1, MAX_GRAMMAR_PER_DAY, GRAMMAR_GOALS[0]) };
  out.level = LEVELS.includes(r.level) ? r.level : null;
  for (const [k, v] of Object.entries(r.grammar && typeof r.grammar === "object" ? r.grammar : {}).slice(0, 300)) {
    if (!/^[abc][12]-\d{2}$/.test(k) || !v || typeof v !== "object") continue;
    const x = v as any;
    out.grammar[k] = { best: num(x.best, 0, 100), first: x.first == null ? null : num(x.first, 0, 100), tries: num(x.tries, 0, 999), done: !!x.done, at: typeof x.at === "string" ? x.at.slice(0, 10) : "" } as UnitState;
  }
  for (const [k, v] of Object.entries(r.words && typeof r.words === "object" ? r.words : {}).slice(0, 5000)) {
    if (k.length > 60 || !k.includes("|") || !v || typeof v !== "object") continue;
    const x = v as any;
    out.words[k] = { b: num(x.b, 0, BOX_DAYS.length - 1), due: DAY.test(x.due) ? x.due : today(), ok: num(x.ok, 0, 9999), no: num(x.no, 0, 9999) } as WordState;
  }
  if (Array.isArray(r.tests))
    out.tests = r.tests
      .filter((t: any) => t && ["placement", "grammar", "vocab"].includes(t.kind))
      .slice(-30)
      .map((t: any): TestResult => ({ kind: t.kind, at: String(t.at ?? "").slice(0, 30), score: num(t.score, 0, 200), of: num(t.of, 1, 200, 1), level: LEVELS.includes(t.level) ? t.level : undefined }));
  const days = Object.entries(r.days && typeof r.days === "object" ? r.days : {}).filter(([k]) => DAY.test(k)).sort().slice(-120);
  for (const [k, v] of days) {
    const x = (v ?? {}) as any;
    out.days[k] = { words: num(x.words, 0, 999), reviews: num(x.reviews, 0, 9999), grammar: num(x.grammar, 0, 99), xp: num(x.xp, 0, 100000) } as DayLog;
  }
  out.xp = num(r.xp, 0, 10_000_000);
  out.badges = Array.isArray(r.badges) ? [...new Set(r.badges.filter((b: unknown) => typeof b === "string" && /^[a-z0-9_]{2,30}$/.test(b as string)))].slice(0, 100) as string[] : [];
  out.best = { combo: num(r.best?.combo, 0, 9999), speed: num(r.best?.speed, 0, 9999) };
  return out;
}

export function mergeEn(a: EnProgress, b: EnProgress): EnProgress {
  const out = emptyEn();
  out.goal = b.goal ?? a.goal;
  out.level = b.level ?? a.level;
  for (const k of new Set([...Object.keys(a.grammar), ...Object.keys(b.grammar)])) {
    const x = a.grammar[k], y = b.grammar[k];
    out.grammar[k] = !x ? y : !y ? x : { best: Math.max(x.best, y.best), first: x.first ?? y.first, tries: Math.max(x.tries, y.tries), done: x.done || y.done, at: x.at > y.at ? x.at : y.at };
  }
  for (const k of new Set([...Object.keys(a.words), ...Object.keys(b.words)])) {
    const x = a.words[k], y = b.words[k];
    // ko'proq urinish bo'lgan (yangiroq) holat olinadi
    out.words[k] = !x ? y : !y ? x : x.ok + x.no >= y.ok + y.no ? x : y;
  }
  const seen = new Map<string, TestResult>();
  for (const t of [...a.tests, ...b.tests]) seen.set(t.kind + t.at, t);
  out.tests = [...seen.values()].sort((p, q) => p.at.localeCompare(q.at)).slice(-30);
  for (const k of new Set([...Object.keys(a.days), ...Object.keys(b.days)])) {
    const x = a.days[k] ?? { words: 0, reviews: 0, grammar: 0 }, y = b.days[k] ?? { words: 0, reviews: 0, grammar: 0 };
    out.days[k] = { words: Math.max(x.words, y.words), reviews: Math.max(x.reviews, y.reviews), grammar: Math.max(x.grammar, y.grammar), xp: Math.max(x.xp ?? 0, y.xp ?? 0) };
  }
  out.xp = Math.max(a.xp, b.xp);
  out.badges = [...new Set([...a.badges, ...b.badges])];
  out.best = { combo: Math.max(a.best.combo, b.best.combo), speed: Math.max(a.best.speed, b.best.speed) };
  return out;
}

export const dayLog = (p: EnProgress, d = today()): DayLog => p.days[d] ?? { words: 0, reviews: 0, grammar: 0 };
export const dueWords = (p: EnProgress, d = today()) => Object.entries(p.words).filter(([, s]) => s.due <= d).map(([k]) => k);
/** Bugun yana nechta yangi so'z o'rganish mumkin: maqsadgacha (tavsiya) va qat'iy chegaragacha */
export const wordsLeft = (p: EnProgress) => {
  const done = dayLog(p).words;
  return { goal: Math.max(0, p.goal.words - done), max: Math.max(0, MAX_WORDS_PER_DAY - done) };
};
export const grammarLeft = (p: EnProgress) => {
  const done = dayLog(p).grammar;
  return { goal: Math.max(0, p.goal.grammar - done), max: Math.max(0, MAX_GRAMMAR_PER_DAY - done) };
};
/** Takrorlash natijasi: to'g'ri — keyingi qutiga, xato — boshiga */
export function reviewWord(s: WordState | undefined, ok: boolean, d = today()): WordState {
  const cur = s ?? { b: 0, due: d, ok: 0, no: 0 };
  const b = ok ? Math.min(BOX_DAYS.length - 1, cur.b + 1) : 0;
  return { b, due: addDays(d, BOX_DAYS[b]), ok: cur.ok + (ok ? 1 : 0), no: cur.no + (ok ? 0 : 1) };
}
export const levelFromScore = (pct: number): Level => (pct < 35 ? "A1" : pct < 60 ? "A2" : pct < 82 ? "B1" : "B2");
