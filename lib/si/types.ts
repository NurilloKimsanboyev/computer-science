// "Sun'iy intellekt 0 dan" — maktab o'quvchilari uchun moslashuvchan (adaptive) kurs: turlar.
import type { AnimSpec } from "@/lib/content/lessons/anim";

/** Interaktiv tajribalar (components/si/widgets) */
export type WidgetKind = "classify" | "neuron" | "nextword" | "cluster" | "rlgrid" | "pixels" | "prompt" | "factcheck";

export type SiBlock =
  | { t: "text"; md: string }
  | { t: "anim"; spec: AnimSpec }
  | { t: "analogy"; md: string } // hayotiy o'xshatish
  | { t: "example"; title?: string; md: string } // ishlangan misol (worked example)
  | { t: "fact"; md: string } // "Bilasizmi?"
  | { t: "warn"; md: string }
  | { t: "widget"; kind: WidgetKind; title?: string };

export type SiQuestion = {
  q: string;
  options: string[];
  answer: number;
  why: string; // nega to'g'ri (har doim ko'rsatiladi)
  hint?: string;
  level?: 1 | 2 | 3; // 1 — eslash, 2 — tushunish, 3 — qo'llash
};

export type SiLesson = {
  id: string; // masalan "m1-l1"
  title: string;
  emoji: string;
  minutes: number;
  goal: string; // dars maqsadi (bir gap)
  blocks: SiBlock[]; // asosiy tushuntirish
  terms: { term: string; def: string }[];
  quiz: SiQuestion[]; // 6–8 ta: har urinishda aralashtirib tanlanadi
  remedial: SiBlock[]; // yaxshi o'zlashtirilmasa: boshqacha, soddaroq va chuqurroq tushuntirish
  remedialQuiz: SiQuestion[]; // qayta tekshirish uchun yangi savollar
  challenge: { title: string; md: string; quiz: SiQuestion[] }; // tez o'zlashtiruvchilar uchun
};

export type SiModule = { id: string; title: string; emoji: string; color: string; about: string; lessons: SiLesson[] };

/* ───────── o'quvchi holati ───────── */
export type LessonState = {
  read?: boolean;
  attempts?: number;
  best?: number; // eng yaxshi natija, %
  first?: number | null; // birinchi urinish, %
  mastered?: boolean;
  remedial?: boolean; // chuqurroq tushuntirish o'qildi
  challenge?: boolean;
  timeSec?: number; // darsda o'tkazilgan vaqt
  conf?: { sure: number; sureRight: number }; // "ishonchim komil" javoblar va ulardan to'g'rilari
  feynman?: string;
};

export type Depth = "auto" | "short" | "deep";

export type SiProgress = {
  v: 1;
  lessons: Record<string, LessonState>;
  bosses: Record<string, number>; // modul boss-testi natijasi %
  days: Record<string, number>; // sana → XP
  badges: string[];
  depth: Depth;
};
