import { getStore } from "@/lib/server/store";
import { getStaff } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { cleanContent, publicContent } from "@/lib/server/contents";

/** O'qituvchi faqat o'zi qo'shgan materialni o'zgartiradi; administrator — hammasini. */
async function load(id: string) {
  const staff = await getStaff();
  if (!staff) return { err: fail("Ruxsat yo'q. Qaytadan kiring.", 401) };
  const row = await getStore().get("contents", { id });
  if (!row) return { err: fail("Material topilmadi.", 404) };
  if (staff.role !== "owner" && row.author_id !== staff.id) return { err: fail("Faqat o'zingiz qo'shgan materialni o'zgartira olasiz.", 403) };
  return { row };
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { err, row } = await load(id);
    if (err) return err;
    const b = await readJson(req, 40_000);
    const c = cleanContent({ ...b, kind: b?.kind ?? row!.kind }, true);
    if (typeof c === "string") return fail(c);
    if (c.kind && c.kind !== row!.kind && c.url === undefined) return fail("Turini o'zgartirganda havolani ham kiriting.");
    const [upd] = await getStore().update("contents", { id }, { ...c, updated_at: new Date().toISOString() });
    return ok({ item: publicContent(upd) });
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { err } = await load(id);
    if (err) return err;
    await getStore().remove("contents", { id });
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
