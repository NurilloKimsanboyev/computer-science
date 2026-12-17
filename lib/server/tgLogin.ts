import crypto from "crypto";
import { getStore, Row } from "./store";
import { getStudent, publicStudent, startStudentSession, startTeacherSession } from "./auth";

/**
 * Telegram orqali kirishni yakunlash (bir martalik).
 * Ikki yo'l bilan chaqiriladi:
 *  1) /poll — kirishni boshlagan brauzer (nonce cookie mos kelsa);
 *  2) /finish — bot yuborgan «Saytga kirish» havolasi. Telefonda Telegram'ga o'tib qaytganda sayt yangi oynada ochiladi
 *     va u yerda nonce cookie bo'lmaydi — shu havola kirishni istalgan brauzerda yakunlaydi.
 * Havola kodi tokendan HMAC orqali hosil qilinadi (bazada saqlanmaydi), faqat Telegram'dagi shaxsiy chatga yuboriladi,
 * 10 daqiqa amal qiladi va token bir marta ishlatilgach yaroqsiz bo'ladi.
 */
export const FINISH_TTL_MS = 10 * 60_000;

function key(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-secret-change-me-please";
  throw new Error("SESSION_SECRET o'rnatilmagan");
}
export const finishCode = (token: string) => crypto.createHmac("sha256", key()).update("tg-finish:" + token).digest("hex").slice(0, 32);
export function finishCodeOk(token: string, code: string): boolean {
  const want = Buffer.from(finishCode(token));
  const got = Buffer.from(String(code));
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

export type LoginResult =
  | { ok: true; student?: ReturnType<typeof publicStudent>; staff?: { role: "teacher"; name: string } }
  | { ok: false; error: string; status: number };

/** Tasdiqlangan (status "ok") so'rovni "used" qiladi va sessiya ochadi */
export async function completeLogin(row: Row): Promise<LoginResult> {
  const store = getStore();
  // bir martalik: darhol "used"; ism vaqtincha saqlangan edi — o'chiriladi
  await store.update("tg_logins", { token: row.token }, { status: "used", tg_name: null, tg_username: null });

  const tgId = String(row.tg_id);

  if (row.kind === "staff") {
    const teacher = await store.get("teachers", { tg_id: tgId });
    if (!teacher) return { ok: false, error: "Bu Telegram hisobi hech bir o'qituvchiga bog'lanmagan. Administratordan bog'lash havolasini so'rang.", status: 403 };
    if (teacher.active === false) return { ok: false, error: "Akkauntingiz to'xtatilgan. Administratorga murojaat qiling.", status: 403 };
    await startTeacherSession(teacher);
    return { ok: true, staff: { role: "teacher", name: String(teacher.name) } };
  }

  return loginStudentByTelegram(tgId, String(row.tg_name || "O'quvchi"));
}

/** Telegram ID bo'yicha talabani topadi (yoki ochadi) va sessiya boshlaydi — bot havolasi ham, Mini App ham shuni ishlatadi */
export async function loginStudentByTelegram(tgId: string, tgName: string): Promise<LoginResult> {
  const store = getStore();
  const now = new Date().toISOString();
  let s = await store.get("students", { tg_id: tgId });
  if (!s) {
    const cur = await getStudent();
    if (cur && !cur.tg_id) {
      [s] = await store.update("students", { id: cur.id }, { tg_id: tgId, tg_username: null, last_seen: now });
    } else {
      s = await store.insert("students", {
        name: tgName.slice(0, 60), // faqat ism-familiya; telefon saqlanmaydi
        phone: null,
        pin_hash: null,
        tg_id: tgId,
        tg_username: null,
        group_id: null,
        approved: true,
        plan: "self",
        paid_until: null,
        sv: 0,
        fail_count: 0,
        lock_level: 0,
        locked_until: null,
        last_seen: now,
      });
    }
  } else {
    await store.update("students", { id: s.id }, { last_seen: now });
  }
  if (!s) return { ok: false, error: "Hisobni ochib bo'lmadi.", status: 500 };
  await startStudentSession(s);
  return { ok: true, student: publicStudent(s, null) };
}
