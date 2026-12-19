/**
 * Tavsiya etilgan o'rganish yo'li: oddiydan murakkabga.
 * Kalit — kodda yozilgan bo'lim id si (hardware, office…) yoki yo'nalish slug i (python-asoslari…).
 * Menyu, katalog va bosh sahifa shu tartibga amal qiladi. Ro'yxatda yo'q yo'nalishlar oxirida chiqadi.
 */
export const LEARN_PATH: { stage: string; short: string; sub: string; color: string; items: string[] }[] = [
  {
    stage: "1-bosqich: Boshlang'ich",
    short: "Boshlang'ich",
    sub: "Kompyuter bilan ilk tanishuv",
    color: "#F59E0B",
    items: ["hardware", "windows", "typing", "shortcuts", "files", "builder"],
  },
  {
    stage: "2-bosqich: Kundalik ish",
    short: "Kundalik ish",
    sub: "Hujjat, internet va xavfsizlik",
    color: "#10B981",
    items: ["office", "excel-chuqurlashtirilgan", "internet", "security", "kiberxavfsizlik-asoslari", "install"],
  },
  {
    stage: "3-bosqich: Kasbiy daraja",
    short: "Kasbiy daraja",
    sub: "Tarmoq, sun'iy intellekt va dasturlash",
    color: "#2563EB",
    items: ["networks", "ai", "dasturlash-0-dan", "programming", "python-asoslari"],
  },
];
export const EXTRA_STAGE = "Qo'shimcha";

const POS = new Map<string, { rank: number; stage: string; step: number; si: number }>();
let n = 0;
LEARN_PATH.forEach((s, si) => s.items.forEach((k, i) => POS.set(k, { rank: n++, stage: s.stage, step: i + 1, si })));

/** "/hardware", "hardware" yoki "python-asoslari" → o'rni va bosqichi */
export function pathPos(key: string): { rank: number; stage: string; step: number; si: number } {
  const k = key.replace(/^\/(yonalish\/)?/, "").split("/")[0];
  return POS.get(k) ?? { rank: 1000, stage: EXTRA_STAGE, step: 0, si: -1 };
}
