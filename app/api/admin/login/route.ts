import { adminPasswordOk, startAdminSession, throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";

/** Faqat administrator: { password }. O'qituvchilar Telegram orqali kiradi (/api/auth/telegram, for: "staff"). */
export async function POST(req: Request) {
  try {
    if (!throttle("admin:" + ipOf(req), 5, 15 * 60_000)) return fail("Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 1000);
    const password = String(b?.password ?? "");
    if (!adminPasswordOk(password)) {
      if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) return fail("Serverda ADMIN_PASSWORD o'rnatilmagan.", 500);
      await new Promise((r) => setTimeout(r, 600)); // ketma-ket taxmin qilishni sekinlashtirish
      return fail("Parol noto'g'ri.", 401);
    }
    await startAdminSession();
    return ok({ role: "owner" });
  } catch (e) {
    return serverError(e);
  }
}
