import { getStore } from "@/lib/server/store";
import { cleanName } from "@/lib/server/auth";
import { makeTeacherInvite } from "@/lib/server/teacherInvite";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";

const view = (t: Record<string, any>) => ({ id: t.id, name: t.name, active: t.active !== false, telegram: !!t.tg_id, created_at: t.created_at });

export async function GET() {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const rows = await getStore().list("teachers", { order: "created_at", asc: true });
    return ok({ items: rows.map(view) });
  } catch (e) {
    return serverError(e);
  }
}

/** { name } → yangi o'qituvchi + Telegram bog'lash havolasi (telefon va parol saqlanmaydi) */
export async function POST(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const b = await readJson(req, 2000);
    const name = cleanName(b?.name);
    if (!name) return fail("O'qituvchining ism-familiyasini kiriting.");
    const row = await getStore().insert("teachers", { name, phone: null, pass_hash: null, active: true, sv: 0 });
    const invite = await makeTeacherInvite(row.id);
    if (!invite) return fail("Telegram bot sozlanmagan (TELEGRAM_BOT_TOKEN / TELEGRAM_BOT_USERNAME).", 503);
    return ok({ teacher: view(row), invite });
  } catch (e) {
    return serverError(e);
  }
}
