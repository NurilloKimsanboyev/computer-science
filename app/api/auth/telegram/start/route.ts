import { cookies } from "next/headers";
import { getStore } from "@/lib/server/store";
import { throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";
import { randomHex, sha, siteOrigin, tgBot, tgEnabled, TG_NONCE_COOKIE, TG_TTL_MS } from "@/lib/server/telegram";

/** Telegram orqali kirishni boshlash: bir martalik havola + shu brauzerga bog'langan nonce */
export async function POST(req: Request) {
  try {
    if (!tgEnabled()) return fail("Telegram orqali kirish hali sozlanmagan.", 503);
    if (!throttle("tgs:" + ipOf(req), 30)) return fail("Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.", 429);
    // kind: "student" (sayt) yoki "staff" (o'qituvchi, /dashboard)
    const b = await readJson(req, 200).catch(() => null);
    const kind = b?.for === "staff" ? "staff" : "student";
    const token = randomHex(16);
    const nonce = randomHex(24);
    const origin = new URL(req.url).origin;
    await getStore().insert("tg_logins", {
      token,
      nonce_hash: sha(nonce),
      status: "pending",
      kind,
      origin: siteOrigin(origin),
      created_at: new Date().toISOString(),
    });
    (await cookies()).set(TG_NONCE_COOKIE, nonce, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/auth/telegram",
      maxAge: Math.round(TG_TTL_MS / 1000) + 60,
    });
    return ok({ token, url: `https://t.me/${tgBot()}?start=login_${token}`, app: `tg://resolve?domain=${tgBot()}&start=login_${token}`, ttl: TG_TTL_MS });
  } catch (e) {
    return serverError(e);
  }
}

/** Tugmani ko'rsatish kerakmi (bot sozlanganmi) */
export async function GET() {
  return ok({ enabled: tgEnabled(), bot: tgEnabled() ? tgBot() : null });
}
