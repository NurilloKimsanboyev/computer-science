/**
 * "Nimani o'rganmoqchisiz?" — birinchi kirgan odamga maqsad bo'yicha yo'l ko'rsatish.
 *
 * Ko'p kursli platforma uchun tuzilgan:
 *  - har bir maqsad katalogdagi YO'NALISH TOIFALARI (category) va boshlanish nuqtasi bilan bog'lanadi;
 *  - kurslar soni va darslar soni katalogdan avtomatik hisoblanadi (yangi kurs qo'shilsa — o'zi yangilanadi);
 *  - boshlanish nuqtasi topilmasa (kurs o'chirilgan/yopilgan) — maqsad ko'rsatilmaydi;
 *  - katalogda paydo bo'lgan, lekin hech qaysi maqsadga kirmagan yangi toifa — avtomatik alohida karta bo'lib chiqadi.
 * Yangi yo'nalish (masalan, "Ingliz tili" yoki "Buxgalteriya") qo'shish uchun shu ro'yxatga bitta qator yetarli.
 */
export type GoalIcon = "monitor" | "table" | "code" | "spark" | "mic" | "shield" | "book" | "chart" | "brush" | "briefcase";

export type GoalDef = {
  id: string;
  /** karta sarlavhasi */
  title: string;
  /** qisqa nomi (bosh sahifa matnida sanab o'tiladi) */
  short: string;
  /** bir qatorli izoh */
  sub: string;
  icon: GoalIcon;
  color: string;
  /** boshlanish: katalogdagi yo'nalish slug'i ("hardware", "python-asoslari") yoki to'g'ridan-to'g'ri sahifa ("/si") */
  start: string;
  /** shu maqsadga kiruvchi katalog toifalari (kurslar sonini hisoblash uchun) */
  categories?: string[];
  /** toifadan tashqari qo'shimcha yo'nalishlar (slug) */
  include?: string[];
  /** katalogda bo'lmagan alohida bo'limlar (masalan, Speaking simulyatori) — sanoq uchun izoh */
  note?: string;
  /** katalogda bo'lmagan bosqichlar (o'rganish yo'li xaritasi uchun): before — kurslardan oldin, aks holda keyin */
  path?: PathExtra[];
};
/** Xaritadagi qo'shimcha bosqich. en — ingliz tili progressi qaysi qismdan hisoblanadi */
export type PathExtra = { title: string; emoji: string; href: string; level: string; sub: string; before?: boolean; en?: "a1" | "a2" | "w1" | "w2" };

export const GOALS: GoalDef[] = [
  { id: "computer", title: "Kompyuterni noldan o'rganish", short: "kompyuter savodxonligi", sub: "Qurilma, Windows, fayllar, tez yozish va shortkeylar", icon: "monitor", color: "#2563EB", start: "hardware", include: ["hardware", "windows", "typing", "shortcuts", "files", "builder", "install"] },
  { id: "office", title: "Ofis ishlari: Word va Excel", short: "ofis dasturlari", sub: "Hujjat, jadval, formula va hisobotlar", icon: "table", color: "#16A34A", start: "office", include: ["office", "excel-chuqurlashtirilgan"] },
  { id: "code", title: "Dasturlashni boshlash", short: "dasturlash", sub: "Algoritm, HTML va CSS, Python — noldan", icon: "code", color: "#7C3AED", start: "dasturlash-0-dan", categories: ["IT va dasturlash"] },
  { id: "ai", title: "Sun'iy intellekt", short: "sun'iy intellekt", sub: "SI qanday ishlaydi va undan to'g'ri foydalanish", icon: "spark", color: "#DB2777", start: "/si", categories: ["Sun'iy intellekt"], include: ["ai"], note: "Maktab o'quvchilari uchun kurs bilan",
    path: [{ title: "Sun'iy intellekt: noldan", emoji: "🤖", href: "/si", level: "Boshlang'ich", sub: "SI qanday o'ylaydi — infografika va tajribalar", before: true }] },
  { id: "english", title: "Ingliz tili", short: "ingliz tili", sub: "Grammatika va lug'at 0 dan, Speaking simulyatori", icon: "mic", color: "#EA580C", start: "/english", note: "Grammatika, lug'at va Speaking",
    path: [
      { title: "Grammatika A1", emoji: "🅰️", href: "/english#grammatika", level: "Boshlang'ich", sub: "to be, olmoshlar, Present Simple va Continuous", en: "a1" },
      { title: "Lug'at A1", emoji: "📗", href: "/english#lugat", level: "Boshlang'ich", sub: "Kundalik hayotning eng kerakli so'zlari", en: "w1" },
      { title: "Grammatika A2", emoji: "🅱️", href: "/english#grammatika", level: "O'rta", sub: "O'tgan va kelasi zamon, qiyoslash, Present Perfect", en: "a2" },
      { title: "Lug'at A2", emoji: "📘", href: "/english#lugat", level: "O'rta", sub: "Ish, sayohat, his-tuyg'u va sog'liq", en: "w2" },
      { title: "Speaking imtihoni", emoji: "🎤", href: "/speaking", level: "Kasbiy", sub: "Real formatdagi og'zaki imtihon simulyatori" },
      { title: "SAT tayyorgarligi", emoji: "🎓", href: "/sat", level: "Kasbiy", sub: "Diagnostika, darslar va sinov imtihoni" },
    ] },
  { id: "safe", title: "Internet va xavfsizlik", short: "internet va xavfsizlik", sub: "Internet, parollar, firibgarlikdan himoya, tarmoqlar", icon: "shield", color: "#0891B2", start: "internet", categories: ["Internet, tarmoq va xavfsizlik"] },
];

/** Toifa uchun avtomatik karta ikonkasi (yangi toifalar uchun) */
export const CATEGORY_ICON: Record<string, GoalIcon> = {
  "Biznes va moliya": "chart",
  "Marketing va dizayn": "brush",
  "Kasbiy ko'nikmalar": "briefcase",
  "Kundalik raqamli hayot": "monitor",
};

/** Brauzerga yuboriladigan tayyor maqsad kartasi */
export type GoalCard = { id: string; title: string; sub: string; icon: GoalIcon; color: string; href: string; startTitle: string; courses: number; lessons: number; note?: string };

export const GOAL_KEY = "ub-goal";
export const WELCOME_KEY = "ub-welcome-v1";
