import { getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { loadSi, saveSi } from "@/lib/server/si";

/** SI kursi progressi: GET — o'qish, POST — saqlash (faqat tizimga kirgan o'quvchi). Mehmon progressi brauzerda qoladi. */
export async function GET() {
  try {
    const s = await getStudent();
    if (!s) return ok({ data: null, guest: true });
    const { data } = await loadSi(s.id);
    return ok({ data });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Natijani saqlash uchun tizimga kiring.", 401);
    if (!s.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    if (!throttle("si:" + s.id, 120)) return fail("Juda ko'p so'rov.", 429);
    const b = await readJson(req, 80_000);
    if (!b || typeof b.data !== "object") return fail("Noto'g'ri so'rov.");
    const r = await saveSi({ id: s.id, name: s.name }, b.data);
    return ok(r);
  } catch (e) {
    return serverError(e);
  }
}
