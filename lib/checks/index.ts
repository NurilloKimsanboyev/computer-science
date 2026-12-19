// Asosiy (statik) darslar uchun qo'lda yozilgan va tekshirilgan testlar. Faqat serverda import qilinadi:
// to'g'ri javoblar brauzerga yuborilmaydi.
import type { CheckDef } from "./types";
import { HARDWARE_CHECKS } from "./hardware";
import { BASICS_CHECKS } from "./basics";
import { NET_CHECKS } from "./net";
import { FILES_CHECKS } from "./files";
import { PROG_CHECKS } from "./prog";
import { AI_CHECKS } from "./ai";
import { WINDOWS_CHECKS } from "./windows";

export const STATIC_CHECKS: Record<string, CheckDef> = { ...HARDWARE_CHECKS, ...BASICS_CHECKS, ...NET_CHECKS, ...FILES_CHECKS, ...PROG_CHECKS, ...AI_CHECKS, ...WINDOWS_CHECKS };
