import { HttpError, listExams, startExam, usedToday, viewer } from "@/lib/server/speaking/exams";
import { readJson } from "@/lib/server/http";
import { throttle } from "@/lib/server/auth";
import { TIER_LABEL } from "@/lib/config/aiTiers";
import { handle, json } from "../http";

/** Mening imtihonlarim (ustoz uchun — hammasi) va bugungi limit */
export async function GET() {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const exams = await listExams(v, 50);
    const today = v.kind === "student" ? { used: await usedToday(v.id), limit: v.limit, tier: v.tier, tierLabel: v.speakPlan ? `Speaking · kuniga ${v.speakPlan}` : TIER_LABEL[v.tier] } : { used: 0, limit: 0, tier: "staff", tierLabel: "Ustoz" };
    return json({ exams, today, staff: v.kind === "staff" });
  } catch (e) {
    return handle(e);
  }
}

/** Imtihonni boshlash: { mode, candidate } */
export async function POST(req: Request) {
  try {
    const v = await viewer("student");
    if (!v) throw new HttpError(401, "Imtihon topshirish uchun tizimga kiring.");
    if (!throttle("speak:" + v.id, 10, 10 * 60_000)) throw new HttpError(429, "Juda tez-tez. Birozdan keyin urinib ko'ring.");
    const b = await readJson(req, 2000);
    const e = await startExam(v, String(b?.mode ?? "full"), String(b?.candidate ?? ""), b?.client === "mini" ? "mini" : undefined);
    return json({ id: e.id });
  } catch (e) {
    return handle(e);
  }
}

