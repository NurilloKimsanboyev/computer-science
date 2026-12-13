import { lessonSections, LessonSection } from "@/lib/content/lessons/lessons";
import { quizzes } from "@/lib/content/lessons/quiz";
import { isDynKey } from "./trackKeys";

/** Ustoz guruhlar uchun ochib/yopib qo'yadigan barcha darslar (menyu bandlari). */
export const unlockSections: LessonSection[] = [
  ...lessonSections,
  {
    id: "quiz",
    label: "Quiz va mashq",
    emoji: "🎯",
    lessons: [{ href: "/quiz/drill", title: "Shortkey mashqi" }, ...quizzes.map((q) => ({ href: `/quiz/${q.id}`, title: `Quiz: ${q.title}` }))],
  },
];

export const unlockKeys = new Set(unlockSections.flatMap((s) => s.lessons.map((l) => l.href)));

/** Sahifa manzili qaysi dars kalitiga tegishli (null = har doim ochiq sahifa: bosh sahifa, bo'lim ro'yxatlari, login…). */
export function lockKeyFor(path: string): string | null {
  const p = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (unlockKeys.has(p) || isDynKey(p)) return p;
  if (p.startsWith("/typing/games/")) return "/typing/games";
  return null;
}

/** Guruh yozuvidagi ochilgan darslar ({kalit: ochilgan_vaqt}), faqat haqiqiy kalitlar. */
export function openKeysOf(g: { unlocks?: unknown } | null | undefined): string[] {
  const u = g?.unlocks;
  if (!u || typeof u !== "object" || Array.isArray(u)) return [];
  return Object.keys(u).filter((k) => unlockKeys.has(k) || isDynKey(k));
}
