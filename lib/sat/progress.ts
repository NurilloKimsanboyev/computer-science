// SAT progressini tozalash va birlashtirish (brauzer va server uchun umumiy)
import { emptySat, type LessonState, type MockResult, type SatProgress } from "./types";

const num = (v: unknown, lo: number, hi: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : null;
};

function cleanMock(r: any): MockResult | null {
  if (!r || typeof r !== "object" || typeof r.id !== "string") return null;
  const byDomain: Record<string, [number, number]> = {};
  if (r.byDomain && typeof r.byDomain === "object")
    for (const [k, v] of Object.entries(r.byDomain).slice(0, 12)) {
      if (!/^[a-z]{2,12}$/.test(k) || !Array.isArray(v)) continue;
      const c = num(v[0], 0, 200), t = num(v[1], 0, 200);
      if (c !== null && t !== null && c <= t) byDomain[k] = [c, t];
    }
  const kind = r.kind === "diag" ? "diag" : "full";
  return {
    id: String(r.id).slice(0, 40),
    at: typeof r.at === "string" && !Number.isNaN(Date.parse(r.at)) ? r.at : new Date().toISOString(),
    rw: num(r.rw, 200, 800) ?? 200,
    math: num(r.math, 200, 800) ?? 200,
    total: num(r.total, 400, 1600) ?? 400,
    correct: num(r.correct, 0, 200) ?? 0,
    of: num(r.of, 0, 200) ?? 0,
    byDomain,
    kind,
  };
}

/** ids — server tomonida faqat mavjud darslarni qoldirish uchun (brauzerga kurs mazmuni yuklanmasligi uchun bu yerda import qilinmaydi) */
export function cleanSat(raw: unknown, ids?: Set<string>): SatProgress {
  const r = (raw && typeof raw === "object" ? raw : {}) as any;
  const out = emptySat();
  if (r.lessons && typeof r.lessons === "object")
    for (const [id, v] of Object.entries(r.lessons)) {
      if ((ids ? !ids.has(id) : !/^[a-z]\d-\d{1,2}$/.test(id)) || !v || typeof v !== "object") continue;
      const x = v as any;
      const st: LessonState = {
        attempts: num(x.attempts, 0, 999) ?? 0,
        best: num(x.best, 0, 100) ?? 0,
        first: x.first === null || x.first === undefined ? null : num(x.first, 0, 100),
        mastered: !!x.mastered,
        remedial: !!x.remedial,
        challenge: !!x.challenge,
      };
      out.lessons[id] = st;
    }
  if (Array.isArray(r.mocks)) out.mocks = r.mocks.map(cleanMock).filter(Boolean).slice(-20) as MockResult[];
  out.diag = cleanMock(r.diag);
  out.target = num(r.target, 400, 1600);
  return out;
}

/** Ikki holatni birlashtirish: har dars bo'yicha eng yaxshi natija, imtihonlar — id bo'yicha */
export function mergeSat(a: SatProgress, b: SatProgress): SatProgress {
  const out = emptySat();
  for (const id of new Set([...Object.keys(a.lessons), ...Object.keys(b.lessons)])) {
    const x = a.lessons[id] ?? {}, y = b.lessons[id] ?? {};
    out.lessons[id] = {
      attempts: Math.max(x.attempts ?? 0, y.attempts ?? 0),
      best: Math.max(x.best ?? 0, y.best ?? 0),
      first: x.first ?? y.first ?? null,
      mastered: !!(x.mastered || y.mastered),
      remedial: !!(x.remedial || y.remedial),
      challenge: !!(x.challenge || y.challenge),
    };
  }
  const seen = new Map<string, MockResult>();
  for (const m of [...a.mocks, ...b.mocks]) seen.set(m.id, m);
  out.mocks = [...seen.values()].sort((p, q) => Date.parse(p.at) - Date.parse(q.at)).slice(-20);
  out.diag = b.diag ?? a.diag ?? null;
  out.target = b.target ?? a.target ?? null;
  return out;
}

