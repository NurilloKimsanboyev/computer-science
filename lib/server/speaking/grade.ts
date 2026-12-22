// AI imtihonchi: UniBilim'ga ulangan Claude (lib/server/ai.ts).
// Claude audioni eshitmaydi — brauzer nutqni matnga o'giradi (transkript). Baholash barqaror bo'lishi uchun:
//  1) server javobni o'lchaydi (so'zlar, tezlik, hajm, bog'lovchilar, murakkab tuzilmalar) va AI'ga beradi;
//  2) AI har bir mezon uchun AVVAL dalil (iqtibos) bilan asos yozadi, keyin aniq tavsiflar jadvali bo'yicha ball qo'yadi;
//  3) yangi modellarda "temperature" sozlamasi bekor qilingan — shuning uchun yuborilmaydi; barqarorlikni
//     qat'iy tavsiflar jadvali, majburiy tool javobi va server tomonidagi cheklovlar ta'minlaydi;
//  4) talaffuz formula bilan, ko'rsatkichlarga zid yuqori ballar server tomonidan cheklanadi.
// Har bir javob alohida parallel so'rovda baholanadi (tezroq, javob kesilmaydi); umumiy xulosa — alohida so'rov.
//
// Haiku 5.5 uchun optimallashtirish (v3):
//  5) BALL va IZOH ajratilgan: ball so'rovi qisqa (faqat 5 mezon + daraja), izoh so'rovi (xatolar, namunaviy javob) —
//     alohida, parallel va "low" effort bilan. Ball uzun matn yozishga chalg'imaydi, izoh esa ballni kutmaydi.
//  6) KALIBRLASH NAMUNALARI: tizim promptida darajasi oldindan belgilangan namunaviy javoblar (A2…C1) bor —
//     model ballni "o'z didiga" emas, shu tayanchlarga solishtirib qo'yadi. Prompt keshlanadi (arzon).
//  7) O'Z-O'ZINI TEKSHIRISH: og'ir partlar (1.2, 2, 3) ikki marta mustaqil baholanadi va o'rtachasi olinadi;
//     ikki baho biror mezonda ≥1 ball farq qilsa — uchinchi baho va mediana. Natija barqaror bo'ladi.
//  8) Bir vaqtda ko'pi bilan CONCURRENCY ta so'rov (429 limitlariga urilmaslik uchun).
import { AI_MODEL } from "../ai";
import { REPAIR_SYSTEM, REPAIR_TOOL, repairLooksSafe, serverAsrEnabled, transcribeAudio } from "./asr";
import { addGlobal, globalUsage, isAccountError, markDown } from "../aiBudget";
import { getSettings } from "../settings";
import { cefr, clampScore, maxPoints, pointsFromScores, TOTAL_MAX, PART_HINT, CRITERIA } from "@/lib/speaking/rubric";
import { capsFor, measure, pronunciationFrom, targetWords } from "@/lib/speaking/metrics";
import { PART_NAMES, type AnswerAssessment, type AnswerMetrics, type CriterionKey, type Exam, type ExamAssessment, type ExamItem } from "@/lib/speaking/types";

/** Speaking modeli: SPEAKING_AI_MODEL, bo'lmasa umumiy AI_MODEL (Haiku 5.5) */
const MODEL = () => process.env.SPEAKING_AI_MODEL || AI_MODEL();
/** Ball so'rovlari soni partga qarab: og'ir partlar ikki marta baholanadi (o'rtacha) */
const SAMPLES: Record<ExamItem["part"], number> = { p11: 1, p12: 2, p2: 2, p3: 2 };
const CONCURRENCY = 12;
type Effort = "low" | "medium" | "high";
/** API "effort" sozlamasini qabul qilmasa (eski versiya) — bir marta aniqlanadi va boshqa yuborilmaydi */
let effortOk = true;

const SCORE_SYSTEM = `You are a certified senior examiner for Uzbekistan's national Multilevel (CEFR) English SPEAKING exam (UzBMB format),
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

CALIBRATION ANCHORS — real-style answers that standardised examiners agreed on. Compare every new answer with these before scoring.
(Scores are task / fluency / lexis / grammar.)

[A] Part 1.1, 30 s, "What do you usually do at weekends?"
METRICS: 14 words · 40 wpm · coverage 0.31 · linking 0 · complex 0
TRANSCRIPT: "weekend I am sleep and play football with friend it is good"
SCORES: task 1.5 · fluency 1 · lexis 1.5 · grammar 1  → A2. Very short, one idea, basic verb errors ("I am sleep").

[B] Part 1.1, 30 s, same question
METRICS: 34 words · 72 wpm · coverage 0.76 · linking 2 · complex 0
TRANSCRIPT: "at weekend I usually stay at home and sleep a lot because I am tired after university sometimes I go to my friend house and we play football or watch films"
SCORES: task 3 · fluency 2.5 · lexis 2 · grammar 2  → B1. Answers the question with a reason, but simple vocabulary, "my friend house", no complex sentences.

[C] Part 1.1, 30 s, same question
METRICS: 58 words · 118 wpm · coverage 1.0 · linking 4 · complex 2
TRANSCRIPT: "well it depends on the week to be honest usually on saturdays I help my parents at home and after that I meet my friends in the city centre we often go to a cafe or watch a film on sundays I try to relax and prepare for the next week because my timetable is quite busy"
SCORES: task 4 · fluency 4 · lexis 3 · grammar 3  → B2. Well organised and developed; vocabulary is everyday (no less common items); grammar accurate but mostly simple/compound.

[D] Part 1.1, 30 s, same question
METRICS: 76 words · 142 wpm · coverage 1.0 · linking 5 · complex 4
TRANSCRIPT: "to be honest my weekends are fairly predictable but I've grown to appreciate that on saturday mornings I go for a long run along the canal which really clears my head after a hectic week then if the weather permits I catch up with friends we've recently got into board games which sounds a bit geeky but is surprisingly competitive and sunday is mostly reserved for family"
SCORES: task 5 · fluency 5 · lexis 4.5 · grammar 4.5  → C1. Precise, idiomatic ("clears my head", "catch up with"), relative clauses, present perfect, natural flow.

[E] Part 2, 2 min (expected ≈180 words), "Describe a trip you remember well. Who did you go with? How can travelling change a person?"
METRICS: 74 words · 61 wpm · coverage 0.41 · linking 3 · complex 1
TRANSCRIPT: "I want to talk about my trip to samarkand last summer I go there with my family we see registan and it was very beautiful we eat plov and take many photos I think travelling is good because you can see new places and meet new people and you can learn history it was very interesting trip"
SCORES: task 2.5 · fluency 2 · lexis 2 · grammar 2  → B1. All three questions touched but barely developed; tense errors ("I go there", "we see"); answer far too short for 2 minutes.

[F] Part 2, 2 min, same task
METRICS: 186 words · 112 wpm · coverage 1.0 · linking 9 · complex 6
TRANSCRIPT (excerpt): "one trip that really stands out for me is when I went to the fergana valley with two of my university friends last spring we'd been planning it for months so it felt like a reward after our exams … what struck me most was how hospitable people were a family we had never met invited us for dinner … I'd say travelling changes you because it pushes you out of your comfort zone you realise that your way of life is just one of many and that makes you more open-minded"
SCORES: task 4.5 · fluency 4.5 · lexis 4 · grammar 4  → C1. Every question answered with detail and reflection; past perfect, relative clauses; a few minor slips only.

[G] Part 3, 2 min, "Social media does more harm than good." (for/against points on screen)
METRICS: 162 words · 104 wpm · coverage 0.9 · linking 7 · complex 3
TRANSCRIPT (excerpt): "I partly agree with this statement on the one hand social media can be harmful because people spend too much time online and some of them feel bad when they compare themselves with others on the other hand it helps us to keep in touch with relatives who live abroad and small businesses can advertise for free … in my opinion the problem is not social media itself but how we use it"
SCORES: task 4 · fluency 3.5 · lexis 3 · grammar 3  → B2. Both sides plus own opinion (task 4); clear structure but standard linkers; vocabulary adequate, not wide.

HOW TO USE THE ANCHORS: decide which anchor the answer is closest to for EACH criterion, then move up/down by 0.5–1 only with concrete evidence.
Length alone never earns lexis or grammar points; short answers are already limited by software caps.

OUTPUT. Return ONLY by calling the submit_scores tool, one entry in "answers" for every idx given: for each criterion the reason (Uzbek, evidence first) and the score, plus the overall CEFR level of the answer (A2/B1/B2/C1).
Write reasons in UZBEK (Latin script).`;

const FEEDBACK_SYSTEM = `You are a friendly, precise English speaking coach for Uzbek learners preparing for the national Multilevel (CEFR) exam.
You get the task, the candidate's answer as an automatic speech-recognition TRANSCRIPT (punctuation missing, fillers dropped, a few words may be misheard)
and measured metrics. You do NOT give scores — only feedback that helps the candidate improve.
Never treat missing punctuation or an obvious recognition glitch as the candidate's mistake.

FEEDBACK per answer: level (A2/B1/B2/C1); comment (2 sentences, Uzbek); up to 3 strengths and 3 improvements (Uzbek, specific);
up to 5 REAL errors quoted exactly with correction and a short Uzbek "why" (skip things that are only recognition glitches);
betterAnswer — a natural spoken C1 model answer that keeps the candidate's ideas, fits the time (~70 words for 30 s, ~100 for 45 s, ~230 for 2 min);
up to 6 useful words/phrases (English).
Write reasons, comment, strengths, improvements, why and summary in UZBEK (Latin script). Keep errors, betterAnswer and vocabulary in English.
Return ONLY by calling the submit_feedback tool, one entry in "answers" for every idx given.`;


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

const SCORE_SCHEMA = {
  type: "object",
  properties: {
    idx: { type: "integer" },
    criteria: {
      type: "object",
      properties: { task: CRIT, fluency: CRIT, lexis: CRIT, grammar: CRIT, pronunciation: CRIT },
      required: ["task", "fluency", "lexis", "grammar", "pronunciation"],
    },
    level: { type: "string" },
  },
  required: ["idx", "criteria", "level"],
} as const;

const FEEDBACK_SCHEMA = {
  type: "object",
  properties: {
    idx: { type: "integer" },
    comment: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    errors: { type: "array", items: { type: "object", properties: { wrong: { type: "string" }, correct: { type: "string" }, why: { type: "string" } }, required: ["wrong", "correct"] } },
    betterAnswer: { type: "string" },
    vocabulary: { type: "array", items: { type: "string" } },
  },
  required: ["idx", "comment", "betterAnswer"],
} as const;

type Tool = { name: string; description: string; input_schema: Record<string, unknown> };
const answersTool = (name: string, schema: unknown, withSummary = false): Tool => ({
  name,
  description: name === "submit_scores" ? "Submit the examiner's scores." : "Submit the coaching feedback.",
  input_schema: {
    type: "object",
    properties: { answers: { type: "array", items: schema }, ...(withSummary ? { summary: SUMMARY_SCHEMA } : {}) },
    required: ["answers", ...(withSummary ? ["summary"] : [])],
  },
});
const SCORE_TOOL = answersTool("submit_scores", SCORE_SCHEMA);
const FEEDBACK_TOOL = (withSummary: boolean) => answersTool("submit_feedback", FEEDBACK_SCHEMA, withSummary);
const SUMMARY_TOOL: Tool = {
  name: "submit_summary",
  description: "Submit the overall summary.",
  input_schema: { type: "object", properties: { summary: SUMMARY_SCHEMA }, required: ["summary"] },
};

/** Bir vaqtda ko'pi bilan n ta so'rov */
function limiter(n: number) {
  let active = 0;
  const q: (() => void)[] = [];
  return async <T>(fn: () => Promise<T>): Promise<T> => {
    if (active >= n) await new Promise<void>((ok) => q.push(ok));
    active++;
    try {
      return await fn();
    } finally {
      active--;
      q.shift()?.();
    }
  };
}

const SHORT = "\n\nIMPORTANT: your previous reply was too long. Be concise: comment 1 sentence, at most 2 strengths, 2 improvements, 3 errors and 4 vocabulary items; betterAnswer at most 90 words (Part 2/3: at most 170 words).";

type Call = { input: any; tokens: number; cut: boolean };

async function callClaude(key: string, model: string, system: string, user: string, t: Tool, maxTokens: number, timeoutMs: number, effort?: Effort): Promise<Call> {
  const ctl = new AbortController();
  const withEffort = !!effort && effortOk; // shu so'rovda effort yuborildimi
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const send = () => fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        // ko'rsatmalar har safar bir xil — keshlanadi (arzonroq va tezroq)
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        tools: [t],
        tool_choice: { type: "tool", name: t.name },
        messages: [{ role: "user", content: user }],
        // izoh va xulosa — "low" (tez), ball — modelning standart darajasi
        ...(withEffort ? { output_config: { effort } } : {}),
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
      // API "effort"ni qabul qilmasa — undan voz kechib, shu so'rovni qayta yuboramiz
      if (r.status === 400 && withEffort && /output_config|effort|thinking/i.test(m)) {
        effortOk = false;
        console.warn("[speaking] effort qo'llab-quvvatlanmadi, usiz davom etiladi:", m);
        clearTimeout(timer);
        return callClaude(key, model, system, user, t, maxTokens, timeoutMs);
      }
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
  if (item.asrSource === "server") L.push("TRANSCRIPT SOURCE: high-accuracy server recogniser (Whisper) — words are reliable; remaining mistakes are the candidate's.");
  else if (item.asrSource === "repaired" && item.asrFixes?.length)
    L.push(`TRANSCRIPT SOURCE: browser recogniser; these recognition glitches were already repaired (NOT the candidate's mistakes, never list them as errors): ${item.asrFixes.map((f) => `"${f.heard}"→"${f.meant}"`).join(", ")}`);
  else L.push("TRANSCRIPT SOURCE: browser recogniser — if a word is nonsensical in context but sounds like a fitting word, assume a recognition glitch, not a learner error.");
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
const outTokens = (i: ExamItem) => (i.part === "p2" || i.part === "p3" ? 3000 : 2200); // izoh so'rovi
const SCORE_TOKENS = 1600; // ball so'rovi: 5 mezon asosi + ball + daraja

/** Bir nechta mustaqil bahoni birlashtirish: 2 ta — o'rtacha, 3 va undan ko'p — mediana (0.5 ga yaxlitlanadi) */
export function combine(vals: number[]): number {
  const v = vals.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return 0;
  if (v.length === 2) return clampScore((v[0] + v[1]) / 2);
  return clampScore(v[Math.floor(v.length / 2)]);
}
const SCORED: CriterionKey[] = ["task", "fluency", "lexis", "grammar", "pronunciation"];
const spread = (a: any, b: any) => Math.max(...SCORED.map((k) => Math.abs(clampScore(a?.criteria?.[k]?.score) - clampScore(b?.criteria?.[k]?.score))));

/** Xato sifatida ko'rsatilgan iqtibos aslida tanish xatosimi (tuzatilgan so'zni o'z ichiga oladi) */
function isAsrGlitch(wrong: string, item: ExamItem): boolean {
  const w = wrong.toLowerCase();
  return !!item.asrFixes?.some((f) => f.heard && w.includes(f.heard.toLowerCase()) && !w.includes(f.meant.toLowerCase()));
}

/** Whisper uchun ishora: savol, rasm izohlari, fikrlar — mavzu lug'ati */
const asrHint = (i: ExamItem) =>
  [i.question, ...(i.questions ?? []), ...(i.pictures ?? []), ...(i.for ?? []), ...(i.against ?? [])].filter(Boolean).join(". ");

/**
 * Transkriptni yaxshilash (baholashdan oldin). Qaytaradi: sarflangan tokenlar.
 *  - ASR_API_KEY bo'lsa: saqlangan audio serverda Whisper bilan qayta taniladi (brauzer matni bo'sh bo'lsa ham!);
 *  - aks holda: brauzer matnidagi aniq tanish xatolari AI bilan tuzatiladi (o'quvchi xatolariga tegilmaydi).
 * Natija e.items ga yoziladi (qayta baholashda takrorlanmaydi), asl matn browserTranscript'da saqlanadi.
 */
async function improveTranscripts(e: Exam, key: string): Promise<number> {
  let tokens = 0;
  const limit = limiter(6);
  await Promise.all(
    e.items.map((i) =>
      limit(async () => {
        if (i.asrSource === "server") return;
        if (e.client === "mini" && serverAsrEnabled() && i.audioUrl) {
          const r = await transcribeAudio(i.audioUrl, asrHint(i));
          if (r) {
            i.browserTranscript ??= i.transcript;
            i.transcript = r.text;
            i.asrSource = "server";
            i.asrFixes = undefined;
            return;
          }
        }
        const text = (i.transcript || "").trim();
        if (i.asrSource === "repaired" || text.split(/\s+/).length < 4) return;
        try {
          const ctx = [`Question: ${asrHint(i) || "(none)"}`, `TRANSCRIPT: """${text.slice(0, 2500)}"""`].join("\n");
          const res = await callClaude(key, MODEL(), REPAIR_SYSTEM, ctx, REPAIR_TOOL, Math.min(3000, 400 + text.length), 15_000, "low");
          tokens += res.tokens;
          const out = String(res.input?.text ?? "").replace(/\s+/g, " ").trim();
          const fixes = (Array.isArray(res.input?.fixes) ? res.input.fixes : [])
            .map((f: any) => ({ heard: String(f?.heard ?? "").trim().slice(0, 80), meant: String(f?.meant ?? "").trim().slice(0, 80) }))
            .filter((f: { heard: string; meant: string }) => f.heard && f.meant && f.heard.toLowerCase() !== f.meant.toLowerCase());
          if (!out || !fixes.length || !repairLooksSafe(text, out, fixes)) return;
          i.browserTranscript ??= i.transcript;
          i.transcript = out;
          i.asrSource = "repaired";
          i.asrFixes = fixes;
        } catch (err) {
          console.warn("[speaking] transkript tuzatilmadi", i.idx, (err as Error)?.message);
        }
      }),
    ),
  );
  return tokens;
}

/** Imtihonni baholaydi. Xato bo'lsa — tushunarli xabar bilan Error. */
export async function gradeExam(e: Exam): Promise<{ assessment: ExamAssessment; tokens: number }> {
  const t0 = Date.now();
  const key = process.env.ANTHROPIC_API_KEY;
  const st = await getSettings();
  if (!key || !st.ai_enabled) throw new Error("AI ustoz o'chirilgan yoki API kaliti o'rnatilmagan.");
  let tokens = await improveTranscripts(e, key);
  if (!e.items.some((i) => (i.transcript ?? "").trim().split(/\s+/).length >= 3)) {
    if (e.client === "mini")
      throw new Error(e.items.some((i) => i.asrSource === "server") ? "Yozuvlarda ovozingiz eshitilmadi. Mikrofonga yaqinroq gapirib, yana urinib ko'ring." : "Nutqni matnga o'girish xizmati hozir javob bermadi. Yozuvlaringiz saqlangan — birozdan keyin «Qayta baholash»ni bosing.");
    throw new Error("Nutq matnga o'girilmadi (brauzer qo'llab-quvvatlamadi yoki mikrofon jim). Chrome yoki Edge'da qayta topshiring — audio yozuvlaringiz saqlangan.");
  }

  const metrics = new Map<number, AnswerMetrics>(e.items.map((i) => [i.idx, measure(i.part, i.transcript, i.durationSec, i.speak, i.asrConfidence)]));
  const pron = new Map<number, number | null>(e.items.map((i) => [i.idx, pronunciationFrom(metrics.get(i.idx)!)]));
  const spoken = e.items.filter((i) => (i.transcript || "").trim());
  const head = `Candidate: ${e.candidate}\nExam: Multilevel (CEFR) Speaking.`;

  const g = await globalUsage();
  const est = spoken.reduce((n, i) => n + (i.transcript?.length ?? 0) / 3 + 1500, 2500);
  if (g.tok + est > st.ai_global) throw new Error("Bugun AI'ning umumiy limiti tugadi. Ertaga admin paneldan qayta baholash mumkin.");

  const model = MODEL();
  const limit = limiter(CONCURRENCY);
  const left = (cap: number) => Math.max(8_000, Math.min(cap, 57_000 - (Date.now() - t0)));
  const userFor = (i: ExamItem, what: string) => `${head} 1 answer to ${what}.\n\n${describe(i, metrics.get(i.idx)!, pron.get(i.idx) ?? null)}`;

  /** Bitta mustaqil ball: qisqa javob, modelning standart effort darajasi (aniqlik uchun) */
  const scoreOnce = (i: ExamItem) =>
    limit(async () => {
      const res = await callClaude(key, model, SCORE_SYSTEM, userFor(i, "score"), SCORE_TOOL, SCORE_TOKENS, left(40_000));
      tokens += res.tokens;
      const x = Array.isArray(res.input?.answers) ? res.input.answers.find((a: any) => Number(a?.idx) === i.idx) ?? res.input.answers[0] : null;
      if (!x?.criteria) throw new Error(res.cut ? "AI javobi kesilib qoldi." : "AI ball javobini o'qib bo'lmadi.");
      return x;
    });

  /** Ball: og'ir partlar 2 marta; farq ≥1 bo'lsa — 3-baho; mezonlar bo'yicha o'rtacha/mediana */
  const scoreItem = async (i: ExamItem) => {
    const n = SAMPLES[i.part];
    const got = (await Promise.allSettled(Array.from({ length: n }, () => scoreOnce(i)))).flatMap((p) => (p.status === "fulfilled" ? [p.value] : []));
    if (!got.length) throw new Error("AI ballarni qaytarmadi. Qayta baholab ko'ring.");
    if (got.length === 2 && spread(got[0], got[1]) >= 1 && Date.now() - t0 < 35_000) {
      const third = await scoreOnce(i).catch(() => null);
      if (third) got.push(third);
    }
    const criteria = Object.fromEntries(
      SCORED.map((k) => [k, { score: combine(got.map((g) => clampScore(g.criteria?.[k]?.score))), reason: got[0].criteria?.[k]?.reason }]),
    );
    return { idx: i.idx, criteria, level: got[0].level, samples: got.length };
  };

  /** Izoh: alohida so'rov, "low" effort — tez; kesilsa qisqaroq qayta so'raladi */
  const feedbackItem = (i: ExamItem, withSummary: boolean) =>
    limit(async () => {
      const t = FEEDBACK_TOOL(withSummary);
      const max = outTokens(i) + (withSummary ? 1500 : 0);
      let res = await callClaude(key, model, FEEDBACK_SYSTEM, userFor(i, "give feedback on"), t, max, left(45_000), "low");
      tokens += res.tokens;
      if ((res.cut || !Array.isArray(res.input?.answers)) && 57_000 - (Date.now() - t0) > 12_000) {
        console.warn("[speaking] izoh kesildi yoki noto'g'ri, qisqaroq qayta so'ralmoqda", { cut: res.cut, idx: i.idx });
        res = await callClaude(key, model, FEEDBACK_SYSTEM, userFor(i, "give feedback on") + SHORT, t, max, left(40_000), "low");
        tokens += res.tokens;
      }
      const x = Array.isArray(res.input?.answers) ? res.input.answers.find((a: any) => Number(a?.idx) === i.idx) ?? res.input.answers[0] : null;
      return { x, summary: res.input?.summary };
    });

  const summaryOnly = () =>
    limit(async () => {
      const user = `${head}\nWrite ONLY the overall summary for the whole test (Uzbek): 3–4 sentences, 3 strengths, 3 weaknesses and a 2-week practice plan (5–7 concrete steps).\n\n${spoken
        .map((i) => { const m = metrics.get(i.idx)!; return `${PART_NAMES[i.part]} q${i.n} — ${m.words} words, ${m.wpm} wpm, coverage ${m.coverage}: """${(i.transcript || "").slice(0, 1200)}"""`; })
        .join("\n")}`;
      const res = await callClaude(key, model, FEEDBACK_SYSTEM, user, SUMMARY_TOOL, 2500, left(50_000), "low");
      tokens += res.tokens;
      return res.input?.summary;
    });

  const single = spoken.length <= 1;
  let raws: any[] = [];
  let summaryRaw: any;
  try {
    // ball, izoh va umumiy xulosa — hammasi parallel; izoh yoki xulosa xatosi ballni buzmaydi
    const [scores, feedback, summary] = await Promise.all([
      Promise.all(spoken.map(scoreItem)),
      Promise.all(spoken.map((i) => feedbackItem(i, single).catch((err) => { console.warn("[speaking] izoh olinmadi", i.idx, err); return { x: null, summary: undefined }; }))),
      single ? Promise.resolve(undefined) : summaryOnly().catch(() => undefined),
    ]);
    const fbBy = new Map<number, any>(feedback.map((f, k) => [spoken[k].idx, f.x]));
    raws = scores.map((sc) => ({ ...(fbBy.get(sc.idx) ?? { comment: "Ballar qo'yildi, batafsil izoh esa tayyorlanmadi — admin paneldan qayta baholash mumkin." }), ...sc }));
    summaryRaw = summary ?? feedback.find((f) => f.summary)?.summary;
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw new Error("AI juda uzoq javob berdi (vaqt tugadi). Qayta baholab ko'ring.");
    throw err;
  }
  console.info("[speaking] baholandi", { ms: Date.now() - t0, tokens, samples: raws.map((x) => x.samples) });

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
      model,
      metrics: m,
      caps: applied.length ? cap.notes : undefined,
      points: pointsFromScores(scores, max),
      max,
      level: str(x.level, 8),
      comment: str(x.comment, 700),
      strengths: list(x.strengths, 3),
      improvements: list(x.improvements, 3),
      errors: Array.isArray(x.errors)
        ? x.errors
            .slice(0, 6)
            .map((r: any) => ({ wrong: String(r?.wrong ?? "").slice(0, 200), correct: String(r?.correct ?? "").slice(0, 200), why: str(r?.why, 200) }))
            .filter((r: any) => r.wrong && !isAsrGlitch(r.wrong, item))
            .slice(0, 5)
        : undefined,
      asrFixes: item.asrFixes?.length ? item.asrFixes : undefined,
      asrSource: item.asrSource,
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
      model,
      total,
      max,
      scaled75: max ? Math.round(((total * TOTAL_MAX) / max) * 10) / 10 : 0,
      level: cefr(total, max),
      answers,
      summary: summaryRaw ? { text: str(summaryRaw.text, 1500) ?? "", strengths: list(summaryRaw.strengths, 5), weaknesses: list(summaryRaw.weaknesses, 5), plan: list(summaryRaw.plan, 8) } : undefined,
      approx: true,
      rubricVersion: 3,
    },
  };
}
