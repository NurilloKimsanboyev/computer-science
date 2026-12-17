import { throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";
import { tgEnabled, verifyWebAppInitData } from "@/lib/server/telegram";
import { loginStudentByTelegram } from "@/lib/server/tgLogin";

/**
 * POST { initData } — Telegram Mini App ichida avtomatik kirish.
 * initData imzosi bot tokeni bilan tekshiriladi (soxta ma'lumot o'tmaydi), eskirgan bo'lsa rad etiladi.
 * Faqat talabalar uchun: o'qituvchi/admin kirishi bot havolasi orqali qoladi.
 */
export async function POST(req: Request) {
  try {
    if (!tgEnabled()) return fail("Telegram orqali kirish hali sozlanmagan.", 503);
    if (!throttle("tgw:" + ipOf(req), 20)) return fail("Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 5000);
    const u = verifyWebAppInitData(String(b?.initData ?? ""));
    if (!u) return fail("Telegram ma'lumoti yaroqsiz yoki eskirgan. Mini App'ni qayta oching.", 401);
    const r = await loginStudentByTelegram(u.id, u.name);
    if (!r.ok) return fail(r.error, r.status);
    return ok({ student: r.student });
  } catch (e) {
    return serverError(e);
  }
}
