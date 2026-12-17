// Server kompyuteridagi worker shu yerdan ish oladi va natija qaytaradi. Kirish: DOC_WORKER_SECRET.
// Worker'da Supabase kaliti yo'q — faqat shu maxfiy so'z va vaqtinchalik fayl havolalari.
import crypto from "crypto";
import { getStore, Row } from "@/lib/server/store";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { cleanupOld, downloadUrl, studioEnabled, uploadUrl } from "@/lib/server/studio";
import { siteOrigin, tgApi } from "@/lib/server/telegram";
import { STUDIO_LIMITS } from "@/lib/config/studio";

const STALE_MS = 15 * 60_000;
const hash = (s: string) => crypto.createHash("sha256").update(s).digest();

function authorized(req: Request) {
  if (!studioEnabled()) return false;
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  return crypto.timingSafeEqual(hash(got), hash(process.env.DOC_WORKER_SECRET!));
}

/** To'xtab qolgan (worker o'chib qolgan) ishlarni navbatga qaytaradi. */
async function requeueStale() {
  const store = getStore();
  for (const [busy, queued] of [["planning", "queued_plan"], ["building", "queued_build"]]) {
    for (const j of await store.list("doc_jobs", { eq: { status: busy }, limit: 50 })) {
      if (Date.now() - Date.parse(j.updated_at) < STALE_MS) continue;
      const dead = (j.attempts ?? 0) >= 3;
      await store.update("doc_jobs", { id: j.id, claim: j.claim }, {
        status: dead ? "failed" : queued, claim: "", updated_at: new Date().toISOString(),
        error: dead ? "Server ishni yakunlay olmadi. Qayta urinib ko'ring." : "",
      });
    }
  }
}

async function claim() {
  const store = getStore();
  await store.upsert("settings", { id: "studio_worker", data: { at: Date.now() } }, ["id"]);
  await requeueStale();
  await cleanupOld().catch((e) => console.error("studio tozalash:", e));
  const waiting: Row[] = [];
  for (const status of ["queued_plan", "queued_build"]) waiting.push(...(await store.list("doc_jobs", { eq: { status }, order: "updated_at", asc: true, limit: 5 })));
  waiting.sort((a, b) => Date.parse(a.updated_at) - Date.parse(b.updated_at));
  for (const j of waiting) {
    const task = j.status === "queued_plan" ? "plan" : "build";
    const token = crypto.randomBytes(12).toString("hex");
    // shartli yangilash: ikkita worker bir ishni ola olmaydi
    const [job] = await store.update("doc_jobs", { id: j.id, status: j.status }, {
      status: task === "plan" ? "planning" : "building", claim: token, attempts: (j.attempts ?? 0) + 1,
      progress: task === "plan" ? "Fayllar o'qilmoqda" : "Hujjat yozilmoqda", updated_at: new Date().toISOString(),
    });
    if (!job) continue;
    const limit = STUDIO_LIMITS[job.tier as keyof typeof STUDIO_LIMITS] ?? STUDIO_LIMITS.free;
    return {
      id: job.id, claim: token, task, mode: job.mode, lang: job.lang, request: job.request,
      feedback: job.feedback, plan: job.plan, max_pages: limit.pages, max_chars: limit.chars,
      files: await Promise.all((job.files ?? []).map(async (f: any) => ({ name: f.name, url: await downloadUrl(f.key, f.name) }))),
      upload: task === "build"
        ? { docx: await uploadUrl(`${job.id}/out-${token}.docx`), pdf: await uploadUrl(`${job.id}/out-${token}.pdf`) }
        : null,
    };
  }
  return null;
}

async function tell(job: Row, text: string) {
  try {
    const s = await getStore().get("students", { id: job.student_id });
    if (!s?.tg_id) return;
    const origin = siteOrigin();
    await tgApi("sendMessage", {
      chat_id: s.tg_id, text,
      ...(origin && origin.startsWith("https://") ? { reply_markup: { inline_keyboard: [[{ text: "Ochish", url: `${origin}/studiya` }]] } } : {}),
    });
  } catch (e) {
    console.error("studio xabar:", e);
  }
}

const tok = (n: unknown) => (Number.isFinite(Number(n)) ? Math.max(0, Math.round(Number(n))) : 0);

async function report(b: any) {
  const store = getStore();
  const job = await store.get("doc_jobs", { id: String(b.id) });
  if (!job || !job.claim || job.claim !== b.claim || !["planning", "building"].includes(job.status)) return fail("Bu ish endi sizda emas.", 409);
  const patch: Row = { updated_at: new Date().toISOString(), in_tok: (job.in_tok ?? 0) + tok(b.in_tok), out_tok: (job.out_tok ?? 0) + tok(b.out_tok) };
  let message = "";
  if (b.kind === "progress") {
    patch.progress = String(b.progress ?? "").slice(0, 200);
  } else if (b.kind === "plan" && job.status === "planning" && Array.isArray(b.plan?.sections)) {
    Object.assign(patch, { status: "review", plan: b.plan, claim: "", progress: "", feedback: "" });
    message = "📋 Hujjat rejasi tayyor. Ko'rib chiqib tasdiqlang.";
  } else if (b.kind === "done" && job.status === "building") {
    Object.assign(patch, {
      status: "done", claim: "", progress: "",
      result: {
        docx: `${job.id}/out-${job.claim}.docx`,
        pdf: b.pdf ? `${job.id}/out-${job.claim}.pdf` : null,
        pages: tok(b.pages), notes: String(b.notes ?? "").slice(0, 1000),
      },
    });
    message = "✅ Hujjatingiz tayyor!";
  } else if (b.kind === "failed") {
    Object.assign(patch, { status: "failed", claim: "", progress: "", error: String(b.error ?? "Xato").slice(0, 500) });
    message = "❌ Hujjat tayyorlanmadi. Limitingizdan ayirilmadi.";
  } else {
    return fail("Noto'g'ri hisobot.");
  }
  const rows = await store.update("doc_jobs", { id: job.id, claim: job.claim }, patch);
  if (!rows.length) return fail("Bu ish endi sizda emas.", 409);
  if (message) await tell(job, message);
  return ok();
}

export async function POST(req: Request) {
  try {
    if (!authorized(req)) return fail("Ruxsat yo'q.", 401);
    const b = await readJson(req, 300_000);
    if (b?.action === "claim") return ok({ job: await claim() });
    if (b?.action === "report") return report(b);
    return fail("Noto'g'ri amal.");
  } catch (e) {
    return serverError(e);
  }
}
