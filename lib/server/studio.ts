// Fayl studiyasi: saqlash (Supabase Storage yoki lokal .data/studio), limit va buyurtma yordamchilari.
import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { getStore, Row } from "./store";
import { getStudent } from "./auth";
import { tierFor } from "./aiBudget";
import { ACTIVE_STATUSES, STUDIO_DAILY_TRIES, STUDIO_KEEP_DAYS, STUDIO_LIMITS, STUDIO_MAX_BYTES, STUDIO_MAX_REVISIONS, type PublicJob, type StudioLimit } from "@/lib/config/studio";

const BUCKET = "studio";
export const studioEnabled = () => (process.env.DOC_WORKER_SECRET?.length ?? 0) >= 24;

const sb = () => {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
};
const headers = (key: string, extra: Record<string, string> = {}) => ({
  apikey: key,
  ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
  ...extra,
});

/* ───────── Fayllar ───────── */

export const safeKey = (k: string) => /^[a-z0-9-]{8,64}\/[a-z0-9-]{1,48}\.(docx|pdf|txt|md)$/.test(k);
export const localPath = (key: string) => path.join(process.cwd(), ".data", "studio", key);

/** Lokal rejim uchun imzolangan havola (production'da Supabase'ning o'z imzosi ishlatiladi). */
const localSig = (op: string, key: string, exp: number) =>
  crypto.createHmac("sha256", process.env.SESSION_SECRET || "dev-only-secret-change-me-please").update(`${op}:${key}:${exp}`).digest("base64url");
export function checkLocalSig(op: string, key: string, exp: number, sig: string) {
  const want = localSig(op, key, exp);
  return exp > Date.now() / 1000 && sig.length === want.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}
function localUrl(op: "put" | "get", key: string, ttl: number) {
  if (process.env.VERCEL || process.env.NODE_ENV === "production") throw new Error("SUPABASE_URL o'rnatilmagan");
  const exp = Math.floor(Date.now() / 1000) + ttl;
  return `/api/studio/file?op=${op}&key=${encodeURIComponent(key)}&exp=${exp}&sig=${localSig(op, key, exp)}`;
}

let bucketReady = false;
async function ensureBucket(c: { url: string; key: string }) {
  if (bucketReady) return;
  const r = await fetch(`${c.url}/storage/v1/bucket`, {
    method: "POST",
    headers: headers(c.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false, file_size_limit: STUDIO_MAX_BYTES }),
  });
  if (r.ok || r.status === 409 || r.status === 400) bucketReady = true;
}

async function sign(pathname: string, body: unknown): Promise<any> {
  const c = sb()!;
  await ensureBucket(c);
  const r = await fetch(`${c.url}/storage/v1/${pathname}`, {
    method: "POST",
    headers: headers(c.key, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Fayl ombori xatosi (${r.status}): ${(await r.text()).slice(0, 160)}`);
  return r.json();
}

/** Faylni to'g'ridan-to'g'ri omborga PUT qilish uchun vaqtinchalik havola (Vercel orqali o'tmaydi). */
export async function uploadUrl(key: string): Promise<string> {
  if (!safeKey(key)) throw new Error("Noto'g'ri fayl nomi");
  const c = sb();
  if (!c) return localUrl("put", key, 900);
  const j = await sign(`object/upload/sign/${BUCKET}/${key}`, {});
  return `${c.url}/storage/v1${j.url}`;
}

export async function downloadUrl(key: string, name: string): Promise<string> {
  if (!safeKey(key)) throw new Error("Noto'g'ri fayl nomi");
  const c = sb();
  if (!c) return `${localUrl("get", key, 600)}&name=${encodeURIComponent(name)}`;
  const j = await sign(`object/sign/${BUCKET}/${key}`, { expiresIn: 600 });
  return `${c.url}/storage/v1${j.signedURL}&download=${encodeURIComponent(name)}`;
}

export async function removeFiles(keys: string[]) {
  const ks = keys.filter(safeKey);
  if (!ks.length) return;
  const c = sb();
  if (!c) {
    await Promise.all(ks.map((k) => fs.rm(localPath(k), { force: true })));
    return;
  }
  const r = await fetch(`${c.url}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: headers(c.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes: ks }),
  });
  if (!r.ok) throw new Error(`Fayl o'chirilmadi (${r.status})`);
}

const jobKeys = (j: Row): string[] => [...(j.files ?? []).map((f: any) => f.key), j.result?.docx, j.result?.pdf].filter(Boolean);

/** 30 kundan eski buyurtmalarning fayllarini o'chiradi (yozuvi limit hisobi uchun qoladi). */
let cleanedAt = 0;
export async function cleanupOld() {
  if (Date.now() - cleanedAt < 3600_000) return;
  cleanedAt = Date.now();
  const before = Date.now() - STUDIO_KEEP_DAYS * 86_400_000;
  const old = await getStore().list("doc_jobs", { order: "created_at", asc: true, limit: 200, eq: { purged: false } });
  for (const j of old) {
    if (Date.parse(j.created_at) > before) break;
    await removeFiles(jobKeys(j));
    await getStore().update("doc_jobs", { id: j.id }, { purged: true, status: j.status === "done" ? "expired" : j.status, result: null, files: [] });
  }
}

/* ───────── Foydalanuvchi va limit ───────── */

export async function studioUser() {
  const s = await getStudent();
  if (!s) return { error: "Fayl studiyasidan foydalanish uchun tizimga kiring.", status: 401 as const };
  if (!s.approved) return { error: "Hisobingiz hali tasdiqlanmagan yoki to'xtatilgan.", status: 403 as const };
  const tier = await tierFor(s);
  return { s, tier, limit: (await studioLimits(tier)).limit };
}

/**
 * Limitlar: koddagi standart + `settings` jadvalidagi id='studio_limits' qatori (qayta deploy kerak emas).
 * data namunasi: {"free":{"docs":3},"sub":{"docs":20},"dailyTries":10}
 */
type LimitOverrides = { dailyTries?: number } & Partial<Record<keyof typeof STUDIO_LIMITS, Partial<StudioLimit>>>;
let limitCache: { at: number; v: LimitOverrides } | null = null;
const intIn = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : undefined);

export async function studioLimits(tier: keyof typeof STUDIO_LIMITS) {
  if (!limitCache || Date.now() - limitCache.at > 30_000) {
    const row = await getStore().get("settings", { id: "studio_limits" }).catch(() => null);
    limitCache = { at: Date.now(), v: (row?.data ?? {}) as LimitOverrides };
  }
  const o = limitCache.v;
  const base = STUDIO_LIMITS[tier] ?? STUDIO_LIMITS.free;
  const t = o[tier] ?? {};
  const limit: StudioLimit = {
    docs: intIn(t.docs, 0, 10_000) ?? base.docs,
    windowDays: intIn(t.windowDays, 0, 365) ?? base.windowDays,
    pages: intIn(t.pages, 1, 100) ?? base.pages,
    chars: intIn(t.chars, 1_000, 1_000_000) ?? base.chars,
  };
  return { limit, dailyTries: intIn(o.dailyTries, 1, 1_000) ?? STUDIO_DAILY_TRIES };
}

export async function quotaFor(studentId: string, tier: keyof typeof STUDIO_LIMITS) {
  const { limit, dailyTries } = await studioLimits(tier);
  const rows = await getStore().list("doc_jobs", { eq: { student_id: studentId }, order: "created_at", asc: false, limit: 500 });
  const since = limit.windowDays ? Date.now() - limit.windowDays * 86_400_000 : 0;
  const used = rows.filter((r) => !["draft", "failed", "cancelled"].includes(r.status) && Date.parse(r.created_at) >= since).length;
  const triesToday = rows.filter((r) => r.status !== "draft" && Date.parse(r.created_at) > Date.now() - 86_400_000).length;
  const active = rows.find((r) => ACTIVE_STATUSES.includes(r.status)) ?? null;
  return { used, left: Math.max(0, limit.docs - used), triesLeft: Math.max(0, dailyTries - triesToday), active, rows };
}

/** Worker so'nggi 2 daqiqada ulanganmi */
export async function workerOnline() {
  const row = await getStore().get("settings", { id: "studio_worker" });
  return Date.now() - Number(row?.data?.at ?? 0) < 120_000;
}

export const publicJob = (j: Row): PublicJob => ({
  id: j.id,
  status: j.status,
  title: j.plan?.title || String(j.request ?? "").slice(0, 60),
  mode: j.mode,
  request: j.request,
  files: (j.files ?? []).map((f: any) => f.name),
  plan: j.plan
    ? { title: j.plan.title, note: j.plan.note ?? "", sections: (j.plan.sections ?? []).map((x: any) => ({ heading: x.heading, level: x.level, goal: x.goal ?? "" })) }
    : null,
  progress: j.progress ?? "",
  error: j.error ?? "",
  result: j.result ? { docx: !!j.result.docx, pdf: !!j.result.pdf, pages: j.result.pages ?? 0, notes: j.result.notes ?? "" } : null,
  revisionsLeft: Math.max(0, STUDIO_MAX_REVISIONS - (j.revisions ?? 0)),
  created_at: j.created_at,
});

/** Faqat egasining buyurtmasi qaytadi. */
export async function ownJob(id: string, studentId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return getStore().get("doc_jobs", { id, student_id: studentId });
}
