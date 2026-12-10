import { getStore } from "@/lib/server/store";
import { cleanName } from "@/lib/server/auth";
import { makeTeacherInvite } from "@/lib/server/teacherInvite";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";

/** action: "invite" (yangi Telegram bog'lash havolasi) | "unlink" | "deactivate" | "activate" | "rename" ({ name }) */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const { id } = await params;
    const store = getStore();
    const t = await store.get("teachers", { id });
    if (!t) return fail("O'qituvchi topilmadi.", 404);
    const b = await readJson(req, 1000);
    const sv = (t.sv ?? 0) + 1; // eski sessiyalar bekor bo'ladi
    if (b?.action === "invite") {
      const invite = await makeTeacherInvite(id);
      if (!invite) return fail("Telegram bot sozlanmagan.", 503);
      return ok({ invite });
    }
    if (b?.action === "unlink") {
      // Telegram hisobi uziladi, barcha sessiyalar bekor bo'ladi
      await store.update("teachers", { id }, { tg_id: null, invite_hash: null, invite_exp: null, sv });
      return ok();
    }
    if (b?.action === "deactivate") return ok((await store.update("teachers", { id }, { active: false, sv }))[0] && {});
    if (b?.action === "activate") return ok((await store.update("teachers", { id }, { active: true }))[0] && {});
    if (b?.action === "rename") {
      const name = cleanName(b?.name);
      if (!name) return fail("F.I.Sh. noto'g'ri.");
      await store.update("teachers", { id }, { name });
      // Mavjud materiallarda ham yangi ism ko'rinsin
      await store.update("contents", { author_id: id }, { author_name: name });
      return ok();
    }
    return fail("Noma'lum amal.");
  } catch (e) {
    return serverError(e);
  }
}

/** O'qituvchini o'chirish: qo'shgan materiallari saqlanib qoladi (muallif ismi bilan). */
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const { id } = await params;
    await getStore().remove("teachers", { id });
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
