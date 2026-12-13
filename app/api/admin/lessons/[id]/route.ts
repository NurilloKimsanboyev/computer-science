import { getStore } from "@/lib/server/store";
import { getStaff, Staff } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { cleanBlocks } from "@/lib/content/lessons/blocks";
import { cleanLessonMeta } from "@/lib/server/trackRules";
import { invalidateTracks } from "@/lib/server/tracks";

const canEdit = (s: Staff, l: Record<string, any>) => s.role === "owner" || l.author_id === s.id;

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await getStaff())) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const { id } = await params;
    const store = getStore();
    const l = await store.get("lessons", { id });
    if (!l) return fail("Dars topilmadi.", 404);
    const versions = (await store.list("lesson_versions", { eq: { lesson_id: id } }))
      .sort((a, b) => b.version - a.version)
      .slice(0, 30)
      .map(({ blocks, ...v }) => ({ ...v, blocks_count: Array.isArray(blocks) ? blocks.length : 0 }));
    return ok({ lesson: l, versions });
  } catch (e) {
    return serverError(e);
  }
}

/**
 * Saqlash: { title?, module?, sort?, blocks? } — ishchi nusxa o'zgaradi, eski holat versiyaga yoziladi.
 * E'lon qilingan nusxa (pub) tekshiruvdan o'tmaguncha o'zgarmaydi: talabalar eski versiyani ko'rib turadi.
 * Amallar: { action: "submit" | "approve" | "reject" (note) | "unpublish" | "restore" (version) }
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await getStaff();
    if (!staff) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const { id } = await params;
    const store = getStore();
    const l = await store.get("lessons", { id });
    if (!l) return fail("Dars topilmadi.", 404);
    const b = await readJson(req, 300_000);
    const now = new Date().toISOString();

    if (b?.action === "approve") {
      // Tekshiruvchi: administrator yoki muallifdan boshqa o'qituvchi
      if (staff.role !== "owner" && l.author_id === staff.id) return fail("O'z darsingizni o'zingiz tasdiqlay olmaysiz: boshqa o'qituvchi yoki administrator tekshiradi.", 403);
      if (!Array.isArray(l.blocks) || l.blocks.length === 0) return fail("Bo'sh darsni e'lon qilib bo'lmaydi.");
      const [row] = await store.update("lessons", { id }, { status: "published", pub: { title: l.title, module: l.module ?? "", blocks: l.blocks }, reviewed_by: staff.name, reviewed_at: now, review_note: "", updated_at: now });
      invalidateTracks();
      return ok({ lesson: row });
    }
    if (b?.action === "reject") {
      if (staff.role !== "owner" && l.author_id === staff.id) return fail("O'z darsingizni qaytara olmaysiz.", 403);
      const [row] = await store.update("lessons", { id }, { status: "draft", review_note: String(b?.note ?? "").trim().slice(0, 1000) || "Qayta ishlash kerak", updated_at: now });
      return ok({ lesson: row });
    }

    if (!canEdit(staff, l)) return fail("Faqat o'zingiz yozgan darsni o'zgartira olasiz.", 403);

    if (b?.action === "submit") {
      if (!Array.isArray(l.blocks) || l.blocks.length === 0) return fail("Avval darsga kamida bitta blok qo'shing.");
      const [row] = await store.update("lessons", { id }, { status: "review", review_note: "", updated_at: now });
      return ok({ lesson: row });
    }
    if (b?.action === "unpublish") {
      const [row] = await store.update("lessons", { id }, { pub: null, status: "draft", updated_at: now });
      invalidateTracks();
      return ok({ lesson: row });
    }
    if (b?.action === "restore") {
      const v = (await store.list("lesson_versions", { eq: { lesson_id: id } })).find((x) => x.version === Number(b?.version));
      if (!v) return fail("Versiya topilmadi.", 404);
      await snapshot(l, staff);
      const [row] = await store.update("lessons", { id }, { title: v.title, module: v.module ?? "", blocks: v.blocks, version: (l.version ?? 0) + 1, status: "draft", updated_at: now });
      return ok({ lesson: row });
    }

    // Oddiy saqlash
    const meta = cleanLessonMeta(b, true);
    if (typeof meta === "string") return fail(meta);
    const patch: Record<string, unknown> = { ...meta };
    if (b?.blocks !== undefined) {
      const blocks = cleanBlocks(b.blocks);
      if (typeof blocks === "string") return fail(blocks);
      patch.blocks = blocks;
    }
    const contentChanged = patch.blocks !== undefined || patch.title !== undefined || patch.module !== undefined;
    if (contentChanged) {
      await snapshot(l, staff);
      patch.version = (l.version ?? 0) + 1;
      // O'zgargan matn qayta tekshiruvdan o'tishi kerak (e'lon qilingan nusxa esa joyida qoladi)
      if (l.status !== "draft") patch.status = "draft";
    }
    patch.updated_at = now;
    const [row] = await store.update("lessons", { id }, patch);
    if (patch.sort !== undefined) invalidateTracks();
    return ok({ lesson: row });
  } catch (e) {
    return serverError(e);
  }
}

/** Oldingi holatni versiyalar tarixiga yozadi (oxirgi 30 tasi saqlanadi) */
async function snapshot(l: Record<string, any>, staff: Staff) {
  const store = getStore();
  if (!Array.isArray(l.blocks) || (l.blocks.length === 0 && !l.version)) return;
  await store.insert("lesson_versions", { lesson_id: l.id, version: l.version ?? 0, title: l.title, module: l.module ?? "", blocks: l.blocks, saved_by: staff.name });
  const all = (await store.list("lesson_versions", { eq: { lesson_id: l.id } })).sort((a, b) => b.version - a.version);
  for (const old of all.slice(30)) await store.remove("lesson_versions", { id: old.id });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await getStaff();
    if (!staff) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const { id } = await params;
    const store = getStore();
    const l = await store.get("lessons", { id });
    if (!l) return ok();
    // O'qituvchi faqat hali e'lon qilinmagan o'z darsini o'chiradi; e'lon qilinganini — administrator
    if (staff.role !== "owner" && (l.author_id !== staff.id || l.pub)) return fail("E'lon qilingan darsni faqat administrator o'chiradi.", 403);
    await store.remove("lesson_versions", { lesson_id: id });
    await store.remove("lessons", { id });
    invalidateTracks();
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
