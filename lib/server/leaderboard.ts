import { getStore, Row } from "./store";

/** Reytingdagi o'yinlar */
export const LB_GAMES = ["stars", "archer", "jump", "mole", "strike"] as const;
export type LbGame = (typeof LB_GAMES)[number];
export type LbPeriod = "day" | "week";
export type LbRow = { student_id: string; name: string; score: number };

const TZ_MS = 5 * 3600_000; // Asia/Tashkent (UTC+5, yozgi vaqt yo'q)

/** Toshkent vaqti bo'yicha sana: YYYY-MM-DD */
export const dayKey = (t = Date.now()) => new Date(t + TZ_MS).toISOString().slice(0, 10);

/** Joriy hafta kunlari: dushanbadan bugungacha (Toshkent vaqti) */
/** O'tgan haftaning 7 kuni (dushanba–yakshanba) */
export function lastWeekDays(t = Date.now()): string[] {
  const d = new Date(t + TZ_MS);
  const dow = (d.getUTCDay() + 6) % 7;
  const mon = t - (dow + 7) * 86400_000;
  return Array.from({ length: 7 }, (_, i) => dayKey(mon + i * 86400_000));
}

export function weekDays(t = Date.now()): string[] {
  const d = new Date(t + TZ_MS);
  const dow = (d.getUTCDay() + 6) % 7; // 0 = dushanba
  return Array.from({ length: dow + 1 }, (_, i) => dayKey(t - (dow - i) * 86400_000));
}

/** "Alisher Valiyev" → "Alisher V." — reytingda to'liq familiya ko'rsatilmaydi */
export function publicName(full: string): string {
  const p = String(full || "").trim().split(/\s+/).filter(Boolean);
  if (!p.length) return "O'quvchi";
  return p.length > 1 ? `${p[0]} ${p[1][0].toUpperCase()}.` : p[0];
}

const cache = new Map<string, { at: number; rows: LbRow[] }>();
const TTL = 20_000;

async function dayRows(game: LbGame, day: string): Promise<Row[]> {
  return getStore().list("game_scores", { eq: { game, day }, order: "score", asc: false, limit: 200 });
}

/** Saralangan reyting (har o'quvchidan eng yaxshi natija) */
export async function board(game: LbGame, period: LbPeriod): Promise<LbRow[]> {
  return boardFor(game, period === "day" ? [dayKey()] : weekDays());
}

/** Berilgan kunlar bo'yicha reyting (masalan, o'tgan hafta) */
export async function boardFor(game: LbGame, days: string[]): Promise<LbRow[]> {
  const key = `${game}:${days[0]}:${days[days.length - 1]}:${dayKey()}`;
  const c = cache.get(key);
  if (c && Date.now() - c.at < TTL) return c.rows;
  const lists = await Promise.all(days.map((d) => dayRows(game, d)));
  const best = new Map<string, LbRow>();
  for (const r of lists.flat()) {
    const id = String(r.student_id);
    const sc = Number(r.score) || 0;
    const cur = best.get(id);
    if (!cur || sc > cur.score) best.set(id, { student_id: id, name: publicName(String(r.name ?? "")), score: sc });
  }
  const rows = [...best.values()].sort((a, b) => b.score - a.score);
  cache.set(key, { at: Date.now(), rows });
  return rows;
}

/** Natijani yozadi: o'quvchining shu kungi eng yaxshi bali saqlanadi */
export async function recordScore(student: { id: string; name: string }, game: LbGame, score: number): Promise<boolean> {
  const store = getStore();
  const day = dayKey();
  const prev = await store.get("game_scores", { student_id: student.id, game, day });
  if (prev && Number(prev.score) >= score) return false;
  await store.upsert(
    "game_scores",
    { student_id: student.id, game, day, score, name: student.name, updated_at: new Date().toISOString() },
    ["student_id", "game", "day"],
  );
  for (const k of cache.keys()) if (k.startsWith(game + ":")) cache.delete(k);
  return true;
}
