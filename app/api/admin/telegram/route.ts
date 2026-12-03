import { ok, ownerGuard, serverError, fail } from "@/lib/server/http";
import { siteOrigin, tgApi, tgBot, tgEnabled, webhookSecret } from "@/lib/server/telegram";

/** Holat: bot sozlanganmi, webhook qayerga ulangan */
export async function GET() {
  const g = await ownerGuard();
  if (g) return g;
  try {
    if (!tgEnabled()) return ok({ enabled: false });
    const info = await tgApi("getWebhookInfo", {});
    return ok({ enabled: true, bot: tgBot(), webhook: info.url || "", pending: info.pending_update_count ?? 0, error: info.last_error_message ?? null, polling: process.env.TELEGRAM_POLLING === "1" });
  } catch (e) {
    return serverError(e);
  }
}

/** Webhook'ni shu saytga ulash (faqat https sayt uchun) */
export async function POST(req: Request) {
  const g = await ownerGuard();
  if (g) return g;
  try {
    if (!tgEnabled()) return fail("Avval TELEGRAM_BOT_TOKEN va TELEGRAM_BOT_USERNAME ni kiriting.");
    const origin = siteOrigin(new URL(req.url).origin);
    if (!origin.startsWith("https://")) return fail("Webhook faqat https manzilga ulanadi. Lokal kompyuterda TELEGRAM_POLLING=1 ishlating.");
    const url = `${origin}/api/telegram/webhook`;
    await tgApi("setWebhook", { url, secret_token: webhookSecret(), allowed_updates: ["message"], drop_pending_updates: true });
    await tgApi("setMyCommands", { commands: [{ command: "start", description: "UniBilim'ga kirish" }] }).catch(() => null);
    return ok({ url });
  } catch (e) {
    return serverError(e);
  }
}
