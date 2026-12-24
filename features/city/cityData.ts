// UniBilim shaharchasi: yo'nalishlar → binolar, darajalar → mavzelar, rollar → yo'ldagi odamchalar, temalar.
// Faqat ma'lumot va toza funksiyalar (three.js siz) — server va brauzerda ham ishlatsa bo'ladi.
import { LEARN_PATH, pathPos } from "@/lib/content/catalog/learnPath";

export type CityItem = {
  slug: string;
  title: string;
  emoji: string;
  href: string;
  count: number;
  summary?: string;
  access?: string;
  /** progress hisoblash uchun dars manzillari */
  lessons?: string[];
  /** qurilmoqda — hali ochilmagan (kirib bo'lmaydi) */
  soon?: boolean;
};

export type Arch = "house" | "hall" | "library" | "tower" | "castle" | "dome" | "modern" | "factory" | "office" | "school" | "lab" | "gym" | "workshop" | "construction";

export type CityBuilding = CityItem & {
  /** xaritadagi raqam (o'rganish tartibi bo'yicha) */
  n: number;
  /** 0 — Boshlang'ich, 1 — Kundalik ish, 2 — Kasbiy daraja */
  stage: number;
  stageName: string;
  color: string;
  arch: Arch;
};

export type Stage = { name: string; sub: string; color: string; place: string };
export const STAGES: Stage[] = [
  ...LEARN_PATH.map((s, i) => ({
    name: s.short,
    sub: s.sub,
    color: s.color,
    place: ["Boshlang'ich ko'chasi", "Kundalik ish mavzesi", "Kasbiy daraja tepaligi"][i] ?? s.short,
  })),
  // asosiy yo'ldan chetdagi mavze: istalgan bosqichda kirib mashq qilinadi
  { name: "Amaliyot", sub: "Laboratoriya, trenajor va ustaxonalar", color: "#0EA5E9", place: "Amaliyot mavzesi" },
];
/** Amaliyot mavzesining indeksi */
export const PRACTICE = STAGES.length - 1;
/** Shaharchada boshqa mavzega ko'chiriladigan yo'nalishlar (kompyuter yig'ish — ustaxona) */
const MOVE: Record<string, number> = { builder: 3 };

/** Yo'nalish bo'lmagan, lekin shaharchada alohida binosi bor bo'limlar */
export const EXTRA: (CityItem & { stage: number })[] = [
  { slug: "english", title: "Ingliz tili markazi", emoji: "🇬🇧", href: "/english", count: 0, summary: "Grammatika va lug'at 0 dan — A1, A2", stage: 1 },
  { slug: "speaking", title: "Speaking imtihon zali", emoji: "🎤", href: "/speaking", count: 0, summary: "Real formatdagi og'zaki imtihon simulyatori", stage: 2 },
  { slug: "lab-code", title: "Kod laboratoriyasi", emoji: "🧪", href: "/programming/playground", count: 0, summary: "Python va JavaScript'ni shu yerning o'zida yozib, natijasini ko'ring", stage: 3 },
  { slug: "lab-prompt", title: "Prompt laboratoriyasi", emoji: "🤖", href: "/ai/lab", count: 0, summary: "AI'ga to'g'ri savol berishni mashq qiling", stage: 3 },
  { slug: "trenajor", title: "Typing trenajori", emoji: "⌨️", href: "/typing/games", count: 0, summary: "Tez yozish o'yinlari va kunlik reyting", stage: 3 },
  { slug: "quiz", title: "Testlar markazi", emoji: "🎯", href: "/quiz", count: 0, summary: "Har yo'nalish bo'yicha testlar va shortkey mashqlari", stage: 3 },
  // qurilmoqda: yangi yo'nalishlar uchun binolar
  { slug: "server", title: "Server markazi", emoji: "🗄️", href: "", count: 0, summary: "Serverlar, bulut va DevOps — tez kunda ochiladi", stage: 2, soon: true },
  { slug: "robotics", title: "Robototexnika laboratoriyasi", emoji: "🦾", href: "", count: 0, summary: "Robotlar, sensorlar va mexatronika — tez kunda ochiladi", stage: 3, soon: true },
];

const ARCH: Record<string, Arch> = {
  hardware: "factory",
  windows: "house",
  typing: "school",
  shortcuts: "house",
  files: "library",
  builder: "workshop",
  "lab-code": "lab",
  "lab-prompt": "lab",
  trenajor: "gym",
  quiz: "hall",
  server: "construction",
  robotics: "construction",
  office: "office",
  "excel-chuqurlashtirilgan": "office",
  internet: "tower",
  security: "castle",
  "kiberxavfsizlik-asoslari": "castle",
  install: "hall",
  english: "school",
  networks: "tower",
  ai: "dome",
  "dasturlash-0-dan": "modern",
  programming: "modern",
  "python-asoslari": "modern",
  speaking: "hall",
};
const FALLBACK: Arch[][] = [["house", "school", "hall"], ["office", "hall", "library"], ["modern", "tower", "dome"], ["lab", "gym", "workshop"]];

/** Yo'nalishlarni o'rganish tartibida binolarga aylantiradi */
export function cityBuildings(items: CityItem[]): CityBuilding[] {
  const all = [
    ...items.map((x) => {
      const p = pathPos(x.slug);
      return { ...x, si: MOVE[x.slug] ?? (p.si >= 0 ? p.si : 1), rank: p.rank };
    }),
    ...EXTRA.filter((e) => !items.some((x) => x.slug === e.slug)).map((e) => ({ ...e, si: e.stage, rank: 500 + e.stage })),
  ].sort((a, b) => a.si - b.si || a.rank - b.rank);
  return all.map((x, i) => {
    const st = STAGES[x.si] ?? STAGES[1];
    const fb = FALLBACK[x.si] ?? FALLBACK[1];
    return {
      slug: x.slug,
      title: x.title,
      emoji: x.emoji,
      href: x.href,
      count: x.count,
      summary: x.summary,
      access: x.access,
      lessons: x.lessons,
      soon: x.soon,
      n: i + 1,
      stage: x.si,
      stageName: st.name,
      color: st.color,
      arch: ARCH[x.slug] ?? fb[i % fb.length],
    };
  });
}

/* ---------------- yo'ldagi odamchalar ---------------- */
export type Tool = "bag" | "laptop" | "book" | "shield" | "headset" | "cap" | "chart";
export type Role = { id: string; name: string; color: number; css: string; tool: Tool; targets: string[] };
export const ROLES: Role[] = [
  { id: "new", name: "Yangi o'rganuvchi", color: 0xf59e0b, css: "#f59e0b", tool: "bag", targets: ["hardware", "windows", "typing", "trenajor", "files", "quiz"] },
  { id: "win", name: "Windows mutaxassisi", color: 0x0078d4, css: "#0078d4", tool: "laptop", targets: ["windows", "install", "files", "shortcuts"] },
  { id: "dev", name: "Dasturchi", color: 0x4f46e5, css: "#4f46e5", tool: "laptop", targets: ["dasturlash-0-dan", "programming", "lab-code", "builder"] },
  { id: "py", name: "Python dasturchi", color: 0x3776ab, css: "#3776ab", tool: "laptop", targets: ["python-asoslari", "lab-code", "ai"] },
  { id: "ai", name: "AI mutaxassisi", color: 0x9333ea, css: "#9333ea", tool: "chart", targets: ["ai", "lab-prompt", "python-asoslari"] },
  { id: "sec", name: "Kiberxavfsizlik mutaxassisi", color: 0xdc2626, css: "#dc2626", tool: "shield", targets: ["security", "kiberxavfsizlik-asoslari", "networks", "internet"] },
  { id: "en", name: "Ingliz tili o'rganuvchisi", color: 0xea580c, css: "#ea580c", tool: "headset", targets: ["english", "speaking"] },
  { id: "office", name: "Ofis xodimi", color: 0x16a34a, css: "#16a34a", tool: "chart", targets: ["office", "excel-chuqurlashtirilgan", "trenajor", "internet"] },
  { id: "net", name: "Tarmoq muhandisi", color: 0x0d9488, css: "#0d9488", tool: "cap", targets: ["networks", "internet", "builder", "hardware", "quiz"] },
];

/* ---------------- maket ranglari (oq-bej qog'oz maket uslubi) ---------------- */
export const PALETTE = {
  bg: 0xf4ede4,
  board: 0xe6dccd,
  boardEdge: 0xd8ccba,
  ground: 0xf6f1ea,
  lawn: 0xeedfca,
  road: 0xe8d3b6,
  curb: 0xdcc3a1,
  walk: 0xf0e6d6,
  plaza: 0xefe2cf,
  walls: [0xf3ede4, 0xefe7dc, 0xf6f0e8],
  roofs: [0xe6dccf, 0xe1d5c5, 0xe9e0d4],
  trim: 0xe0d4c4,
  plinth: 0xd9ccb9,
  win: "#d9c8b1",
  winFrame: "#c8b49a",
  door: 0xc4ab8f,
  trees: [0xf1e8da, 0xece1d0, 0xf5ede1],
  trunk: 0xd6c3aa,
  sun: 0xfff4e2,
  sky: 0xfffaf2,
  groundLight: 0xd9c6ad,
  /** daraja rangi binoda qanchalik ko'rinadi (0..1) */
  accent: 0.6,
  /** bo'lim binolari: tom, devor va detallarda mavze rangi ulushi (0..1) */
  buildRoof: 0.66,
  buildWall: 0.3,
  buildAccent: 0.9,
};

/** Bino kirishidagi lavha matni (qisqa — binodan kattalashmasin) */
export const SIGN: Record<string, string> = {
  hardware: "Kompyuter qismlari",
  windows: "Windows",
  typing: "Tez yozish",
  shortcuts: "Shortkeylar",
  files: "Fayllar",
  builder: "Ustaxona",
  office: "Ofis dasturlari",
  "excel-chuqurlashtirilgan": "Excel",
  internet: "Internet",
  security: "Xavfsizlik",
  "kiberxavfsizlik-asoslari": "Kiberxavfsizlik",
  install: "OS o'rnatish",
  english: "English",
  networks: "Tarmoqlar",
  ai: "Sun'iy intellekt",
  "dasturlash-0-dan": "Dasturlash 0 dan",
  programming: "Dasturlash",
  "python-asoslari": "Python",
  speaking: "Speaking",
  "lab-code": "Kod laboratoriyasi",
  "lab-prompt": "Prompt laboratoriyasi",
  trenajor: "Typing trenajori",
  quiz: "Testlar markazi",
  server: "Tez kunda: Server markazi",
  robotics: "Tez kunda: Robototexnika",
};

/** Takrorlanadigan tasodifiy sonlar (bir xil shahar har safar bir xil chiziladi) */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
