import { getStore } from "@/lib/server/store";
import { getStaff } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { cleanLessonMeta } from "@/lib/server/trackRules";

/** Yangi dars (qoralama): { track_id, title, slug?, module? } */
export async function POST(req: Request) {
  try {
    const staff = await getStaff();
    if (!staff) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const b = await readJson(req, 10_000);
    const store = getStore();
    const t = await store.get("tracks", { id: String(b?.track_id ?? "") });
    if (!t) return fail("Yo'nalish topilmadi.", 404);
    if (t.kind !== "custom") return fail("Kodda yozilgan bo'limga dars bu yerdan qo'shilmaydi. Unga \"Materiallar\" bo'limidan video yoki izoh qo'shing.");
    const c = cleanLessonMeta(b);
    if (typeof c === "string") return fail(c);
    if (await store.get("lessons", { track_id: t.id, slug: c.slug })) return fail("Bu yo'nalishda shunday manzilli dars bor. Boshqa nom yoki manzil yozing.", 409);
    const siblings = await store.list("lessons", { eq: { track_id: t.id } });
    const row = await store.insert("lessons", {
      track_id: t.id,
      ...c,
      module: c.module ?? "",
      sort: c.sort ?? Math.max(0, ...siblings.map((l) => l.sort ?? 0)) + 10,
      blocks: [],
      pub: null,
      status: "draft",
      review_note: "",
      author_id: staff.id,
      author_name: staff.name,
      reviewed_by: "",
      reviewed_at: null,
      version: 0,
      updated_at: null,
    });
    return ok({ lesson: row });
  } catch (e) {
    return serverError(e);
  }
}
