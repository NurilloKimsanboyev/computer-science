import { getStore } from "@/lib/server/store";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";

/** Baholash: { score, feedback }  yoki qayta ochish: { action: "reopen" } */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const { id } = await params;
    const store = getStore();
    const sub = await store.get("submissions", { id });
    if (!sub) return fail("Javob topilmadi.", 404);
    const b = await readJson(req, 5000);

    if (b?.action === "reopen") {
      const [row] = await store.update("submissions", { id }, { status: "submitted", score: null, graded_at: null, edits: 0 });
      return ok({ submission: row });
    }
    const score = Number(b?.score);
    const max = Number(sub.max_score ?? 100);
    if (b?.score === "" || b?.score == null || !Number.isFinite(score) || score < 0 || score > max) return fail(`Ball 0 dan ${max} gacha bo'lishi kerak.`);
    const [row] = await store.update("submissions", { id }, {
      score,
      feedback: String(b?.feedback ?? "").trim().slice(0, 1000),
      status: "graded",
      graded_at: new Date().toISOString(),
    });
    return ok({ submission: row });
  } catch (e) {
    return serverError(e);
  }
}
