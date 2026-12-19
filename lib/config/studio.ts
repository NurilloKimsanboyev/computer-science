/** Fayl studiyasi limitlari (brauzer va server ikkalasida ishlatiladi). Sonlar — boshlang'ich taklif. */
import type { TierId } from "./aiTiers";

export type StudioLimit = {
  docs: number; // nechta hujjat
  windowDays: number; // 0 — umr bo'yi (bir martalik bepul sinov)
  pages: number; // bitta hujjatdagi eng ko'p sahifa
  chars: number; // yuklangan materialdan AI o'qiydigan eng ko'p belgi
};

export const STUDIO_LIMITS: Record<TierId, StudioLimit> = {
  free: { docs: 1, windowDays: 0, pages: 5, chars: 20_000 },
  sub: { docs: 10, windowDays: 30, pages: 15, chars: 60_000 },
  pro: { docs: 25, windowDays: 30, pages: 30, chars: 120_000 },
};

export const STUDIO_MAX_FILES = 5;
export const STUDIO_MAX_BYTES = 20 * 1024 * 1024;
export const STUDIO_EXT = ["docx", "pdf", "txt", "md"] as const;
export const STUDIO_DAILY_TRIES = 5; // bekor qilingan va xato buyurtmalar ham hisoblanadi (AI xarajati)
export const STUDIO_MAX_REVISIONS = 3; // rejani qayta tuzdirish
export const STUDIO_KEEP_DAYS = 30;

export type StudioMode = "format" | "edit" | "write";
export const STUDIO_MODES: { id: StudioMode; title: string; hint: string }[] = [
  { id: "format", title: "Faqat tartiblash", hint: "Matningiz o'zgarmaydi, faqat tuzilma va format qo'llanadi." },
  { id: "edit", title: "Tahrirlash", hint: "Matn yaxshilanadi, yangi fakt qo'shilmaydi." },
  { id: "write", title: "Yozib berish", hint: "Materialingiz va topshiriq asosida yangi matn yoziladi." },
];
export const STUDIO_LANGS = [
  { id: "uz", title: "O'zbek" },
  { id: "ru", title: "Rus" },
  { id: "en", title: "Ingliz" },
] as const;

export type JobStatus = "draft" | "queued_plan" | "planning" | "review" | "queued_build" | "building" | "done" | "failed" | "cancelled" | "expired";
export const ACTIVE_STATUSES: JobStatus[] = ["queued_plan", "planning", "review", "queued_build", "building"];

export type PlanSection = { heading: string; level: number; goal: string };
export type PublicPlan = { title: string; note: string; sections: PlanSection[] };
export type PublicJob = {
  id: string;
  status: JobStatus;
  title: string;
  mode: StudioMode;
  request: string;
  files: string[];
  plan: PublicPlan | null;
  progress: string;
  error: string;
  result: { pdf: boolean; docx: boolean; pages: number; notes: string } | null;
  revisionsLeft: number;
  created_at: string;
};
