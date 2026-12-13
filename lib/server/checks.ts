// Dars oxiridagi tekshiruv: test (server baholaydi) → AI savol-javob (darajasi test natijasiga qarab) → xulosa → foiz.
import { createHash } from "node:crypto";
import { getStore } from "./store";
import { aiJson } from "./aiJson";
import { aiDown, globalUsage, tierFor } from "./aiBudget";
import { tashkentDay } from "./ai";
import { getSettings } from "./settings";
import { pubOf } from "./tracks";
import { STATIC_CHECKS } from "@/lib/checks";
import type { CheckDef, CheckQ } from "@/lib/checks/types";
import { lessonSections } from "@/lib/content/lessons/lessons";
import { isDynKey } from "@/lib/content/catalog/trackKeys";
import { masteryOf, sanitizeProgress, type Mastery } from "@/lib/progress/progressMerge";
import { strictProgress } from "./progressRules";
import { TOOL_PAGES } from "@/lib/progress/mastery";

export type Level = "easy" | "mid" | "hard";
export const levelOf = (score: number): Level => (score >= 80 ? "hard" : score >= 50 ? "mid" : "easy");
export const LEVEL_UZ: Record<Level, string> = { easy: "oson", mid: "o'rta", hard: "qiyin" };

const titleOfStatic = new Map(lessonSections.flatMap((s) => s.lessons.map((l) => [l.href, l.title] as const)));

/* ───────── darsning tekshiruvi ───────── */
export type Loaded = { key: string; title: string; def: CheckDef; text: string; source: "static" | "ai" };

/** Dinamik dars matni (bloklardagi barcha matnlar) */
function blocksText(x: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 8 || out.join(" ").length > 12_000) return out;
  if (typeof x === "string") {
    const t = x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (t.length > 2 && !/^(https?:|data:|#|[a-z]+$)/i.test(t)) out.push(t);
  } else if (Array.isArray(x)) x.forEach((v) => blocksText(v, out, depth + 1));
  else if (x && typeof x === "object")
    for (const [k, v] of Object.entries(x)) {
      if (["id", "type", "kind", "src", "url", "href", "image", "img", "icon", "color", "lang"].includes(k)) continue;
      blocksText(v, out, depth + 1);
    }
  return out;
}

async function dynLesson(key: string): Promise<{ title: string; text: string } | null> {
  const m = key.match(/^\/yonalish\/([^/]+)\/([^/]+)$/);
  if (!m) return null;
  const store = getStore();
  const t = await store.get("tracks", { slug: m[1] });
  if (!t) return null;
  const l = await store.get("lessons", { track_id: t.id, slug: m[2] });
  const pub = l ? pubOf(l) : null;
  if (!pub) return null;
  return { title: pub.title, text: blocksText(pub.blocks).join("\n").slice(0, 9000) };
}

const generating = new Map<string, Promise<CheckDef | null>>();

/** AI dars matnidan test tuzadi (bir marta; matn o'zgarsa qayta) */
async function generate(key: string, title: string, text: string): Promise<CheckDef | null> {
  const run = async () => {
    const { data } = await aiJson<{ points: string[]; questions: { q: string; options: string[]; correct: number; why: string }[] }>({
      name: "lesson_test",
      maxTokens: 2200,
      system:
        "Sen o'zbek tilidagi onlayn o'quv platformasi uchun test tuzuvchi metodistsan. Faqat berilgan dars matnidagi ma'lumotga tayan — matnda yo'q faktlarni qo'shma. " +
        "Savollar o'zbek tilida (lotin yozuvi), aniq va bir ma'noli bo'lsin; har birida 4 ta variant, faqat bittasi to'g'ri; noto'g'ri variantlar ishonarli, lekin aniq noto'g'ri bo'lsin. " +
        "«Hammasi to'g'ri», «hech biri» kabi variantlar ishlatma. Izoh (why) — 1–2 gapda nega to'g'ri ekanini tushuntiradi. Savollar darsning eng muhim tushunchalarini qamrasin, mayda raqam yodlatmasin. " +
        "Shuningdek darsning 3–5 ta asosiy fikrini qisqa gaplarda yoz (points).",
      user: `Dars: ${title}\n\nDars matni:\n${text}\n\n5 ta test savoli va asosiy fikrlarni tuz.`,
      schema: {
        type: "object",
        properties: {
          points: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
          questions: {
            type: "array",
            minItems: 5,
            maxItems: 5,
            items: {
              type: "object",
              properties: { q: { type: "string" }, options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 }, correct: { type: "integer", minimum: 0, maximum: 3 }, why: { type: "string" } },
              required: ["q", "options", "correct", "why"],
            },
          },
        },
        required: ["points", "questions"],
      },
    });
    const qs: CheckQ[] = (data.questions ?? [])
      .filter((x) => x && typeof x.q === "string" && Array.isArray(x.options) && x.options.length === 4 && Number.isInteger(x.correct) && x.correct >= 0 && x.correct < 4)
      .slice(0, 5)
      .map((x, i) => {
        // to'g'ri javob o'rnini aralashtirish (AI ko'pincha A/B ga qo'yadi)
        const target = (hashNum(key + i) % 4) as number;
        const opts = x.options.map((o) => String(o).slice(0, 200));
        const right = opts[x.correct];
        const rest = opts.filter((_, j) => j !== x.correct);
        rest.splice(target, 0, right);
        return { q: x.q.slice(0, 400), o: rest, a: target, why: String(x.why ?? "").slice(0, 400) };
      });
    if (qs.length < 4) return null;
    return { points: (data.points ?? []).map((p) => String(p).slice(0, 240)).slice(0, 5), qs };
  };
  return run();
}
/** To'g'ri javob o'rnini savol bo'yicha barqaror aralashtirish (A–D teng taqsimlansin). Server ham shu tartib bilan baholaydi. */
const balCache = new Map<string, CheckDef>();
function balanced(key: string, d: CheckDef): CheckDef {
  const c = balCache.get(key);
  if (c) return c;
  const qs = d.qs.map((x, i) => {
    const target = hashNum(key + "#" + i) % 4;
    const right = x.o[x.a];
    const rest = x.o.filter((_, j) => j !== x.a);
    rest.splice(target, 0, right);
    return { ...x, o: rest, a: target };
  });
  const out = { points: d.points, qs };
  balCache.set(key, out);
  return out;
}
const hashNum = (s: string) => parseInt(createHash("md5").update(s).digest("hex").slice(0, 8), 16);

export async function loadCheck(key: string, allowGenerate: boolean): Promise<Loaded | { error: string } | null> {
  if (TOOL_PAGES.has(key) || key.startsWith("/typing/learn/")) return null;
  const st = STATIC_CHECKS[key];
  if (st) return { key, title: titleOfStatic.get(key) ?? "", def: balanced(key, st), text: "", source: "static" };
  if (!isDynKey(key)) return null;
  const les = await dynLesson(key);
  if (!les) return null;
  const hash = createHash("sha1").update(les.title + "\n" + les.text).digest("hex").slice(0, 16);
  const store = getStore();
  let row: any = null;
  try {
    row = await store.get("lesson_checks", { key });
  } catch {
    return { error: "Tekshiruv jadvali hali yaratilmagan (schema v18)." };
  }
  if (row && row.hash === hash && row.def?.qs?.length) return { key, title: les.title, def: row.def as CheckDef, text: les.text, source: "ai" };
  if (!allowGenerate) return { error: "Bu dars uchun test hali tuzilmagan." };
  if (les.text.length < 200) return { error: "Dars matni test tuzish uchun juda qisqa." };
  const avail = await aiAvailable();
  if (!avail.ok) return { error: `Bu dars uchun test AI tomonidan tuziladi — hozircha imkoni yo'q (${avail.reason.replace(/\.$/, "")}).` };
  let p = generating.get(key);
  if (!p) {
    p = generate(key, les.title, les.text).finally(() => generating.delete(key));
    generating.set(key, p);
  }
  const def = await p.catch(() => null);
  if (!def) return { error: "Test tuzib bo'lmadi. Birozdan keyin qayta urinib ko'ring." };
  await store.upsert("lesson_checks", { key, hash, title: les.title, def, created_at: new Date().toISOString() }, ["key"]);
  return { key, title: les.title, def, text: les.text, source: "ai" };
}

/* ───────── AI mavjudligi va limit ───────── */
export async function aiAvailable(): Promise<{ ok: true } | { ok: false; reason: string }> {
  const st = await getSettings();
  if (!st.ai_enabled || !process.env.ANTHROPIC_API_KEY) return { ok: false, reason: "AI hozircha o'chiq." };
  if (aiDown()) return { ok: false, reason: "AI vaqtincha ishlamayapti." };
  const g = await globalUsage();
  if (g.tok >= st.ai_global) return { ok: false, reason: "Bugungi umumiy AI limiti tugadi. Ertaga qayta ochiladi." };
  return { ok: true };
}

export async function checksLeft(student: { id: string; plan?: string | null; paid_until?: string | null; pro_until?: string | null }): Promise<{ limit: number; left: number }> {
  const st = await getSettings();
  const tier = await tierFor(student);
  const limit = st.check_daily[tier];
  let used = 0;
  try {
    const r = await getStore().get("check_usage", { student_id: student.id, day: tashkentDay() });
    used = Number(r?.count) || 0;
  } catch {}
  return { limit, left: Math.max(0, limit - used) };
}
export async function useCheck(studentId: string) {
  const store = getStore();
  const day = tashkentDay();
  const r = await store.get("check_usage", { student_id: studentId, day });
  await store.upsert("check_usage", { student_id: studentId, day, count: (Number(r?.count) || 0) + 1 }, ["student_id", "day"]);
}

/* ───────── urinish (oxirgi test va AI savollari) ───────── */
export type Attempt = { t: number; lv: Level; wrong: number[]; at: string; asked?: { qs: string[]; at: string } | null };
export async function getAttempt(studentId: string, key: string): Promise<Attempt | null> {
  const r = await getStore().get("lesson_attempts", { student_id: studentId, key });
  return r ? (r.data as Attempt) : null;
}
export const setAttempt = (studentId: string, key: string, a: Attempt) =>
  getStore().upsert("lesson_attempts", { student_id: studentId, key, data: a, updated_at: new Date().toISOString() }, ["student_id", "key"]);

/** O'zlashtirishni progressga yozish (faqat eng yaxshi natija saqlanadi) */
export async function writeMastery(studentId: string, key: string, m: Mastery): Promise<Mastery> {
  const store = getStore();
  const row = await store.get("progress", { student_id: studentId });
  const p = strictProgress(sanitizeProgress(row?.data));
  const old = p.mastery[key];
  if (old && old.p > m.p) return old;
  p.mastery[key] = m;
  await store.upsert("progress", { student_id: studentId, data: p, meta: row?.meta ?? {}, updated_at: new Date().toISOString() }, ["student_id"]);
  return m;
}
export const mkMastery = (t: number, a: number | null, lv: Level): Mastery => ({ t, a, p: masteryOf(t, a), lv, at: new Date().toISOString() });

/* ───────── AI savollari ───────── */
const SYS_TUTOR =
  "Sen o'zbek tilidagi onlayn platformada mehribon, lekin talabchan ustozsan. Darsdan keyin o'quvchining tushunganini og'zaki imtihondagidek tekshirasan. " +
  "Faqat dars mavzusi doirasida so'ra. O'zbek tilida (lotin yozuvi), qisqa va aniq yoz.";

function lessonBrief(l: Loaded): string {
  const pts = l.def.points.map((p) => `- ${p}`).join("\n");
  const ctx = l.text ? `\n\nDars matnidan parcha:\n${l.text.slice(0, 3500)}` : "";
  return `Dars: «${l.title}»\nAsosiy fikrlar:\n${pts}${ctx}`;
}

export async function askQuestions(l: Loaded, lv: Level, wrong: number[]): Promise<string[]> {
  const n = lv === "hard" ? 3 : 2;
  const wrongTxt = wrong.length ? `\n\nO'quvchi testda quyidagi savollarda xato qildi:\n${wrong.map((i) => `- ${l.def.qs[i]?.q}`).join("\n")}` : "";
  const how =
    lv === "easy"
      ? "OSON daraja: asosiy tushunchalarni o'z so'zi bilan tushuntirishni so'ra (masalan, «X nima va nima uchun kerak?»). Xato qilgan mavzulariga e'tibor ber."
      : lv === "mid"
        ? "O'RTA daraja: bitta savol tushunchani tushuntirishga, bittasi uni oddiy amaliy vaziyatda qo'llashga bo'lsin."
        : "QIYIN daraja: amaliy vaziyat, ikki tushunchani taqqoslash va «nima uchun?» degan chuqurroq savollar ber. Yodlangan javob yetmasin, fikrlash talab qilsin.";
  const { data } = await aiJson<{ questions: string[] }>({
    name: "oral_questions",
    maxTokens: 600,
    system: SYS_TUTOR,
    user: `${lessonBrief(l)}${wrongTxt}\n\n${how}\nAynan ${n} ta ochiq savol ber. Har bir savolga 1–4 gap bilan javob berish mumkin bo'lsin. Test savollarini takrorlama.`,
    schema: { type: "object", properties: { questions: { type: "array", items: { type: "string" }, minItems: n, maxItems: n } }, required: ["questions"] },
  });
  const qs = (data.questions ?? []).map((x) => String(x).trim().slice(0, 300)).filter(Boolean).slice(0, n);
  if (!qs.length) throw new Error("AI savol bermadi");
  return qs;
}

export type Graded = { answers: { score: number; fb: string }[]; summary: { score: number; fb: string }; tip: string; ai: number };

export async function gradeAnswers(l: Loaded, lv: Level, qs: string[], answers: string[], summary: string): Promise<Graded> {
  const body = qs.map((q, i) => `${i + 1}-savol: ${q}\nJavob: ${answers[i]?.trim() || "(javob yo'q)"}`).join("\n\n");
  const { data } = await aiJson<{ answers: { score: number; feedback: string }[]; summary_score: number; summary_feedback: string; tip: string }>({
    name: "grade_answers",
    maxTokens: 900,
    system:
      SYS_TUTOR +
      " Endi javoblarni baholaysan. Mazmunga baho ber (imlo va uslubga emas). Har javob uchun 0–100: 90–100 — to'liq va aniq; 70–89 — asosan to'g'ri, kichik kamchilik; 40–69 — qisman; 10–39 — juda yuzaki yoki jiddiy xato; 0 — javob yo'q, mavzuga aloqasiz yoki savolni ko'chirgan. " +
      "Izoh 1–2 gap: nima to'g'ri va nimani qo'shish kerak. Xulosa (summary) — o'quvchi darsda o'rganganini o'z so'zi bilan yozgani: asosiy fikrlarni qanchalik to'g'ri va to'liq qamraganiga qarab baholanadi. tip — keyingi qadam uchun bitta aniq maslahat.",
    user: `${lessonBrief(l)}\n\nSavollar darajasi: ${LEVEL_UZ[lv]}.\n\n${body}\n\nO'quvchining xulosasi («bu darsda nimani o'rgandim»):\n${summary.trim() || "(yozilmagan)"}`,
    schema: {
      type: "object",
      properties: {
        answers: { type: "array", items: { type: "object", properties: { score: { type: "integer", minimum: 0, maximum: 100 }, feedback: { type: "string" } }, required: ["score", "feedback"] }, minItems: qs.length, maxItems: qs.length },
        summary_score: { type: "integer", minimum: 0, maximum: 100 },
        summary_feedback: { type: "string" },
        tip: { type: "string" },
      },
      required: ["answers", "summary_score", "summary_feedback", "tip"],
    },
  });
  const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
  const ans = qs.map((_, i) => {
    const empty = !answers[i]?.trim() || answers[i].trim().length < 3;
    return { score: empty ? 0 : clamp(data.answers?.[i]?.score), fb: String(data.answers?.[i]?.feedback ?? "").slice(0, 400) };
  });
  const sumScore = summary.trim().length < 10 ? 0 : clamp(data.summary_score);
  // AI qismi: savollarga javoblar 70% + xulosa 30%
  const avg = ans.reduce((n, x) => n + x.score, 0) / Math.max(1, ans.length);
  const ai = Math.round(0.7 * avg + 0.3 * sumScore);
  return { answers: ans, summary: { score: sumScore, fb: String(data.summary_feedback ?? "").slice(0, 400) }, tip: String(data.tip ?? "").slice(0, 300), ai };
}
