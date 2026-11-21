import { getStore } from "@/lib/server/store";
import { getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { getSettings } from "@/lib/server/settings";

const pub = (p: Record<string, any>) => ({ id: p.id, months: p.months, amount: p.amount, note: p.note, status: p.status, admin_note: p.admin_note, created_at: p.created_at, decided_at: p.decided_at ?? null });

export async function GET() {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    const rows = await getStore().list("payments", { eq: { student_id: s.id }, order: "created_at", asc: false });
    return ok({ items: rows.map(pub), paid_until: s.paid_until ?? null });
  } catch (e) {
    return serverError(e);
  }
}

/** Talaba: "Pul o'tkazdim" xabari. Summa server narxidan hisoblanadi; ochilishi faqat ustoz tasdig'idan keyin. */
export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (s.plan !== "self") return fail("Guruh talabalari uchun to'lov kurs orqali amalga oshiriladi.", 403);
    if (!(await getSettings()).self_enabled) return fail("Mustaqil o'qish hozircha yopiq.", 403);
    if (!throttle("pay:" + s.id, 6, 60 * 60_000)) return fail("Juda ko'p so'rov. Keyinroq urinib ko'ring.", 429);
    const b = await readJson(req, 4000);
    const months = Math.round(Number(b?.months));
    if (![1, 2, 3, 6, 12].includes(months)) return fail("Muddatni tanlang.");
    const note = String(b?.note ?? "").trim().slice(0, 500);
    if (note.length < 4) return fail("To'lov haqida yozing: qaysi kartadan (oxirgi 4 raqam), qachon, qancha.");
    const store = getStore();
    const pending = await store.list("payments", { eq: { student_id: s.id, status: "pending" } });
    if (pending.length >= 2) return fail("Oldingi xabaringiz hali ko'rib chiqilmoqda. Biroz kuting.", 409);
    const st = await getSettings();
    const row = await store.insert("payments", { student_id: s.id, months, amount: st.price * months, note, status: "pending", admin_note: "", decided_at: null });
    return ok({ payment: pub(row) });
  } catch (e) {
    return serverError(e);
  }
}
