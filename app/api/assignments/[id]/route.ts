import { getStore } from "@/lib/server/store";
import { groupIdsOf } from "@/lib/server/membership";
import { getStudent } from "@/lib/server/auth";
import { fail, ok, serverError } from "@/lib/server/http";
import { publicAssignment } from "@/lib/server/assignments";
import { MAX_EDITS } from "@/lib/dashboard/assignmentRules";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (!s.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    const { id } = await params;
    const store = getStore();
    const a = await store.get("assignments", { id });
    if (!a || !a.published || s.plan === "self" || (a.group_id && !(await groupIdsOf(s)).includes(a.group_id))) return fail("Topshiriq topilmadi.", 404);
    const sub = await store.get("submissions", { assignment_id: id, student_id: s.id });
    return ok({
      assignment: publicAssignment(a),
      max_edits: MAX_EDITS,
      submission: sub
        ? {
            status: sub.status,
            score: sub.score,
            max_score: sub.max_score,
            feedback: sub.feedback,
            first_submitted_at: sub.first_submitted_at,
            submitted_at: sub.submitted_at,
            edits: sub.edits ?? 0,
            answers: sub.answer?.answers ?? [],
          }
        : null,
    });
  } catch (e) {
    return serverError(e);
  }
}
