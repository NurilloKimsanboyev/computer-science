import { getStore } from "@/lib/server/store";
import { getStaff } from "@/lib/server/auth";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";
import { invalidateTracks } from "@/lib/server/tracks";
import { cleanTrack } from "@/lib/server/trackRules";

/** Yo'nalishni tahrirlash. Kodda yozilgan bo'limlarda faqat nom, emoji, tavsif, toifa, daraja va tartib o'zgaradi. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await getStaff())) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const { id } = await params;
    const store = getStore();
    const t = await store.get("tracks", { id });
    if (!t) return fail("Yo'nalish topilmadi.", 404);
    const c = cleanTrack(await readJson(req, 10_000), true);
    if (typeof c === "string") return fail(c);
    if (t.kind === "builtin") {
      delete c.access; // kodda yozilgan bo'limlar guruh qulfi bilan ishlaydi
      delete c.status;
    }
    const [row] = await store.update("tracks", { id }, { ...c, updated_at: new Date().toISOString() });
    invalidateTracks();
    return ok({ track: row });
  } catch (e) {
    return serverError(e);
  }
}

/** Faqat administrator, faqat dashboardda yaratilgan yo'nalish (darslari bilan birga) */
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const { id } = await params;
    const store = getStore();
    const t = await store.get("tracks", { id });
    if (!t) return ok();
    if (t.kind === "builtin") return fail("Kodda yozilgan bo'limni o'chirib bo'lmaydi.", 400);
    for (const l of await store.list("lessons", { eq: { track_id: id } })) await store.remove("lesson_versions", { lesson_id: l.id });
    await store.remove("lessons", { track_id: id });
    await store.remove("tracks", { id });
    invalidateTracks();
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
