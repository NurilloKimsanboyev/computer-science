import { getStore } from "./store";
import { isPaid } from "@/lib/config/plans";
import type { TierId } from "@/lib/config/aiTiers";
import { tashkentDay } from "./ai";

/* =====================================================================
   AI xarajatini nazorat qilish:
   1) o'quvchi rejimi (Boshlash / Samarali / Maxsus)
   2) butun sayt bo'yicha kunlik token hisoblagichi (settings jadvalida "ai_global:KUN" yozuvi)
   3) Anthropic hisobida mablag' tugasa — 10 daqiqa so'rov yubormaslik (bekorga urinmaslik)
   ===================================================================== */

type StudentLike = { id: string; plan?: string | null; paid_until?: string | null; pro_until?: string | null };

/** O'quvchining AI rejimi */
export async function tierFor(s: StudentLike): Promise<TierId> {
  if (isPaid(s.pro_until)) return "pro"; // Maxsus tarif
  try {
    const bought = await getStore().list("purchases", { eq: { student_id: s.id }, limit: 1 });
    if (bought.length) return "pro";
  } catch {
    /* jadval bo'lmasa — e'tiborsiz */
  }
  if (isPaid(s.paid_until) || s.plan === "group") return "sub";
  return "free";
}

/** Matn uchun taxminiy token soni (o'zbek lotin matni ≈ 3 belgi = 1 token, ehtiyotkor baho) */
export const estTokens = (chars: number) => Math.ceil(chars / 3);

type G = { tok: number; tr: number; calls: number };
let mem: { day: string; v: G; at: number } | null = null;

export async function globalUsage(): Promise<G> {
  const day = tashkentDay();
  if (mem && mem.day === day && Date.now() - mem.at < 20_000) return mem.v;
  let v: G = { tok: 0, tr: 0, calls: 0 };
  try {
    const row = await getStore().get("settings", { id: `ai_global:${day}` });
    const d = (row?.data ?? {}) as Partial<G>;
    v = { tok: Number(d.tok) || 0, tr: Number(d.tr) || 0, calls: Number(d.calls) || 0 };
  } catch {
    /* */
  }
  // bir server ichida oxirgi qiymatlar kattaroq bo'lishi mumkin
  if (mem && mem.day === day) v = { tok: Math.max(v.tok, mem.v.tok), tr: Math.max(v.tr, mem.v.tr), calls: Math.max(v.calls, mem.v.calls) };
  mem = { day, v, at: Date.now() };
  return v;
}

/** Sarflangan tokenlarni umumiy hisobga qo'shadi. kind: "chat" (AI ustoz) yoki "tr" (tarjima) */
export async function addGlobal(tokens: number, kind: "chat" | "tr") {
  const day = tashkentDay();
  const cur = await globalUsage();
  const v: G = { ...cur, calls: cur.calls + 1 };
  if (kind === "chat") v.tok += tokens;
  else v.tr += tokens;
  mem = { day, v, at: Date.now() };
  try {
    await getStore().upsert("settings", { id: `ai_global:${day}`, data: v }, ["id"]);
  } catch {
    /* */
  }
}

/* --- Anthropic hisobida mablag' yo'q / kalit noto'g'ri --- */
let downUntil = 0;
let downWhy = "";
export function markDown(msg: string) {
  downUntil = Date.now() + 10 * 60_000;
  downWhy = msg;
}
export const aiDown = () => (Date.now() < downUntil ? downWhy || "down" : "");

/** Anthropic xatosi hisob/kalit muammosimi (qayta urinish foydasiz) */
export const isAccountError = (status: number, msg: string) =>
  status === 401 || status === 403 || /credit|balance|billing|insufficient|quota|api key|authentication/i.test(msg);
