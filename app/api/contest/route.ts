import { getStudent } from "@/lib/server/auth";
import { contest, type Row } from "@/lib/server/contest";
import { ok, serverError } from "@/lib/server/http";

/** GET /api/contest — haftalik tanlov: tez yozish va ingliz tili, o'tgan hafta g'oliblari */
export async function GET() {
  try {
    const [c, s] = await Promise.all([contest(), getStudent()]);
    const view = (rows: Row[], n = 10) => ({
      top: rows.slice(0, n).map((r, i) => ({ rank: i + 1, name: r.name, score: r.score, extra: r.extra ?? null, me: !!s && r.id === s.id })),
      total: rows.length,
      me: s ? (() => { const i = rows.findIndex((r) => r.id === s.id); return i >= 0 ? { rank: i + 1, score: rows[i].score } : { rank: null, score: 0 }; })() : null,
    });
    const pub = (rows: Row[]) => rows.map((r, i) => ({ rank: i + 1, name: r.name, score: r.score }));
    return ok({
      from: c.from,
      ends_at: c.ends_at,
      last: { from: c.last_from, to: c.last_to, typing: pub(c.last_typing), english: pub(c.last_english) },
      typing: view(c.typing),
      english: view(c.english),
    });
  } catch (e) {
    return serverError(e);
  }
}
