/** Ikon tanlash — server va brauzerda ham ishlaydi (TrackIcon komponentidan alohida). */
export type IconKey =
  | "chip" | "keyboard" | "office" | "disc" | "globe" | "lock" | "folder" | "network" | "rocket"
  | "code" | "ai" | "target" | "gear" | "terminal" | "shield" | "table" | "chart" | "megaphone"
  | "phone" | "briefcase" | "book" | "window";

export const ICON_ACCENT: Record<IconKey, string> = {
  chip: "#2563eb", keyboard: "#7c3aed", office: "#16a34a", disc: "#0891b2", globe: "#0284c7", lock: "#d97706",
  folder: "#ca8a04", network: "#0d9488", rocket: "#e11d48", code: "#4f46e5", ai: "#9333ea", target: "#dc2626",
  gear: "#475569", terminal: "#2563eb", shield: "#dc2626", table: "#15803d", chart: "#0d9488", megaphone: "#db2777",
  phone: "#2563eb", briefcase: "#9333ea", book: "#4f46e5", window: "#0078d4",
};

const BUILTIN: Record<string, IconKey> = {
  hardware: "chip", shortcuts: "keyboard", office: "office", install: "disc", internet: "globe", security: "lock",
  files: "folder", networks: "network", typing: "rocket", programming: "code", ai: "ai", quiz: "target", builder: "gear",
  windows: "window",
};
const CATEGORY: Record<string, IconKey> = {
  "Kompyuter va ofis": "office",
  "IT va dasturlash": "code",
  "Internet, tarmoq va xavfsizlik": "shield",
  "Sun'iy intellekt": "ai",
  "Biznes va moliya": "chart",
  "Marketing va dizayn": "megaphone",
  "Kundalik raqamli hayot": "phone",
  "Kasbiy ko'nikmalar": "briefcase",
};

/** Yo'nalish uchun ikon: kodda yozilgan bo'lim → o'z ikoni; boshqalari nomi va toifasiga qarab */
export function iconFor(t: { slug?: string; href?: string; category?: string; title?: string }): IconKey {
  const id = (t.slug ?? t.href?.split("/")[1] ?? "").toLowerCase();
  if (BUILTIN[id]) return BUILTIN[id];
  const s = `${id} ${t.title ?? ""}`.toLowerCase();
  if (/python|dastur|kod|javascript|web/.test(s)) return /python/.test(s) ? "terminal" : "code";
  if (/kiber|xavfsiz|cyber/.test(s)) return "shield";
  if (/excel|jadval|sheet/.test(s)) return "table";
  if (/tarmoq|network/.test(s)) return "network";
  if (/ai\b|sun'iy|prompt/.test(s)) return "ai";
  return CATEGORY[t.category ?? ""] ?? "book";
}

