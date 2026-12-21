/** Kodda yozilgan bo'limlarning qisqa tavsifi (katalog kartalari uchun; bazada summary bo'sh bo'lsa ishlatiladi) */
export const BUILTIN_DESC: Record<string, string> = {
  hardware: "CPU, RAM, asosiy plata va disk — 3D modellar va infografika bilan.",
  shortcuts: "Windows, macOS, Ubuntu va Office tezkor tugmalari.",
  office: "Word, Excel va PowerPoint: interaktiv lenta va yo'riqnomalar.",
  install: "USB tayyorlashdan birinchi sozlashgacha — Windows va Ubuntu.",
  files: "Fayl turlari, Explorer, arxivlash va o'chgan fayllarni tiklash.",
  windows: "Yoqish-o'chirish, oynalar, dastur, sozlama, hisob, yangilanish va printer — 3D noutbukda.",
  builder: "PC va noutbukni 3D'da 0 dan yig'ing va xatolarni ko'ring.",
  typing: "Ko'r-ko'rona yozish, tezlik testi va o'yinlar.",
  internet: "Brauzer, elektron pochta, Wi-Fi va bulut xizmatlari.",
  security: "Parollar, fishing, viruslar va zaxira nusxa.",
  networks: "LAN, router, OSI, IP manzili va ping.",
  programming: "Algoritm, JavaScript, HTML va CSS — kod maydoni bilan.",
  ai: "Sun'iy intellektdan to'g'ri va xavfsiz foydalanish, prompt yozish va AI bilan o'z dasturingizni yaratish.",
};
export const trackText = (t: { slug: string; kind: string; summary?: string | null }) => t.summary || (t.kind === "builtin" ? BUILTIN_DESC[t.slug] : undefined) || undefined;
