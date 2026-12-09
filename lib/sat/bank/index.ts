// Savollar bazasi va imtihon tuzilishi (rasmiy ochiq formatga mos: RW 2×27 / 32 daqiqa, Math 2×22 / 35 daqiqa)
import type { SatQuestion, SatSection } from "../types";
import { MATH_M1, MATH_M2_EASY, MATH_M2_HARD } from "./mock1-math";
import { RW_M1 } from "./mock1-rw1";
import { RW_M2_EASY } from "./mock1-rw2e";
import { RW_M2_HARD } from "./mock1-rw2h";
import { DIAG_MATH, DIAG_RW } from "./diag";
import { arrange } from "../q";

const A = (qs: SatQuestion[]) => qs.map(arrange);

export type ModuleKey = "rw1" | "rw2" | "math1" | "math2";
export type MockDef = {
  id: string;
  title: string;
  rw: { m1: SatQuestion[]; easy: SatQuestion[]; hard: SatQuestion[] };
  math: { m1: SatQuestion[]; easy: SatQuestion[]; hard: SatQuestion[] };
};

export const MOCKS: MockDef[] = [
  { id: "mock1", title: "1-sinov imtihoni", rw: { m1: A(RW_M1), easy: A(RW_M2_EASY), hard: A(RW_M2_HARD) }, math: { m1: A(MATH_M1), easy: A(MATH_M2_EASY), hard: A(MATH_M2_HARD) } },
];
export const mockById = (id: string) => MOCKS.find((m) => m.id === id);

export const MODULE_SPEC: Record<SatSection, { count: number; minutes: number }> = {
  rw: { count: 27, minutes: 32 },
  math: { count: 22, minutes: 35 },
};
export const BREAK_MIN = 10;

/** 1-modulda shu ulushdan ko'p to'g'ri bo'lsa, 2-modul qiyin yo'nalishga o'tadi */
export const HARD_THRESHOLD = 0.6;

/**
 * Taxminiy bo'lim bali (200–800). Rasmiy shkala IRT asosida hisoblanadi va e'lon qilinmaydi,
 * shuning uchun bu — modul yo'nalishini hisobga olgan taxmin: osonroq 2-modul ballni ≈ 600 atrofida cheklaydi.
 */
export function sectionScore(c1: number, n1: number, c2: number, n2: number, hard: boolean): number {
  const f1 = n1 ? c1 / n1 : 0;
  const f2 = n2 ? c2 / n2 : 0;
  const raw = hard ? 400 + 400 * (0.45 * f1 + 0.55 * f2) : 200 + 420 * (0.5 * f1 + 0.5 * f2);
  return Math.max(200, Math.min(800, Math.round(raw / 10) * 10));
}

export const DIAG = { math: A(DIAG_MATH), rw: A(DIAG_RW), minutes: 30 };

/** Diagnostikadan boshlash darajasi: to'g'ri javoblar ulushiga qarab */
export function placement(correct: number, total: number): { level: 0 | 1 | 2 | 3; estimate: number } {
  const f = total ? correct / total : 0;
  const level = f < 0.35 ? 0 : f < 0.6 ? 1 : f < 0.85 ? 2 : 3;
  return { level, estimate: Math.max(200, Math.min(800, Math.round((200 + 600 * f) / 10) * 10)) };
}
