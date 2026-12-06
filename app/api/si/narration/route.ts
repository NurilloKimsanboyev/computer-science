import { getStaff } from "@/lib/server/auth";
import { fail, ok, serverError } from "@/lib/server/http";
import { SI_LESSONS } from "@/lib/si/course";
import { allNarrationTexts } from "@/lib/si/narration";
import { segKey, uzForTts } from "@/lib/si/uzSpeech";

/**
 * SI ustoz nutqining barcha bo'laklari: ovoz yozish skripti (scripts/si-voice.mjs) uchun.
 * Lokal (dev) rejimda ochiq, saytda faqat xodimlarga.
 */
export async function GET() {
  try {
    if (process.env.NODE_ENV === "production" && !(await getStaff())) return fail("Ruxsat yo'q.", 401);
    const items = allNarrationTexts(SI_LESSONS).map((text) => ({ key: segKey(text), text, tts: uzForTts(text) }));
    return ok({ count: items.length, chars: items.reduce((n, x) => n + x.tts.length, 0), items });
  } catch (e) {
    return serverError(e);
  }
}
