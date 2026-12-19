// 75-point scheme. Points grow with task difficulty.
//   Part 1.1  3 short personal questions                4 + 4 + 4 = 12
//   Part 1.2  compare two pictures (45 s) + 2 questions  7 + 5 + 5 = 17
//   Part 2    picture + 3 linked questions (2 min)       21
//   Part 3    argue for/against a statement (2 min)      25
import type { CriterionKey, Part } from "./types";

export const POINTS: Record<Part, number[]> = { p11: [4, 4, 4], p12: [7, 5, 5], p2: [21], p3: [25] };
export const TOTAL_MAX = 75;

/** Each criterion is scored 0–5. Pronunciation counts only when the AI actually listens to the audio. */
export const CRITERIA: Record<CriterionKey, { weight: number; name: string }> = {
  task: { weight: 0.25, name: "Topshiriqni bajarish" },
  fluency: { weight: 0.2, name: "Ravonlik va izchillik" },
  lexis: { weight: 0.2, name: "Lug‘at boyligi" },
  grammar: { weight: 0.2, name: "Grammatika" },
  pronunciation: { weight: 0.15, name: "Talaffuz" },
};

/** CEFR bands of the national Multilevel certificate (out of 75). */
export const CEFR_BANDS: [number, string][] = [
  [65, "C1"],
  [51, "B2"],
  [38, "B1"],
  [0, "B1 dan past"],
];

export const maxPoints = (part: Part, n: number) => POINTS[part][n - 1] ?? 0;

export function clampScore(v: unknown): number {
  const x = Number(v);
  if (!Number.isFinite(x)) return 0;
  return Math.max(0, Math.min(5, Math.round(x * 2) / 2));
}

/**
 * Mezon bahosi (0–5) → ball ulushi. Chiziqli emas: har bir mezon bahosi CEFR darajasiga to'g'ri keladi
 * (1 ≈ A2, 2 ≈ B1, 3 ≈ B2, 4 ≈ C1, 5 ≈ C1+/C2), umumiy ball esa milliy sertifikat chegaralariga mos tushadi:
 *   o'rtacha 2.0 → ≈39/75 (B1 boshi), 2.55 → 51 (B2 boshi), 3.75 → 65 (C1 boshi).
 * Eski chiziqli formulada barcha mezonlari "B2" (3/5) bo'lgan javob 45/75 = B1 chiqib qolardi.
 */
export const CALIBRATION: [number, number][] = [
  [0, 0],
  [1, 0.2],
  [2, 0.52],
  [3, 0.76],
  [4, 0.9],
  [5, 1],
];
export function calibrate(avg: number): number {
  const a = Math.max(0, Math.min(5, avg));
  for (let i = 1; i < CALIBRATION.length; i++) {
    const [x1, y1] = CALIBRATION[i];
    if (a <= x1) {
      const [x0, y0] = CALIBRATION[i - 1];
      return y0 + ((y1 - y0) * (a - x0)) / (x1 - x0);
    }
  }
  return 1;
}

/** Weighted average of the criteria that were scored, calibrated to CEFR bands, scaled to the question's maximum. */
export function pointsFromScores(scores: Partial<Record<CriterionKey, number>>, max: number): number {
  let sum = 0;
  let w = 0;
  for (const [k, c] of Object.entries(CRITERIA) as [CriterionKey, (typeof CRITERIA)[CriterionKey]][]) {
    if (scores[k] === undefined || scores[k] === null) continue;
    sum += c.weight * clampScore(scores[k]);
    w += c.weight;
  }
  return w ? Math.round(max * calibrate(sum / w) * 10) / 10 : 0;
}

export function cefr(total: number, max = TOTAL_MAX): string {
  const scaled = max ? (total * TOTAL_MAX) / max : 0;
  return CEFR_BANDS.find(([floor]) => scaled >= floor)?.[1] ?? "B1 dan past";
}

/** What a complete answer looks like (given to the AI examiner). */
export const PART_HINT: Record<Part, string> = {
  p11: "Short personal answer, 30 seconds: a direct answer plus a reason or example (about 50–80 words).",
  p12: "Picture-based. Q1 (45 s): describe AND compare both pictures. Q2–Q3 (30 s): opinion with reasons or examples.",
  p2: "Long turn, 2 minutes, one answer covering ALL THREE questions in order, with personal experience and reflection (about 180–260 words).",
  p3: "Argument, 2 minutes: introduce the topic, develop points from BOTH sides, give a clear personal opinion and a conclusion (about 180–260 words).",
};
