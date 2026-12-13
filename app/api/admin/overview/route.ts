import { getStore, storeMode } from "@/lib/server/store";
import { getStaff, isAdmin } from "@/lib/server/auth";
import { groupTrackSections } from "@/lib/server/tracks";
import { adminGuard, ok, serverError } from "@/lib/server/http";
import { sanitizeProgress } from "@/lib/progress/progressMerge";

export async function GET() {
  try {
    const no = await adminGuard();
    if (no) return no;
    const store = getStore();
    const [groups, students, progress, assignments, submissions, payments, usage, logs, roster] = await Promise.all([
      store.list("groups", { order: "created_at", asc: true }),
      store.list("students", { order: "created_at", asc: false }),
      store.list("progress"),
      store.list("assignments", { order: "created_at", asc: false }),
      store.list("submissions"),
      store.list("payments", { order: "created_at", asc: false }),
      store.list("ai_usage"),
      store.list("lesson_log"),
      store.list("roster", { order: "created_at", asc: true }),
    ]);
    const memb = new Map<string, Set<string>>();
    for (const r of roster) {
      if (!r.student_id) continue;
      if (!memb.has(r.student_id)) memb.set(r.student_id, new Set());
      memb.get(r.student_id)!.add(r.group_id);
    }
    const doneCount = new Map<string, number>();
    for (const l of logs) if (l.done_at) doneCount.set(l.student_id, (doneCount.get(l.student_id) ?? 0) + 1);
    const prog = new Map(progress.map((p) => [p.student_id, p]));
    return ok({
      mode: storeMode(),
      admin: await isAdmin(),
      staff: await getStaff(),
      track_sections: await groupTrackSections(),
      tracks_lite: (await store.list("tracks")).map((t) => ({ id: t.id, title: t.title, emoji: t.emoji })),
      groups,
      students: students.map(({ pin_hash, fail_count, lock_level, sv, phone, tg_id, ...s }) => ({
        ...s,
        approved: s.approved === true,
        plan: s.plan === "self" ? "self" : "group",
        paid_until: s.paid_until ?? null,
        lessons_done: doneCount.get(s.id) ?? 0,
        group_ids: s.plan === "self" ? [] : [...new Set([...(memb.get(s.id) ?? []), ...(s.group_id ? [s.group_id] : [])])],
        telegram: !!tg_id, // Telegram'ga bog'langan (faqat shunday hisobga kirish mumkin)
        progress: sanitizeProgress(prog.get(s.id)?.data),
        progress_updated: prog.get(s.id)?.updated_at ?? null,
      })),
      assignments,
      submissions,
      payments,
      roster,
      ai_usage: usage.map((u) => ({ student_id: u.student_id, day: u.day, count: u.count ?? 0, in_tok: u.in_tok ?? 0, out_tok: u.out_tok ?? 0 })),
    });
  } catch (e) {
    return serverError(e);
  }
}
