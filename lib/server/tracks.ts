import { getStore, Row } from "./store";
import { lessonSections } from "@/lib/lessons";
import { nav } from "@/lib/nav";
import { dynKey } from "@/lib/trackKeys";
import type { Block } from "@/lib/blocks";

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
export async function ensureBuiltinTracks(): Promise<void> {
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
        access: "group",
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
  access: "open" | "group";
  href: string;
  author_name: string;
  lessons: CatalogLesson[];
};

const pubOf = (l: Row): { title: string; module: string; blocks: Block[] } | null =>
  l.pub && typeof l.pub === "object" && Array.isArray(l.pub.blocks) ? l.pub : null;

/** Hamma ko'radigan katalog: e'lon qilingan yo'nalishlar va ularning e'lon qilingan darslari. */
export async function catalog(): Promise<CatalogTrack[]> {
  await ensureBuiltinTracks();
  const store = getStore();
  const [tracks, lessons] = await Promise.all([store.list("tracks", { eq: { status: "published" } }), store.list("lessons")]);
  const out: CatalogTrack[] = [];
  for (const t of tracks.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || String(a.title).localeCompare(String(b.title)))) {
    if (t.kind === "builtin") {
      const sec = lessonSections.find((s) => s.id === t.slug);
      if (!sec) continue;
      out.push({ ...base(t), href: builtinHref(t.slug), lessons: sec.lessons.map((l) => ({ title: l.title, href: l.href, module: "" })) });
    } else {
      const ls = lessons
        .filter((l) => l.track_id === t.id && pubOf(l))
        .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || String(a.created_at).localeCompare(String(b.created_at)))
        .map((l) => ({ title: pubOf(l)!.title, module: pubOf(l)!.module ?? "", href: dynKey(t.slug, l.slug) }));
      if (!ls.length) continue; // darsi yo'q yo'nalish katalogda ko'rinmaydi
      out.push({ ...base(t), href: `/yonalish/${t.slug}`, lessons: ls });
    }
  }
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
  access: (t.access === "open" ? "open" : "group") as "open" | "group",
  author_name: (t.author_name as string) ?? "",
});

/** Hammaga ochiq (access = open) yo'nalishlardagi e'lon qilingan darslar — qisqa muddatli kesh bilan. */
let openCache: { keys: string[]; at: number } | null = null;
export const invalidateTracks = () => {
  openCache = null;
};
export async function openTrackKeys(): Promise<string[]> {
  if (openCache && Date.now() - openCache.at < 20_000) return openCache.keys;
  const store = getStore();
  const tracks = (await store.list("tracks", { eq: { status: "published", access: "open", kind: "custom" } })) as Row[];
  const keys: string[] = [];
  if (tracks.length) {
    const lessons = await store.list("lessons");
    for (const t of tracks) for (const l of lessons) if (l.track_id === t.id && pubOf(l)) keys.push(dynKey(t.slug, l.slug));
  }
  openCache = { keys, at: Date.now() };
  return keys;
}

/** Guruhlarga ochiladigan (access = group) e'lon qilingan darslar — "Darslarni ochish" bo'limi uchun. */
export async function groupTrackSections(): Promise<{ id: string; label: string; emoji: string; lessons: { href: string; title: string }[] }[]> {
  const cat = await catalog();
  return cat.filter((t) => t.kind === "custom" && t.access === "group").map((t) => ({ id: "t:" + t.slug, label: t.title, emoji: t.emoji, lessons: t.lessons.map((l) => ({ href: l.href, title: l.title })) }));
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

export { pubOf };
