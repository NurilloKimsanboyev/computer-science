import { emptyProgress, Progress } from "@/lib/progress/progressMerge";
import { lessonHrefs } from "@/lib/content/lessons/lessons";
import { quizzes } from "@/lib/content/lessons/quiz";
import { typingLessons } from "@/lib/content/lessons/typing";
import { isDynKey } from "@/lib/content/catalog/trackKeys";

/**
 * Brauzerdan kelgan progress faqat TAXMINIY faollik. Shunga qaramay server uni
 * saytning haqiqiy ta'riflariga qarshi tekshiradi: noma'lum dars/quiz/o'yin kalitlari,
 * mumkin bo'lmagan ballar va haddan tashqari tez o'sish rad etiladi.
 */

const quizTotal = new Map(quizzes.map((q) => [q.id, q.questions.length]));
const typingIds = new Set(typingLessons.map((l) => l.id));

const SCORE_RULES: { re: RegExp; max: number }[] = [
  { re: /^test:(15|30|60|120)$/, max: 220 }, // tezlik testi (WPM)
  { re: /^race$/, max: 220 }, // poyga (WPM)
  { re: /^(blitz|rain)$/, max: 100000 },
  { re: /^build:(pc|laptop)$/, max: 3 }, // yig'ish simulyatori (yulduzlar)
  { re: /^(stars|archer|jump|mole|strike)$/, max: 500000 }, // arcade o'yinlar (ball)
];

export function strictProgress(p: Progress): Progress {
  const out = emptyProgress();
  out.visited = p.visited.filter((h) => lessonHrefs.has(h) || isDynKey(h));
  for (const [k, v] of Object.entries(p.quiz)) {
    const total = quizTotal.get(k) ?? (k === "drill" ? v.total : 0);
    if (total > 0 && v.total === total && (k !== "drill" || total <= 200)) out.quiz[k] = { best: Math.min(v.best, total), total };
  }
  for (const [k, v] of Object.entries(p.typing)) {
    if (typingIds.has(k)) out.typing[k] = { stars: Math.min(v.stars, 3), wpm: Math.min(v.wpm, 220), acc: Math.min(v.acc, 100) };
  }
  for (const [k, v] of Object.entries(p.scores)) {
    const rule = SCORE_RULES.find((r) => r.re.test(k));
    if (rule) out.scores[k] = Math.min(v, rule.max);
  }
  // faollik kunlari: kelajakdagi sanalar va kuniga 200 dan ortiq amal qabul qilinmaydi
  const tomorrow = new Date(Date.now() + 36 * 3600_000).toISOString().slice(0, 10);
  for (const [k, v] of Object.entries(p.days ?? {})) if (k <= tomorrow) out.days[k] = Math.min(v, 200);
  for (const [k, v] of Object.entries(p.mastery ?? {})) if (lessonHrefs.has(k) || isDynKey(k)) out.mastery[k] = v;
  return out;
}

export type Meta = { tokens: number; at: number };
const CAP = 6; // bir vaqtda ko'pi bilan 6 ta yangi dars
const SECONDS_PER_LESSON = 20; // har yangi dars uchun kamida 20 soniya real vaqt

/**
 * Yangi "ko'rilgan" darslar soniga tezlik chegarasi qo'yadi (token bucket).
 * Skript bilan bir zumda hamma darsni "ko'rilgan" qilib bo'lmaydi.
 */
export function limitNewVisits(stored: Progress, incoming: Progress, meta: Partial<Meta> | undefined, now = Date.now()) {
  const have = new Set(stored.visited);
  const fresh = incoming.visited.filter((h) => !have.has(h));
  const last = typeof meta?.at === "number" ? meta.at : now;
  let tokens = typeof meta?.tokens === "number" ? meta.tokens : CAP;
  tokens = Math.min(CAP, tokens + Math.max(0, now - last) / 1000 / SECONDS_PER_LESSON);
  const allowed = Math.floor(tokens);
  const accepted = fresh.slice(0, allowed);
  return { visited: [...stored.visited, ...accepted], meta: { tokens: tokens - accepted.length, at: now } as Meta, dropped: fresh.length - accepted.length };
}
