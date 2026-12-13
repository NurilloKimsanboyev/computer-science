import { avgPct } from "@/lib/progress/mastery";
import type { Progress } from "@/lib/progress/progressMerge";
import { allLessons, lessonHrefs } from "@/lib/content/lessons/lessons";
import { quizzes } from "@/lib/content/lessons/quiz";
import { bestTestWpm } from "@/lib/progress/progressMerge";

export type G = { id: string; code: string; name: string; created_at: string; unlocks?: Record<string, string>; package?: string | null; hours?: number };
export type S = {
  id: string;
  name: string;
  tg_username: string | null;
  telegram: boolean;
  group_id: string | null;
  approved: boolean;
  plan: "group" | "self";
  paid_until: string | null;
  lessons_done: number;
  group_ids: string[];
  last_seen: string | null;
  created_at: string;
  progress: Progress;
  progress_updated: string | null;
};
export type A = {
  id: string;
  title: string;
  description: string;
  kind: "text";
  config: { max?: number; hard_deadline?: boolean; questions?: { q: string; ref: string }[] };
  group_id: string | null;
  due_at: string | null;
  published: boolean;
  created_at: string;
};
export type Sub = {
  id: string;
  assignment_id: string;
  student_id: string;
  answer: { answers?: string[] };
  score: number | null;
  max_score: number | null;
  status: "submitted" | "graded";
  feedback: string;
  first_submitted_at: string;
  submitted_at: string;
  edits: number;
};
export type Pay = { id: string; student_id: string; kind?: string; track_id?: string | null; months: number; amount: number; note: string; status: "pending" | "approved" | "rejected"; admin_note: string; created_at: string; decided_at: string | null };
export type Usage = { student_id: string; day: string; count: number; in_tok: number; out_tok: number };
export type R = { id: string; group_id: string; student_id: string; name: string; created_at: string };
export type Overview = { tracks_lite?: { id: string; title: string; emoji: string }[]; track_sections: { id: string; label: string; emoji: string; lessons: { href: string; title: string }[] }[]; staff: { role: "owner" | "teacher"; id: string; name: string } | null; mode: "supabase" | "file"; groups: G[]; students: S[]; assignments: A[]; submissions: Sub[]; payments: Pay[]; ai_usage: Usage[]; roster: R[] };

/* ── Taxminiy faollik (talaba brauzeridan; baho emas) ── */
/** Umumiy o'zlashtirish foizi: darslar tekshiruvi natijalarining o'rtachasi (darsga kirish foiz bermaydi) */
export const lessonPct = (p: Progress) => avgPct(p, allLessons.map((l) => l.href));

export const quizSummary = (p: Progress) => {
  const done = quizzes.filter((q) => p.quiz[q.id]);
  const avg = done.length ? Math.round((done.reduce((s, q) => s + p.quiz[q.id].best / p.quiz[q.id].total, 0) / done.length) * 100) : 0;
  return { done: done.length, total: quizzes.length, avg };
};
export const bestWpm = (p: Progress) => bestTestWpm(p);

/* ── Topshiriqlar (server tomonidan tasdiqlangan ma'lumot) ── */
export const assignedTo = (s: S, asg: A[]) => (s.plan === "self" ? [] : asg.filter((a) => a.published && (!a.group_id || s.group_ids.includes(a.group_id))));

export function studentTaskStats(s: S, asg: A[], subs: Sub[]) {
  const mine = assignedTo(s, asg);
  const my = subs.filter((x) => x.student_id === s.id && mine.some((a) => a.id === x.assignment_id));
  return { total: mine.length, sent: my.length, graded: my.filter((x) => x.status === "graded").length };
}

export const isLate = (a: A, s: Sub) => !!a.due_at && Date.parse(s.first_submitted_at) > Date.parse(a.due_at);

/** O'quvchining aloqa belgisi: faqat Telegram (telefon raqamlari saqlanmaydi) */
export const tgHandle = (s: { tg_username?: string | null; telegram?: boolean }) => (s.tg_username ? `✈️ @${s.tg_username}` : s.telegram ? "✈️ Telegram" : "⚠️ Telegram ulanmagan");
