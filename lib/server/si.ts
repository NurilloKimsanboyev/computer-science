// SI kursi: serverda saqlash va reytinglar.
// Brauzer progressni yuboradi, server uni tozalaydi, mavjud holat bilan birlashtiradi va aldashga qarshi cheklaydi:
//  - bir kunda ko'pi bilan SI_DAILY_NEW ta yangi dars "o'zlashtirildi" bo'lishi mumkin;
//  - darsda kamida 45 soniya bo'lmagan dars o'zlashtirilgan deb qabul qilinmaydi;
//  - faollik kunlari faqat bugungi sana uchun o'zgaradi;
//  - XP va reyting ko'rsatkichlari serverda qayta hisoblanadi.
import { getStore, Row } from "./store";
import { publicName, dayKey as tzDay, weekDays } from "./leaderboard";
import { SI_LESSON_IDS, SI_MODULE_IDS, SI_MODULES } from "@/lib/si/course";
import { cleanProgress, emptyProgress, mergeProgress, stats, totalXp } from "@/lib/si/engine";
import type { SiProgress } from "@/lib/si/types";

export const SI_DAILY_NEW = 8;
const MIN_SEC = 45;

export const cleanSi = (raw: unknown) => cleanProgress(raw, SI_LESSON_IDS, SI_MODULE_IDS);

export async function loadSi(studentId: string): Promise<{ data: SiProgress; row: Row | null }> {
  const row = await getStore().get("si_progress", { student_id: studentId });
  return { data: row ? cleanSi(row.data) : emptyProgress(), row };
}

function weekXp(p: SiProgress): number {
  return weekDays().reduce((n, d) => n + (p.days[d] ?? 0), 0);
}

export async function saveSi(student: { id: string; name: string }, incomingRaw: unknown) {
  const { data: stored, row } = await loadSi(student.id);
  const incoming = cleanSi(incomingRaw);
  const today = tzDay();

  // faollik kunlari: faqat bugungi kun brauzerdan qabul qilinadi (kunlik XP chegarasi bilan)
  incoming.days = { ...stored.days };
  const reqDays = (incomingRaw as any)?.days;
  const todayXp = typeof reqDays?.[today] === "number" ? Math.max(0, Math.min(1500, Math.round(reqDays[today]))) : 0;
  if (todayXp > (stored.days[today] ?? 0)) incoming.days[today] = todayXp;

  const merged = mergeProgress(stored, incoming);

  // yangi o'zlashtirilgan darslarni tekshirish
  const meta = (row?.meta && typeof row.meta === "object" ? row.meta : {}) as { day?: string; newCount?: number };
  let newCount = meta.day === today ? meta.newCount ?? 0 : 0;
  let dropped = 0;
  for (const [id, s] of Object.entries(merged.lessons)) {
    const was = stored.lessons[id]?.mastered;
    if (!s.mastered || was) continue;
    if ((s.timeSec ?? 0) < MIN_SEC || newCount >= SI_DAILY_NEW) {
      s.mastered = false;
      s.challenge = stored.lessons[id]?.challenge ?? false;
      dropped++;
    } else newCount++;
  }
  // boss natijasi faqat moduldan kamida bitta dars o'zlashtirilgan bo'lsa saqlanadi
  for (const k of Object.keys(merged.bosses)) {
    const m = SI_MODULES.find((x) => x.id === k);
    if (!stored.bosses[k] && !m?.lessons.some((l) => merged.lessons[l.id]?.mastered)) delete merged.bosses[k];
  }

  const st = stats(merged);
  await getStore().upsert(
    "si_progress",
    {
      student_id: student.id,
      name: publicName(student.name),
      data: merged,
      meta: { day: today, newCount },
      xp: totalXp(merged),
      mastered: st.mastered,
      first_mastered: st.firstMastered,
      first_rate: st.firstRate,
      active7: st.active7,
      streak: st.streak,
      week_xp: weekXp(merged),
      updated_at: new Date().toISOString(),
    },
    ["student_id"],
  );
  cache.clear();
  return { data: merged, dropped };
}

/* ───────── reytinglar ───────── */
export type SiBoard = "xp" | "fast" | "active" | "week";
export type SiLbRow = { student_id: string; name: string; xp: number; mastered: number; first_mastered: number; first_rate: number; active7: number; streak: number; week_xp: number };
const cache = new Map<string, { at: number; rows: SiLbRow[] }>();

const ORDER: Record<SiBoard, (a: SiLbRow, b: SiLbRow) => number> = {
  xp: (a, b) => b.xp - a.xp,
  fast: (a, b) => b.first_mastered - a.first_mastered || b.first_rate - a.first_rate || b.xp - a.xp,
  active: (a, b) => b.active7 - a.active7 || b.streak - a.streak || b.week_xp - a.week_xp,
  week: (a, b) => b.week_xp - a.week_xp || b.xp - a.xp,
};

export async function siBoard(kind: SiBoard): Promise<SiLbRow[]> {
  const c = cache.get(kind);
  if (c && Date.now() - c.at < 30_000) return c.rows;
  const col = kind === "fast" ? "first_mastered" : kind === "active" ? "active7" : kind === "week" ? "week_xp" : "xp";
  const rows = await getStore().list("si_progress", {
    order: col,
    asc: false,
    limit: 300,
    select: "student_id,name,xp,mastered,first_mastered,first_rate,active7,streak,week_xp,updated_at",
  });
  const week = new Set(weekDays());
  const now = Date.now();
  const out: SiLbRow[] = rows
    .map((r) => {
      const fresh = now - Date.parse(String(r.updated_at ?? 0)) < 7 * 86400_000;
      const updatedDay = tzDay(Date.parse(String(r.updated_at ?? 0)) || 0);
      return {
        student_id: String(r.student_id),
        name: String(r.name ?? "O'quvchi"),
        xp: Number(r.xp) || 0,
        mastered: Number(r.mastered) || 0,
        first_mastered: Number(r.first_mastered) || 0,
        first_rate: Number(r.first_rate) || 0,
        // faollik ko'rsatkichlari eskirgan bo'lsa (7 kundan beri kirmagan) — 0
        active7: fresh ? Number(r.active7) || 0 : 0,
        streak: fresh ? Number(r.streak) || 0 : 0,
        week_xp: week.has(updatedDay) ? Number(r.week_xp) || 0 : 0,
      };
    })
    .filter((r) => r.xp > 0)
    .sort(ORDER[kind]);
  cache.set(kind, { at: Date.now(), rows: out });
  return out;
}
