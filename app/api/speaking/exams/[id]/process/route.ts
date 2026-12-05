import { canSee, getExam, HttpError, processExam, viewer } from "@/lib/server/speaking/exams";
import { readJson } from "@/lib/server/http";
import { throttle } from "@/lib/server/auth";
import { handle, json, siteOf } from "../../../http";

export const maxDuration = 60;

/**
 * Sinxron ishlaydi (javob kelguncha kutadi):
 *  { ai: true } — AI baholash (yangi test, xato bergan test yoki ustoz qayta baholashi)
 *  { telegram: true } — natijani Telegram'ga yuborish
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const id = (await params).id;
    const e = await getExam(id);
    if (!e || !canSee(v, e)) throw new HttpError(404, "Test topilmadi");
    if (e.status !== "submitted") throw new HttpError(409, "Test hali yakunlanmagan.");
    if (!throttle("speakp:" + v.id, 12, 10 * 60_000)) throw new HttpError(429, "Juda tez-tez. Birozdan keyin urinib ko'ring.");
    const b = await readJson(req, 500);
    // o'quvchi faqat hali baholanmagan yoki xato bergan testni baholata oladi (limitni chetlab o'tmaslik uchun)
    const ai = !!b?.ai && (v.kind === "staff" || e.ai.status === "pending" || e.ai.status === "error");
    const telegram = !!b?.telegram;
    if (!ai && !telegram) throw new HttpError(400, "Bu test allaqachon baholangan.");
    await processExam(id, siteOf(req), { ai, telegram, force: v.kind === "staff" && !!b?.force });
    return json(await getExam(id));
  } catch (e) {
    return handle(e);
  }
}
