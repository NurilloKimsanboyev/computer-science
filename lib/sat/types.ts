// SAT®ga tayyorlov kursi (UniBilim): turlar.
// Barcha savollar va matnlar UniBilim tomonidan noldan yozilgan — rasmiy imtihon materiallari ishlatilmaydi.
// Matematik yozuv: matn ichida $...$ (LaTeX'ning kichik qismi: \frac{a}{b}, x^{2}, \sqrt{x}, \pi, \le, \ge, \ne, \times, \cdot, ^\circ).

export type SatSection = "math" | "rw";

/** Rasmiy test spetsifikatsiyasidagi sohalar (ochiq e'lon qilingan format) */
export type Domain =
  | "algebra" // Algebra
  | "advanced" // Advanced Math
  | "data" // Problem-Solving and Data Analysis
  | "geometry" // Geometry and Trigonometry
  | "info" // Information and Ideas
  | "craft" // Craft and Structure
  | "expression" // Expression of Ideas
  | "conventions"; // Standard English Conventions

export const DOMAIN_NAME: Record<Domain, { en: string; uz: string; section: SatSection }> = {
  algebra: { en: "Algebra", uz: "Algebra", section: "math" },
  advanced: { en: "Advanced Math", uz: "Murakkab matematika", section: "math" },
  data: { en: "Problem-Solving & Data Analysis", uz: "Masala yechish va ma'lumotlar tahlili", section: "math" },
  geometry: { en: "Geometry & Trigonometry", uz: "Geometriya va trigonometriya", section: "math" },
  info: { en: "Information & Ideas", uz: "Ma'lumot va g'oyalar", section: "rw" },
  craft: { en: "Craft & Structure", uz: "Matn tuzilishi va so'z", section: "rw" },
  expression: { en: "Expression of Ideas", uz: "Fikrni ifodalash", section: "rw" },
  conventions: { en: "Standard English Conventions", uz: "Ingliz tili qoidalari", section: "rw" },
};

export type Table = { head: string[]; rows: (string | number)[][]; title?: string };

export type SatQuestion = {
  id: string;
  /** mcq — 4 variant; spr — javobni o'zi yozadi (faqat Math) */
  type: "mcq" | "spr";
  domain: Domain;
  skill: string; // masalan "Linear equations in one variable"
  diff: 1 | 2 | 3; // 1 — oson, 2 — o'rta, 3 — qiyin
  passage?: string; // R&W matni (inglizcha); ikki matn bo'lsa "Text 1: …\n\nText 2: …"
  table?: Table;
  q: string; // savol (inglizcha)
  choices?: string[]; // A–D
  answer: number | string[]; // mcq — to'g'ri variant indeksi; spr — qabul qilinadigan javoblar ("3/4", ".75", "0.75")
  why: string; // nega shunday — o'zbekcha tushuntirish (inglizcha atamalar bilan)
  hint?: string;
};

export type Block =
  | { t: "text"; md: string }
  | { t: "rule"; title: string; md: string } // qoida / formula
  | { t: "example"; title?: string; md: string } // ishlangan misol
  | { t: "tip"; md: string } // SAT strategiyasi
  | { t: "trap"; md: string } // tipik xato / tuzoq
  | { t: "vocab"; items: { en: string; uz: string }[] }; // atamalar

export type SatLesson = {
  id: string; // "m0-1"
  title: string; // o'zbekcha
  en: string; // inglizcha nomi
  minutes: number;
  goal: string;
  blocks: Block[];
  quiz: SatQuestion[]; // asosiy test (5–6 ta)
  remedial: Block[]; // 80% dan past — boshqacha, sekinroq qayta tushuntirish
  remedialQuiz: SatQuestion[]; // qayta tekshirish
  challenge?: SatQuestion[]; // yuqori daraja (ixtiyoriy)
};

export type Level = 0 | 1 | 2 | 3 | 4;
export const LEVEL_NAME: Record<Level, { uz: string; score: string }> = {
  0: { uz: "Asos (0 dan)", score: "≈ 200–400" },
  1: { uz: "Boshlang'ich", score: "≈ 400–550" },
  2: { uz: "O'rta", score: "≈ 550–650" },
  3: { uz: "Yuqori", score: "≈ 650–730" },
  4: { uz: "Pro", score: "≈ 730–800" },
};

export type SatUnit = {
  id: string; // "m0"
  section: SatSection;
  level: Level;
  title: string;
  en: string;
  about: string;
  /** reja: hali tayyor bo'lmagan modulda — rejadagi darslar nomi */
  planned?: string[];
  lessons: SatLesson[];
};

/* ───────── o'quvchi holati ───────── */
export type LessonState = { attempts?: number; best?: number; first?: number | null; mastered?: boolean; remedial?: boolean; challenge?: boolean };
export type MockResult = { id: string; at: string; rw: number; math: number; total: number; correct: number; of: number; byDomain: Record<string, [number, number]>; kind: "full" | "diag" };
export type SatProgress = { v: 1; lessons: Record<string, LessonState>; mocks: MockResult[]; diag?: MockResult | null; target?: number | null };
export const emptySat = (): SatProgress => ({ v: 1, lessons: {}, mocks: [], diag: null, target: null });
