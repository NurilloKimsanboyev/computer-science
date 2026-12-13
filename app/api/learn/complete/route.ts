import { getStore } from "@/lib/server/store";
import { getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { canSee, visibleKeys } from "@/lib/server/gate";
import { getSettings } from "@/lib/server/settings";
import { lockKeyFor } from "@/lib/content/catalog/unlockCatalog";

/** Darsning holati: qachon ochilgan, tugatilganmi, necha soniya qoldi (server soati bo'yicha). */
export async function GET(req: Request) {
  try {
    const s = await getStudent();
    if (!s || s.plan !== "self") return ok({ self: false });
    const key = lockKeyFor(new URL(req.url).searchParams.get("key") ?? "");
    if (!key) return ok({ self: true, key: null });
    const [log, st] = await Promise.all([getStore().get("lesson_log", { student_id: s.id, key }), getSettings()]);
    const left = log ? Math.max(0, Math.ceil((Date.parse(log.opened_at) + st.min_seconds * 1000 - Date.now()) / 1000)) : st.min_seconds;
    return ok({ self: true, key, opened: !!log, done: !!log?.done_at, left });
  } catch (e) {
    return serverError(e);
  }
}

/** "Darsni tugatdim": keyingi dars ochiladi. Darsda kamida min_seconds bo'lish shart (server tekshiradi). */
export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (s.plan !== "self") return fail("Bu faqat mustaqil o'quvchilar uchun.", 403);
    if (!throttle("done:" + s.id, 120)) return fail("Juda ko'p so'rov.", 429);
    const b = await readJson(req, 2000);
    const key = lockKeyFor(String(b?.key ?? ""));
    if (!key) return fail("Noto'g'ri dars.");
    const v = await visibleKeys();
    if (!canSee(v, key)) return fail("Bu dars hali ochilmagan.", 403);
    const store = getStore();
    const log = await store.get("lesson_log", { student_id: s.id, key });
    if (!log) return fail("Avval darsni oching.", 400);
    if (!log.done_at) {
      const st = await getSettings();
      const left = Math.ceil((Date.parse(log.opened_at) + st.min_seconds * 1000 - Date.now()) / 1000);
      if (left > 0) return fail(`Darsni diqqat bilan o'qing: yana ${left} soniyadan keyin tugatish mumkin.`, 425);
      await store.update("lesson_log", { id: log.id }, { done_at: new Date().toISOString() });
    }
    return ok(await visibleKeys());
  } catch (e) {
    return serverError(e);
  }
}
