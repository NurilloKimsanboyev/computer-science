// AI imtihonchi: UniBilim'ga ulangan Claude (lib/server/ai.ts).
// Claude audioni eshitmaydi — brauzer nutqni matnga o'giradi (transkript). Baholash barqaror bo'lishi uchun:
//  1) server javobni o'lchaydi (so'zlar, tezlik, hajm, bog'lovchilar, murakkab tuzilmalar) va AI'ga beradi;
//  2) AI har bir mezon uchun AVVAL dalil (iqtibos) bilan asos yozadi, keyin aniq tavsiflar jadvali bo'yicha ball qo'yadi;
//  3) yangi modellarda "temperature" sozlamasi bekor qilingan — shuning uchun yuborilmaydi; barqarorlikni
//     qat'iy tavsiflar jadvali, majburiy tool javobi va server tomonidagi cheklovlar ta'minlaydi;
//  4) talaffuz formula bilan, ko'rsatkichlarga zid yuqori ballar server tomonidan cheklanadi.
// Har bir javob alohida parallel so'rovda baholanadi (tezroq, javob kesilmaydi); umumiy xulosa — alohida so'rov.
import { AI_MODEL } from "../ai";
import { addGlobal, globalUsage, isAccountError, markDown } from "../aiBudget";
import { getSettings } from "../settings";
import { cefr, clampScore, maxPoints, pointsFromScores, TOTAL_MAX, PART_HINT, CRITERIA } from "@/lib/speaking/rubric";
import { capsFor, measure, pronunciationFrom, targetWords } from "@/lib/speaking/metrics";
import { PART_NAMES, type AnswerAssessment, type AnswerMetrics, type CriterionKey, type Exam, type ExamAssessment, type ExamItem } from "@/lib/speaking/types";

/** Speaking uchun alohida model (ixtiyoriy): SPEAKING_AI_MODEL, bo'lmasa umumiy AI_MODEL */
const MODEL = () => process.env.SPEAKING_AI_MODEL || AI_MODEL();

const SYSTEM = `You are a certified senior examiner for Uzbekistan's national Multilevel (CEFR) English SPEAKING exam (UzBMB format),
with years of standardisation training. Your scores must be REPRODUCIBLE: the same answer must always get the same scores.

INPUT. For every task you get the question, the candidate's answer as an AUTOMATIC SPEECH-RECOGNITION TRANSCRIPT made by the browser,
and MEASURED METRICS computed by software: speaking time, words, words per minute, coverage (share of the expected length for this task),
lexical variety (unique-word ratio), number of linking devices and of complex structures, and recogniser confidence.
The transcript is imperfect: fillers and hesitations are dropped, punctuation is missing or wrong, a few words may be misheard.
Never penalise missing punctuation or an obvious recognition glitch; judge what the candidate clearly said.

METHOD — follow it exactly, criterion by criterion:
1. Write the reason FIRST: 1–2 sentences in UZBEK that cite concrete evidence — a short quote from the transcript in "double quotes"
   and/or a metric (e.g. "92 so'z, 118 so'z/daqiqa"). No generic praise.
2. Then choose the score with the descriptor table below: take the HIGHEST band whose description is fully true for this answer.
   Half points (e.g. 3.5) only when the answer clearly sits between two bands. Do not round up "to encourage".

DESCRIPTORS (0–5):
task — 5: answers every part of the question fully, ideas developed with reasons AND examples, clear position/conclusion (Part 3: both sides + own opinion).
       4: all parts answered, most ideas extended, minor gaps. 3: main question answered but development thin or one part weak/missing.
       2: partly relevant, one part missing, very little development. 1: minimal or largely off-topic. 0: no answer / unrelated.
fluency — 5: speaks at length with natural pace (≈110–150 wpm), coverage ≥0.9, ideas logically sequenced with varied linking devices.
       4: coverage ≥0.75, mostly smooth, uses a range of linkers. 3: coverage ≥0.55, some repetition or simple linkers (and, but, because) only.
       2: short answer (coverage 0.3–0.55) or slow / disjointed. 1: a few phrases. 0: nothing.
       (Coverage is measured against ≈90 words per minute of the answer window; the browser transcript always loses a few words, so do not punish small gaps.)
lexis — 5: wide, precise vocabulary, natural collocations, idiomatic, paraphrases well. 4: good range incl. some less common words, few slips.
       3: adequate everyday vocabulary, some repetition, occasional wrong word. 2: basic vocabulary, frequent repetition, errors limit meaning. 1: very limited.
grammar — 5: wide range of complex structures (conditionals, relative clauses, passives, perfect tenses) with rare errors.
       4: mix of simple and complex structures, errors do not impede. 3: mainly simple sentences, some complex attempts, noticeable errors.
       2: simple structures with frequent errors. 1: isolated words/phrases, errors dominate.
pronunciation — you cannot hear audio. Only if the metrics say "pronunciation: estimate", estimate conservatively from recogniser confidence
       and how many words look misrecognised, never above 3.5. Otherwise the software fixes this score — still write a short reason.
CEFR anchor for EACH criterion score: 5 ≈ strong C1 or above, 4 ≈ C1, 3 ≈ B2, 2 ≈ B1, 1 ≈ A2, 0 = nothing. The software converts these into the official 75-point scale,
so a score of 3 must mean a genuine, solid B2 performance on that criterion (and 2 a genuine B1) — judge each criterion on its own evidence.
Do NOT drift towards 3 as a "safe middle": strong answers must receive 4–5 and weak ones 1–2. Candidates differ widely (A2 to C1); use the whole scale.
Scoring is independent per criterion: a good vocabulary does not raise grammar, and a short answer is penalised only under task/fluency.

FEEDBACK per answer: level (A2/B1/B2/C1); comment (2 sentences, Uzbek); up to 3 strengths and 3 improvements (Uzbek, specific);
up to 5 REAL errors quoted exactly with correction and a short Uzbek "why" (skip things that are only recognition glitches);
betterAnswer — a natural spoken C1 model answer that keeps the candidate's ideas, fits the time (~70 words for 30 s, ~100 for 45 s, ~230 for 2 min);
up to 6 useful words/phrases (English).
Write reasons, comment, strengths, improvements, why and summary in UZBEK (Latin script). Keep errors, betterAnswer and vocabulary in English.
Return ONLY by calling the submit_assessment tool, one entry in "answers" for every idx given.`;

const CRIT = {
  type: "object",
  properties: { reason: { type: "string" }, score: { type: "number" } },
  required: ["reason", "score"],
} as const;

const SUMMARY_SCHEMA = {
  type: "object",
  properties: { text: { type: "string" }, strengths: { type: "array", items: { type: "string" } }, weaknesses: { type: "array", items: { type: "string" } }, plan: { type: "array", items: { type: "string" } } },
  required: ["text"],
} as const;

const ANSWER_SCHEMA = {
  type: "object",
  properties: {
    idx: { type: "integer" },
    criteria: {
      type: "object",
      properties: { task: CRIT, fluency: CRIT, lexis: CRIT, grammar: CRIT, pronunciation: CRIT },
      required: ["task", "fluency", "lexis", "grammar", "pronunciation"],
    },
    level: { type: "string" },
    comment: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    errors: { type: "array", items: { type: "object", properties: { wrong: { type: "string" }, correct: { type: "string" }, why: { type: "string" } }, required: ["wrong", "correct"] } },
    betterAnswer: { type: "string" },
    vocabulary: { type: "array", items: { type: "string" } },
  },
  required: ["idx", "criteria", "comment", "betterAnswer"],
} as const;

const tool = (withSummary: boolean, withAnswers: boolean) => ({
  name: "submit_assessment",
  description: "Submit the examiner's assessment.",
  input_schema: {
    type: "object",
    properties: {
      ...(withAnswers ? { answers: { type: "array", items: ANSWER_SCHEMA } } : {}),
      ...(withSummary ? { summary: SUMMARY_SCHEMA } : {}),
    },
    required: [...(withAnswers ? ["answers"] : []), ...(withSummary ? ["summary"] : [])],
  },
});

const SHORT = "\n\nIMPORTANT: your previous reply was too long. Be concise: reasons 1 sentence, comment 1 sentence, at most 2 strengths, 2 improvements, 3 errors and 4 vocabulary items; betterAnswer at most 90 words (Part 2/3: at most 170 words).";

type Call = { input: any; tokens: number; cut: boolean };

async function callClaude(key: string, system: string, user: string, t: ReturnType<typeof tool>, maxTokens: number, timeoutMs: number): Promise<Call> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const send = () => fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODEL(),
        max_tokens: maxTokens,
        // ko'rsatmalar har safar bir xil — keshlanadi (arzonroq va tezroq)
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        tools: [t],
        tool_choice: { type: "tool", name: t.name },
        messages: [{ role: "user", content: user }],
      }),
      signal: ctl.signal,
    });
    let r = await send();
    // Parallel so'rovlar limitga urilsa (429) yoki AI band bo'lsa (529) — bir marta qisqa kutib qayta yuboriladi
    if (r.status === 429 || r.status === 529) {
      const wait = Math.min(6, Math.max(1, Number(r.headers.get("retry-after")) || 2));
      await r.body?.cancel().catch(() => {});
      await new Promise((ok) => setTimeout(ok, wait * 1000));
      r = await send();
    }
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = j?.error?.message || `AI ${r.status}`;
      if (isAccountError(r.status, m)) markDown(m);
      throw new Error(`AI javob bermadi: ${m}`);
    }
    const u = j?.usage ?? {};
    const tokens = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0);
    await addGlobal(tokens, "chat");
    const block = (Array.isArray(j.content) ? j.content : []).find((b: any) => b?.type === "tool_use" && b?.name === t.name);
    let input = block?.input;
    if (!input) {
      const text = (Array.isArray(j.content) ? j.content : []).filter((b: any) => b?.type === "text").map((b: any) => b.text).join("");
      const a = text.indexOf("{"), b = text.lastIndexOf("}");
      try { input = a >= 0 ? JSON.parse(text.slice(a, b + 1)) : null; } catch { input = null; }
    }
    return { input, tokens, cut: j?.stop_reason === "max_tokens" };
  } finally {
    clearTimeout(timer);
  }
}

function describe(item: ExamItem, m: AnswerMetrics, pronFixed: number | null): string {
  const L = [`### Answer idx=${item.idx}: ${PART_NAMES[item.part]}, question ${item.n} (max ${maxPoints(item.part, item.n)} points, ${item.speak} s to speak, expected ≈${targetWords(item.part, item.speak)} words)`];
  L.push(`Complete answer looks like: ${PART_HINT[item.part]}`);
  if (item.pictures?.length) L.push(`Pictures shown: ${item.pictures.join(" | ")}`);
  if (item.part === "p2" && item.questions) item.questions.forEach((q, i) => L.push(`  ${i + 1}. ${q}`));
  else if (item.part === "p3") {
    L.push(`Statement: ${item.question}`);
    if (item.for) L.push(`FOR points on screen: ${item.for.join("; ")}`);
    if (item.against) L.push(`AGAINST points on screen: ${item.against.join("; ")}`);
  } else L.push(`Question: ${item.question}`);
  L.push(
    `METRICS: spoke ${m.seconds} s · ${m.words} words · ${m.wpm} wpm · coverage ${m.coverage} · lexical variety ${m.variety} · linking devices ${m.linkers} · complex structures ${m.complex} · recogniser confidence ${m.confidence ?? "n/a"} · pronunciation: ${pronFixed == null ? "estimate" : `fixed by software at ${pronFixed}`}`,
  );
  L.push(`TRANSCRIPT: """${(item.transcript || "").slice(0, 2500) || "(empty — nothing recognised)"}"""`);
  return L.join("\n");
}

const str = (v: unknown, n = 1200) => (typeof v === "string" ? v.slice(0, n) : undefined);
const list = (v: unknown, k = 6, n = 300) => (Array.isArray(v) ? v.slice(0, k).map((x) => String(x).slice(0, n)).filter(Boolean) : undefined);

/**
 * Har bir javob — alohida, parallel so'rov. Bir so'rovga bir nechta javob berilganda o'zbekcha izohlar
 * (5 mezon asosi, xatolar, namunaviy javob) 6000 tokenga sig'may qolib, javob kesilardi.
 * Bittadan baholash: javob qisqa (≈1–2 ming token), tezroq tugaydi va 60 soniyalik chegaraga sig'adi.
 */
const outTokens = (i: ExamItem) => (i.part === "p2" || i.part === "p3" ? 4000 : 3000);

/** Imtihonni baholaydi. Xato bo'lsa — tushunarli xabar bilan Error. */
export async function gradeExam(e: Exam): Promise<{ assessment: ExamAssessment; tokens: number }> {
  const key = process.env.ANTHROPIC_API_KEY;
  const st = await getSettings();
  if (!key || !st.ai_enabled) throw new Error("AI ustoz o'chirilgan yoki API kaliti o'rnatilmagan.");
  if (!e.items.some((i) => (i.transcript ?? "").trim().split(/\s+/).length >= 3)) {
    throw new Error("Nutq matnga o'girilmadi (brauzer qo'llab-quvvatlamadi yoki mikrofon jim). Chrome yoki Edge'da qayta topshiring — audio yozuvlaringiz saqlangan.");
  }

  const metrics = new Map<number, AnswerMetrics>(e.items.map((i) => [i.idx, measure(i.part, i.transcript, i.durationSec, i.speak, i.asrConfidence)]));
  const pron = new Map<number, number | null>(e.items.map((i) => [i.idx, pronunciationFrom(metrics.get(i.idx)!)]));
  const spoken = e.items.filter((i) => (i.transcript || "").trim());
  const head = `Candidate: ${e.candidate}\nExam: Multilevel (CEFR) Speaking.`;

  const g = await globalUsage();
  const est = spoken.reduce((n, i) => n + (i.transcript?.length ?? 0) / 3 + 1500, 2500);
  if (g.tok + est > st.ai_global) throw new Error("Bugun AI'ning umumiy limiti tugadi. Ertaga admin paneldan qayta baholash mumkin.");

  const parts = spoken.map((i) => [i]);
  const single = parts.length <= 1;
  const t0 = Date.now();
  const run = async (items: ExamItem[], withSummary: boolean) => {
    const user = `${head} ${items.length} answer(s) to assess.\n\n${items.map((i) => describe(i, metrics.get(i.idx)!, pron.get(i.idx) ?? null)).join("\n\n")}`;
    const t = tool(withSummary, true);
    const max = Math.max(...items.map(outTokens)) + (withSummary ? 1500 : 0);
    let res = await callClaude(key, SYSTEM, user, t, max, 45_000);
    let tokens = res.tokens;
    const left = 56_000 - (Date.now() - t0);
    if ((res.cut || !Array.isArray(res.input?.answers)) && left > 12_000) {
      console.warn("[speaking] AI javobi kesildi yoki noto'g'ri, qisqaroq qayta so'ralmoqda", { cut: res.cut, idx: items.map((i) => i.idx) });
      res = await callClaude(key, SYSTEM, user + SHORT, t, max, left);
      tokens += res.tokens;
    }
    if (!Array.isArray(res.input?.answers)) throw new Error(res.cut ? "AI javobi juda uzun bo'lib, kesilib qoldi. Qayta baholab ko'ring." : "AI javobini o'qib bo'lmadi. Qayta baholab ko'ring.");
    return { answers: res.input.answers as any[], summary: res.input.summary, tokens };
  };
  const summaryOnly = async () => {
    const user = `${head}\nWrite ONLY the overall summary for the whole test (Uzbek): 3–4 sentences, 3 strengths, 3 weaknesses and a 2-week practice plan (5–7 concrete steps).\n\n${spoken
      .map((i) => { const m = metrics.get(i.idx)!; return `${PART_NAMES[i.part]} q${i.n} — ${m.words} words, ${m.wpm} wpm, coverage ${m.coverage}: """${(i.transcript || "").slice(0, 1200)}"""`; })
      .join("\n")}`;
    const r = await callClaude(key, SYSTEM, user, tool(true, false), 2500, 50_000);
    return { summary: r.input?.summary, tokens: r.tokens };
  };

  let raws: any[] = [];
  let summaryRaw: any;
  let tokens = 0;
  try {
    const jobs = await Promise.all([...parts.map((p) => run(p, single)), ...(single ? [] : [summaryOnly().catch(() => ({ summary: undefined, tokens: 0 }))])]);
    for (const j of jobs) {
      tokens += j.tokens;
      if ("answers" in j) raws.push(...j.answers);
      if (j.summary) summaryRaw = j.summary;
    }
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw new Error("AI juda uzoq javob berdi (vaqt tugadi). Qayta baholab ko'ring.");
    throw err;
  }

  const byIdx = new Map<number, any>(raws.map((x: any) => [Number(x?.idx), x]));
  const keys = Object.keys(CRITERIA) as CriterionKey[];
  const answers: AnswerAssessment[] = e.items.map((item) => {
    const max = maxPoints(item.part, item.n);
    const m = metrics.get(item.idx)!;
    const x = byIdx.get(item.idx);
    if (!x || !(item.transcript || "").trim()) return { idx: item.idx, transcript: item.transcript, scores: {}, points: 0, max, metrics: m, comment: "Javob yo'q yoki nutq matnga o'girilmadi." };
    const crit = x.criteria ?? {};
    const scores = Object.fromEntries(keys.map((k) => [k, clampScore(crit?.[k]?.score ?? x?.scores?.[k])])) as Record<CriterionKey, number>;
    const reasons = Object.fromEntries(keys.map((k) => [k, str(crit?.[k]?.reason, 400) ?? ""]).filter(([, v]) => v)) as Partial<Record<CriterionKey, string>>;
    // ko'rsatkichlar bo'yicha chegaralar
    const cap = capsFor(m);
    const applied: string[] = [];
    for (const k of ["task", "fluency", "lexis", "grammar"] as const) {
      if (scores[k] > cap[k]) {
        scores[k] = cap[k];
        applied.push(k);
      }
    }
    const fixed = pron.get(item.idx);
    scores.pronunciation = fixed != null ? fixed : Math.min(scores.pronunciation, 3.5);
    if (fixed != null) {
      reasons.pronunciation = `Nutqni tanib olish ishonchi ${Math.round((m.confidence ?? 0) * 100)}% — talaffuz shu bo'yicha ${fixed}/5 (taxminiy; AI ovozni eshitmaydi).${reasons.pronunciation ? " " + reasons.pronunciation : ""}`;
    }
    return {
      idx: item.idx,
      transcript: item.transcript,
      scores,
      reasons,
      metrics: m,
      caps: applied.length ? cap.notes : undefined,
      points: pointsFromScores(scores, max),
      max,
      level: str(x.level, 8),
      comment: str(x.comment, 700),
      strengths: list(x.strengths, 3),
      improvements: list(x.improvements, 3),
      errors: Array.isArray(x.errors) ? x.errors.slice(0, 5).map((r: any) => ({ wrong: String(r?.wrong ?? "").slice(0, 200), correct: String(r?.correct ?? "").slice(0, 200), why: str(r?.why, 200) })).filter((r: any) => r.wrong) : undefined,
      betterAnswer: str(x.betterAnswer, 2200),
      vocabulary: list(x.vocabulary, 6, 80),
    };
  });
  const total = Math.round(answers.reduce((s, x) => s + x.points, 0) * 10) / 10;
  const max = answers.reduce((s, x) => s + x.max, 0);
  return {
    tokens,
    assessment: {
      provider: "claude",
      model: MODEL(),
      total,
      max,
      scaled75: max ? Math.round(((total * TOTAL_MAX) / max) * 10) / 10 : 0,
      level: cefr(total, max),
      answers,
      summary: summaryRaw ? { text: str(summaryRaw.text, 1500) ?? "", strengths: list(summaryRaw.strengths, 5), weaknesses: list(summaryRaw.weaknesses, 5), plan: list(summaryRaw.plan, 8) } : undefined,
      approx: true,
      rubricVersion: 2,
    },
  };
}
