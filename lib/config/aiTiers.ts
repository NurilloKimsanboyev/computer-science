/**
 * AI ustoz uchun 3 ta rejim (brauzer va server ikkalasida ishlatiladi).
 *  - free (Boshlash): obunasiz mustaqil o'quvchi
 *  - sub  (Obuna): oylik obunasi faol yoki guruh (o'quv markazi) talabasi
 *  - pro  (Maxsus): maxsus chuqurlashtirilgan kurs sotib olgan o'quvchi
 * Har biri uchun: kunlik savollar soni, kunlik token byudjeti va bitta javob uzunligi.
 */
export type TierId = "free" | "sub" | "pro";
/** msgs — AI ustozga savollar, tokens — kunlik token byudjeti, reply — bitta javob, exams — Speaking imtihonlari (AI baholash bilan) */
export type Tier = { msgs: number; tokens: number; reply: number; exams: number };

export const TIER_IDS: TierId[] = ["free", "sub", "pro"];
export const TIER_LABEL: Record<TierId, string> = { free: "Boshlash", sub: "Samarali", pro: "Maxsus" };
export const TIER_EMOJI: Record<TierId, string> = { free: "🆓", sub: "⭐", pro: "💎" };

export const DEFAULT_TIERS: Record<TierId, Tier> = {
  free: { msgs: 5, tokens: 8_000, reply: 450, exams: 1 },
  sub: { msgs: 30, tokens: 45_000, reply: 800, exams: 3 },
  pro: { msgs: 80, tokens: 120_000, reply: 1_200, exams: 8 },
};

/** Suhbat tarixini qisqartirish chegaralari (katta so'rovlarni optimallashtirish) */
export const CTX: Record<TierId, { history: number; chars: number; msg: number; code: number }> = {
  free: { history: 6, chars: 5_000, msg: 1_500, code: 2_000 },
  sub: { history: 12, chars: 12_000, msg: 3_000, code: 4_000 },
  pro: { history: 20, chars: 20_000, msg: 4_000, code: 6_000 },
};

/** Butun sayt bo'yicha kunlik token chegaralari (hisobni himoya qilish) */
export const DEFAULT_GLOBAL_TOKENS = 1_500_000;
export const DEFAULT_TRANSLATE_TOKENS = 300_000;

export function cleanTiers(raw: unknown, base: Record<TierId, Tier>): Record<TierId, Tier> {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const int = (v: unknown, d: number, lo: number, hi: number) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
  };
  const out = {} as Record<TierId, Tier>;
  for (const id of TIER_IDS) {
    const t = r[id] ?? {};
    out[id] = {
      msgs: int(t.msgs, base[id].msgs, 0, 1000),
      tokens: int(t.tokens, base[id].tokens, 0, 5_000_000),
      reply: int(t.reply, base[id].reply, 100, 4000),
      exams: int(t.exams, base[id].exams ?? DEFAULT_TIERS[id].exams, 0, 100),
    };
  }
  return out;
}
