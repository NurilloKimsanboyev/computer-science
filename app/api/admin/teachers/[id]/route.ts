import { randomInt } from "crypto";
import { getStore } from "@/lib/server/store";
import { cleanName, hashPin } from "@/lib/server/auth";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";

const ALPHA = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makePassword = () => Array.from({ length: 10 }, () => ALPHA[randomInt(ALPHA.length)]).join("");

/** action: "resetPassword" | "deactivate" | "activate" | "rename" ({ name }) */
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
    if (b?.action === "resetPassword") {
      const password = makePassword();
      await store.update("teachers", { id }, { pass_hash: hashPin(password), sv });
      return ok({ password });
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
