/**
 * Tavsiya etilgan o'rganish yo'li: oddiydan murakkabga.
 * Kalit — kodda yozilgan bo'lim id si (hardware, office…) yoki yo'nalish slug i (python-asoslari…).
 * Menyu, katalog va bosh sahifa shu tartibga amal qiladi. Ro'yxatda yo'q yo'nalishlar oxirida chiqadi.
 */
export const LEARN_PATH: { stage: string; short: string; items: string[] }[] = [
  {
    stage: "1-bosqich: Kompyuter savodxonligi",
    short: "Savodxonlik",
    items: ["hardware", "typing", "shortcuts", "files", "office", "internet", "security"],
  },
  {
    stage: "2-bosqich: Amaliy ko'nikmalar",
    short: "Amaliyot",
    items: ["install", "builder", "networks", "excel-chuqurlashtirilgan", "kiberxavfsizlik-asoslari", "ai"],
  },
  {
    stage: "3-bosqich: Dasturlash",
    short: "Dasturlash",
    items: ["dasturlash-0-dan", "programming", "python-asoslari"],
  },
];
export const EXTRA_STAGE = "Qo'shimcha";

const POS = new Map<string, { rank: number; stage: string; step: number }>();
let n = 0;
LEARN_PATH.forEach((s) => s.items.forEach((k, i) => POS.set(k, { rank: n++, stage: s.stage, step: i + 1 })));

/** "/hardware", "hardware" yoki "python-asoslari" → o'rni va bosqichi */
export function pathPos(key: string): { rank: number; stage: string; step: number } {
  const k = key.replace(/^\/(yonalish\/)?/, "").split("/")[0];
  return POS.get(k) ?? { rank: 1000, stage: EXTRA_STAGE, step: 0 };
}
