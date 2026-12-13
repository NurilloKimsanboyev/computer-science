import { getStore } from "@/lib/server/store";
import { adminGuard, ownerGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { extend } from "@/lib/config/plans";

/** action: "approve" | "revoke" | "logout" | "extend" ({ days }, mustaqil o'quvchi obunasini qo'lda uzaytirish/qisqartirish) */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const { id } = await params;
    const b = await readJson(req, 1000);
    const store = getStore();
    const s = await store.get("students", { id });
    if (!s) return fail("Talaba topilmadi.", 404);
    const sv = (s.sv ?? 0) + 1; // eski sessiyalar bekor bo'ladi

    if (b?.action === "approve") {
      await store.update("students", { id }, { approved: true });
      return ok();
    }
    if (b?.action === "revoke") {
      await store.update("students", { id }, { approved: false, sv });
      return ok();
    }
    if (b?.action === "extend") {
      const days = Math.round(Number(b?.days));
      if (!Number.isFinite(days) || days === 0 || Math.abs(days) > 3650) return fail("Kunlar sonini kiriting.");
      const paid_until = extend(s.paid_until, days);
      await store.update("students", { id }, { paid_until });
      return ok({ paid_until });
    }
    if (b?.action === "logout") {
      // barcha qurilmalardagi sessiyalar bekor qilinadi (keyingi kirish yana Telegram orqali)
      await store.update("students", { id }, { sv });
      return ok();
    }
    return fail("Noma'lum amal.");
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const { id } = await params;
    const store = getStore();
    await store.remove("submissions", { student_id: id });
    await store.remove("progress", { student_id: id });
    for (const t of ["payments", "lesson_log", "ai_usage", "roster", "english_progress", "check_usage", "lesson_attempts"]) await store.remove(t, { student_id: id });
    await store.remove("students", { id });
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
