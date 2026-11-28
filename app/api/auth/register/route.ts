import { getStore } from "@/lib/server/store";
import { cleanName, hashPin, normalizePhone, pinProblem, publicStudent, startStudentSession, throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";

/**
 * Ro'yxatdan o'tish — hamma uchun ochiq (bepul). Darslar ro'yxatdan o'tmasdan ham o'qiladi;
 * hisob progressni saqlash, AI ustoz va obuna/kurs xaridi uchun kerak.
 */
export async function POST(req: Request) {
  try {
    if (!throttle("reg:" + ipOf(req), 40)) return fail("Juda ko'p urinish. 10 daqiqadan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 5000);
    const phone = normalizePhone(b?.phone);
    if (!phone) return fail("Telefon raqam noto'g'ri. Masalan: 90 123 45 67");
    const pinErr = pinProblem(b?.pin, phone);
    if (pinErr) return fail(pinErr);
    const name = cleanName(b?.name);
    if (!name) return fail("Ism-familiyangizni kiriting (kamida 2 belgi).");
    const store = getStore();
    if (await store.get("students", { phone })) return fail("Bu raqam allaqachon ro'yxatdan o'tgan. \"Kirish\" bo'limidan kiring.", 409);

    let s;
    try {
      s = await store.insert("students", {
        name,
        phone,
        pin_hash: hashPin(b.pin),
        group_id: null,
        approved: true,
        plan: "self",
        paid_until: null,
        sv: 0,
        fail_count: 0,
        lock_level: 0,
        locked_until: null,
        last_seen: new Date().toISOString(),
      });
    } catch (e: any) {
      if (e?.code === "23505" || e?.status === 409) return fail("Bu raqam allaqachon ro'yxatdan o'tgan.", 409);
      throw e;
    }
    await startStudentSession(s);
    return ok({ student: publicStudent(s, null) });
  } catch (e) {
    return serverError(e);
  }
}
