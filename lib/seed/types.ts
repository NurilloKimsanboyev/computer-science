import type { Block } from "@/lib/content/lessons/blocks";

export type SeedLesson = { title: string; slug: string; module: string; blocks: Block[] };
export type SeedPack = {
  id: string;
  track: { slug: string; title: string; emoji: string; summary: string; category: string; level: string; access: "open" | "paid" };
  lessons: SeedLesson[];
};

/* Qisqa yozuv uchun yordamchilar */
export const txt = (md: string): Block => ({ t: "text", md: md.trim() });
export const tip = (md: string): Block => ({ t: "callout", tone: "tip", md: md.trim() });
export const fact = (md: string): Block => ({ t: "callout", tone: "fact", md: md.trim() });
export const warn = (md: string): Block => ({ t: "callout", tone: "warn", md: md.trim() });
export const quiz = (q: string, options: string[], answer: number, why: string): Block => ({ t: "quiz", q, options, answer, why });
export const py = (starter: string): Block => ({ t: "code", mode: "py", starter: starter.replace(/^\n/, "") });
export const task = (md: string): Block => ({ t: "task", md: md.trim() });
export const prompt = (starter: string, t?: string): Block => ({ t: "prompt", starter: starter.trim(), task: t });
export const L = (slug: string, title: string, module: string, blocks: Block[]) => ({ slug, title, module, blocks });
