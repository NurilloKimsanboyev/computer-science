import { after } from "next/server";
import { finishExam, HttpError, processExam, viewer } from "@/lib/server/speaking/exams";
import { readJson } from "@/lib/server/http";
import { handle, json, siteOf } from "../../../http";

export const maxDuration = 60; // AI baholash va Telegram fonda ishlaydi

/** Testni yakunlash: { items } → AI baholash va Telegram'ga yuborish fonda boshlanadi */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const b = await readJson(req, 200_000);
    const e = await finishExam(v, (await params).id, b?.items);
    const site = siteOf(req);
    after(() => processExam(e.id, site));
    return json({ ok: true, id: e.id });
  } catch (e) {
    return handle(e);
  }
}
