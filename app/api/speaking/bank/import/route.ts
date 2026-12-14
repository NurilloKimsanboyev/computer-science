import { HttpError } from "@/lib/server/speaking/exams";
import { getStaff, throttle } from "@/lib/server/auth";
import { extractText } from "@/lib/server/speaking/extract";
import { parseBankText } from "@/lib/speaking/bank";
import { handle, json } from "../../http";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX = 8 * 1024 * 1024;

/** Word / PDF / txt fayldan savollarni o'qib, ko'rib chiqish uchun qaytaradi (bazaga yozmaydi) */
export async function POST(req: Request) {
  try {
    const s = await getStaff();
    if (s?.role !== "owner") throw new HttpError(403, "Savollarni faqat administrator yuklay oladi.");
    if (!throttle("bank-import:" + s.id, 30, 10 * 60_000)) throw new HttpError(429, "Juda tez-tez. Birozdan keyin urinib ko'ring.");
    const fd = await req.formData().catch(() => null);
    const f = fd?.get("file");
    if (!f || typeof f === "string") throw new HttpError(400, "Fayl tanlanmagan.");
    if (f.size > MAX) throw new HttpError(413, "Fayl 8 MB dan katta.");
    let text: string;
    try {
      text = await extractText(f.name, new Uint8Array(await f.arrayBuffer()));
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    const r = parseBankText(text);
    const found = r.bank.p11.length + r.bank.p12.length + r.bank.p2.length + r.bank.p3.length;
    if (!found && !r.issues.length) throw new HttpError(400, "Faylda savol topilmadi. Namuna fayldagi formatga qarang: bo'limlar «PART 1.1», «PART 1.2», «PART 2», «PART 3» sarlavhalari bilan boshlanadi.");
    return json({ name: f.name, ...r, issues: r.issues.slice(0, 200) });
  } catch (e) {
    return handle(e);
  }
}
