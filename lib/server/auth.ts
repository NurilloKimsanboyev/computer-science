import crypto from "crypto";
import { cookies } from "next/headers";
import { getStore, Row } from "./store";

const PROD = process.env.NODE_ENV === "production";
const S_COOKIE = "kn_s";
const A_COOKIE = "kn_a";
const DAY = 86400;

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (!PROD) return "dev-only-secret-change-me-please";
  throw new Error("SESSION_SECRET o'rnatilmagan (kamida 16 belgi)");
}

const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");
const mac = (data: string) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

function signToken(payload: Record<string, unknown>, ttlSec: number): string {
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec }));
  return `${body}.${mac(body)}`;
}

function readToken(token?: string): Record<string, any> | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const want = mac(body);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return typeof p.exp === "number" && p.exp > Date.now() / 1000 ? p : null;
  } catch {
    return null;
  }
}

const cookieOpts = (maxAge: number) => ({ httpOnly: true, sameSite: "lax" as const, secure: PROD, path: "/", maxAge });

/* ───────── PIN ───────── */

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pin, salt, 32);
  return `s1$${salt.toString("base64")}$${h.toString("base64")}`;
}

export function checkPin(pin: string, stored: string): boolean {
  const [v, salt, hash] = String(stored).split("$");
  if (v !== "s1" || !salt || !hash) return false;
  const h = crypto.scryptSync(pin, Buffer.from(salt, "base64"), 32);
  const want = Buffer.from(hash, "base64");
  return h.length === want.length && crypto.timingSafeEqual(h, want);
}

/* ───────── Tekshiruv ───────── */

/** 998901234567 ko'rinishiga keltiradi; noto'g'ri bo'lsa null. */
export function normalizePhone(x: unknown): string | null {
  let d = String(x ?? "").replace(/\D/g, "");
  if (d.length === 9) d = "998" + d;
  return /^998\d{9}$/.test(d) ? d : null;
}

/** Kirishda 4–6 raqam qabul qilinadi (eski PIN lar uchun). */
export const validPinLogin = (x: unknown): x is string => typeof x === "string" && /^\d{4,6}$/.test(x);

/** Yangi PIN: aynan 6 raqam, oson topiladigan emas. Xato bo'lsa matn qaytaradi. */
export function pinProblem(pin: unknown, phone: string): string | null {
  if (typeof pin !== "string" || !/^\d{6}$/.test(pin)) return "PIN aynan 6 ta raqamdan iborat bo'lishi kerak.";
  if (/^(\d)\1{5}$/.test(pin)) return "PIN juda oddiy (bir xil raqamlar). Boshqasini tanlang.";
  const asc = "01234567890123456789";
  const desc = "98765432109876543210";
  if (asc.includes(pin) || desc.includes(pin)) return "PIN juda oddiy (ketma-ket raqamlar). Boshqasini tanlang.";
  if (/^(\d{2})\1\1$/.test(pin) || /^(\d{3})\1$/.test(pin)) return "PIN juda oddiy (takrorlanuvchi). Boshqasini tanlang.";
  if (phone.endsWith(pin)) return "PIN telefon raqamingizning oxiri bo'lmasin.";
  return null;
}

export const cleanName = (x: unknown): string | null => {
  const s = String(x ?? "").replace(/\s+/g, " ").trim();
  return s.length >= 2 && s.length <= 60 ? s : null;
};

/** Ketma-ket bloklanish davomiyligi (daqiqa): 10 → 30 → 90 → 270 ... eng ko'pi 24 soat. */
export const lockMinutes = (level: number) => Math.min(24 * 60, 10 * Math.pow(3, Math.max(0, level)));

/* ───────── Talaba sessiyasi ───────── */

export async function startStudentSession(student: Row) {
  (await cookies()).set(S_COOKIE, signToken({ sid: student.id, sv: student.sv ?? 0 }, 30 * DAY), cookieOpts(30 * DAY));
}
export async function endSessions() {
  (await cookies()).set(S_COOKIE, "", cookieOpts(0));
}

export type StudentRow = Row & { id: string; name: string; phone: string; group_id: string | null; approved: boolean; plan?: string; paid_until?: string | null };

export async function getStudent(): Promise<StudentRow | null> {
  const t = readToken((await cookies()).get(S_COOKIE)?.value);
  if (!t?.sid) return null;
  const s = await getStore().get("students", { id: t.sid });
  if (!s) return null;
  // PIN tiklanganda yoki talaba chiqarilganda sv oshadi, eski sessiyalar yaroqsiz bo'ladi
  if ((t.sv ?? 0) !== (s.sv ?? 0)) return null;
  const last = s.last_seen ? Date.parse(s.last_seen) : 0;
  if (Date.now() - last > 120_000) {
    s.last_seen = new Date().toISOString();
    getStore().update("students", { id: s.id }, { last_seen: s.last_seen }).catch(() => undefined);
  }
  return s as StudentRow;
}

export const publicStudent = (s: Row, group?: Row | null) => ({
  id: s.id as string,
  name: s.name as string,
  phone: s.phone as string,
  approved: s.approved === true,
  plan: (s.plan === "self" ? "self" : "group") as "self" | "group",
  paid_until: (s.paid_until as string | null) ?? null,
  pro_until: (s.pro_until as string | null) ?? null,
  group: group ? { id: group.id as string, name: group.name as string } : null,
});

/* ───────── Admin ───────── */

const sha = (x: string) => crypto.createHash("sha256").update(x).digest();
const adminPassword = () => process.env.ADMIN_PASSWORD || (PROD ? "" : "admin");
/** Parol o'zgarsa, eski admin tokenlari avtomatik bekor bo'ladi. */
const adminFingerprint = () => sha("fp:" + adminPassword()).toString("hex").slice(0, 16);

export function adminPasswordOk(pw: string): boolean {
  const real = adminPassword();
  if (!real) return false;
  return crypto.timingSafeEqual(sha(pw), sha(real));
}
export async function startAdminSession() {
  (await cookies()).set(A_COOKIE, signToken({ admin: true, pf: adminFingerprint() }, 7 * DAY), cookieOpts(7 * DAY));
}
export async function endAdminSession() {
  (await cookies()).set(A_COOKIE, "", cookieOpts(0));
}
/** Dashboardga kirgan xodim: egasi (ADMIN_PASSWORD) yoki o'qituvchi (o'z akkaunti). */
export type Staff = { role: "owner" | "teacher"; id: string; name: string };

export async function startTeacherSession(t: Row) {
  (await cookies()).set(A_COOKIE, signToken({ tid: t.id, tsv: t.sv ?? 0 }, 7 * DAY), cookieOpts(7 * DAY));
}

export async function getStaff(): Promise<Staff | null> {
  const t = readToken((await cookies()).get(A_COOKIE)?.value);
  if (!t) return null;
  if (t.admin === true) {
    if (!adminPassword() || t.pf !== adminFingerprint()) return null;
    const st = await getStore().get("settings", { id: "main" });
    const name = typeof st?.data?.owner_name === "string" && st.data.owner_name.trim() ? st.data.owner_name.trim() : "Administrator";
    return { role: "owner", id: "owner", name };
  }
  if (typeof t.tid === "string") {
    const row = await getStore().get("teachers", { id: t.tid });
    if (!row || row.active === false || (row.sv ?? 0) !== (t.tsv ?? 0)) return null;
    return { role: "teacher", id: row.id, name: row.name };
  }
  return null;
}

/** Faqat egasi (ADMIN_PASSWORD bilan kirgan). */
export async function isAdmin(): Promise<boolean> {
  const t = readToken((await cookies()).get(A_COOKIE)?.value);
  return !!adminPassword() && t?.admin === true && t.pf === adminFingerprint();
}

/* Oddiy IP bo'yicha urinishlar chegarasi (har bir server nusxasida) */
const tries = new Map<string, { n: number; until: number }>();
export function throttle(key: string, max = 8, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const t = tries.get(key);
  if (!t || t.until < now) {
    tries.set(key, { n: 1, until: now + windowMs });
    return true;
  }
  t.n++;
  return t.n <= max;
}
