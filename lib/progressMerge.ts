// Brauzer va server ikkalasida ishlatiladi (sof funksiyalar).
export type Progress = {
  visited: string[];
  quiz: Record<string, { best: number; total: number }>;
  typing: Record<string, { stars: number; wpm: number; acc: number }>;
  scores: Record<string, number>;
  /** Faollik kunlari: "2026-12-05" → shu kungi amallar soni (streak, kunlik maqsad, faollik xaritasi) */
  days: Record<string, number>;
};

export const emptyProgress = (): Progress => ({ visited: [], quiz: {}, typing: {}, scores: {}, days: {} });
export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Mahalliy sana kaliti (YYYY-MM-DD) */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Faqat oxirgi 400 kunni saqlaymiz */
export function trimDays(days: Record<string, number>): Record<string, number> {
  const ks = Object.keys(days).filter((k) => DAY_RE.test(k)).sort().slice(-400);
  const out: Record<string, number> = {};
  for (const k of ks) out[k] = Math.min(999, Math.max(0, Math.round(days[k] || 0)));
  return out;
}

const num = (x: unknown, max = 100000) => (typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.min(max, x)) : 0);
const key = (k: string) => typeof k === "string" && k.length > 0 && k.length <= 80;

/** Tashqaridan kelgan ixtiyoriy ma'lumotni xavfsiz Progress ga aylantiradi. */
export function sanitizeProgress(d: unknown): Progress {
  const o = (d && typeof d === "object" ? d : {}) as Record<string, any>;
  const p = emptyProgress();
  if (Array.isArray(o.visited)) {
    const seen = new Set<string>();
    for (const v of o.visited) {
      if (typeof v === "string" && v.length <= 120 && seen.size < 500) seen.add(v);
    }
    p.visited = [...seen];
  }
  const entries = (r: unknown) => Object.entries(r && typeof r === "object" ? (r as Record<string, any>) : {}).filter(([k]) => key(k)).slice(0, 300);
  for (const [k, v] of entries(o.quiz)) {
    const total = Math.round(num(v?.total, 1000));
    if (total > 0) p.quiz[k] = { best: Math.min(Math.round(num(v?.best, 1000)), total), total };
  }
  for (const [k, v] of entries(o.typing)) {
    p.typing[k] = { stars: Math.round(num(v?.stars, 10)), wpm: Math.round(num(v?.wpm, 500)), acc: Math.round(num(v?.acc, 100)) };
  }
  for (const [k, v] of entries(o.scores)) p.scores[k] = Math.round(num(v, 1000000));
  const dd: Record<string, number> = {};
  for (const [k, v] of Object.entries(o.days && typeof o.days === "object" ? (o.days as Record<string, any>) : {})) if (DAY_RE.test(k)) dd[k] = num(v, 999);
  p.days = trimDays(dd);
  return p;
}

/** Ikki progressni birlashtiradi: eng yaxshi natijalar saqlanadi, hech narsa yo'qolmaydi. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const out = emptyProgress();
  out.visited = [...new Set([...a.visited, ...b.visited])];
  for (const src of [a, b]) {
    for (const [k, v] of Object.entries(src.quiz)) {
      const o = out.quiz[k];
      if (!o || v.best / v.total > o.best / o.total) out.quiz[k] = { ...v };
    }
    for (const [k, v] of Object.entries(src.typing)) {
      const o = out.typing[k];
      out.typing[k] = o ? { stars: Math.max(o.stars, v.stars), wpm: Math.max(o.wpm, v.wpm), acc: Math.max(o.acc, v.acc) } : { ...v };
    }
    for (const [k, v] of Object.entries(src.scores)) out.scores[k] = Math.max(out.scores[k] ?? 0, v);
    for (const [k, v] of Object.entries(src.days ?? {})) out.days[k] = Math.max(out.days[k] ?? 0, v);
  }
  out.days = trimDays(out.days);
  return out;
}

/** Tezlik testlaridagi eng yaxshi WPM (kalitlar: test:15, test:30, test:60 ...). */
export const bestTestWpm = (p: Progress) =>
  Object.entries(p.scores)
    .filter(([k]) => k.startsWith("test:"))
    .reduce((m, [, v]) => Math.max(m, v), 0);
