import { getStore } from "@/lib/server/store";
import { getStudent } from "@/lib/server/auth";
import { fail, ok, serverError } from "@/lib/server/http";
import { canSee, visibleKeys } from "@/lib/server/gate";
import { byOrder, publicContent } from "@/lib/server/contents";
import { contentKeys } from "@/lib/content/catalog/contentTargets";
import { lockKeyFor } from "@/lib/content/catalog/unlockCatalog";

/** Dars yoki bo'lim sahifasidagi qo'shimcha materiallar. Yopiq darsniki berilmaydi. */
export async function GET(req: Request) {
  try {
    const key = new URL(req.url).searchParams.get("key") ?? "";
    if (!contentKeys.has(key)) return fail("Noto'g'ri sahifa.", 404);
    const v = await visibleKeys();
    const lk = lockKeyFor(key);
    let allowed: boolean;
    if (lk) allowed = canSee(v, lk);
    else if (v.all) allowed = true;
    else {
      // Bo'lim sahifasi: faqat kursga qabul qilingan talabalar
      const s = await getStudent();
      allowed = !!s && s.approved === true && (s.plan !== "self" || v.keys.length > 0);
    }
    if (!allowed) return ok({ items: [] });
    const rows = (await getStore().list("contents", { eq: { key } })).filter((r) => r.published !== false);
    return ok({ items: rows.sort(byOrder).map((r) => ({ ...publicContent(r), author_id: undefined })) });
  } catch (e) {
    return serverError(e);
  }
}
