// SAT®ga tayyorlov kursi: kirish huquqi va progressni saqlash
import { getStore } from "./store";
import { getStaff, getStudent } from "./auth";
import { isPaid } from "@/lib/config/plans";
import { allLessons, isFreeLesson } from "@/lib/sat/plan";
import { cleanSat, mergeSat } from "@/lib/sat/progress";
import { emptySat, type SatProgress } from "@/lib/sat/types";

export type SatAccess = {
  who: "guest" | "student" | "staff";
  full: boolean; // obuna faol yoki ustoz/administrator
  until: string | null;
  studentId: string | null;
  approved: boolean;
};

export async function satAccess(): Promise<SatAccess> {
  const staff = await getStaff();
  if (staff) return { who: "staff", full: true, until: null, studentId: null, approved: true };
  const s = await getStudent();
  if (!s) return { who: "guest", full: false, until: null, studentId: null, approved: false };
  const until = ((s as any).sat_until as string | null) ?? null;
  return { who: "student", full: !!s.approved && isPaid(until), until, studentId: s.id, approved: !!s.approved };
}

export const canOpenLesson = (a: SatAccess, id: string) => a.full || isFreeLesson(id);

const IDS = new Set(allLessons().map((x) => x.lesson.id));

export async function loadSat(studentId: string): Promise<SatProgress> {
  const row = await getStore().get("sat_progress", { student_id: studentId });
  return row ? cleanSat(row.data, IDS) : emptySat();
}

export async function saveSat(studentId: string, raw: unknown): Promise<SatProgress> {
  const merged = mergeSat(await loadSat(studentId), cleanSat(raw, IDS));
  await getStore().upsert("sat_progress", { student_id: studentId, data: merged, updated_at: new Date().toISOString() }, ["student_id"]);
  return merged;
}
