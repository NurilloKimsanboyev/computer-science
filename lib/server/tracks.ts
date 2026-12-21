import { getStore, Row } from "./store";
import { lessonSections } from "@/lib/content/lessons/lessons";
import { pathPos } from "@/lib/content/catalog/learnPath";
import { nav } from "@/lib/content/catalog/nav";
import { dynKey } from "@/lib/content/catalog/trackKeys";
import type { Block } from "@/lib/content/lessons/blocks";

/** Kodda yozilgan (interaktiv) bo'limlar katalogda qaysi toifada turadi */
const BUILTIN_CAT: Record<string, string> = {
  hardware: "Kompyuter va ofis",
  shortcuts: "Kompyuter va ofis",
  office: "Kompyuter va ofis",
  install: "Kompyuter va ofis",
  files: "Kompyuter va ofis",
  builder: "Kompyuter va ofis",
  typing: "Kompyuter va ofis",
  internet: "Internet, tarmoq va xavfsizlik",
  security: "Internet, tarmoq va xavfsizlik",
  networks: "Internet, tarmoq va xavfsizlik",
  programming: "IT va dasturlash",
  ai: "Sun'iy intellekt",
};

/** Kodda yozilgan bo'limning bosh sahifasi (menyudagi manzil) */
export const builtinHref = (slug: string) => {
  const sec = lessonSections.find((s) => s.id === slug);
  const first = sec?.lessons[0]?.href ?? "/";
  const n = nav.find((x) => first === x.href || first.startsWith(x.href + "/"));
  return n?.href ?? first;
};

/** Katalog bo'sh bo'lsa yoki kodga yangi bo'lim qo'shilgan bo'lsa — kodda yozilgan bo'limlarni katalogga yozadi. */
let builtinsOk = false;
export async function ensureBuiltinTracks(): Promise<void> {
  if (builtinsOk) return; // har bir server nusxasida bir marta tekshiriladi
  const store = getStore();
  const have = new Set((await store.list("tracks", { eq: { kind: "builtin" } })).map((t) => t.slug));
  let sort = 0;
  for (const sec of lessonSections) {
    sort += 10;
    if (have.has(sec.id)) continue;
    const n = nav.find((x) => x.href === builtinHref(sec.id));
    try {
      await store.insert("tracks", {
        slug: sec.id,
        kind: "builtin",
        title: n?.label ?? sec.label,
        emoji: sec.emoji,
        summary: "",
        category: BUILTIN_CAT[sec.id] ?? "Kompyuter va ofis",
        level: "boshlang'ich",
        access: "open",
        status: "published",
        author_id: "system",
        author_name: "",
        sort,
        updated_at: null,
      });
    } catch {
      /* parallel so'rov allaqachon yozgan bo'lsa */
    }
  }
  builtinsOk = true;
}

export type CatalogLesson = { title: string; href: string; module: string };
export type CatalogTrack = {
  id: string;
  slug: string;
  kind: "builtin" | "custom";
  title: string;
  emoji: string;
  summary: string;
  category: string;
  level: string;
  /** open — bepul (hammaga), paid — obuna yoki alohida xarid bilan */
  access: "open" | "paid";
  /** alohida sotib olish narxi (so'm); 0 — faqat obuna orqali */
  price: number;
  href: string;
  author_name: string;
  lessons: CatalogLesson[];
};

/**
 * Darslarning yengil ro'yxati: dars matnlari (blocks) yuklanmaydi — faqat tartib va e'lon qilingan sarlavha.
 * Avval har so'rovda barcha darslarning to'liq matni (megabaytlab) yuklanardi va sahifalar 2+ soniyada ochilardi.
 */
export type LightLesson = { id: string; track_id: string; slug: string; sort: number; created_at: string; ptitle: string | null; pmodule: string };
const LIGHT = "id,track_id,slug,sort,created_at,pub_title:pub->>title,pub_module:pub->>module";
export async function lightLessons(eq?: Record<string, unknown>): Promise<LightLesson[]> {
  const rows = await getStore().list("lessons", { eq, select: LIGHT });
  return rows.map((r) => {
    const p = r.pub && typeof r.pub === "object" ? r.pub : null; // fayl bazasida to'liq qator keladi
    const ptitle = (r.pub_title ?? (p && Array.isArray(p.blocks) ? p.title : null)) as string | null;
    return { id: r.id, track_id: r.track_id, slug: r.slug, sort: r.sort ?? 0, created_at: String(r.created_at ?? ""), ptitle: ptitle || null, pmodule: (r.pub_module ?? p?.module ?? "") as string };
  });
}
const lessonOrder = (a: LightLesson, b: LightLesson) => a.sort - b.sort || a.created_at.localeCompare(b.created_at);

const pubOf = (l: Row): { title: string; module: string; blocks: Block[] } | null =>
  l.pub && typeof l.pub === "object" && Array.isArray(l.pub.blocks) ? l.pub : null;

/** Hamma ko'radigan katalog: e'lon qilingan yo'nalishlar va ularning e'lon qilingan darslari. */
let catCache: { at: number; data: CatalogTrack[] } | null = null;
export async function catalog(): Promise<CatalogTrack[]> {
  if (catCache && Date.now() - catCache.at < 30_000) return catCache.data;
  await ensureBuiltinTracks();
  const store = getStore();
  const [tracks, lessons] = await Promise.all([store.list("tracks", { eq: { status: "published" } }), lightLessons()]);
  const out: CatalogTrack[] = [];
  // tartib: avval o'rganish yo'li (oddiydan murakkabga), keyin bazadagi sort
  const rank = (t: Row) => pathPos(String(t.slug)).rank;
  for (const t of tracks.sort((a, b) => rank(a) - rank(b) || (a.sort ?? 0) - (b.sort ?? 0) || String(a.title).localeCompare(String(b.title)))) {
    if (t.kind === "builtin") {
      const sec = lessonSections.find((s) => s.id === t.slug);
      if (!sec) continue;
      out.push({ ...base(t), href: builtinHref(t.slug), lessons: sec.lessons.map((l) => ({ title: l.title, href: l.href, module: l.module ?? "" })) });
    } else {
      const ls = lessons
        .filter((l) => l.track_id === t.id && l.ptitle)
        .sort(lessonOrder)
        .map((l) => ({ title: l.ptitle!, module: l.pmodule, href: dynKey(t.slug, l.slug) }));
      if (!ls.length) continue; // darsi yo'q yo'nalish katalogda ko'rinmaydi
      out.push({ ...base(t), href: `/yonalish/${t.slug}`, lessons: ls });
    }
  }
  catCache = { at: Date.now(), data: out };
  return out;
}

const base = (t: Row) => ({
  id: t.id as string,
  slug: t.slug as string,
  kind: t.kind as "builtin" | "custom",
  title: t.title as string,
  emoji: (t.emoji as string) || "📘",
  summary: (t.summary as string) ?? "",
  category: (t.category as string) || "Boshqa",
  level: (t.level as string) || "",
  access: (t.access === "paid" ? "paid" : "open") as "open" | "paid",
  price: Math.max(0, Math.round(Number(t.price) || 0)),
  author_name: (t.author_name as string) ?? "",
});

/** Hammaga ochiq (access = open) yo'nalishlardagi e'lon qilingan darslar — qisqa muddatli kesh bilan. */
let openCache: { keys: string[]; at: number } | null = null;
let idxCache: (AccessIndex & { at: number }) | null = null;
export const invalidateTracks = () => {
  openCache = null;
  idxCache = null;
  catCache = null;
};

export type PaidTrack = { id: string; slug: string; title: string; emoji: string; price: number; href: string; keys: string[] };
export type AccessIndex = { paid: PaidTrack[]; customKeys: string[] };

/** Kirish huquqi uchun: pullik yo'nalishlar va ularning dars kalitlari, hamda e'lon qilingan barcha dinamik darslar (20 s kesh). */
export async function accessIndex(): Promise<AccessIndex> {
  if (idxCache && Date.now() - idxCache.at < 20_000) return idxCache;
  const cat = await catalog();
  const paid = cat
    .filter((t) => t.access === "paid")
    .map((t) => ({ id: t.id, slug: t.slug, title: t.title, emoji: t.emoji, price: t.price, href: t.href, keys: t.lessons.map((l) => l.href) }));
  const customKeys = cat.filter((t) => t.kind === "custom").flatMap((t) => t.lessons.map((l) => l.href));
  idxCache = { paid, customKeys, at: Date.now() };
  return idxCache;
}
export async function openTrackKeys(): Promise<string[]> {
  if (openCache && Date.now() - openCache.at < 20_000) return openCache.keys;
  const store = getStore();
  const tracks = (await store.list("tracks", { eq: { status: "published", access: "open", kind: "custom" } })) as Row[];
  const keys: string[] = [];
  if (tracks.length) {
    const lessons = await lightLessons();
    for (const t of tracks) for (const l of lessons) if (l.track_id === t.id && l.ptitle) keys.push(dynKey(t.slug, l.slug));
  }
  openCache = { keys, at: Date.now() };
  return keys;
}

/** Eski "Darslarni ochish" bo'limi uchun edi; v8 dan guruhlar yo'q — bo'sh ro'yxat. */
export async function groupTrackSections(): Promise<{ id: string; label: string; emoji: string; lessons: { href: string; title: string }[] }[]> {
  return [];
}

/** Kalit haqiqiy e'lon qilingan dinamik darsmi */
export async function dynLessonExists(key: string): Promise<boolean> {
  const m = key.match(/^\/yonalish\/([^/]+)\/([^/]+)$/);
  if (!m) return false;
  const store = getStore();
  const t = await store.get("tracks", { slug: m[1] });
  if (!t || t.kind !== "custom") return false;
  const l = await store.get("lessons", { track_id: t.id, slug: m[2] });
  return !!l && !!pubOf(l);
}

export { pubOf, lessonOrder };
