import { getStore } from "@/lib/server/store";
import { getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { getSettings } from "@/lib/server/settings";
import { accessIndex } from "@/lib/server/tracks";
import { notifyNewPayment } from "@/lib/server/notify";
import { isPaid, speakDailyOf, speakKind } from "@/lib/config/plans";

/** Bir kunda (Toshkent vaqti) nechta to'lov xabari yuborish mumkin */
const DAILY_LIMIT = 2;
/** Shuncha marta rad etilgandan keyin to'lov faqat Telegram orqali kelishiladi */
const REJECT_LIMIT = 3;
/** Shuncha kundan beri tasdiqlanmagan to'lov "kechikkan" hisoblanadi */
const STALE_DAYS = 3;
const tashDay = (t: number | string) => new Date((typeof t === "string" ? Date.parse(t) : t) + 5 * 3600_000).toISOString().slice(0, 10);

function payState(rows: Record<string, any>[]) {
  const rejected = rows.filter((r) => r.status === "rejected").length;
  const today = tashDay(Date.now());
  const sentToday = rows.filter((r) => r.created_at && tashDay(String(r.created_at)) === today).length;
  const stale = rows.some((r) => r.status === "pending" && Date.now() - Date.parse(String(r.created_at)) > STALE_DAYS * 86_400_000);
  return { rejected, blocked: rejected >= REJECT_LIMIT, stale, todayLeft: Math.max(0, DAILY_LIMIT - sentToday) };
}
/** Telegram manzili faqat kerak bo'lganda beriladi: 3 marta rad etilgan yoki 3 kundan beri tasdiqlanmagan */
const tgLink = (contact: string) => {
  const h = contact.trim().replace(/^https?:\/\/t\.me\//, "").replace(/^@/, "");
  return /^[A-Za-z0-9_]{4,}$/.test(h) ? { handle: "@" + h, url: `https://t.me/${h}` } : null;
};

const pub = (p: Record<string, any>, titles: Map<string, string>) => ({
  id: p.id,
  kind: p.kind === "track" ? "track" : p.kind === "pro" ? "pro" : p.kind === "sat" ? "sat" : speakDailyOf(p.kind) ? "speak" : "sub",
  daily: speakDailyOf(p.kind) || null,
  track_id: p.track_id ?? null,
  track_title: p.track_id ? titles.get(String(p.track_id)) ?? "Kurs" : null,
  months: p.months,
  amount: p.amount,
  note: p.note,
  status: p.status,
  admin_note: p.admin_note,
  created_at: p.created_at,
  decided_at: p.decided_at ?? null,
});

export async function GET() {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    const [rows, idx] = await Promise.all([getStore().list("payments", { eq: { student_id: s.id }, order: "created_at", asc: false }), accessIndex()]);
    const titles = new Map(idx.paid.map((t) => [t.id, t.title]));
    const pro = isPaid((s as any).pro_until);
    const st = await getSettings();
    const state = payState(rows);
    return ok({
      blocked: state.blocked,
      stale: state.stale,
      today_left: state.todayLeft,
      contact: state.blocked || state.stale ? tgLink(st.contact) : null,
      items: rows.map((r) => pub(r, titles)),
      paid_until: s.paid_until ?? null,
      pro_until: (s as any).pro_until ?? null,
      speak_until: (s as any).speak_until ?? null,
      speak_daily: (s as any).speak_daily ?? null,
      sat_until: (s as any).sat_until ?? null,
      // jonli dars havolasi faqat faol Maxsus obunachiga
      live: pro ? { link: st.pro_live_link, schedule: st.pro_schedule } : null,
    });
  } catch (e) {
    return serverError(e);
  }
}

/**
 * O'quvchi: "Pul o'tkazdim" xabari.
 *  { kind: "sub", months }        — oylik obuna (barcha pullik kurslar)
 *  { kind: "track", track }       — bitta kursni muddatsiz sotib olish (track = slug)
 * Summa serverdagi narxdan hisoblanadi; kurs faqat administrator tasdig'idan keyin ochiladi.
 */
export async function POST(req: Request) {
  try {
    const s = await getStudent();
    if (!s) return fail("Kirish talab qilinadi.", 401);
    if (!throttle("pay:" + s.id, 10, 60 * 60_000)) return fail("Juda ko'p so'rov. Keyinroq urinib ko'ring.", 429);
    const b = await readJson(req, 4000);
    const note = String(b?.note ?? "").trim().slice(0, 500);
    if (note.length < 4) return fail("To'lov haqida yozing: qaysi kartadan (oxirgi 4 raqam), qachon, qancha.");
    const store = getStore();
    const mine = await store.list("payments", { eq: { student_id: s.id } });
    const state = payState(mine);
    if (state.blocked) return fail("To'lovingiz 3 marta tasdiqlanmagan. Keyingi to'lov faqat administrator bilan Telegram orqali kelishiladi.", 403);
    if (state.todayLeft <= 0) return fail(`Bir kunda ko'pi bilan ${DAILY_LIMIT} marta to'lov xabari yuborish mumkin. Ertaga qayta urinib ko'ring.`, 429);
    if (mine.filter((r) => r.status === "pending").length >= 2) return fail("Oldingi xabaringiz hali ko'rib chiqilmoqda. Biroz kuting.", 409);
    const st = await getSettings();
    const idx = await accessIndex();
    const titles = new Map(idx.paid.map((t) => [t.id, t.title]));

    if (b?.kind === "track") {
      const t = idx.paid.find((x) => x.slug === String(b?.track ?? ""));
      if (!t) return fail("Bu kurs sotuvda yo'q.", 404);
      if (t.price <= 0) return fail("Bu kurs faqat oylik obuna orqali ochiladi.");
      if (await store.get("purchases", { student_id: s.id, track_id: t.id })) return fail("Bu kurs sizda allaqachon ochiq.", 409);
      const row = await store.insert("payments", { student_id: s.id, kind: "track", track_id: t.id, months: 0, amount: t.price, note, status: "pending", admin_note: "", decided_at: null });
      await notifyNewPayment(row as any, s as any, t.title);
      return ok({ payment: pub(row, titles) });
    }
    if (b?.kind === "pro") {
      const months = Math.round(Number(b?.months));
      if (![1, 3, 6].includes(months)) return fail("Muddatni tanlang.");
      if (!st.pro_enabled || st.pro_price <= 0) return fail("Maxsus tarif hozircha sotuvda emas.");
      const row = await store.insert("payments", { student_id: s.id, kind: "pro", track_id: null, months, amount: st.pro_price * months, note, status: "pending", admin_note: "", decided_at: null });
      await notifyNewPayment(row as any, s as any);
      return ok({ payment: pub(row, titles) });
    }
    if (b?.kind === "speak") {
      const months = Math.round(Number(b?.months));
      if (![1, 3].includes(months)) return fail("Muddatni tanlang.");
      const plan = st.speak_plans.find((x) => x.daily === Math.round(Number(b?.daily)));
      if (!st.speak_enabled || !plan) return fail("Bu Speaking tarifi hozircha sotuvda emas.");
      const row = await store.insert("payments", { student_id: s.id, kind: speakKind(plan.daily), track_id: null, months, amount: plan.price * months, note, status: "pending", admin_note: "", decided_at: null });
      await notifyNewPayment(row as any, s as any);
      return ok({ payment: pub(row, titles) });
    }
    if (b?.kind === "sat") {
      const months = Math.round(Number(b?.months));
      if (![1, 3, 6].includes(months)) return fail("Muddatni tanlang.");
      if (!st.sat_enabled || st.sat_price <= 0) return fail("SAT obunasi hozircha sotuvda emas.");
      const row = await store.insert("payments", { student_id: s.id, kind: "sat", track_id: null, months, amount: st.sat_price * months, note, status: "pending", admin_note: "", decided_at: null });
      await notifyNewPayment(row as any, s as any);
      return ok({ payment: pub(row, titles) });
    }
    const months = Math.round(Number(b?.months));
    if (![1, 3, 6, 12].includes(months)) return fail("Muddatni tanlang.");
    if (st.price <= 0) return fail("Obuna narxi hali belgilanmagan.");
    const row = await store.insert("payments", { student_id: s.id, kind: "sub", track_id: null, months, amount: st.price * months, note, status: "pending", admin_note: "", decided_at: null });
    await notifyNewPayment(row as any, s as any);
    return ok({ payment: pub(row, titles) });
  } catch (e) {
    return serverError(e);
  }
}
