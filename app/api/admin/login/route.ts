import { getStore } from "@/lib/server/store";
import { adminPasswordOk, checkPin, normalizePhone, startAdminSession, startTeacherSession, throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";

/** Administrator: { password }.  O'qituvchi: { phone, password }. */
export async function POST(req: Request) {
  try {
    if (!throttle("admin:" + ipOf(req), 8)) return fail("Juda ko'p urinish. 10 daqiqadan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 1000);
    const password = String(b?.password ?? "");
    if (b?.phone !== undefined && b?.phone !== "") {
      const phone = normalizePhone(b.phone);
      if (!phone) return fail("Telefon raqam noto'g'ri.");
      if (!throttle("teacher:" + phone, 8)) return fail("Juda ko'p urinish. 10 daqiqadan keyin qayta urinib ko'ring.", 429);
      const t = await getStore().get("teachers", { phone });
      if (!t || !checkPin(password, t.pass_hash)) return fail("Telefon yoki parol noto'g'ri.", 401);
      if (t.active === false) return fail("Akkauntingiz to'xtatilgan. Administratorga murojaat qiling.", 403);
      await startTeacherSession(t);
      return ok({ role: "teacher", name: t.name });
    }
    if (!adminPasswordOk(password)) {
      if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) return fail("Serverda ADMIN_PASSWORD o'rnatilmagan.", 500);
      return fail("Parol noto'g'ri.", 401);
    }
    await startAdminSession();
    return ok({ role: "owner" });
  } catch (e) {
    return serverError(e);
  }
}
