import { getStore } from "@/lib/server/store";
import { extend, speakDailyOf } from "@/lib/config/plans";
import { ownerGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { notifyDecision } from "@/lib/server/notify";

/** { action: "approve" | "reject", note? } — obuna muddatini uzaytiradi yoki kursni ochadi */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const { id } = await params;
    const b = await readJson(req, 4000);
    const store = getStore();
    const p = await store.get("payments", { id });
    if (!p) return fail("To'lov topilmadi.", 404);
    if (p.status !== "pending") return fail("Bu to'lov allaqachon ko'rib chiqilgan.", 409);
    const note = String(b?.note ?? "").trim().slice(0, 300);
    const now = new Date().toISOString();
    if (b?.action === "approve") {
      const s = await store.get("students", { id: p.student_id });
      if (!s) return fail("O'quvchi topilmadi.", 404);
      if (p.kind === "track") {
        if (!p.track_id || !(await store.get("tracks", { id: p.track_id }))) return fail("Kurs topilmadi (o'chirilgan bo'lishi mumkin).", 404);
        if (!(await store.get("purchases", { student_id: s.id, track_id: p.track_id }))) {
          await store.insert("purchases", { student_id: s.id, track_id: p.track_id, payment_id: p.id });
        }
        const [row] = await store.update("payments", { id }, { status: "approved", admin_note: note, decided_at: now });
        const t = await store.get("tracks", { id: p.track_id });
        await notifyDecision(row as any, s as any, t ? String(t.title) : null);
        return ok({ payment: row });
      }
      const days = 30 * Number(p.months || 1);
      // Speaking simulyatori obunasi: faqat speak_until va kunlik limit
      const daily = speakDailyOf(p.kind);
      if (daily) {
        const speak_until = extend(s.speak_until as string | null, days);
        await store.update("students", { id: s.id }, { speak_until, speak_daily: daily });
        const [row] = await store.update("payments", { id }, { status: "approved", admin_note: note, decided_at: now });
        await notifyDecision(row as any, s as any, null, speak_until);
        return ok({ payment: row, speak_until });
      }
      // SAT®ga tayyorlov kursi obunasi: faqat sat_until
      if (p.kind === "sat") {
        const sat_until = extend(s.sat_until as string | null, days);
        await store.update("students", { id: s.id }, { sat_until });
        const [row] = await store.update("payments", { id }, { status: "approved", admin_note: note, decided_at: now });
        await notifyDecision(row as any, s as any, null, sat_until);
        return ok({ payment: row, sat_until });
      }
      const paid_until = extend(s.paid_until, days);
      // Maxsus tarif: oddiy obuna imkoniyatlari + Maxsus (pro_until) muddati
      const patch: Record<string, string> = { paid_until };
      if (p.kind === "pro") patch.pro_until = extend(s.pro_until as string | null, days);
      await store.update("students", { id: s.id }, patch);
      const [row] = await store.update("payments", { id }, { status: "approved", admin_note: note, decided_at: now });
      await notifyDecision(row as any, s as any, null, patch.pro_until ?? paid_until);
      return ok({ payment: row, paid_until, pro_until: patch.pro_until ?? null });
    }
    if (b?.action === "reject") {
      const [row] = await store.update("payments", { id }, { status: "rejected", admin_note: note || "To'lov topilmadi", decided_at: now });
      const s = await store.get("students", { id: p.student_id });
      if (s) {
        const t = p.track_id ? await store.get("tracks", { id: p.track_id }) : null;
        await notifyDecision(row as any, s as any, t ? String(t.title) : null);
      }
      return ok({ payment: row });
    }
    return fail("Noto'g'ri amal.");
  } catch (e) {
    return serverError(e);
  }
}
