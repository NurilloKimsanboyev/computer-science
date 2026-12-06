// Moslashuvchan o'qitish dvigateli (brauzer va server uchun sof funksiyalar).
// Metodikalar: Mastery learning (Bloom, 80% chegara), retrieval practice + spaced repetition (oldingi darslardan
// takrorlash savollari), ishonch darajasi (metakognitsiya), moslashuvchan sur'at (ZPD), gamifikatsiya.
import type { Depth, LessonState, SiLesson, SiModule, SiProgress, SiQuestion } from "./types";

export const MASTER = 80; // o'zlashtirildi
export const PASS = 60; // bundan past — chuqurroq qayta o'qitish majburiy

export const emptyProgress = (): SiProgress => ({ v: 1, lessons: {}, bosses: {}, days: {}, badges: [], depth: "auto" });

/** Toshkent vaqti (UTC+5) bo'yicha sana — server bilan bir xil */
export const dayKey = (d = new Date()) => new Date(d.getTime() + 5 * 3600_000).toISOString().slice(0, 10);

/* ───────── XP: har doim darslar holatidan qayta hisoblanadi (server ham shunday qiladi — aldab bo'lmaydi) ───────── */
export function lessonXp(s: LessonState | undefined): number {
  if (!s) return 0;
  let xp = 0;
  if (s.read) xp += 10;
  if (s.best) xp += Math.round(Math.min(100, s.best) * 0.4); // to'g'ri javoblar ulushi — 40 gacha
  if (s.mastered) xp += 20;
  if (s.first != null && s.first >= MASTER) xp += 30; // birinchi urinishda o'zlashtirish
  if (s.first === 100) xp += 10;
  if (s.mastered && s.remedial) xp += 15; // qiyinchilikni yengish (growth mindset)
  if (s.challenge) xp += 40;
  return xp;
}

export function totalXp(p: SiProgress): number {
  let xp = 0;
  for (const s of Object.values(p.lessons)) xp += lessonXp(s);
  for (const v of Object.values(p.bosses)) if (v >= 70) xp += Math.round(v);
  xp += Object.values(p.days).filter((v) => v > 0).length * 5; // har bir faol kun
  return xp;
}

export const RANKS = [
  { xp: 0, name: "Yangi kashfiyotchi", icon: "🌱" },
  { xp: 150, name: "SI havaskori", icon: "🔍" },
  { xp: 400, name: "Ma'lumot ovchisi", icon: "📊" },
  { xp: 800, name: "Model murabbiyi", icon: "🧪" },
  { xp: 1400, name: "Neyron ustasi", icon: "🧠" },
  { xp: 2200, name: "SI muhandisi", icon: "🤖" },
  { xp: 3200, name: "SI professori", icon: "🎓" },
];
export function rankOf(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const next = RANKS[i + 1];
  return { ...RANKS[i], level: i + 1, next, frac: next ? (xp - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1 };
}

/* ───────── o'quvchi profili: sur'atga moslashish ───────── */
export type Pace = "tez" | "meyoriy" | "chuqur";
export const PACE_LABEL: Record<Pace, { name: string; icon: string; about: string }> = {
  tez: { name: "Tezkor", icon: "⚡", about: "Tez o'zlashtiryapsiz: qisqa tushuntirish, qiyinroq savollar va qo'shimcha sinovlar beriladi." },
  meyoriy: { name: "Me'yoriy", icon: "🚶", about: "Muvozanatli sur'at: asosiy tushuntirish, savollar va kerak bo'lsa qo'shimcha yordam." },
  chuqur: { name: "Chuqur", icon: "🔬", about: "Batafsil va bosqichma-bosqich: qo'shimcha misollar, maslahatlar (hint) va soddaroq savollardan boshlanadi." },
};

export function paceOf(p: SiProgress): Pace {
  const firsts = Object.values(p.lessons).map((s) => s.first).filter((x): x is number => x != null);
  if (firsts.length < 2) return "meyoriy";
  const recent = firsts.slice(-5);
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
  if (avg >= 85) return "tez";
  if (avg < 62) return "chuqur";
  return "meyoriy";
}

/** Tushuntirish chuqurligi: o'quvchi o'zi tanlasa — o'sha, aks holda sur'atga qarab */
export function depthOf(p: SiProgress): "short" | "normal" | "deep" {
  if (p.depth === "short") return "short";
  if (p.depth === "deep") return "deep";
  const pace = paceOf(p);
  return pace === "tez" ? "short" : pace === "chuqur" ? "deep" : "normal";
}

/* ───────── savollar ───────── */
export function shuffle<T>(a: T[]): T[] {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}

/** Variantlarni aralashtiradi (to'g'ri javob indeksi saqlanadi) */
export function mixOptions(q: SiQuestion): SiQuestion {
  const idx = shuffle(q.options.map((_, i) => i));
  return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
}

export type PlannedQ = SiQuestion & { review?: string }; // review — qaysi oldingi darsdan takrorlash

/**
 * Test rejasi:
 *  - 1-urinish: darsning asosiy savollari (sur'atga qarab soni va qiyinligi);
 *  - qayta urinish: chuqurroq o'qitishdan keyingi YANGI savollar + oldin xato qilinganlar;
 *  - har safar oldingi o'zlashtirilgan darslardan 1–2 ta takrorlash savoli (spaced repetition).
 */
export function planQuiz(lesson: SiLesson, all: SiLesson[], p: SiProgress, attempt: number, missed: string[] = []): PlannedQ[] {
  const pace = paceOf(p);
  let main: SiQuestion[];
  if (attempt === 0) {
    const n = pace === "tez" ? 5 : 6;
    const pool = pace === "chuqur" ? [...lesson.quiz].sort((a, b) => (a.level ?? 2) - (b.level ?? 2)) : pace === "tez" ? [...lesson.quiz].sort((a, b) => (b.level ?? 2) - (a.level ?? 2)) : shuffle(lesson.quiz);
    main = pace === "meyoriy" ? pool.slice(0, n) : shuffle(pool.slice(0, n));
  } else {
    const again = lesson.quiz.filter((q) => missed.includes(q.q));
    main = shuffle([...lesson.remedialQuiz, ...again]).slice(0, 6);
  }
  const idx = all.findIndex((l) => l.id === lesson.id);
  const past = all.slice(0, idx).filter((l) => p.lessons[l.id]?.mastered);
  const reviews: PlannedQ[] = shuffle(past)
    .slice(0, pace === "chuqur" ? 1 : 2)
    .map((l) => ({ ...shuffle(l.quiz)[0], review: l.title }));
  return [...main.map(mixOptions), ...reviews.map((q) => ({ ...mixOptions(q), review: q.review }))];
}

/** Modul boss-testi: jami ~10 savol, moduldagi har darsdan teng ulushda */
export function planBoss(m: SiModule): PlannedQ[] {
  const per = Math.max(2, Math.ceil(10 / m.lessons.length));
  return shuffle(m.lessons.flatMap((l) => shuffle([...l.quiz, ...l.remedialQuiz]).slice(0, per))).map(mixOptions);
}

export const verdict = (pct: number) =>
  pct >= MASTER ? { key: "master", icon: "🏆", text: "O'zlashtirildi!" } : pct >= PASS ? { key: "almost", icon: "👍", text: "Deyarli! Biroz mustahkamlaymiz" } : { key: "again", icon: "🔁", text: "Keling, boshqacha tushuntiramiz" };

/* ───────── faollik va reyting ko'rsatkichlari ───────── */
export function activeDays(p: SiProgress, within = 7, now = new Date()): number {
  let n = 0;
  for (let i = 0; i < within; i++) {
    const d = new Date(now.getTime() - i * 86400000);
    if ((p.days[dayKey(d)] ?? 0) > 0) n++;
  }
  return n;
}

export function streakOf(p: SiProgress, now = new Date()): number {
  let n = 0;
  let d = new Date(now);
  if (!(p.days[dayKey(d)] > 0)) d = new Date(d.getTime() - 86400000);
  while ((p.days[dayKey(d)] ?? 0) > 0) {
    n++;
    d = new Date(d.getTime() - 86400000);
  }
  return n;
}

export function stats(p: SiProgress) {
  const ls = Object.values(p.lessons);
  const firsts = ls.map((s) => s.first).filter((x): x is number => x != null);
  const sure = ls.reduce((a, s) => a + (s.conf?.sure ?? 0), 0);
  const sureRight = ls.reduce((a, s) => a + (s.conf?.sureRight ?? 0), 0);
  return {
    xp: totalXp(p),
    mastered: ls.filter((s) => s.mastered).length,
    firstRate: firsts.length ? Math.round(firsts.reduce((a, b) => a + b, 0) / firsts.length) : 0,
    firstMastered: firsts.filter((x) => x >= MASTER).length,
    attempted: firsts.length,
    active7: activeDays(p),
    streak: streakOf(p),
    calibration: sure >= 5 ? Math.round((sureRight / sure) * 100) : null, // "ishonchim komil" javoblarning aniqligi
  };
}

/* ───────── nishonlar ───────── */
export function badgesOf(p: SiProgress, mods: SiModule[]) {
  const st = stats(p);
  const ls = Object.values(p.lessons);
  const total = mods.reduce((n, m) => n + m.lessons.length, 0);
  return [
    { id: "first", icon: "👣", title: "Birinchi qadam", desc: "Birinchi darsni o'zlashtiring", ok: st.mastered >= 1 },
    { id: "perfect", icon: "💯", title: "Mukammal", desc: "Testda birinchi urinishda 100%", ok: ls.some((s) => s.first === 100) },
    { id: "comeback", icon: "💪", title: "Yengilmas", desc: "Qiyin mavzuni qayta o'rganib o'zlashtiring", ok: ls.some((s) => s.remedial && s.mastered) },
    { id: "fast5", icon: "⚡", title: "Tezkor aql", desc: "5 ta darsni birinchi urinishda o'zlashtiring", ok: st.firstMastered >= 5 },
    { id: "streak3", icon: "🔥", title: "Olov", desc: "3 kun ketma-ket o'qing", ok: st.streak >= 3 },
    { id: "streak7", icon: "🌟", title: "Haftalik qahramon", desc: "7 kun ketma-ket o'qing", ok: st.streak >= 7 },
    { id: "explorer", icon: "🧭", title: "Tadqiqotchi", desc: "3 ta qo'shimcha sinovni bajaring", ok: ls.filter((s) => s.challenge).length >= 3 },
    { id: "boss", icon: "👑", title: "Boss yengildi", desc: "Modul boss-testidan 70%+", ok: Object.values(p.bosses).some((v) => v >= 70) },
    { id: "honest", icon: "🎯", title: "O'zini biladi", desc: "\"Ishonchim komil\" javoblarning 85%+ to'g'ri", ok: (st.calibration ?? 0) >= 85 },
    { id: "feynman", icon: "🗣️", title: "Feynman uslubi", desc: "3 ta mavzuni o'z so'zingiz bilan tushuntiring", ok: ls.filter((s) => (s.feynman ?? "").trim().length >= 40).length >= 3 },
    { id: "half", icon: "🏔️", title: "Yarim yo'l", desc: "Kursning yarmini o'zlashtiring", ok: st.mastered >= Math.ceil(total / 2) },
    { id: "grad", icon: "🎓", title: "SI bitiruvchisi", desc: "Barcha darslarni o'zlashtiring", ok: st.mastered >= total },
  ];
}

/* ───────── serverdan kelgan ma'lumotni tozalash ───────── */
const num = (x: unknown, lo: number, hi: number) => (typeof x === "number" && Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : undefined);
export function cleanProgress(raw: unknown, validIds: Set<string>, validModules: Set<string>): SiProgress {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const out = emptyProgress();
  for (const [id, s] of Object.entries((r.lessons && typeof r.lessons === "object" ? r.lessons : {}) as Record<string, any>)) {
    if (!validIds.has(id) || !s || typeof s !== "object") continue;
    out.lessons[id] = {
      read: !!s.read,
      attempts: num(s.attempts, 0, 99),
      best: num(s.best, 0, 100),
      first: s.first == null ? null : num(s.first, 0, 100) ?? null,
      mastered: !!s.mastered && (num(s.best, 0, 100) ?? 0) >= 70,
      remedial: !!s.remedial,
      challenge: !!s.challenge,
      timeSec: num(s.timeSec, 0, 36000),
      conf: s.conf ? { sure: num(s.conf.sure, 0, 500) ?? 0, sureRight: Math.min(num(s.conf.sureRight, 0, 500) ?? 0, num(s.conf.sure, 0, 500) ?? 0) } : undefined,
      feynman: typeof s.feynman === "string" ? s.feynman.slice(0, 600) : undefined,
    };
  }
  for (const [id, v] of Object.entries((r.bosses && typeof r.bosses === "object" ? r.bosses : {}) as Record<string, any>)) if (validModules.has(id)) out.bosses[id] = num(v, 0, 100) ?? 0;
  const days = Object.entries((r.days && typeof r.days === "object" ? r.days : {}) as Record<string, any>).filter(([k]) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-120);
  for (const [k, v] of days) out.days[k] = num(v, 0, 5000) ?? 0;
  out.depth = r.depth === "short" || r.depth === "deep" ? r.depth : "auto";
  return out;
}

/** Ikki holatni birlashtiradi (qurilma + server): eng yaxshi natijalar saqlanadi */
export function mergeProgress(a: SiProgress, b: SiProgress): SiProgress {
  const out = emptyProgress();
  out.depth = b.depth !== "auto" ? b.depth : a.depth;
  for (const id of new Set([...Object.keys(a.lessons), ...Object.keys(b.lessons)])) {
    const x = a.lessons[id] ?? {}, y = b.lessons[id] ?? {};
    out.lessons[id] = {
      read: !!(x.read || y.read),
      attempts: Math.max(x.attempts ?? 0, y.attempts ?? 0),
      best: Math.max(x.best ?? 0, y.best ?? 0),
      first: x.first ?? y.first ?? null,
      mastered: !!(x.mastered || y.mastered),
      remedial: !!(x.remedial || y.remedial),
      challenge: !!(x.challenge || y.challenge),
      timeSec: Math.max(x.timeSec ?? 0, y.timeSec ?? 0),
      conf: (x.conf?.sure ?? 0) >= (y.conf?.sure ?? 0) ? x.conf : y.conf,
      feynman: (x.feynman ?? "").length >= (y.feynman ?? "").length ? x.feynman : y.feynman,
    };
  }
  for (const k of new Set([...Object.keys(a.bosses), ...Object.keys(b.bosses)])) out.bosses[k] = Math.max(a.bosses[k] ?? 0, b.bosses[k] ?? 0);
  for (const k of new Set([...Object.keys(a.days), ...Object.keys(b.days)])) out.days[k] = Math.max(a.days[k] ?? 0, b.days[k] ?? 0);
  return out;
}
