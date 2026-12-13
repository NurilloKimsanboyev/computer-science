import { lessonSections } from "@/lib/content/lessons/lessons";
import { lockKeyFor } from "./unlockCatalog";

/** Mustaqil o'quvchi uchun: dars qaysi bo'limda, oldingi va keyingi darslar. */
export function whereIs(key: string) {
  for (const sec of lessonSections) {
    const i = sec.lessons.findIndex((l) => l.href === key);
    if (i >= 0) return { sec, i, prev: sec.lessons[i - 1] ?? null, next: sec.lessons[i + 1] ?? null };
  }
  return null;
}

export const keyOf = (path: string) => lockKeyFor(path);
