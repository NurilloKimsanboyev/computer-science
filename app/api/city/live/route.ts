import { ok } from "@/lib/server/http";
import { dayOf, visitsOfDay } from "@/lib/server/visits";

/**
 * Shaharcha uchun jonli statistika: oxirgi 10 daqiqada faol bo'lgan mehmonlar soni va ular hozir qaysi sahifada.
 * Faqat yig'ma sonlar qaytadi (kim ekani emas). Natija 30 soniya keshda turadi — baza ortiqcha yuklanmaydi.
 */
export const dynamic = "force-dynamic";

type Live = { total: number; paths: Record<string, number>; at: string };
let cache: { at: number; data: Live } | null = null;
const WINDOW_MS = 10 * 60_000;

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.at < 30_000) return ok(cache.data);
  try {
    const rows = await visitsOfDay(dayOf(now));
    const since = now - WINDOW_MS;
    const paths: Record<string, number> = {};
    let total = 0;
    for (const r of rows) {
      const t = Date.parse(String(r.last_at ?? ""));
      if (!(t >= since)) continue;
      total++;
      const p = typeof r.last_path === "string" && r.last_path.startsWith("/") ? r.last_path.slice(0, 120) : "/";
      paths[p] = (paths[p] ?? 0) + 1;
    }
    const data: Live = { total, paths, at: new Date(now).toISOString() };
    cache = { at: now, data };
    return ok(data);
  } catch {
    return ok({ total: 0, paths: {}, at: new Date(now).toISOString() });
  }
}
