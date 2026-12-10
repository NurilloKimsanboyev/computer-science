import { fail } from "@/lib/server/http";

/** Telefon + PIN bilan kirish/ro'yxatdan o'tish yopilgan: faqat Telegram orqali (/api/auth/telegram/*). */
export async function POST() {
  return fail("Kirish faqat Telegram orqali. «Telegram orqali kirish» tugmasini bosing.", 410);
}
