import { getStore } from "@/lib/server/store";
import { groupIdsOf } from "@/lib/server/membership";
import { getStudent } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { answerSlots, MAX_ANSWER_CHARS, MAX_EDITS, MAX_TOTAL_CHARS } from "@/lib/dashboard/assignmentRules";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (!s.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    const { id } = await params;
    const store = getStore();
    const a = await store.get("assignments", { id });
    if (!a || !a.published || s.plan === "self" || (a.group_id && !(await groupIdsOf(s)).includes(a.group_id))) return fail("Topshiriq topilmadi.", 404);

    // Vaqt FAQAT server soatidan olinadi; brauzer yuborgan hech qanday vaqt/ball/holat e'tiborga olinmaydi
    const now = new Date();
    if (a.config?.hard_deadline === true && a.due_at && now.getTime() > Date.parse(a.due_at)) {
      return fail("Topshirish muddati tugagan.", 403);
    }

    const b = await readJson(req, 40_000);
    const slots = answerSlots(a);
    const raw: unknown = b?.answers;
    if (!Array.isArray(raw) || raw.length !== slots) return fail("Hamma savolga javob bering.");
    const answers = raw.map((x) => String(x ?? "").replace(/\r/g, "").trim());
    if (answers.some((x) => x.length === 0)) return fail("Hamma savolga javob bering.");
    if (answers.some((x) => x.length > MAX_ANSWER_CHARS)) return fail(`Har bir javob ${MAX_ANSWER_CHARS} belgidan oshmasin.`);
    if (answers.join("").length > MAX_TOTAL_CHARS) return fail("Javoblar juda uzun.");

    const prev = await store.get("submissions", { assignment_id: id, student_id: s.id });
    if (prev?.status === "graded") return fail("Javobingiz baholangan, o'zgartirib bo'lmaydi.", 403);
    if (prev && (prev.edits ?? 0) >= MAX_EDITS) return fail(`Javobni ko'pi bilan ${MAX_EDITS} marta o'zgartirish mumkin.`, 403);

    // Ball, holat, birinchi topshirish vaqti serverda belgilanadi; talaba ularga ta'sir qila olmaydi
    const saved = await store.upsert(
      "submissions",
      {
        assignment_id: id,
        student_id: s.id,
        answer: { answers },
        score: null,
        max_score: a.config?.max ?? 100,
        status: "submitted",
        feedback: "",
        first_submitted_at: prev?.first_submitted_at ?? now.toISOString(),
        submitted_at: now.toISOString(),
        edits: prev ? (prev.edits ?? 0) + 1 : 0,
      },
      ["assignment_id", "student_id"],
    );
    return ok({ status: saved.status, edits: saved.edits, submitted_at: saved.submitted_at });
  } catch (e) {
    return serverError(e);
  }
}
