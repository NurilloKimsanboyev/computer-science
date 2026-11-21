import { getStore } from "@/lib/server/store";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";

/** { action: "approveAll", group_id? } — kutayotgan hamma talabani tasdiqlaydi. */
export async function POST(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 1000);
    if (b?.action !== "approveAll") return fail("Noma'lum amal.");
    const eq: Record<string, unknown> = { approved: false };
    if (b.group_id) eq.group_id = String(b.group_id);
    const store = getStore();
    // Mustaqil o'quvchilar bu yerda tasdiqlanmaydi (ular kirishi to'xtatilgan bo'lishi mumkin)
    const rows = (await store.list("students", { eq })).filter((s) => s.plan !== "self");
    for (const s of rows) await store.update("students", { id: s.id }, { approved: true });
    return ok({ count: rows.length });
  } catch (e) {
    return serverError(e);
  }
}
