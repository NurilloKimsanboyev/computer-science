import { finishExam, HttpError, viewer } from "@/lib/server/speaking/exams";
import { readJson } from "@/lib/server/http";
import { handle, json } from "../../../http";

/**
 * Testni yakunlash: { items }. AI baholash va Telegram alohida so'rov bilan (natija sahifasi chaqiradi):
 * Vercel'da javobdan keyingi fon ishlari uzilib qolishi mumkin ("fetch failed").
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const b = await readJson(req, 200_000);
    const e = await finishExam(v, (await params).id, b?.items);
    return json({ ok: true, id: e.id });
  } catch (e) {
    return handle(e);
  }
}
