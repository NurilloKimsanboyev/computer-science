import { canSee, getExam, HttpError, removeExam, viewer } from "@/lib/server/speaking/exams";
import { handle, json } from "../../http";

type P = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: P) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const e = await getExam((await params).id);
    if (!e || !canSee(v, e)) throw new HttpError(404, "Test topilmadi");
    return json(e);
  } catch (e) {
    return handle(e);
  }
}

/** Faqat ustoz/administrator: testni va audio yozuvlarini o'chirish */
export async function DELETE(_: Request, { params }: P) {
  try {
    const v = await viewer();
    if (v?.kind !== "staff") throw new HttpError(403, "Ruxsat yo'q.");
    await removeExam((await params).id);
    return json({ ok: true });
  } catch (e) {
    return handle(e);
  }
}
