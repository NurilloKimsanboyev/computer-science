import { redirect } from "next/navigation";
import { getStore } from "./store";
import { getStaff, getStudent, StudentRow } from "./auth";
import { lockKeyFor, unlockSections } from "@/lib/content/catalog/unlockCatalog";
import { isPaid } from "@/lib/config/plans";
import { accessIndex, catalog, type PaidTrack } from "./tracks";

/** Mehmonga har bir kursdan nechta dars ochiq (Vercel'da GUEST_PREVIEW_LESSONS bilan o'zgartirish mumkin) */
export const GUEST_PREVIEW = Math.max(0, Number(process.env.GUEST_PREVIEW_LESSONS ?? 2) || 0);

/** Hammaga bepul darslar: har bir bo'lim/kursning birinchi GUEST_PREVIEW tasi (obuna bilan ochiladigan kurslarda ham) */
async function previewKeys(): Promise<string[]> {
  const out: string[] = [];
  for (const sec of unlockSections) out.push(...sec.lessons.slice(0, GUEST_PREVIEW).map((l) => l.href));
  try {
    for (const t of await catalog()) out.push(...t.lessons.slice(0, GUEST_PREVIEW).map((l) => l.href));
  } catch {
    /* baza javob bermasa — faqat kodda yozilgan bo'limlar */
  }
  return [...new Set(out)];
}

/**
 * Kirish modeli (v9):
 *  - Ro'yxatdan o'tmagan mehmon har bir kursning faqat dastlabki GUEST_PREVIEW ta darsini ko'radi
 *    (aniq chegara). Undan keyingi darsga o'tganda tizimga kirish majburiy: /login?next=... ga yuboriladi.
 *  - Har bir bo'lim/kursning dastlabki GUEST_PREVIEW ta darsi hammaga bepul (obuna bilan ochiladigan kurslarda ham).
 *  - Tizimga kirgan o'quvchiga obunasiz yo'nalishlarning barcha darslari ochiq.
 *  - Dashboardda "Obuna bilan" (access = paid) deb belgilangan yo'nalishlar darslari faqat
 *    faol oylik obunasi bor yoki shu kursni alohida sotib olgan o'quvchiga ochiladi.
 *  - Ustoz va administrator hammasini ko'radi.
 */
export type Visible = {
  all: boolean;
  /** ochiq dars kalitlari */
  keys: string[];
  who: "public" | "admin" | "student" | "guest";
  /** faol oylik obuna */
  paid?: boolean;
  paid_until?: string | null;
  /** alohida sotib olingan kurslar (slug) */
  owned?: string[];
  /** yopiq (pullik) yo'nalishlar: menyu va qulf sahifasi uchun */
  locked?: { slug: string; title: string; emoji: string; price: number; href: string }[];
  /** eski mijozlar bilan moslik uchun: cheklov yo'q */
  scope?: null;
};

const builtinKeys = unlockSections.flatMap((s) => s.lessons.map((l) => l.href));

async function ownedTrackIds(s: StudentRow | null): Promise<Set<string>> {
  if (!s) return new Set();
  const rows = await getStore().list("purchases", { eq: { student_id: s.id } });
  return new Set(rows.map((r) => String(r.track_id)));
}

/** Pullik yo'nalish shu o'quvchiga ochiqmi */
export const trackOpenFor = (t: PaidTrack, sub: boolean, owned: Set<string>) => sub || owned.has(t.id);

async function access(): Promise<{ v: Visible; s: StudentRow | null }> {
  if (process.env.PUBLIC_LESSONS === "1") return { v: { all: true, keys: [], who: "public", scope: null }, s: null };
  if (await getStaff()) return { v: { all: true, keys: [], who: "admin", scope: null }, s: null };
  const s = await getStudent();
  const [idx, owned] = await Promise.all([accessIndex(), ownedTrackIds(s)]);
  const sub = !!s && isPaid(s.paid_until);
  const lockedTracks = idx.paid.filter((t) => !trackOpenFor(t, sub, owned));
  const lockedKeys = new Set(lockedTracks.flatMap((t) => t.keys));
  const free = await previewKeys();
  const keys = s ? [...new Set([...[...builtinKeys, ...idx.customKeys].filter((k) => !lockedKeys.has(k)), ...free])] : free;
  return {
    v: {
      all: false,
      keys,
      who: s ? "student" : "guest",
      paid: sub,
      paid_until: s?.paid_until ?? null,
      owned: idx.paid.filter((t) => owned.has(t.id)).map((t) => t.slug),
      locked: lockedTracks.map((t) => ({ slug: t.slug, title: t.title, emoji: t.emoji, price: t.price, href: t.href })),
      scope: null,
    },
    s,
  };
}

export async function visibleKeys(): Promise<Visible> {
  return (await access()).v;
}

export const canSee = (v: Visible, key: string) => v.all || v.keys.includes(key);

/** Dars sahifasining eng boshida chaqiriladi: yopiq (pullik) bo'lsa sahifa umuman yuborilmaydi. */
export async function gate(path: string) {
  const key = lockKeyFor(path);
  if (!key) return;
  const { v } = await access();
  if (canSee(v, key)) return;
  // mehmon chegaraga yetdi — avval tizimga kirishi kerak, keyin shu darsga qaytadi
  if (v.who === "guest") redirect(`/login?next=${encodeURIComponent(path)}&why=guest`);
  redirect(`/locked?l=${encodeURIComponent(key)}`);
}
