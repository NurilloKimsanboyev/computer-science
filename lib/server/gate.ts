import { redirect } from "next/navigation";
import { getStore } from "./store";
import { getStaff, getStudent, StudentRow } from "./auth";
import { lockKeyFor, unlockSections } from "@/lib/unlockCatalog";
import { isPaid } from "@/lib/plans";
import { accessIndex, type PaidTrack } from "./tracks";

/**
 * Kirish modeli (v8):
 *  - Barcha darslar bepul va hammaga ochiq — ro'yxatdan o'tmagan mehmonga ham.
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
  const keys = [...new Set([...builtinKeys, ...idx.customKeys])].filter((k) => !lockedKeys.has(k));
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
  if (!canSee(v, key)) redirect(`/locked?l=${encodeURIComponent(key)}`);
}
