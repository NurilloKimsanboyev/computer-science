import { throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { loadSat, satAccess, saveSat } from "@/lib/server/sat";

/** SAT progressi: GET — o'qish (+ kirish huquqi), POST — saqlash. Mehmon progressi brauzerda qoladi. */
export async function GET() {
  try {
    const a = await satAccess();
    const data = a.studentId ? await loadSat(a.studentId) : null;
    return ok({ data, access: { who: a.who, full: a.full, until: a.until } });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const a = await satAccess();
    if (!a.studentId) return fail("Natijani saqlash uchun tizimga kiring.", 401);
    if (!a.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    if (!throttle("sat:" + a.studentId, 120)) return fail("Juda ko'p so'rov.", 429);
    const b = await readJson(req, 60_000);
    if (!b || typeof b.data !== "object") return fail("Noto'g'ri so'rov.");
    return ok({ data: await saveSat(a.studentId, b.data) });
  } catch (e) {
    return serverError(e);
  }
}
