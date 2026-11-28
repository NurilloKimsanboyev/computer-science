import { getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { board, LB_GAMES, LbGame, LbPeriod, recordScore } from "@/lib/server/leaderboard";

const isGame = (g: unknown): g is LbGame => typeof g === "string" && (LB_GAMES as readonly string[]).includes(g);

/** GET /api/leaderboard?game=stars&period=day|week — eng yaxshi 10 ta va o'quvchining o'z o'rni */
export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const game = u.searchParams.get("game");
    const period: LbPeriod = u.searchParams.get("period") === "week" ? "week" : "day";
    if (!isGame(game)) return fail("Noma'lum o'yin.");
    const [rows, s] = await Promise.all([board(game, period), getStudent()]);
    const idx = s ? rows.findIndex((r) => r.student_id === s.id) : -1;
    return ok({
      period,
      total: rows.length,
      top: rows.slice(0, 10).map((r, i) => ({ rank: i + 1, name: r.name, score: r.score, me: !!s && r.student_id === s.id })),
      me: s ? (idx >= 0 ? { rank: idx + 1, score: rows[idx].score } : { rank: null, score: 0 }) : null,
    });
  } catch (e) {
    return serverError(e);
  }
}

/**
 * POST { game, score, ok, time } — faqat tizimga kirgan o'quvchi.
 * Brauzer natijasi to'liq ishonchli emas, shuning uchun aql bovar qilmaydigan qiymatlar rad etiladi.
 */
export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Reytingga kirish uchun tizimga kiring.", 401);
    if (!s.approved) return fail("Hisobingiz hali tasdiqlanmagan.", 403);
    if (!throttle("lb:" + s.id, 40)) return fail("Juda ko'p so'rov.", 429);
    const b = await readJson(req, 2_000);
    if (!b || !isGame(b.game)) return fail("Noto'g'ri so'rov.");
    const score = Math.floor(Number(b.score));
    const hits = Math.floor(Number(b.ok));
    const time = Number(b.time);
    if (![score, hits, time].every(Number.isFinite) || score < 0 || hits < 0 || time < 3) return fail("Noto'g'ri natija.");
    // 1 to'g'ri bosish = ko'pi bilan 90 ball (×3 kombo, ×3 oltin); sekundiga 20 belgidan tez yozib bo'lmaydi
    if (score > hits * 90 + 50 || hits > time * 20 + 10 || score > 500_000) return fail("Natija tekshiruvdan o'tmadi.", 422);
    const saved = score > 0 ? await recordScore({ id: s.id, name: s.name }, b.game, score) : false;
    return ok({ saved });
  } catch (e) {
    return serverError(e);
  }
}
