import { getStore } from "@/lib/server/store";
import { getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { mergeProgress, sanitizeProgress } from "@/lib/progress/progressMerge";
import { limitNewVisits, strictProgress } from "@/lib/server/progressRules";
import { canSee, visibleKeys } from "@/lib/server/gate";
import type { Progress } from "@/lib/progress/progressMerge";

const scoreLesson = (k: string) => (k.startsWith("test:") ? "/typing/test" : k.startsWith("build:") ? "/builder" : "/typing/games");

/** Guruhga hali ochilmagan darslar bo'yicha "faollik" qabul qilinmaydi. */
function onlyUnlocked(p: Progress, v: Awaited<ReturnType<typeof visibleKeys>>): Progress {
  if (v.all) return p;
  return {
    ...p,
    visited: p.visited.filter((h) => canSee(v, h)),
    quiz: Object.fromEntries(Object.entries(p.quiz).filter(([id]) => canSee(v, `/quiz/${id}`))),
    typing: Object.fromEntries(Object.entries(p.typing).filter(([id]) => canSee(v, `/typing/learn/${id}`))),
    scores: Object.fromEntries(Object.entries(p.scores).filter(([k]) => canSee(v, scoreLesson(k)))),
  };
}

export async function GET() {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (!s.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    const row = await getStore().get("progress", { student_id: s.id });
    return ok({ data: strictProgress(sanitizeProgress(row?.data)) });
  } catch (e) {
    return serverError(e);
  }
}

/**
 * Brauzerdan kelgan progress faqat TAXMINIY faollik sifatida saqlanadi (baho emas).
 * Server uni saytning haqiqiy ta'riflariga qarshi tekshiradi va yangi darslar tezligini cheklaydi.
 */
export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (!s.approved) return fail("Hisobingizni ustoz hali tasdiqlamagan.", 403);
    if (!throttle("prog:" + s.id, 90)) return fail("Juda ko'p so'rov.", 429);
    const b = await readJson(req, 60_000);
    if (!b) return fail("Noto'g'ri so'rov.");
    const store = getStore();
    const row = await store.get("progress", { student_id: s.id });
    const stored = strictProgress(sanitizeProgress(row?.data));
    const incoming = onlyUnlocked(strictProgress(sanitizeProgress(b.data)), await visibleKeys());
    const lim = limitNewVisits(stored, incoming, row?.meta);
    const merged = mergeProgress(stored, { ...incoming, visited: [], mastery: {} });
    merged.visited = lim.visited;
    // o'zlashtirish foizlarini faqat server yozadi (/api/check) — brauzerdan kelgani qabul qilinmaydi
    merged.mastery = stored.mastery;
    await store.upsert("progress", { student_id: s.id, data: merged, meta: lim.meta, updated_at: new Date().toISOString() }, ["student_id"]);
    return ok({ data: merged, dropped: lim.dropped });
  } catch (e) {
    return serverError(e);
  }
}
