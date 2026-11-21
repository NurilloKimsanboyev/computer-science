import { getStore } from "@/lib/server/store";
import { extend } from "@/lib/plans";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";


/** { action: "approve" | "reject", note? } */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const { id } = await params;
    const b = await readJson(req, 4000);
    const store = getStore();
    const p = await store.get("payments", { id });
    if (!p) return fail("To'lov topilmadi.", 404);
    if (p.status !== "pending") return fail("Bu to'lov allaqachon ko'rib chiqilgan.", 409);
    const note = String(b?.note ?? "").trim().slice(0, 300);
    if (b?.action === "approve") {
      const s = await store.get("students", { id: p.student_id });
      if (!s) return fail("Talaba topilmadi.", 404);
      const paid_until = extend(s.paid_until, 30 * Number(p.months || 1));
      await store.update("students", { id: s.id }, { paid_until });
      const [row] = await store.update("payments", { id }, { status: "approved", admin_note: note, decided_at: new Date().toISOString() });
      return ok({ payment: row, paid_until });
    }
    if (b?.action === "reject") {
      const [row] = await store.update("payments", { id }, { status: "rejected", admin_note: note || "To'lov topilmadi", decided_at: new Date().toISOString() });
      return ok({ payment: row });
    }
    return fail("Noto'g'ri amal.");
  } catch (e) {
    return serverError(e);
  }
}
