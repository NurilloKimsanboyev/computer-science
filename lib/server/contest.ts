import { getStore } from "./store";
import { boardFor, dayKey, LB_GAMES, lastWeekDays, publicName, weekDays } from "./leaderboard";

/**
 * Haftalik tanlov (dushanba 00:00 — yakshanba 23:59, Toshkent vaqti).
 *  • Tez yozish: 5 ta typing o'yinining har birida haftalik o'rin → ochko (1-o'rin 10, 2-o'rin 9 … 10-o'rin 1, qatnashgan har kim kamida 1).
 *    O'yinlarning ball shkalasi har xil, shuning uchun ballar emas, o'rinlar qo'shiladi — adolatli.
 *  • Ingliz tili: hafta davomida to'plangan XP (kuniga ko'pi bilan 1500 hisoblanadi).
 * Reytingda to'liq familiya ko'rsatilmaydi: «Alisher V.»
 */
export type Row = { id: string; name: string; score: number; extra?: string };
const DAY_XP_CAP = 1500;

async function typing(days: string[]): Promise<Row[]> {
  const pts = new Map<string, { name: string; score: number; games: number }>();
  for (const g of LB_GAMES) {
    const rows = await boardFor(g, days);
    rows.forEach((r, i) => {
      const cur = pts.get(r.student_id) ?? { name: r.name, score: 0, games: 0 };
      cur.score += Math.max(1, 10 - i);
      cur.games += 1;
      pts.set(r.student_id, cur);
    });
  }
  return [...pts.entries()].map(([id, v]) => ({ id, name: v.name, score: v.score, extra: `${v.games} ta o'yin` })).sort((a, b) => b.score - a.score);
}

async function english(days: string[]): Promise<Row[]> {
  const set = new Set(days);
  const rows = await getStore().list("english_progress");
  const scored: { id: string; score: number }[] = [];
  for (const r of rows) {
    const d = (r.data && typeof r.data === "object" ? r.data.days : null) ?? {};
    let xp = 0;
    for (const [k, v] of Object.entries(d as Record<string, { xp?: number }>)) if (set.has(k)) xp += Math.min(DAY_XP_CAP, Math.max(0, Number(v?.xp) || 0));
    if (xp > 0) scored.push({ id: String(r.student_id), score: xp });
  }
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 50);
  const names = await Promise.all(top.map((x) => getStore().get("students", { id: x.id })));
  return top.map((x, i) => ({ ...x, name: publicName(String(names[i]?.name ?? "O'quvchi")) }));
}

const cache = new Map<string, { at: number; v: unknown }>();
async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const c = cache.get(key);
  if (c && Date.now() - c.at < 60_000) return c.v as T;
  const v = await fn();
  cache.set(key, { at: Date.now(), v });
  return v;
}

export async function contest() {
  const cur = weekDays();
  const last = lastWeekDays();
  const k = dayKey();
  const [ty, en, lty, len] = await Promise.all([
    cached("ty:" + k, () => typing(cur)),
    cached("en:" + k, () => english(cur)),
    cached("lty:" + last[0], () => typing(last)),
    cached("len:" + last[0], () => english(last)),
  ]);
  // hafta tugashi: yakshanba 23:59:59 (Toshkent) → UTC
  const sun = new Date(Date.parse(cur[0] + "T00:00:00+05:00") + 7 * 86400_000 - 1000).toISOString();
  return { from: cur[0], ends_at: sun, last_from: last[0], last_to: last[6], typing: ty, english: en, last_typing: lty.slice(0, 3), last_english: len.slice(0, 3) };
}
