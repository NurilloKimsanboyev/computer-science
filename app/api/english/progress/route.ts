import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";
import { cleanEn, mergeEn } from "@/lib/english/progress";

/** Ingliz tili progressi (ochiq bo'lim): GET — o'qish, POST — saqlash. Mehmon progressi brauzerda qoladi. */
export async function GET() {
  try {
    const s = await getStudent();
    if (!s || !s.approved) return ok({ who: (await getStaff()) ? "staff" : "guest", data: null });
    const row = await getStore().get("english_progress", { student_id: s.id }).catch(() => null);
    return ok({ who: "student", data: row ? cleanEn(row.data) : null });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Natijani saqlash uchun tizimga kiring.", 401);
    if (!s.approved) return fail("Hisobingiz hali tasdiqlanmagan.", 403);
    if (!throttle("en:" + s.id, 120)) return fail("Juda ko'p so'rov.", 429);
    const b = await readJson(req, 300_000);
    if (!b || typeof b.data !== "object") return fail("Noto'g'ri so'rov.");
    const store = getStore();
    const row = await store.get("english_progress", { student_id: s.id });
    const data = mergeEn(row ? cleanEn(row.data) : cleanEn(null), cleanEn(b.data));
    await store.upsert("english_progress", { student_id: s.id, data, updated_at: new Date().toISOString() }, ["student_id"]);
    return ok({ data });
  } catch (e) {
    return serverError(e);
  }
}
