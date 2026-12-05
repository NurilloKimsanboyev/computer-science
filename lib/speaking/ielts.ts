// ZAXIRA: IELTS Speaking (keyinchalik qo'shiladi).
//
// Reja:
//   - 3 qism: Part 1 (intervyu, 4–5 daqiqa), Part 2 (cue card: 1 daqiqa tayyorlanish + 2 daqiqa nutq),
//     Part 3 (muhokama, 4–5 daqiqa);
//   - baholash: 4 mezon (Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation),
//     har biri 0–9 band, umumiy band — o'rtacha (0.5 ga yaxlitlanadi);
//   - imtihon dvigateli (ExamApp), yozib olish, nutqni matnga o'girish, AI baholash, Telegram — Multilevel bilan umumiy;
//     faqat savollar banki (lib/speaking/ielts.json), qadamlar (buildSteps) va mezonlar shu faylda yoziladi.
//   - sahifa: /speaking/ielts (hozir "tez orada" kartasi).
export const IELTS_READY = false;

export const IELTS_CRITERIA = {
  fluency: "Fluency and Coherence",
  lexis: "Lexical Resource",
  grammar: "Grammatical Range and Accuracy",
  pronunciation: "Pronunciation",
} as const;

/** IELTS band: mezonlar o'rtachasi, 0.5 ga yaxlitlanadi (6.25 → 6.5, 6.75 → 7). */
export function ieltsBand(scores: number[]): number {
  if (!scores.length) return 0;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(avg * 2) / 2;
}
