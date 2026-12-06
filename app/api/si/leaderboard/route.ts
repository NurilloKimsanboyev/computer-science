import { getStudent } from "@/lib/server/auth";
import { ok, serverError } from "@/lib/server/http";
import { siBoard, type SiBoard } from "@/lib/server/si";

const KINDS: SiBoard[] = ["xp", "fast", "active", "week"];

/** SI kursi reytinglari: top-20 + joriy o'quvchining o'rni va oldingi o'ringacha qolgan farq. */
export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const kind = (KINDS.includes(u.searchParams.get("k") as SiBoard) ? u.searchParams.get("k") : "xp") as SiBoard;
    const rows = await siBoard(kind);
    const me = await getStudent().catch(() => null);
    const idx = me ? rows.findIndex((r) => r.student_id === me.id) : -1;
    const strip = ({ student_id, ...r }: (typeof rows)[number]) => ({ ...r, me: !!me && student_id === me.id });
    return ok({
      kind,
      total: rows.length,
      top: rows.slice(0, 20).map(strip),
      me: idx >= 0 ? { place: idx + 1, row: strip(rows[idx]), ahead: idx > 0 ? strip(rows[idx - 1]) : null } : null,
    });
  } catch (e) {
    return serverError(e);
  }
}
