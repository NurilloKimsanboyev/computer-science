import { after } from "next/server";
import { canSee, getExam, HttpError, processExam, viewer } from "@/lib/server/speaking/exams";
import { readJson } from "@/lib/server/http";
import { throttle } from "@/lib/server/auth";
import { handle, json, siteOf } from "../../../http";

export const maxDuration = 60;

/** { ai?: true } — qayta baholash (ustoz yoki AI xato bergan bo'lsa egasi); { telegram: true } — qayta yuborish */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const e = await getExam((await params).id);
    if (!e || !canSee(v, e)) throw new HttpError(404, "Test topilmadi");
    if (e.status !== "submitted") throw new HttpError(409, "Test hali yakunlanmagan.");
    if (!throttle("speakp:" + v.id, 6, 10 * 60_000)) throw new HttpError(429, "Juda tez-tez. Birozdan keyin urinib ko'ring.");
    const b = await readJson(req, 500);
    // o'quvchi faqat AI xato bergan testni qayta baholata oladi (limitni chetlab o'tmaslik uchun)
    const ai = !!b?.ai && (v.kind === "staff" || e.ai.status === "error");
    const telegram = !!b?.telegram;
    if (!ai && !telegram) throw new HttpError(400, "Nima qilish kerakligi ko'rsatilmagan.");
    const site = siteOf(req);
    after(() => processExam(e.id, site, { ai, telegram }));
    return json({ ok: true });
  } catch (e) {
    return handle(e);
  }
}
