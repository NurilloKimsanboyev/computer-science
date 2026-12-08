import { getStore, type Row } from "./store";

/**
 * Saytga kirishlar statistikasi.
 * Har bir qurilma (brauzer) uchun kuniga BITTA qator: "visits" jadvali, (day, vid) noyob.
 * IP manzil saqlanmaydi — faqat qurilma turi, OS, brauzer va Vercel bergan shahar/mamlakat.
 */

export const TZ_OFFSET_MIN = 5 * 60; // Asia/Tashkent (UTC+5, yozgi vaqt yo'q)

/** Toshkent vaqti bo'yicha sana: "2026-12-07" */
export const dayOf = (t: number = Date.now()) => new Date(t + TZ_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
/** Toshkent vaqti bo'yicha soat (0–23) */
export const hourOf = (iso: string) => new Date(Date.parse(iso) + TZ_OFFSET_MIN * 60_000).getUTCHours();

const BOT_RE = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|telegrambot|whatsapp|preview|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|axios|node-fetch|vercel-screenshot/i;
export const isBot = (ua: string) => !ua || BOT_RE.test(ua);

export function parseUA(ua: string): { device: string; os: string; browser: string } {
  const tablet = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua));
  const mobile = !tablet && /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone|Opera Mini/i.test(ua);
  const device = tablet ? "Planshet" : mobile ? "Telefon" : "Kompyuter";

  let os = "Boshqa";
  if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Boshqa";
  if (/YaBrowser/i.test(ua)) browser = "Yandex";
  else if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/i.test(ua)) browser = "Samsung";
  else if (/Telegram/i.test(ua)) browser = "Telegram";
  else if (/Instagram/i.test(ua)) browser = "Instagram";
  else if (/FBAN|FBAV/i.test(ua)) browser = "Facebook";
  else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
  else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
  else if (/Safari/i.test(ua)) browser = "Safari";
  return { device, os, browser };
}

/** Tashqi manba nomi: "google.com", "t.me" … (o'z saytimiz bo'lsa — null) */
export function refHost(ref: unknown, ownHost: string | null): string | null {
  if (typeof ref !== "string" || !ref) return null;
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "").replace(/^m\./, "");
    if (!h || (ownHost && h === ownHost.replace(/^www\./, ""))) return null;
    if (/(^|\.)google\./.test(h)) return "Google";
    if (/(^|\.)yandex\./.test(h)) return "Yandex";
    if (h === "t.me" || h.endsWith("telegram.org")) return "Telegram";
    if (/instagram\.com$/.test(h)) return "Instagram";
    if (/facebook\.com$|fb\.com$/.test(h)) return "Facebook";
    if (/youtube\.com$|youtu\.be$/.test(h)) return "YouTube";
    if (/bing\.com$/.test(h)) return "Bing";
    return h.slice(0, 60);
  } catch {
    return null;
  }
}

const clip = (x: unknown, n: number) => (typeof x === "string" && x ? x.slice(0, n) : null);
export const cleanPath = (x: unknown) => {
  if (typeof x !== "string" || !x.startsWith("/")) return null;
  const p = x.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return /^\/[\w\-./%]*$/.test(p) ? p.slice(0, 120) : null;
};

export type VisitHit = {
  vid: string;
  kind: "view" | "ping";
  path: string | null;
  ref: string | null;
  utm: string | null;
  lang: string | null;
  screen: string | null;
  isNew: boolean;
  ua: string;
  country: string | null;
  city: string | null;
  region: string | null;
  studentId: string | null;
  staff: boolean;
};

const MAX_PAGES = 40;

export async function recordVisit(h: VisitHit) {
  const store = getStore();
  const day = dayOf();
  const now = new Date().toISOString();
  const row = await store.get("visits", { day, vid: h.vid });
  if (row) {
    const patch: Row = { last_at: now };
    if (h.kind === "view") {
      patch.views = (row.views ?? 0) + 1;
      if (h.path) {
        const pages: Record<string, number> = { ...(row.pages ?? {}) };
        if (pages[h.path] || Object.keys(pages).length < MAX_PAGES) pages[h.path] = (pages[h.path] ?? 0) + 1;
        patch.pages = pages;
        patch.last_path = h.path;
      }
    }
    if (h.studentId && !row.student_id) patch.student_id = h.studentId;
    if (h.staff && !row.staff) patch.staff = true;
    await store.update("visits", { id: row.id }, patch);
    return;
  }
  if (h.kind !== "view") return; // birinchi qator faqat sahifa ochilganda yaratiladi
  const ua = parseUA(h.ua);
  const fresh: Row = {
    day,
    vid: h.vid,
    student_id: h.studentId,
    staff: h.staff,
    is_new: h.isNew,
    ...ua,
    country: clip(h.country, 4),
    city: clip(h.city, 60),
    region: clip(h.region, 20),
    lang: clip(h.lang, 12),
    screen: clip(h.screen, 12),
    ref: h.ref,
    utm: clip(h.utm, 40),
    landing: h.path,
    last_path: h.path,
    pages: h.path ? { [h.path]: 1 } : {},
    views: 1,
    first_at: now,
    last_at: now,
  };
  try {
    await store.insert("visits", fresh);
  } catch (e: any) {
    // Bir vaqtda ikki so'rov kelsa — ikkinchisi yangilash bo'ladi
    if (e?.code === "23505") {
      const again = await store.get("visits", { day, vid: h.vid });
      if (again) await store.update("visits", { id: again.id }, { last_at: now, views: (again.views ?? 0) + 1 });
    } else throw e;
  }
}

/** Bir kunning barcha qatorlari (1000 talik sahifalab) */
export async function visitsOfDay(day: string): Promise<Row[]> {
  const store = getStore();
  const out: Row[] = [];
  for (let off = 0; off < 50_000; off += 1000) {
    const part = await store.list("visits", { eq: { day }, order: "first_at", asc: true, limit: 1000, offset: off });
    out.push(...part);
    if (part.length < 1000) break;
  }
  return out;
}
