import { getStore } from "@/lib/server/store";
import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { getSettings } from "@/lib/server/settings";
import { canSee, visibleKeys } from "@/lib/server/gate";
import { askClaude, cleanMessages, LAB_PROMPT, lessonContext, REVIEW_PROMPT, SYSTEM_PROMPT, tashkentDay } from "@/lib/server/ai";
import { lockKeyFor } from "@/lib/unlockCatalog";
import { isPaid } from "@/lib/plans";

const TRIAL_DAILY = 3;

type Who = { kind: "admin" } | { kind: "student"; id: string; limit: number };

async function who(): Promise<Who | string> {
  const st = await getSettings();
  if (await getStaff()) return { kind: "admin" };
  const s = await getStudent();
  if (!s) return "Kirish talab qilinadi.";
  if (s.plan === "self" && !st.self_enabled) return "Mustaqil o'qish hozircha yopiq.";
  if (!s.approved) return s.plan === "self" ? "Kirishingiz to'xtatilgan." : "Hisobingizni ustoz hali tasdiqlamagan.";
  const limit = s.plan === "self" && !isPaid(s.paid_until) ? Math.min(TRIAL_DAILY, st.ai_daily) : st.ai_daily;
  return { kind: "student", id: s.id, limit };
}

/** Bugun qancha savol qolgani */
export async function GET() {
  try {
    const st = await getSettings();
    const w = await who();
    const enabled = st.ai_enabled && !!process.env.ANTHROPIC_API_KEY;
    if (typeof w === "string") return ok({ enabled: false, reason: w });
    if (w.kind === "admin") return ok({ enabled, left: null, limit: null });
    const u = await getStore().get("ai_usage", { student_id: w.id, day: tashkentDay() });
    return ok({ enabled, limit: w.limit, left: Math.max(0, w.limit - (u?.count ?? 0)) });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const st = await getSettings();
    if (!st.ai_enabled || !process.env.ANTHROPIC_API_KEY) return fail("AI ustoz hozircha o'chirilgan.", 503);
    const w = await who();
    if (typeof w === "string") return fail(w, 403);
    const b = await readJson(req, 60_000);
    const msgs = cleanMessages(b?.messages, b?.code);
    if (typeof msgs === "string") return fail(msgs);

    // Kontekst faqat talabaga ochiq dars bo'lsa qo'shiladi
    const path = typeof b?.path === "string" ? b.path.slice(0, 200) : "";
    const key = lockKeyFor(path);
    const mode = b?.mode === "lab" ? "lab" : b?.mode === "review" ? "review" : "tutor";
    const ctx = mode === "tutor" && key && canSee(await visibleKeys(), key) ? lessonContext(key) : "";
    const system = mode === "lab" ? LAB_PROMPT : mode === "review" ? REVIEW_PROMPT : ctx ? `${SYSTEM_PROMPT}\n\n${ctx}` : SYSTEM_PROMPT;
    if (mode !== "tutor") {
      // Laboratoriyada faqat bitta xabar (prompt) yuboriladi; baholashda u "baholanadigan prompt" sifatida o'raladi
      const last = msgs[msgs.length - 1];
      msgs.splice(0, msgs.length, { role: "user", content: mode === "review" ? `Baholanadigan prompt:\n"""\n${last.content}\n"""` : last.content });
    }

    if (w.kind === "admin") {
      const r = await askClaude(system, msgs);
      return ok({ reply: r.text, left: null });
    }

    if (!throttle("ai:" + w.id, 8, 60_000)) return fail("Biroz sekinroq: bir daqiqada ko'pi bilan 8 ta savol.", 429);
    const store = getStore();
    const day = tashkentDay();
    const u = await store.get("ai_usage", { student_id: w.id, day });
    const used = u?.count ?? 0;
    if (used >= w.limit) {
      return fail(w.limit <= TRIAL_DAILY && w.limit < st.ai_daily
        ? `Bugungi bepul savollar tugadi (${w.limit} ta). Obuna bo'lsangiz kuniga ${st.ai_daily} ta savol berishingiz mumkin.`
        : `Bugungi limit tugadi (${w.limit} ta savol). Ertaga yana so'rashingiz mumkin.`, 429);
    }
    // Avval hisoblaymiz (bir vaqtda ko'p so'rov yuborib limitdan oshib ketmaslik uchun)
    const row = await store.upsert("ai_usage", { student_id: w.id, day, count: used + 1, in_tok: u?.in_tok ?? 0, out_tok: u?.out_tok ?? 0 }, ["student_id", "day"]);
    try {
      const r = await askClaude(system, msgs);
      await store.update("ai_usage", { student_id: w.id, day }, { in_tok: (row.in_tok ?? 0) + r.inTok, out_tok: (row.out_tok ?? 0) + r.outTok });
      return ok({ reply: r.text, left: Math.max(0, w.limit - used - 1) });
    } catch (e: any) {
      await store.update("ai_usage", { student_id: w.id, day }, { count: used }); // muvaffaqiyatsiz savol hisoblanmaydi
      console.error("AI xatosi:", e?.message);
      return fail("AI ustoz hozir javob bera olmadi. Birozdan keyin qayta urinib ko'ring.", 502);
    }
  } catch (e) {
    return serverError(e);
  }
}
