import { getStore } from "@/lib/server/store";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { validateConfig } from "@/lib/server/assignments";
import { answerSlots } from "@/lib/dashboard/assignmentRules";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const { id } = await params;
    const store = getStore();
    const cur = await store.get("assignments", { id });
    if (!cur) return fail("Topshiriq topilmadi.", 404);
    const b = await readJson(req, 300_000);
    if (!b) return fail("Noto'g'ri so'rov.");

    // Faqat yuborilgan maydonlar o'zgaradi (masalan faqat published)
    const patch: Record<string, unknown> = {};
    if ("title" in b) {
      const t = String(b.title ?? "").trim();
      if (t.length < 2 || t.length > 120) return fail("Sarlavha 2 dan 120 belgigacha bo'lishi kerak.");
      patch.title = t;
    }
    if ("description" in b) patch.description = String(b.description ?? "").trim().slice(0, 3000);
    if ("published" in b) patch.published = b.published === true;
    if ("due_at" in b) {
      if (!b.due_at) patch.due_at = null;
      else {
        const t = Date.parse(b.due_at);
        if (!Number.isFinite(t)) return fail("Muddat noto'g'ri.");
        patch.due_at = new Date(t).toISOString();
      }
    }
    if ("group_id" in b) {
      if (!b.group_id) patch.group_id = null;
      else {
        const g = await store.get("groups", { id: String(b.group_id) });
        if (!g) return fail("Guruh topilmadi.");
        patch.group_id = g.id;
      }
    }
    if ("config" in b) {
      const c = validateConfig(b.config);
      if ("error" in c) return fail(c.error);
      // Javob topshirilgandan keyin savollar sonini o'zgartirib bo'lmaydi (javoblar siljib ketadi)
      const has = (await store.list("submissions", { eq: { assignment_id: id }, limit: 1 })).length > 0;
      if (has && answerSlots({ config: c.config }) !== answerSlots(cur)) {
        return fail("Javoblar topshirilgan. Savollar sonini o'zgartirib bo'lmaydi (matnini o'zgartirish mumkin).", 409);
      }
      patch.config = c.config;
    }
    const nextDue = "due_at" in patch ? patch.due_at : cur.due_at;
    const nextCfg = (patch.config ?? cur.config) as Record<string, unknown>;
    if (nextCfg?.hard_deadline === true && !nextDue) return fail("Qat'iy muddat uchun muddat sanasini kiriting.");
    const [row] = await store.update("assignments", { id }, patch);
    return ok({ assignment: row });
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const { id } = await params;
    const store = getStore();
    await store.remove("submissions", { assignment_id: id });
    await store.remove("assignments", { id });
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
