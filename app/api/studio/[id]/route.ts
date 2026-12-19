import { getStore } from "@/lib/server/store";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { ownJob, publicJob, quotaFor, studioEnabled, studioUser } from "@/lib/server/studio";
import { STUDIO_MAX_REVISIONS } from "@/lib/config/studio";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const u = await studioUser();
    if ("error" in u) return fail(u.error!, u.status);
    const job = await ownJob((await params).id, u.s.id);
    return job ? ok({ job: publicJob(job) }) : fail("Buyurtma topilmadi.", 404);
  } catch (e) {
    return serverError(e);
  }
}

/** submit — fayllar yuklandi; approve — reja ma'qul; revise — rejani o'zgartirish; cancel — bekor qilish */
export async function POST(req: Request, { params }: Ctx) {
  try {
    if (!studioEnabled()) return fail("Fayl studiyasi hali ochilmagan.", 503);
    const u = await studioUser();
    if ("error" in u) return fail(u.error!, u.status);
    const job = await ownJob((await params).id, u.s.id);
    if (!job) return fail("Buyurtma topilmadi.", 404);
    const b = await readJson(req, 10_000);
    const now = new Date().toISOString();
    // holat shartli yangilanadi: ikki marta bosilsa ham bir marta bajariladi
    const move = async (from: string, patch: Record<string, unknown>) => {
      const rows = await getStore().update("doc_jobs", { id: job.id, status: from }, { ...patch, updated_at: now });
      return rows[0] ? ok({ job: publicJob(rows[0]) }) : fail("Buyurtma holati o'zgargan. Sahifani yangilang.", 409);
    };
    switch (b?.action) {
      case "submit": {
        const q = await quotaFor(u.s.id, u.tier);
        if (q.active || q.left <= 0 || q.triesLeft <= 0) return fail("Limit tugagan yoki boshqa buyurtma bajarilmoqda.", 409);
        return move("draft", { status: "queued_plan", progress: "Navbatda" });
      }
      case "approve":
        return move("review", { status: "queued_build", progress: "Navbatda", attempts: 0 });
      case "revise": {
        const feedback = String(b?.feedback ?? "").trim().slice(0, 2000);
        if (feedback.length < 4) return fail("Rejada nimani o'zgartirish kerakligini yozing.");
        if ((job.revisions ?? 0) >= STUDIO_MAX_REVISIONS) return fail("Rejani qayta tuzish imkoniyati tugadi.", 429);
        return move("review", { status: "queued_plan", feedback, revisions: (job.revisions ?? 0) + 1, progress: "Navbatda", attempts: 0 });
      }
      case "cancel":
        if (!["draft", "queued_plan", "review", "queued_build"].includes(job.status)) return fail("Bu bosqichda bekor qilib bo'lmaydi.", 409);
        return move(job.status, { status: "cancelled" });
      default:
        return fail("Noto'g'ri amal.");
    }
  } catch (e) {
    return serverError(e);
  }
}
