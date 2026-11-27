import { getStore } from "@/lib/server/store";
import { hashPin, pinProblem } from "@/lib/server/auth";
import { adminGuard, ownerGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { randomInt } from "crypto";
import { extend } from "@/lib/plans";

/** action: "approve" | "revoke" | "resetPin" | "extend" ({ days }, mustaqil o'quvchi obunasini qo'lda uzaytirish/qisqartirish) */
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
    if (b?.action === "resetPin") {
      let pin = "";
      do pin = String(randomInt(0, 1_000_000)).padStart(6, "0");
      while (pinProblem(pin, s.phone));
      await store.update("students", { id }, { pin_hash: hashPin(pin), fail_count: 0, lock_level: 0, locked_until: null, sv });
      return ok({ pin });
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
    for (const t of ["payments", "lesson_log", "ai_usage"]) await store.remove(t, { student_id: id });
    await store.remove("students", { id });
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
