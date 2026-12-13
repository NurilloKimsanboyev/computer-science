import { getStore, type Row } from "./store";
export { isDone } from "@/lib/dashboard/assignmentRules";

export type Q = { q: string; ref: string };

/** Talabaga yuboriladigan ko'rinish: NAMUNA JAVOBLAR (ref) YASHIRILGAN. */
export function publicAssignment(a: Row) {
  const c = a.config ?? {};
  return {
    id: a.id as string,
    title: a.title as string,
    description: a.description as string,
    kind: "text" as const,
    due_at: (a.due_at ?? null) as string | null,
    config: {
      max: c.max ?? 100,
      hard_deadline: c.hard_deadline === true,
      questions: (c.questions ?? []).map((x: Q) => ({ q: x.q })),
    },
  };
}

/** Admin yuborgan sozlamani tekshiradi; xato bo'lsa matn qaytaradi. */
export function validateConfig(raw: any): { config: Row } | { error: string } {
  const qs = Array.isArray(raw?.questions) ? raw.questions : [];
  if (qs.length > 30) return { error: "Savollar 30 tadan oshmasin." };
  const questions: Q[] = [];
  for (let i = 0; i < qs.length; i++) {
    const q = String(qs[i]?.q ?? "").trim();
    if (!q) return { error: `${i + 1}-savol matni bo'sh.` };
    if (q.length > 500) return { error: `${i + 1}-savol 500 belgidan oshmasin.` };
    questions.push({ q, ref: String(qs[i]?.ref ?? "").trim().slice(0, 2000) });
  }
  const max = Math.min(1000, Math.max(1, Math.round(Number(raw?.max) || 100)));
  return { config: { max, hard_deadline: raw?.hard_deadline === true, questions } };
}

export async function parseAssignment(b: any): Promise<{ row: Record<string, unknown> } | { error: string }> {
  const title = String(b?.title ?? "").trim();
  if (title.length < 2 || title.length > 120) return { error: "Sarlavha 2 dan 120 belgigacha bo'lishi kerak." };
  const cfg = validateConfig(b?.config);
  if ("error" in cfg) return { error: cfg.error };
  let group_id: string | null = null;
  if (b?.group_id) {
    const g = await getStore().get("groups", { id: String(b.group_id) });
    if (!g) return { error: "Guruh topilmadi." };
    group_id = g.id;
  }
  let due_at: string | null = null;
  if (b?.due_at) {
    const t = Date.parse(b.due_at);
    if (!Number.isFinite(t)) return { error: "Muddat noto'g'ri." };
    due_at = new Date(t).toISOString();
  }
  if (cfg.config.hard_deadline && !due_at) return { error: "Qat'iy muddat uchun muddat sanasini kiriting." };
  return {
    row: {
      title,
      description: String(b?.description ?? "").trim().slice(0, 3000),
      kind: "text",
      config: cfg.config,
      group_id,
      due_at,
      published: b?.published === true,
    },
  };
}
