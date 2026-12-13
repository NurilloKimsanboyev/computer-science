import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";
import { canSee, visibleKeys } from "@/lib/server/gate";
import { lockKeyFor } from "@/lib/content/catalog/unlockCatalog";
import { isDynKey } from "@/lib/content/catalog/trackKeys";
import { getSettings } from "@/lib/server/settings";
import {
  aiAvailable, askQuestions, checksLeft, getAttempt, gradeAnswers, levelOf, loadCheck, mkMastery, setAttempt, useCheck, writeMastery, type Loaded,
} from "@/lib/server/checks";

/* Dars oxiridagi tekshiruv.
   GET  ?key=/hardware/cpu            — test savollari (to'g'ri javoblarsiz) va AI holati
   POST {action:"test", key, answers} — testni server baholaydi
   POST {action:"ask", key}           — test natijasiga qarab AI 2–3 ta savol beradi (oson / o'rta / qiyin)
   POST {action:"grade", key, answers, summary} — AI javoblar va xulosani baholaydi → o'zlashtirish foizi */

type Who = { kind: "guest" } | { kind: "staff" } | { kind: "student"; s: NonNullable<Awaited<ReturnType<typeof getStudent>>> };
async function who(): Promise<Who> {
  const s = await getStudent();
  if (s && s.approved) return { kind: "student", s };
  if (await getStaff()) return { kind: "staff" };
  return { kind: "guest" };
}

function cleanKey(raw: unknown): string | null {
  const k = String(raw ?? "").split(/[?#]/)[0].replace(/\/+$/, "");
  if (!k.startsWith("/") || k.length > 120) return null;
  return k;
}
async function allowed(key: string): Promise<boolean> {
  const v = await visibleKeys();
  const lk = isDynKey(key) ? key : lockKeyFor(key) ?? key;
  return canSee(v, lk);
}
// mehmon uchun: AI savollari brauzerda saqlanadi (serverda saqlanmaydi) — staff sinovi uchun
const staffAsked = new Map<string, { qs: string[]; t: number; lv: ReturnType<typeof levelOf>; at: number }>();

export async function GET(req: Request) {
  try {
    const key = cleanKey(new URL(req.url).searchParams.get("key"));
    if (!key) return ok({ check: null });
    if (!(await allowed(key))) return ok({ check: null, locked: true });
    const l = await loadCheck(key, true);
    if (!l) return ok({ check: null });
    if ("error" in l) return ok({ check: null, error: l.error });
    const w = await who();
    const avail = await aiAvailable();
    let ai: { enabled: boolean; reason?: string; left?: number; limit?: number } = { enabled: false, reason: "AI savol-javob uchun tizimga kiring." };
    let attempt = null;
    if (w.kind === "staff") ai = avail.ok ? { enabled: true } : { enabled: false, reason: avail.reason };
    if (w.kind === "student") {
      const lim = await checksLeft(w.s);
      ai = !avail.ok ? { enabled: false, reason: avail.reason } : lim.left <= 0 && lim.limit >= 0 ? { enabled: false, reason: `Bugungi AI savol-javob limiti tugadi (${lim.limit} ta dars). Ertaga qayta ochiladi; foiz hozircha test bo'yicha.`, left: 0, limit: lim.limit } : { enabled: true, left: lim.left, limit: lim.limit };
      attempt = await getAttempt(w.s.id, key).catch(() => null);
    }
    return ok({
      check: { key, title: l.title, source: l.source, qs: l.def.qs.map((x) => ({ q: x.q, o: x.o })) },
      ai,
      who: w.kind,
      attempt: attempt ? { t: attempt.t, lv: attempt.lv, asked: attempt.asked?.qs ?? null } : null,
    });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const b = await readJson(req, 12_000);
    const key = cleanKey(b?.key);
    if (!key) return fail("Noto'g'ri dars.");
    if (!(await allowed(key))) return fail("Bu dars sizga hali ochilmagan.", 403);
    const w = await who();
    const id = w.kind === "student" ? w.s.id : w.kind === "staff" ? "staff" : ipOf(req);
    if (!throttle("check:" + id, 60)) return fail("Juda ko'p so'rov. Birozdan keyin urinib ko'ring.", 429);
    const l = await loadCheck(key, false);
    if (!l || "error" in l) return fail(l && "error" in l ? l.error : "Bu dars uchun test yo'q.", 404);

    if (b?.action === "test") {
      const ans = Array.isArray(b.answers) ? b.answers : [];
      const results = l.def.qs.map((x, i) => ({ a: x.a, why: x.why, ok: ans[i] === x.a }));
      const t = Math.round((100 * results.filter((r) => r.ok).length) / l.def.qs.length);
      const lv = levelOf(t);
      const wrong = results.map((r, i) => (r.ok ? -1 : i)).filter((i) => i >= 0);
      let mastery = mkMastery(t, null, lv);
      if (w.kind === "student") {
        await setAttempt(w.s.id, key, { t, lv, wrong, at: new Date().toISOString(), asked: null });
        mastery = await writeMastery(w.s.id, key, mastery);
      }
      return ok({ t, lv, results, mastery, saved: w.kind === "student" });
    }

    if (b?.action === "ask") {
      if (w.kind === "guest") return fail("AI savol-javob uchun tizimga kiring.", 401);
      const avail = await aiAvailable();
      if (!avail.ok) return fail(avail.reason, 503);
      if (w.kind === "student") {
        const at = await getAttempt(w.s.id, key);
        if (!at) return fail("Avval testni topshiring.", 400);
        if (at.asked?.qs?.length) return ok({ lv: at.lv, questions: at.asked.qs });
        const lim = await checksLeft(w.s);
        if (lim.left <= 0) return fail(`Bugungi AI savol-javob limiti tugadi (${lim.limit} ta dars).`, 429);
        const qs = await askQuestions(l as Loaded, at.lv, at.wrong);
        await useCheck(w.s.id);
        await setAttempt(w.s.id, key, { ...at, asked: { qs, at: new Date().toISOString() } });
        return ok({ lv: at.lv, questions: qs });
      }
      // ustoz/administrator sinovi: test natijasi brauzerdan
      const t = Math.max(0, Math.min(100, Math.round(Number(b?.t) || 0)));
      const lv = levelOf(t);
      const qs = await askQuestions(l as Loaded, lv, []);
      staffAsked.set(key, { qs, t, lv, at: Date.now() });
      return ok({ lv, questions: qs });
    }

    if (b?.action === "grade") {
      if (w.kind === "guest") return fail("AI baholash uchun tizimga kiring.", 401);
      const avail = await aiAvailable();
      if (!avail.ok) return fail(avail.reason, 503);
      const answers = (Array.isArray(b.answers) ? b.answers : []).map((x: unknown) => String(x ?? "").slice(0, 700));
      const summary = String(b?.summary ?? "").slice(0, 1200);
      if (summary.trim().length < 10) return fail("Darsda nimani o'rganganingizni kamida bir-ikki gapda yozing.");
      if (w.kind === "student") {
        const at = await getAttempt(w.s.id, key);
        if (!at?.asked?.qs?.length) return fail("Avval AI savollarini oling.", 400);
        const g = await gradeAnswers(l as Loaded, at.lv, at.asked.qs, answers, summary);
        const mastery = await writeMastery(w.s.id, key, mkMastery(at.t, g.ai, at.lv));
        const current = mkMastery(at.t, g.ai, at.lv);
        await setAttempt(w.s.id, key, { ...at, asked: null }); // keyingi urinish — yangi test bilan
        return ok({ ...g, t: at.t, p: current.p, mastery });
      }
      const sa = staffAsked.get(key);
      if (!sa) return fail("Avval AI savollarini oling.", 400);
      const g = await gradeAnswers(l as Loaded, sa.lv, sa.qs, answers, summary);
      return ok({ ...g, t: sa.t, p: mkMastery(sa.t, g.ai, sa.lv).p, mastery: mkMastery(sa.t, g.ai, sa.lv) });
    }
    return fail("Noto'g'ri amal.");
  } catch (e: any) {
    if (e?.status === 503 || /AI/.test(String(e?.message))) return fail("AI hozir javob bermadi. Birozdan keyin qayta urinib ko'ring — test natijangiz saqlangan.", 503);
    return serverError(e);
  }
}
