import { randomUUID } from "crypto";
import { getStore } from "@/lib/server/store";
import { throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { publicJob, quotaFor, studioEnabled, studioUser, uploadUrl, workerOnline } from "@/lib/server/studio";
import { STUDIO_EXT, STUDIO_MAX_BYTES, STUDIO_MAX_FILES, STUDIO_MODES } from "@/lib/config/studio";

/** Holat: tarif, qolgan limit va oxirgi buyurtmalar */
export async function GET() {
  try {
    if (!studioEnabled()) return ok({ enabled: false });
    const u = await studioUser();
    if ("error" in u) return ok({ enabled: true, user: false, reason: u.error });
    const q = await quotaFor(u.s.id, u.tier);
    return ok({
      enabled: true,
      user: true,
      tier: u.tier,
      limit: u.limit,
      left: q.left,
      triesLeft: q.triesLeft,
      online: await workerOnline(),
      jobs: q.rows.filter((r) => r.status !== "draft").slice(0, 10).map(publicJob),
    });
  } catch (e) {
    return serverError(e);
  }
}

/** Yangi buyurtma (qoralama) va fayllarni yuklash havolalari */
export async function POST(req: Request) {
  try {
    if (!studioEnabled()) return fail("Fayl studiyasi hali ochilmagan.", 503);
    const u = await studioUser();
    if ("error" in u) return fail(u.error!, u.status);
    if (!throttle("studio:" + u.s.id, 10, 10 * 60_000)) return fail("Biroz sekinroq urinib ko'ring.", 429);
    const b = await readJson(req, 20_000);
    const request = String(b?.request ?? "").trim().slice(0, 4000);
    if (request.length < 10) return fail("Nima kerakligini kamida bir jumla bilan yozing.");
    const mode = STUDIO_MODES.find((m) => m.id === b?.mode)?.id;
    if (!mode) return fail("Ishlash turini tanlang.");
    const lang = ["uz", "ru", "en"].includes(b?.lang) ? b.lang : "uz";
    const list: any[] = Array.isArray(b?.files) ? b.files : [];
    if (list.length > STUDIO_MAX_FILES) return fail(`Ko'pi bilan ${STUDIO_MAX_FILES} ta fayl.`);
    if (mode !== "write" && !list.length) return fail("Bu turda kamida bitta fayl yuklang.");

    const id = randomUUID();
    const files: { name: string; key: string; size: number }[] = [];
    for (const [i, f] of list.entries()) {
      const name = String(f?.name ?? "").replace(/[\u0000-\u001f<>"\\/]/g, "").slice(0, 120);
      const ext = name.split(".").pop()!.toLowerCase();
      const size = Number(f?.size);
      if (!(STUDIO_EXT as readonly string[]).includes(ext)) return fail(`Faqat ${STUDIO_EXT.join(", ")} fayllari qabul qilinadi.`);
      if (!(size > 0 && size <= STUDIO_MAX_BYTES)) return fail("Har bir fayl 20 MB dan oshmasin.");
      files.push({ name, size, key: `${id}/in-${i}.${ext}` });
    }

    const q = await quotaFor(u.s.id, u.tier);
    if (q.active) return fail("Avval joriy buyurtmani yakunlang yoki bekor qiling.", 409);
    if (q.left <= 0) return fail(u.tier === "free" ? "Bepul sinovdan foydalanib bo'lgansiz. Davom etish uchun obuna bo'ling." : "Bu oylik hujjat limiti tugadi.", 429);
    if (q.triesLeft <= 0) return fail("Bugungi urinishlar tugadi. Ertaga qayta urinib ko'ring.", 429);

    await getStore().insert("doc_jobs", {
      id, student_id: u.s.id, status: "draft", tier: u.tier, mode, lang, request, files,
      plan: null, feedback: "", revisions: 0, result: null, error: "", progress: "", claim: "", attempts: 0,
      in_tok: 0, out_tok: 0, purged: false, updated_at: new Date().toISOString(),
    });
    const uploads = await Promise.all(files.map((f) => uploadUrl(f.key)));
    return ok({ id, uploads });
  } catch (e) {
    return serverError(e);
  }
}
