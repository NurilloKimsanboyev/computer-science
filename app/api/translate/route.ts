import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getStore } from "@/lib/server/store";
import { AI_MODEL } from "@/lib/server/ai";
import { addGlobal, aiDown, estTokens, globalUsage, isAccountError, markDown } from "@/lib/server/aiBudget";
import { getSettings } from "@/lib/server/settings";

/** Bitta IP uchun kunlik yangi (keshda yo'q) tarjima belgilari chegarasi — begona matnlar bilan suiiste'mol qilinmasin */
const IP_DAILY_CHARS = 40_000;
const ipDay = new Map<string, { day: string; chars: number }>();

/**
 * Sayt matnini UZ → RU/EN tarjima qiladi (AI). Har bir satr bir marta tarjima qilinadi:
 * natija xotirada va bazada (translations jadvali) saqlanadi.
 * Faqat saytning ochiq matnlari yuboriladi (shaxsiy ma'lumotli sahifalar brauzerda chetlab o'tiladi).
 */
export const runtime = "nodejs";

const MAX_ITEMS = 50, MAX_LEN = 1500, MAX_TOTAL = 16000;
const mem = new Map<string, string>();
const hits = new Map<string, { n: number; t: number }>();
const key = (lang: string, s: string) => lang + ":" + createHash("sha256").update(s).digest("hex").slice(0, 32);

function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; }
  h.n++;
  return h.n > 40; // daqiqasiga 40 so'rov
}

const NAMES = { ru: "Russian", en: "English" } as const;

async function aiTranslate(lang: "ru" | "en", texts: string[]): Promise<string[]> {
  const k = process.env.ANTHROPIC_API_KEY;
  if (!k) throw Object.assign(new Error("AI kaliti sozlanmagan"), { status: 503 });
  const system = `You translate an Uzbek (Latin script) educational IT website into ${NAMES[lang]}.
Input: a JSON array of strings (UI labels, headings, lesson sentences). Output: ONLY a JSON array of ${NAMES[lang]} strings, same length and order, no comments.
Rules:
- Natural, concise ${NAMES[lang]} suitable for a website; keep the meaning exactly.
- Keep unchanged: emojis, numbers, units, punctuation and arrows (→ ←), code, formulas (=SUM(A1:A5)), function names, keyboard keys (Ctrl, Alt, Enter), file names, URLs, product names (Windows, Excel, Python...).
- Correct IT terms: asosiy plata = ${lang === "ru" ? "материнская плата" : "motherboard"}; jild = ${lang === "ru" ? "папка" : "folder"}; tezkor xotira = RAM; protsessor = ${lang === "ru" ? "процессор" : "processor"}; yo'nalish (course track) = ${lang === "ru" ? "направление" : "track"}; dars = ${lang === "ru" ? "урок" : "lesson"}.
- If a string is not Uzbek (already English/Russian, a name or a code token), return it unchanged.`;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 60_000);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": k, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: AI_MODEL(), max_tokens: Math.min(8000, 300 + estTokens(JSON.stringify(texts).length) * 2), system, messages: [{ role: "user", content: JSON.stringify(texts) }] }),
      signal: ctl.signal,
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = j?.error?.message || `AI ${r.status}`;
      if (isAccountError(r.status, m)) markDown(m);
      throw Object.assign(new Error(m), { status: 502 });
    }
    void addGlobal((j?.usage?.input_tokens ?? 0) + (j?.usage?.output_tokens ?? 0), "tr");
    const text = (Array.isArray(j.content) ? j.content : []).filter((b: any) => b?.type === "text").map((b: any) => b.text).join("");
    const a = text.indexOf("["), b = text.lastIndexOf("]");
    const arr = a >= 0 && b > a ? JSON.parse(text.slice(a, b + 1)) : null;
    if (!Array.isArray(arr) || arr.length !== texts.length) throw Object.assign(new Error("AI javobi noto'g'ri"), { status: 502 });
    return arr.map((x, i) => (typeof x === "string" && x.trim() ? x : texts[i]));
  } finally {
    clearTimeout(t);
  }
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ error: "Juda ko'p so'rov" }, { status: 429 });
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON xato" }, { status: 400 }); }
  const lang = body?.lang;
  if (lang !== "ru" && lang !== "en") return NextResponse.json({ error: "lang" }, { status: 400 });
  const texts: string[] = Array.isArray(body?.texts) ? body.texts.filter((s: unknown) => typeof s === "string" && s.trim() && s.length <= MAX_LEN).slice(0, MAX_ITEMS) : [];
  if (!texts.length) return NextResponse.json({ out: {} });
  if (texts.reduce((n, s) => n + s.length, 0) > MAX_TOTAL) return NextResponse.json({ error: "Juda uzun" }, { status: 413 });

  const out: Record<string, string> = {};
  const missing: string[] = [];
  const store = getStore();
  for (const s of texts) {
    const k = key(lang, s);
    const m = mem.get(k);
    if (m !== undefined) { out[s] = m; continue; }
    try {
      const row = await store.get("translations", { k });
      if (row?.out) { mem.set(k, row.out); out[s] = row.out; continue; }
    } catch { /* jadval yo'q bo'lsa — faqat xotira keshi */ }
    missing.push(s);
  }
  if (missing.length) {
    // tarjima byudjeti: hisob ishlamasa yoki kunlik chegara tugasa — tarjimasiz (o'zbekcha) qoladi
    const st = await getSettings();
    const g = await globalUsage();
    const chars = missing.reduce((n, x) => n + x.length, 0);
    const day = new Date().toISOString().slice(0, 10);
    const q = ipDay.get(ip);
    const ipUsed = q && q.day === day ? q.chars : 0;
    if (aiDown() || g.tr + estTokens(chars) * 3 > st.ai_translate || ipUsed + chars > IP_DAILY_CHARS) return NextResponse.json({ out, limited: true });
    ipDay.set(ip, { day, chars: ipUsed + chars });
    if (ipDay.size > 5000) ipDay.clear();
    try {
      const tr = await aiTranslate(lang, missing);
      for (let i = 0; i < missing.length; i++) {
        const s = missing[i], k = key(lang, s);
        out[s] = tr[i];
        mem.set(k, tr[i]);
        try { await store.insert("translations", { k, lang, src: s.slice(0, 2000), out: tr[i] }); } catch { /* takror yoki jadval yo'q */ }
      }
    } catch (e: any) {
      return NextResponse.json({ out, error: e?.message || "AI xato" }, { status: Object.keys(out).length ? 200 : e?.status || 502 });
    }
  }
  return NextResponse.json({ out });
}
