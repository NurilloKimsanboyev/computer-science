// AI imtihonchi: UniBilim'ga ulangan Claude (lib/server/ai.ts).
// Claude audioni eshitmaydi — brauzer nutqni matnga o'giradi (transkript), AI shu matn, nutq tezligi va
// tanish ishonchi bo'yicha baholaydi. Butun test BITTA so'rovda (tejamkor). Talaffuz — taxminiy.
import { AI_MODEL } from "../ai";
import { addGlobal, globalUsage, isAccountError, markDown } from "../aiBudget";
import { getSettings } from "../settings";
import { cefr, clampScore, maxPoints, pointsFromScores, TOTAL_MAX, PART_HINT, CRITERIA } from "@/lib/speaking/rubric";
import { PART_NAMES, type AnswerAssessment, type CriterionKey, type Exam, type ExamAssessment, type ExamItem } from "@/lib/speaking/types";

const SYSTEM = `You are a strict, experienced examiner for Uzbekistan's national Multilevel (CEFR) English speaking exam.
You receive, for every task, the candidate's answer as an AUTOMATIC SPEECH-RECOGNITION TRANSCRIPT made by the browser,
plus the speaking time, word count, words per minute and the recogniser's average confidence (0–1).
Important about the transcript: it is not perfect — fillers and hesitations are usually dropped and some words may be misheard.
Do not punish obvious recognition glitches; judge what the candidate clearly meant.
PRONUNCIATION cannot be heard: estimate it conservatively from recogniser confidence and how many words look misrecognised
(confidence ≥0.9 with clean text → 3.5–4.5; 0.75–0.9 → 2.5–3.5; below 0.75 or many garbled words → 1.5–2.5). Never give 5 for pronunciation.

Score each criterion from 0 to 5 (half points allowed):
- task: answers exactly what was asked, covers every part, develops ideas with reasons and examples.
- fluency: speaks at length (see words and wpm: ~100–140 wpm is natural), logical organisation, linking words, uses the available time.
- lexis: range and precision of vocabulary, collocations, paraphrase.
- grammar: range of structures and accuracy.
- pronunciation: estimated as explained above.
Bands: 5 = C1 · 4 = B2+ · 3 = B2-/B1+ · 2 = B1 · 1 = A2 · 0 = no answer or off topic.
If the transcript is empty or only a few words, every score is 0–1. Do not inflate scores; most candidates are B1–B2.

For each answer give: level (A2/B1/B2/C1), a 2–3 sentence comment, up to 3 strengths, up to 3 improvements,
up to 5 real errors quoted exactly with corrections and a short why, a HIGH-SCORING model answer (C1 level, natural spoken English,
keeps the candidate's ideas where possible, fits the time limit: ~70 words for 30 s, ~100 for 45 s, ~230 for 2 min),
and up to 6 useful words or phrases. Finally an overall summary with strengths, weaknesses and a 2-week practice plan (5–7 steps).
Write comment, strengths, improvements, why, and the summary in UZBEK (Latin script). Keep errors, betterAnswer and vocabulary in English.
Return the result ONLY by calling the submit_assessment tool, with one entry in "answers" for every idx you were given.`;

/** Javob shakli — Anthropic "tool use" orqali: javob tayyor, tekshirilgan JSON obyekt bo'lib keladi */
const TOOL = {
  name: "submit_assessment",
  description: "Submit the examiner's assessment of every answer and the overall summary.",
  input_schema: {
    type: "object",
    properties: {
      answers: {
        type: "array",
        items: {
          type: "object",
          properties: {
            idx: { type: "integer" },
            scores: {
              type: "object",
              properties: { task: { type: "number" }, fluency: { type: "number" }, lexis: { type: "number" }, grammar: { type: "number" }, pronunciation: { type: "number" } },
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
          required: ["idx", "scores", "comment", "betterAnswer"],
        },
      },
      summary: {
        type: "object",
        properties: { text: { type: "string" }, strengths: { type: "array", items: { type: "string" } }, weaknesses: { type: "array", items: { type: "string" } }, plan: { type: "array", items: { type: "string" } } },
        required: ["text"],
      },
    },
    required: ["answers", "summary"],
  },
} as const;

const SHORT = "\n\nIMPORTANT: your previous reply was too long. Be concise: comment 1–2 sentences, at most 2 strengths, 2 improvements, 3 errors and 4 vocabulary items per answer; betterAnswer at most 90 words (Part 2/3: at most 160 words); summary plan 4 steps.";

/** Bitta so'rov: tool natijasi (obyekt), sarflangan tokenlar va kesilganmi */
async function callClaude(key: string, user: string, maxTokens: number, timeoutMs: number): Promise<{ input: any; tokens: number; cut: boolean }> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: AI_MODEL(),
        max_tokens: maxTokens,
        system: SYSTEM,
        tools: [TOOL],
        tool_choice: { type: "tool", name: TOOL.name },
        messages: [{ role: "user", content: user }],
      }),
      signal: ctl.signal,
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = j?.error?.message || `AI ${r.status}`;
      if (isAccountError(r.status, m)) markDown(m);
      throw new Error(`AI javob bermadi: ${m}`);
    }
    const tokens = (j?.usage?.input_tokens ?? 0) + (j?.usage?.output_tokens ?? 0);
    await addGlobal(tokens, "chat");
    const block = (Array.isArray(j.content) ? j.content : []).find((b: any) => b?.type === "tool_use" && b?.name === TOOL.name);
    let input = block?.input;
    // zaxira: model tool o'rniga matn yozgan bo'lsa — matndagi JSON'ni o'qishga urinamiz
    if (!input) {
      const text = (Array.isArray(j.content) ? j.content : []).filter((b: any) => b?.type === "text").map((b: any) => b.text).join("");
      const a = text.indexOf("{"), b = text.lastIndexOf("}");
      try { input = a >= 0 ? JSON.parse(text.slice(a, b + 1)) : null; } catch { input = null; }
    }
    return { input, tokens, cut: j?.stop_reason === "max_tokens" };
  } finally {
    clearTimeout(t);
  }
}

function describe(item: ExamItem): string {
  const L = [`### Answer idx=${item.idx}: ${PART_NAMES[item.part]}, question ${item.n} (max ${maxPoints(item.part, item.n)} points, ${item.speak} s to speak)`];
  L.push(`Complete answer looks like: ${PART_HINT[item.part]}`);
  if (item.pictures?.length) L.push(`Pictures shown: ${item.pictures.join(" | ")}`);
  if (item.part === "p2" && item.questions) item.questions.forEach((q, i) => L.push(`  ${i + 1}. ${q}`));
  else if (item.part === "p3") {
    L.push(`Statement: ${item.question}`);
    if (item.for) L.push(`FOR points on screen: ${item.for.join("; ")}`);
    if (item.against) L.push(`AGAINST points on screen: ${item.against.join("; ")}`);
  } else L.push(`Question: ${item.question}`);
  const sec = item.durationSec ?? item.speak;
  const words = item.words ?? (item.transcript ? item.transcript.split(/\s+/).filter(Boolean).length : 0);
  L.push(`Spoke for ${Math.round(sec)} s · ${words} words · ${sec > 5 ? Math.round((words / sec) * 60) : 0} wpm · recogniser confidence ${item.asrConfidence ?? "n/a"}`);
  L.push(`TRANSCRIPT: """${(item.transcript || "").slice(0, 2500) || "(empty — nothing recognised)"}"""`);
  return L.join("\n");
}

const str = (v: unknown, n = 1200) => (typeof v === "string" ? v.slice(0, n) : undefined);
const list = (v: unknown, k = 6, n = 300) => (Array.isArray(v) ? v.slice(0, k).map((x) => String(x).slice(0, n)).filter(Boolean) : undefined);

/** Imtihonni baholaydi. Xato bo'lsa — tushunarli xabar bilan Error. */
export async function gradeExam(e: Exam): Promise<{ assessment: ExamAssessment; tokens: number }> {
  const key = process.env.ANTHROPIC_API_KEY;
  const st = await getSettings();
  if (!key || !st.ai_enabled) throw new Error("AI ustoz o'chirilgan yoki API kaliti o'rnatilmagan.");
  const items = e.items.filter((i) => i.audioUrl || i.transcript);
  if (!items.some((i) => (i.transcript ?? "").trim().split(/\s+/).length >= 3)) {
    throw new Error("Nutq matnga o'girilmadi (brauzer qo'llab-quvvatlamadi yoki mikrofon jim). Chrome yoki Edge'da qayta topshiring — audio yozuvlaringiz saqlangan.");
  }
  const user = `Candidate: ${e.candidate}\nExam: Multilevel (CEFR) Speaking, ${e.items.length} answers.\n\n${e.items.map(describe).join("\n\n")}`;
  // butun sayt bo'yicha kunlik chegara
  const g = await globalUsage();
  const estOut = 700 * e.items.length + 600;
  if (g.tok + user.length / 3 + estOut > st.ai_global) throw new Error("Bugun AI'ning umumiy limiti tugadi. Ertaga admin paneldan qayta baholash mumkin.");

  // 1-urinish; javob uzunligi tufayli kesilsa yoki o'qilmasa — qisqaroq javob so'rab yana bir bor
  const t0 = Date.now();
  let res = await callClaude(key, user, 8000, 52_000).catch((err) => {
    if ((err as Error)?.name === "AbortError") throw new Error("AI juda uzoq javob berdi (vaqt tugadi). Qayta baholab ko'ring.");
    throw err;
  });
  let tokens = res.tokens;
  // qayta urinish faqat vaqt yetsa (funksiya chegarasi — 60 soniya)
  if ((res.cut || !Array.isArray(res.input?.answers)) && Date.now() - t0 < 24_000) {
    console.warn("[speaking] AI javobi kesildi yoki noto'g'ri, qayta so'ralmoqda", { cut: res.cut });
    res = await callClaude(key, user + SHORT, 5000, 57_000 - (Date.now() - t0));
    tokens += res.tokens;
  }
  const raw = res.input;
  if (!Array.isArray(raw?.answers)) throw new Error(res.cut ? "AI javobi juda uzun bo'lib, kesilib qoldi. Qayta baholab ko'ring." : "AI javobini o'qib bo'lmadi. Qayta baholab ko'ring.");
  const byIdx = new Map<number, any>((Array.isArray(raw?.answers) ? raw.answers : []).map((x: any) => [Number(x?.idx), x]));
  const answers: AnswerAssessment[] = e.items.map((item) => {
    const max = maxPoints(item.part, item.n);
    const x = byIdx.get(item.idx);
    if (!x || !(item.transcript || "").trim()) return { idx: item.idx, transcript: item.transcript, scores: {}, points: 0, max, comment: "Javob yo'q yoki nutq matnga o'girilmadi." };
    const scores = Object.fromEntries((Object.keys(CRITERIA) as CriterionKey[]).map((k) => [k, clampScore(x?.scores?.[k])])) as Record<CriterionKey, number>;
    scores.pronunciation = Math.min(scores.pronunciation, 4.5);
    return {
      idx: item.idx,
      transcript: item.transcript,
      scores,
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
      model: AI_MODEL(),
      total,
      max,
      scaled75: max ? Math.round(((total * TOTAL_MAX) / max) * 10) / 10 : 0,
      level: cefr(total, max),
      answers,
      summary: raw?.summary ? { text: str(raw.summary.text, 1500) ?? "", strengths: list(raw.summary.strengths, 5), weaknesses: list(raw.summary.weaknesses, 5), plan: list(raw.summary.plan, 8) } : undefined,
      approx: true,
    },
  };
}
