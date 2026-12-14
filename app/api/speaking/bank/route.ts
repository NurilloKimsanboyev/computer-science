import { HttpError } from "@/lib/server/speaking/exams";
import { getStaff } from "@/lib/server/auth";
import { readJson } from "@/lib/server/http";
import { getBankInfo, saveBank } from "@/lib/server/speaking/bank";
import { handle, json } from "../http";

export const dynamic = "force-dynamic";

/** Savollar banki (xodimlar ko'radi) */
export async function GET() {
  try {
    const s = await getStaff();
    if (!s) throw new HttpError(401, "Faqat xodimlar uchun.");
    const b = await getBankInfo(true);
    return json({ bank: b.v, custom: b.custom, updatedAt: b.updatedAt, by: b.by, canEdit: s.role === "owner" });
  } catch (e) {
    return handle(e);
  }
}

/** Butun bankni saqlash: { bank } — faqat administrator (egasi) */
export async function PUT(req: Request) {
  try {
    const s = await getStaff();
    if (s?.role !== "owner") throw new HttpError(403, "Savollar bankini faqat administrator o'zgartira oladi.");
    const b = await readJson(req, 2_000_000);
    if (!b?.bank) throw new HttpError(400, "Bank ma'lumoti yo'q.");
    let bank;
    try {
      bank = await saveBank(b.bank, s.name);
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    return json({ ok: true, bank });
  } catch (e) {
    return handle(e);
  }
}
