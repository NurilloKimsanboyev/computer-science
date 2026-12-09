// To'liq o'quv reja: 0 dan Pro (800) gacha. Tayyor modullarda darslar bor, qolganlari — rejadagi darslar ro'yxati
// (keyingi bosqichlarda to'ldiriladi). Tartib — o'rganish ketma-ketligi.
import type { SatLesson, SatSection, SatUnit } from "./types";
import { M0 } from "./units/m0";
import { M1 } from "./units/m1";
import { R0 } from "./units/r0";
import { R1 } from "./units/r1";
import { arrange } from "./q";

export const UNITS: SatUnit[] = [
  /* ───────── MATH ───────── */
  M0,
  M1,
  {
    id: "m2", section: "math", level: 1, title: "Chiziqli funksiyalar va sistemalar", en: "Linear Functions & Systems",
    about: "Grafik, qiyalik (slope), y-kesishma va ikki noma'lumli tenglamalar sistemasi.",
    planned: ["Slope va y-intercept: y = mx + b", "Grafikdan tenglama tuzish", "Ikki o'zgaruvchili chiziqli tenglamalar", "Sistemalar: substitution va elimination", "Yechimlar soni: bitta, yo'q, cheksiz"],
    lessons: [],
  },
  {
    id: "m3", section: "math", level: 1, title: "Nisbat, foiz va birliklar", en: "Ratios, Rates, Percentages & Units",
    about: "Proporsiya, tezlik, foiz o'zgarishi va birliklarni almashtirish — SAT'ning eng ko'p uchraydigan amaliy masalalari.",
    planned: ["Nisbat va proporsiya", "Tezlik (rate) va birlik narxi", "Foiz: qismi, butuni, o'zgarishi", "Ketma-ket foiz o'zgarishlari", "Birliklarni almashtirish (unit conversion)"],
    lessons: [],
  },
  {
    id: "m4", section: "math", level: 2, title: "Ma'lumotlar tahlili va ehtimollik", en: "Data Analysis & Probability",
    about: "O'rtacha, mediana, tarqoqlik, jadval va grafiklar, ehtimollik va tanlov asosida xulosa chiqarish.",
    planned: ["Mean, median, mode, range", "Standard deviation — mantiqiy tushuncha", "Scatterplot va line of best fit", "Ikki tomonlama jadvallar va ehtimollik", "Tanlov (sample) va xulosa chegaralari"],
    lessons: [],
  },
  {
    id: "m5", section: "math", level: 2, title: "Kvadrat tenglamalar va ko'phadlar", en: "Quadratics & Polynomials",
    about: "Ko'paytuvchilarga ajratish, kvadrat tenglama formulasi, parabola grafigi va ifodalarni soddalashtirish.",
    planned: ["Ifodalarni ochish va soddalashtirish", "Ko'paytuvchilarga ajratish (factoring)", "Kvadrat tenglama: formula va diskriminant", "Parabola: cho'qqi, ildizlar, kesishmalar", "Ratsional ifodalar va radikallar"],
    lessons: [],
  },
  {
    id: "m6", section: "math", level: 3, title: "Ko'rsatkichli funksiyalar va nochiziqli sistemalar", en: "Exponential Functions & Nonlinear Systems",
    about: "O'sish va kamayish modellari, funksiyalar ustida amallar va chiziq bilan parabolaning kesishishi.",
    planned: ["Daraja qoidalari", "Exponential growth va decay", "Funksiya yozuvi, kompozitsiya, siljitish", "Nochiziqli tenglamalar sistemasi", "Ekvivalent ifodalar — qiyin savollar"],
    lessons: [],
  },
  {
    id: "m7", section: "math", level: 2, title: "Geometriya: burchak, uchburchak, yuza va hajm", en: "Lines, Angles, Triangles, Area & Volume",
    about: "Parallel chiziqlar, uchburchak xossalari, o'xshashlik, Pifagor teoremasi, yuza va hajm formulalari.",
    planned: ["Burchaklar va parallel chiziqlar", "Uchburchaklar va o'xshashlik", "Pifagor teoremasi va maxsus uchburchaklar", "Yuza va perimetr", "Hajm va sirt yuzasi"],
    lessons: [],
  },
  {
    id: "m8", section: "math", level: 3, title: "Trigonometriya va aylana", en: "Right-Triangle Trigonometry & Circles",
    about: "sin, cos, tan; radian; aylana tenglamasi, yoy va sektor.",
    planned: ["SOH-CAH-TOA", "sin va cos bog'liqligi", "Radian va gradus", "Aylana: yoy, sektor, vatar", "Aylana tenglamasi $(x-h)^{2}+(y-k)^{2}=r^{2}$"],
    lessons: [],
  },
  {
    id: "m9", section: "math", level: 4, title: "Pro: eng qiyin savollar va strategiya", en: "Pro: Hardest Questions & Strategy",
    about: "800 ball uchun: eng qiyin savol turlari, kalkulyator strategiyasi, vaqtni boshqarish va tuzoqlar.",
    planned: ["Parametrli tenglamalar (k, a, b ni topish)", "Grafik kalkulyator strategiyalari", "Qiyin so'z masalalari", "2-modul (qiyin) uchun vaqt rejasi", "To'liq mock tahlili"],
    lessons: [],
  },

  /* ───────── READING & WRITING ───────── */
  R0,
  R1,
  {
    id: "r2", section: "rw", level: 1, title: "Gap shakli: kelishuv, zamon, olmosh", en: "Form, Structure & Sense",
    about: "Subject-verb agreement, olmoshlar, fe'l zamonlari va noto'g'ri joylashgan aniqlovchilar.",
    planned: ["Subject–verb agreement (tuzoqli holatlar)", "Pronoun–antecedent agreement", "Verb tense va forma", "Modifiers: dangling va misplaced", "Possessives va ko'plik"],
    lessons: [],
  },
  {
    id: "r3", section: "rw", level: 1, title: "So'zning kontekstdagi ma'nosi", en: "Words in Context",
    about: "Gapdagi bo'sh joyga eng aniq so'zni tanlash: kontekst belgilari, ohang va akademik lug'at.",
    planned: ["Kontekstdan ma'noni topish", "Ijobiy / salbiy ohang", "Ko'p ma'noli so'zlar", "Akademik lug'at: 300 ta asosiy so'z", "Tuzoq: «tanish so'z» variantlari"],
    lessons: [],
  },
  {
    id: "r4", section: "rw", level: 2, title: "Asosiy g'oya, tafsilot va xulosa", en: "Central Ideas, Details & Inferences",
    about: "Qisqa matnning asosiy fikri, muhim tafsilotlar va matndan mantiqiy xulosa chiqarish.",
    planned: ["Main idea — bir gapda", "Detallarni topish", "Inference: matndan kelib chiqadigan xulosa", "Matnni yakunlaydigan mantiqiy gap", "Tuzoqlar: haddan oshiq umumlashtirish"],
    lessons: [],
  },
  {
    id: "r5", section: "rw", level: 2, title: "Dalil: matn va ma'lumotlar", en: "Command of Evidence",
    about: "Da'voni qo'llab-quvvatlaydigan iqtibosni va jadval/grafikdagi ma'lumotni tanlash.",
    planned: ["Da'vo va dalil", "Iqtibos tanlash (textual evidence)", "Jadval va grafikni o'qish", "Quantitative evidence: aniq solishtirish", "Zaiflashtiruvchi dalil"],
    lessons: [],
  },
  {
    id: "r6", section: "rw", level: 3, title: "Matn tuzilishi, maqsadi va ikki matn", en: "Text Structure, Purpose & Cross-Text",
    about: "Muallif nima uchun yozgan, gap matnda qanday vazifa bajaradi va ikki muallif qanday javob beradi.",
    planned: ["Matnning umumiy maqsadi", "Gapning vazifasi (function)", "Ikki matn: kelishuv va bahs", "Muallif ohangi va pozitsiyasi"],
    lessons: [],
  },
  {
    id: "r7", section: "rw", level: 2, title: "O'tish so'zlari va ritorik sintez", en: "Transitions & Rhetorical Synthesis",
    about: "However, therefore, for example — to'g'ri bog'lovchini tanlash; eslatmalardan maqsadga mos gap tuzish.",
    planned: ["Transitions: zidlik, sabab, misol, davom", "Mantiqiy aloqani aniqlash", "Rhetorical synthesis: maqsadni topish", "Notes-savollarni tez yechish"],
    lessons: [],
  },
  {
    id: "r8", section: "rw", level: 4, title: "Pro: qiyin matnlar va strategiya", en: "Pro: Hard Passages & Strategy",
    about: "Ilmiy va adabiy qiyin matnlar, 2-modul (qiyin) tuzoqlari va 32 daqiqada 27 savol strategiyasi.",
    planned: ["Qiyin adabiy matnlar (eski ingliz uslubi)", "Ilmiy tadqiqot matnlari", "Eng yaqin ikki variantni ajratish", "Vaqt strategiyasi", "To'liq mock tahlili"],
    lessons: [],
  },
];

// javob o'rinlarini muvozanatlash (darslar uchun ham)
for (const u of UNITS)
  for (const l of u.lessons) {
    l.quiz = l.quiz.map(arrange);
    l.remedialQuiz = l.remedialQuiz.map(arrange);
    if (l.challenge) l.challenge = l.challenge.map(arrange);
  }

export const unitById = (id: string) => UNITS.find((u) => u.id === id);
export const allLessons = (): { unit: SatUnit; lesson: SatLesson; index: number }[] =>
  UNITS.flatMap((unit) => unit.lessons.map((lesson, index) => ({ unit, lesson, index })));
export const lessonById = (id: string) => allLessons().find((x) => x.lesson.id === id);
export const sectionUnits = (s: SatSection) => UNITS.filter((u) => u.section === s);

/** Bepul: har bo'limdagi birinchi 2 ta dars (platforma qoidasi) */
export const FREE_PER_SECTION = 2;
export function isFreeLesson(id: string): boolean {
  const x = lessonById(id);
  if (!x) return false;
  const list = allLessons().filter((l) => l.unit.section === x.unit.section);
  return list.findIndex((l) => l.lesson.id === id) < FREE_PER_SECTION;
}

export const SECTION_NAME: Record<SatSection, { uz: string; en: string }> = {
  math: { uz: "Matematika", en: "Math" },
  rw: { uz: "O'qish va yozish", en: "Reading and Writing" },
};
