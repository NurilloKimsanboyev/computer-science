import crypto from "crypto";
import { handleUpdate, webhookSecret } from "@/lib/server/telegram";

/** Telegram bot webhook'i. Faqat to'g'ri maxfiy sarlavha bilan kelgan so'rov qabul qilinadi. */
export async function POST(req: Request) {
  const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  const want = webhookSecret();
  const a = Buffer.from(got), b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return new Response("forbidden", { status: 403 });
  try {
    const u = await req.json();
    await handleUpdate(u);
  } catch (e) {
    console.error("[telegram webhook]", e);
  }
  // Telegram qayta yubormasligi uchun har doim 200
  return new Response("ok");
}
