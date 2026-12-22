// Speaking imtihoni: server va brauzer uchun umumiy turlar.
// (Asl loyiha: multilevel-speaking — UniBilim'ga ko'chirildi.)

/** Imtihon turi. "ielts" — zaxira: keyinchalik IELTS Speaking qo'shiladi (lib/speaking/ielts.ts). */
export type ExamKind = "multilevel" | "ielts";

export type Part = "p11" | "p12" | "p2" | "p3";
export type Mode = "full" | Part;

export const PART_NAMES: Record<Part, string> = { p11: "Part 1.1", p12: "Part 1.2", p2: "Part 2", p3: "Part 3" };
export const MODE_NAMES: Record<Mode, string> = { full: "To‘liq test", ...PART_NAMES };

export interface Picture {
  caption: string;
  search?: string;
  emoji?: string;
  img?: string | null;
}

export interface Bank {
  p11: string[];
  p12: { a: Picture; b: Picture; questions: string[] }[];
  p2: (Picture & { questions: string[] })[];
  p3: { topic: string; for: string[]; against: string[] }[];
}

export interface ExamItem {
  idx: number;
  part: Part;
  n: number; // 1-based number inside the part
  label: string;
  question: string;
  questions?: string[]; // Part 2: the three questions
  pictures?: string[]; // captions of pictures shown
  for?: string[]; // Part 3
  against?: string[];
  prep: number;
  speak: number;
  audioUrl?: string | null;
  audioType?: string;
  audioBytes?: number;
  durationSec?: number;
  /** Brauzer nutqni matnga o'girgan natija (Web Speech API) — AI shu matn bo'yicha baholaydi */
  transcript?: string;
  /** O'rtacha ishonch 0..1 (talaffuzni taxminiy baholash uchun) */
  asrConfidence?: number;
  /** Brauzer bergan asl transkript (server qayta tanigan yoki AI tuzatgan bo'lsa saqlanadi) */
  browserTranscript?: string;
  /** Transkript manbasi: brauzer, server (Whisper) yoki AI tuzatgan brauzer matni */
  asrSource?: "browser" | "server" | "repaired";
  /** AI tuzatgan tanish xatolari (qayta baholashda qayta ishlatiladi) */
  asrFixes?: { heard: string; meant: string }[];
  words?: number;
}

/* ---------- AI assessment (filled in later, when an AI provider is connected) ---------- */
export type CriterionKey = "task" | "fluency" | "lexis" | "grammar" | "pronunciation";

export interface AnswerAssessment {
  idx: number;
  transcript?: string;
  scores: Partial<Record<CriterionKey, number>>; // 0–5 each
  model?: string; // shu javobni baholagan AI modeli
  /** Nutqni tanishdagi tuzatilgan joylar (o'quvchi xatosi emas): brauzer "heard" deb yozgan, aslida "meant" */
  asrFixes?: { heard: string; meant: string }[];
  asrSource?: "browser" | "server" | "repaired";
  points: number;
  max: number;
  level?: string;
  comment?: string;
  strengths?: string[];
  improvements?: string[];
  errors?: { wrong: string; correct: string; why?: string }[];
  betterAnswer?: string;
  vocabulary?: string[];
  /** Har bir mezon bo'yicha asos: javobdan dalil bilan (o'zbekcha) */
  reasons?: Partial<Record<CriterionKey, string>>;
  /** Server o'lchagan ko'rsatkichlar (baholash shularga tayanadi) */
  metrics?: AnswerMetrics;
  /** Ko'rsatkichlar sababli cheklangan ballar haqida izoh */
  caps?: string[];
}

export interface AnswerMetrics {
  words: number;
  seconds: number;
  wpm: number;
  /** kutilgan so'z miqdorining necha foizi aytilgan (0..1+) */
  coverage: number;
  /** turli so'zlar ulushi (lug'at xilma-xilligi) */
  variety: number;
  linkers: number;
  complex: number;
  confidence: number | null;
}

export interface ExamAssessment {
  provider: string;
  model?: string;
  total: number;
  max: number;
  scaled75: number;
  level: string;
  answers: AnswerAssessment[];
  summary?: { text: string; strengths?: string[]; weaknesses?: string[]; plan?: string[] };
  isMock?: boolean;
  /** Talaffuz matn bo'yicha taxminiy baholangan (AI audioni eshitmaydi) */
  approx?: boolean;
  /** Baholash formulasi versiyasi (2 = CEFR bo'yicha kalibrlangan shkala) */
  rubricVersion?: number;
}

export type ExamStatus = "recording" | "submitted" | "error";
export type StepStatus = "off" | "pending" | "done" | "error" | "not_linked";

export interface Exam {
  id: string;
  kind: ExamKind;
  userId: string;
  userName: string;
  candidate: string;
  mode: Mode;
  status: ExamStatus;
  createdAt: string;
  submittedAt?: string;
  /** "mini" — Telegram Mini App: nutq serverda (Whisper) matnga o'giriladi */
  client?: "mini";
  items: ExamItem[];
  ai: { status: StepStatus; provider?: string; error?: string; startedAt?: string };
  assessment?: ExamAssessment | null;
  telegram: { status: StepStatus; sentAt?: string; error?: string; admin?: StepStatus };
}

export interface ExamSummary {
  id: string;
  userId: string;
  userName: string;
  candidate: string;
  mode: Mode;
  status: ExamStatus;
  createdAt: string;
  answers: number;
  total?: number | null;
  max?: number | null;
  level?: string | null;
  telegram: StepStatus;
}

export interface TelegramLinkState {
  enabled: boolean;
  linked: boolean;
  chatName?: string;
  botUsername?: string;
  deepLink?: string;
}
