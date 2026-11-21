import { adminPasswordOk, startAdminSession, throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";

export async function POST(req: Request) {
  try {
    if (!throttle("admin:" + ipOf(req), 8)) return fail("Juda ko'p urinish. 10 daqiqadan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 1000);
    if (!adminPasswordOk(String(b?.password ?? ""))) {
      if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) return fail("Serverda ADMIN_PASSWORD o'rnatilmagan.", 500);
      return fail("Parol noto'g'ri.", 401);
    }
    await startAdminSession();
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
