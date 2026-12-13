import { CATEGORIES, LEVELS, slugify } from "@/lib/content/catalog/trackKeys";

const SLUG = /^[a-z0-9][a-z0-9-]{1,59}$/;
const RESERVED = new Set(["lab", "new", "admin", "api", "yonalish", "tanlash"]);

/** Yo'nalish formasini tekshiradi */
export function cleanTrack(b: any, partial = false): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (!partial || b?.title !== undefined) {
    const title = String(b?.title ?? "").trim().slice(0, 100);
    if (title.length < 3) return "Yo'nalish nomini yozing (kamida 3 belgi).";
    out.title = title;
  }
  if (!partial) {
    const slug = String(b?.slug || slugify(String(out.title))).toLowerCase().trim();
    if (!SLUG.test(slug) || RESERVED.has(slug)) return "Manzil (slug) faqat lotin harflari, raqam va chiziqchadan iborat bo'lsin (masalan: python-asoslari).";
    out.slug = slug;
  }
  if (b?.emoji !== undefined) out.emoji = String(b.emoji).trim().slice(0, 8) || "📘";
  if (b?.summary !== undefined) out.summary = String(b.summary).trim().slice(0, 600);
  if (b?.category !== undefined) out.category = CATEGORIES.includes(b.category) ? b.category : CATEGORIES[0];
  if (b?.level !== undefined) out.level = LEVELS.includes(b.level) ? b.level : LEVELS[0];
  if (b?.access !== undefined) out.access = b.access === "paid" ? "paid" : "open";
  if (b?.price !== undefined) out.price = Math.max(0, Math.min(100_000_000, Math.round(Number(b.price) || 0)));
  if (b?.sort !== undefined) out.sort = Math.max(-100000, Math.min(100000, Math.round(Number(b.sort) || 0)));
  if (b?.status !== undefined) out.status = b.status === "published" ? "published" : "draft";
  return out;
}

const LSLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
export function cleanLessonMeta(b: any, partial = false): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (!partial || b?.title !== undefined) {
    const title = String(b?.title ?? "").trim().slice(0, 150);
    if (title.length < 2) return "Dars nomini yozing.";
    out.title = title;
  }
  if (!partial) {
    const slug = String(b?.slug || slugify(String(out.title))).toLowerCase().trim();
    if (!LSLUG.test(slug)) return "Dars manzili (slug) faqat lotin harflari, raqam va chiziqchadan iborat bo'lsin.";
    out.slug = slug;
  }
  if (b?.module !== undefined) out.module = String(b.module).trim().slice(0, 100);
  if (b?.sort !== undefined) out.sort = Math.max(-100000, Math.min(100000, Math.round(Number(b.sort) || 0)));
  return out;
}
