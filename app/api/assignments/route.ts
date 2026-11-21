import { getStore } from "@/lib/server/store";
import { getStudent } from "@/lib/server/auth";
import { fail, ok, serverError } from "@/lib/server/http";
import { publicAssignment } from "@/lib/server/assignments";
import { groupIdsOf } from "@/lib/server/membership";

export async function GET() {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (!s.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    const store = getStore();
    const gids = await groupIdsOf(s);
    const [all, subs] = await Promise.all([
      store.list("assignments", { eq: { published: true }, order: "created_at", asc: false }),
      store.list("submissions", { eq: { student_id: s.id } }),
    ]);
    const items = all
      .filter((a) => s.plan !== "self" && (!a.group_id || gids.includes(a.group_id)))
      .map((a) => {
        const sub = subs.find((x) => x.assignment_id === a.id) ?? null;
        return {
          ...publicAssignment(a),
          done: !!sub,
          submission: sub ? { status: sub.status, score: sub.score, max_score: sub.max_score, submitted_at: sub.submitted_at } : null,
        };
      });
    return ok({ items });
  } catch (e) {
    return serverError(e);
  }
}
