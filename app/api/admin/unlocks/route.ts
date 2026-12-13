import { getStore } from "@/lib/server/store";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { unlockKeys } from "@/lib/content/catalog/unlockCatalog";
import { isDynKey } from "@/lib/content/catalog/trackKeys";
import { dynLessonExists } from "@/lib/server/tracks";

/**
 * Darslarni guruh(lar) uchun ochish/yopish.
 * Body: { group_ids: string[], keys: string[], open: boolean }
 */
export async function POST(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 50_000);
    const groupIds: unknown = b?.group_ids;
    const keys: unknown = b?.keys;
    if (!Array.isArray(groupIds) || groupIds.length === 0 || groupIds.length > 100 || !groupIds.every((x) => typeof x === "string")) return fail("Guruh tanlanmagan.");
    if (!Array.isArray(keys) || keys.length === 0 || keys.length > 500 || !keys.every((k) => typeof k === "string" && (unlockKeys.has(k) || isDynKey(k)))) return fail("Noto'g'ri dars.");
    if (b.open === true) for (const k of keys as string[]) if (isDynKey(k) && !(await dynLessonExists(k))) return fail("Dars topilmadi yoki hali e'lon qilinmagan.");
    if (typeof b?.open !== "boolean") return fail("Noto'g'ri so'rov.");
    const store = getStore();
    const now = new Date().toISOString();
    const out = [];
    for (const id of groupIds as string[]) {
      const g = await store.get("groups", { id });
      if (!g) return fail("Guruh topilmadi.", 404);
      const cur: Record<string, string> = g.unlocks && typeof g.unlocks === "object" && !Array.isArray(g.unlocks) ? { ...g.unlocks } : {};
      for (const k of keys as string[]) {
        if (b.open) cur[k] = cur[k] ?? now; // birinchi ochilgan vaqt saqlanadi
        else delete cur[k];
      }
      const [row] = await store.update("groups", { id }, { unlocks: cur });
      out.push(row);
    }
    return ok({ groups: out });
  } catch (e) {
    return serverError(e);
  }
}
