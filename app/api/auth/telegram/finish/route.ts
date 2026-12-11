import { getStore } from "@/lib/server/store";
import { throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";
import { completeLogin, finishCodeOk, FINISH_TTL_MS } from "@/lib/server/tgLogin";

/**
 * POST { t, c } — botdagi «Saytga kirish» havolasi orqali kirishni yakunlash (istalgan brauzerda).
 * Havola GET bilan ochiladi, lekin kirish faqat sahifadagi skript yuborgan POST bilan bajariladi:
 * Telegram yoki boshqa xizmatlar havolani oldindan "ko'rib chiqsa" ham token ishlatib yuborilmaydi.
 */
export async function POST(req: Request) {
  try {
    if (!throttle("tgf:" + ipOf(req), 30)) return fail("Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 500);
    const t = String(b?.t ?? ""), c = String(b?.c ?? "");
    if (!/^[a-f0-9]{32}$/.test(t) || !/^[a-f0-9]{32}$/.test(c) || !finishCodeOk(t, c)) return fail("Havola noto'g'ri.", 400);
    const row = await getStore().get("tg_logins", { token: t });
    if (!row) return ok({ status: "expired" });
    if (row.status === "used") return ok({ status: "used", kind: row.kind ?? "student" });
    if (row.status !== "ok") return ok({ status: "expired" });
    const at = Date.parse(String(row.confirmed_at ?? row.created_at));
    if (!at || Date.now() - at > FINISH_TTL_MS) return ok({ status: "expired" });
    const r = await completeLogin(row);
    if (!r.ok) return fail(r.error, r.status);
    return ok({ status: "ok", student: r.student, staff: r.staff });
  } catch (e) {
    return serverError(e);
  }
}
