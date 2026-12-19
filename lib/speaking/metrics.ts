// Javobning o'lchanadigan ko'rsatkichlari: AI baholashi shularga tayanadi (bir xil javob — bir xil asos).
import type { AnswerMetrics, Part } from "./types";

/** To'liq javob uchun kutilgan so'z miqdori: ≈90 so'z/daqiqa (pauzalar va brauzer matnga o'girishda yo'qotilgan so'zlar hisobga olingan) */
export const targetWords = (part: Part, speakSec: number) => Math.round(speakSec * 1.5);

const LINKERS = [
  "because", "so", "but", "however", "although", "though", "even though", "while", "whereas", "moreover", "furthermore", "in addition",
  "also", "firstly", "secondly", "finally", "first of all", "for example", "for instance", "such as", "therefore", "as a result",
  "on the other hand", "in contrast", "in my opinion", "i believe", "personally", "to sum up", "in conclusion", "overall", "that's why",
  "since", "unless", "despite", "in spite of", "not only", "as well as", "compared to", "similarly", "on top of that", "apart from",
];
const COMPLEX = [
  /\b(which|who|whom|whose|where|when)\b/g, // nisbiy gaplar
  /\b(if|unless|provided)\b/g, // shart gaplar
  /\b(would|could|might|should)\b/g, // modal / gipoteza
  /\b(have|has|had)\s+(been|\w+ed|done|gone|seen|made|taken|given|known|become)\b/g, // perfect
  /\b(is|are|was|were|be|been|being)\s+\w+ed\b/g, // passive
  /\b(used to|going to|would rather|wish)\b/g,
];

export function measure(part: Part, transcript: string | undefined, seconds: number | undefined, speakSec: number, confidence?: number): AnswerMetrics {
  const text = (transcript ?? "").toLowerCase().replace(/[^a-z'\s-]/g, " ");
  const toks = text.split(/\s+/).filter(Boolean);
  const words = toks.length;
  const sec = Math.max(1, seconds ?? speakSec);
  const padded = ` ${toks.join(" ")} `;
  const linkers = LINKERS.reduce((n, l) => n + (padded.split(` ${l} `).length - 1), 0);
  const complex = COMPLEX.reduce((n, re) => n + (padded.match(re)?.length ?? 0), 0);
  // xilma-xillik: uzun javoblarda ulush tabiiy pasayadi — oxirgi 100 so'zlik bo'laklar bo'yicha o'rtacha
  const chunks: number[] = [];
  for (let i = 0; i < Math.max(1, toks.length); i += 100) {
    const c = toks.slice(i, i + 100);
    if (c.length >= 20 || i === 0) chunks.push(c.length ? new Set(c).size / c.length : 0);
  }
  return {
    words,
    seconds: Math.round(sec),
    wpm: sec > 5 ? Math.round((words / sec) * 60) : 0,
    coverage: Math.round((words / Math.max(1, targetWords(part, speakSec))) * 100) / 100,
    variety: Math.round((chunks.reduce((a, b) => a + b, 0) / chunks.length) * 100) / 100,
    linkers,
    complex,
    confidence: typeof confidence === "number" && confidence > 0 ? Math.round(confidence * 100) / 100 : null,
  };
}

/**
 * Talaffuz: AI ovozni eshitmaydi, shuning uchun uni AI emas, tanib olish ishonchi bo'yicha formula belgilaydi
 * (bir xil ko'rsatkich — har doim bir xil ball). Ishonch ma'lum bo'lmasa — null (AI taxmin qiladi, 3.5 dan oshmaydi).
 */
export function pronunciationFrom(m: AnswerMetrics): number | null {
  if (m.words < 8) return m.words ? 1 : 0;
  if (m.confidence == null) return null;
  const c = m.confidence;
  const base = c >= 0.95 ? 4.5 : c >= 0.91 ? 4 : c >= 0.86 ? 3.5 : c >= 0.8 ? 3 : c >= 0.72 ? 2.5 : c >= 0.62 ? 2 : 1.5;
  // juda qisqa javobda talaffuzni ishonchli baholab bo'lmaydi — yuqori ball berilmaydi
  return m.coverage < 0.3 ? Math.min(base, 2) : m.coverage < 0.5 ? Math.min(base, 3) : base;
}

/** Ko'rsatkichlarga ko'ra ball chegaralari: juda qisqa javob yuqori ball ololmaydi */
export function capsFor(m: AnswerMetrics): { task: number; fluency: number; lexis: number; grammar: number; notes: string[] } {
  const notes: string[] = [];
  let task = 5, fluency = 5, lexis = 5, grammar = 5;
  const cov = m.coverage;
  if (m.words < 8) {
    task = fluency = lexis = grammar = 1;
    notes.push("Javob juda qisqa (8 so'zdan kam) — barcha mezonlar 1 balldan oshmaydi.");
  } else if (cov < 0.3) {
    task = 1.5; fluency = 1.5; lexis = 2.5; grammar = 2.5;
    notes.push(`Kutilgan hajmning atigi ${Math.round(cov * 100)}% i aytilgan — topshiriq va ravonlik 1.5 dan oshmaydi.`);
  } else if (cov < 0.5) {
    task = 2.5; fluency = 2.5; lexis = 3.5; grammar = 3.5;
    notes.push(`Kutilgan hajmning ${Math.round(cov * 100)}% i aytilgan — topshiriq va ravonlik 2.5 dan oshmaydi.`);
  } else if (cov < 0.7) {
    task = 3.5; fluency = 3.5;
    notes.push(`Javob vaqtining bir qismi ishlatilmagan (${Math.round(cov * 100)}%) — topshiriq va ravonlik 3.5 dan oshmaydi.`);
  }
  if (m.wpm && m.wpm < 50 && m.words >= 8) {
    fluency = Math.min(fluency, 2.5);
    notes.push(`Nutq sekin (${m.wpm} so'z/daqiqa) — ravonlik 2.5 dan oshmaydi.`);
  }
  if (m.words >= 60 && m.linkers === 0) {
    fluency = Math.min(fluency, 3);
    notes.push("Bog'lovchi iboralar (because, however, for example…) ishlatilmagan — ravonlik 3 dan oshmaydi.");
  }
  if (m.words >= 60 && m.complex === 0) {
    grammar = Math.min(grammar, 3);
    notes.push("Murakkab gap tuzilmalari topilmadi — grammatika 3 dan oshmaydi.");
  }
  return { task, fluency, lexis, grammar, notes };
}
