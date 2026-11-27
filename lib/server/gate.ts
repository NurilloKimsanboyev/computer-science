import { redirect } from "next/navigation";
import { getStore } from "./store";
import { getStaff, getStudent, StudentRow } from "./auth";
import { getSettings } from "./settings";
import { lockKeyFor, openKeysOf, unlockSections } from "@/lib/unlockCatalog";
import { lessonSections } from "@/lib/lessons";
import { isPaid } from "@/lib/plans";
import { packageKeys } from "@/lib/packages";
import { groupIdsOf } from "./membership";
import { openTrackKeys } from "./tracks";

export type Visible = {
  all: boolean;
  keys: string[];
  who: "public" | "admin" | "student" | "guest" | "self";
  /** faqat mustaqil o'quvchi uchun */
  paid?: boolean;
  paid_until?: string | null;
  done?: string[];
  trial?: boolean;
  /** Guruh talabasi: paketlaridagi mavzular (menyuda faqat shular ko'rsatiladi); null — cheklovsiz */
  scope?: string[] | null;
  groups?: string[];
};

const quizKeys = unlockSections.filter((s) => !lessonSections.some((l) => l.id === s.id)).flatMap((s) => s.lessons.map((l) => l.href));

/**
 * Mustaqil o'quvchi: har bo'lim ichida darslar KETMA-KET ochiladi
 * (oldingisini "tugatdim" qilmaguncha keyingisi yopiq). Obunasiz — faqat har bo'limning 1-darsi (sinov).
 */
export function selfKeys(done: Set<string>, paid: boolean, trial: boolean): string[] {
  const out: string[] = [];
  for (const sec of lessonSections) {
    sec.lessons.forEach((l, i) => {
      const reachable = i === 0 || done.has(sec.lessons[i - 1].href) || done.has(l.href);
      const allowed = paid || (trial && i === 0);
      if (reachable && allowed) out.push(l.href);
    });
  }
  if (paid) out.push(...quizKeys);
  return out;
}

async function access(): Promise<{ v: Visible; s: StudentRow | null }> {
  const r = await access0();
  if (r.v.all) return r;
  const open = await openTrackKeys();
  if (!open.length) return r;
  const keys = [...new Set([...r.v.keys, ...open])];
  // Hammaga ochiq yo'nalishlar paket cheklovidan qat'i nazar ko'rinadi
  return { ...r, v: { ...r.v, keys, scope: r.v.scope ? [...new Set([...r.v.scope, ...open])] : r.v.scope } };
}

async function access0(): Promise<{ v: Visible; s: StudentRow | null }> {
  if (process.env.PUBLIC_LESSONS === "1") return { v: { all: true, keys: [], who: "public" }, s: null };
  if (await getStaff()) return { v: { all: true, keys: [], who: "admin" }, s: null };
  const s = await getStudent();
  if (!s) return { v: { all: false, keys: [], who: "guest" }, s };
  if (s.plan === "self") {
    if (!s.approved) return { v: { all: false, keys: [], who: "self", paid: false, done: [] }, s }; // ustoz kirishni to'xtatgan
    const [logs, st] = await Promise.all([getStore().list("lesson_log", { eq: { student_id: s.id } }), getSettings()]);
    if (!st.self_enabled) return { v: { all: false, keys: [], who: "self", paid: false, done: [] }, s }; // mustaqil o'qish o'chirilgan
    const done = new Set(logs.filter((l) => l.done_at).map((l) => l.key as string));
    const paid = isPaid(s.paid_until);
    return { v: { all: false, keys: selfKeys(done, paid, st.trial), who: "self", paid, paid_until: s.paid_until ?? null, done: [...done], trial: st.trial }, s };
  }
  const ids = s.approved ? await groupIdsOf(s) : [];
  if (!ids.length) return { v: { all: false, keys: [], who: "student" }, s };
  const groups = (await Promise.all(ids.map((id) => getStore().get("groups", { id })))).filter(Boolean) as Record<string, any>[];
  const keys = new Set<string>();
  for (const g of groups) for (const k of openKeysOf(g)) keys.add(k);
  // Paketi belgilanmagan (eski) guruh bo'lsa — menyu cheklanmaydi
  const scope = groups.some((g) => !g.package) ? null : [...new Set(groups.flatMap((g) => packageKeys(g.package, g.hours)))];
  return { v: { all: false, keys: [...keys], who: "student", scope, groups: groups.map((g) => g.id) }, s };
}

export async function visibleKeys(): Promise<Visible> {
  return (await access()).v;
}

export const canSee = (v: Visible, key: string) => v.all || v.keys.includes(key);

/** Dars sahifasining eng boshida chaqiriladi: yopiq bo'lsa sahifa umuman yuborilmaydi. */
export async function gate(path: string) {
  const key = lockKeyFor(path);
  if (!key) return;
  const { v, s } = await access();
  if (!canSee(v, key)) redirect(`/locked?l=${encodeURIComponent(key)}`);
  // Mustaqil o'quvchi darsni birinchi marta ochgan vaqt (server soati) — "tugatdim" tekshiruvi uchun
  if (s && v.who === "self") {
    const store = getStore();
    if (!(await store.get("lesson_log", { student_id: s.id, key }))) {
      await store.insert("lesson_log", { student_id: s.id, key, opened_at: new Date().toISOString(), done_at: null }).catch(() => undefined);
    }
  }
}
