import { getStore } from "@/lib/server/store";
import { checkPin, lockMinutes, normalizePhone, publicStudent, startStudentSession, throttle, validPinLogin } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";

const MAX_FAILS = 5;

export async function POST(req: Request) {
  try {
    if (!throttle("login:" + ipOf(req), 150)) return fail("Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 2000);
    const phone = normalizePhone(b?.phone);
    if (!phone || !validPinLogin(b?.pin)) return fail("Telefon raqam yoki PIN noto'g'ri.", 401);

    const store = getStore();
    const s = await store.get("students", { phone });
    if (!s) return fail("Telefon raqam yoki PIN noto'g'ri.", 401);

    if (s.locked_until && Date.parse(s.locked_until) > Date.now()) {
      const m = Math.ceil((Date.parse(s.locked_until) - Date.now()) / 60000);
      return fail(`Ko'p marta xato kiritildi. ${m} daqiqadan keyin qayta urinib ko'ring yoki ustozga murojaat qiling.`, 429);
    }
    if (!checkPin(b.pin, s.pin_hash)) {
      const n = (s.fail_count ?? 0) + 1;
      if (n >= MAX_FAILS) {
        // Har safar uzoqroq bloklanadi: 10 daq → 30 daq → 1.5 soat → ... (taxmin qilib topishni amalda imkonsiz qiladi)
        const level = s.lock_level ?? 0;
        await store.update("students", { id: s.id }, {
          fail_count: 0,
          lock_level: level + 1,
          locked_until: new Date(Date.now() + lockMinutes(level) * 60000).toISOString(),
        });
      } else {
        await store.update("students", { id: s.id }, { fail_count: n });
      }
      return fail("Telefon raqam yoki PIN noto'g'ri.", 401);
    }
    await store.update("students", { id: s.id }, { fail_count: 0, lock_level: 0, locked_until: null, last_seen: new Date().toISOString() });
    const group = s.group_id ? await store.get("groups", { id: s.group_id }) : null;
    await startStudentSession(s);
    return ok({ student: publicStudent(s, group) });
  } catch (e) {
    return serverError(e);
  }
}
