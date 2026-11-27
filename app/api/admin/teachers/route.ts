import { randomInt } from "crypto";
import { getStore } from "@/lib/server/store";
import { cleanName, hashPin, normalizePhone } from "@/lib/server/auth";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";

const ALPHA = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makePassword = () => Array.from({ length: 10 }, () => ALPHA[randomInt(ALPHA.length)]).join("");

export async function GET() {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const rows = await getStore().list("teachers", { order: "created_at", asc: true });
    return ok({ items: rows.map(({ pass_hash, sv, ...t }) => t) });
  } catch (e) {
    return serverError(e);
  }
}

/** { name, phone } → yangi o'qituvchi; parol bir marta ko'rsatiladi */
export async function POST(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const b = await readJson(req, 2000);
    const name = cleanName(b?.name);
    const phone = normalizePhone(b?.phone);
    if (!name) return fail("O'qituvchining F.I.Sh. ini kiriting.");
    if (!phone) return fail("Telefon raqam noto'g'ri.");
    const store = getStore();
    if (await store.get("teachers", { phone })) return fail("Bu raqam bilan o'qituvchi allaqachon bor.", 409);
    const password = makePassword();
    const row = await store.insert("teachers", { name, phone, pass_hash: hashPin(password), active: true, sv: 0 });
    return ok({ teacher: { id: row.id, name, phone, active: true }, password });
  } catch (e) {
    return serverError(e);
  }
}
