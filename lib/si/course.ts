// "Sun'iy intellekt 0 dan" kursi: modullar ro'yxati va yordamchi funksiyalar.
import type { SiLesson, SiModule } from "./types";
import { m1 } from "./m1";
import { m2 } from "./m2";
import { m3 } from "./m3";
import { m4 } from "./m4";
import { m5 } from "./m5";
import { m6 } from "./m6";
import { m7 } from "./m7";

export const SI_MODULES: SiModule[] = [m1, m2, m3, m4, m5, m6, m7];
export const SI_LESSONS: SiLesson[] = SI_MODULES.flatMap((m) => m.lessons);
export const SI_LESSON_IDS = new Set(SI_LESSONS.map((l) => l.id));
export const SI_MODULE_IDS = new Set(SI_MODULES.map((m) => m.id));

export const lessonById = (id: string) => SI_LESSONS.find((l) => l.id === id);
export const moduleOf = (lessonId: string) => SI_MODULES.find((m) => m.lessons.some((l) => l.id === lessonId));
export function neighbors(id: string) {
  const i = SI_LESSONS.findIndex((l) => l.id === id);
  return { prev: i > 0 ? SI_LESSONS[i - 1] : undefined, next: i >= 0 ? SI_LESSONS[i + 1] : undefined, index: i };
}
export const SI_TOTAL_MIN = SI_LESSONS.reduce((n, l) => n + l.minutes, 0);
