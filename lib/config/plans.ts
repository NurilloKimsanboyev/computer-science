import { cleanTiers, DEFAULT_GLOBAL_TOKENS, DEFAULT_TIERS, DEFAULT_TRANSLATE_TOKENS, type Tier, type TierId } from "./aiTiers";

/** Sozlamalar (dashboarddan o'zgartiriladi). Brauzerga ham ko'rsatiladigan qismi. */
export type Settings = {
  price: number; // bir oy narxi, so'm
  card: string; // to'lov qabul qilinadigan karta raqami
  holder: string; // karta egasi
  contact: string; // Telegram, chek yuborish uchun
  self_enabled: boolean; // mustaqil (pullik) o'qish yoqilganmi
  trial: boolean; // har bo'limning 1-darsi bepul
  ai_enabled: boolean;
  ai_daily: number; // eski maydon (Obuna rejimi savollari bilan bir xil saqlanadi)
  ai_tiers: Record<TierId, Tier>; // Boshlash / Samarali / Maxsus rejimlar limiti
  ai_global: number; // butun sayt bo'yicha kunlik token chegarasi (AI ustoz)
  ai_translate: number; // tarjima uchun kunlik token chegarasi
  min_seconds: number; // "Darsni tugatdim" uchun darsda kamida necha soniya bo'lish kerak
  owner_name: string; // administrator FIO (qo'shgan materiallari "by …" bo'lib chiqadi)
  pro_enabled: boolean; // "Maxsus" tarif sotuvda
  pro_price: number; // Maxsus tarif: bir oy narxi, so'm
  pro_schedule: string; // jonli darslar jadvali (hammaga ko'rinadi)
  pro_live_link: string; // jonli dars havolasi (Telegram guruh / Zoom) — faqat Maxsus obunachilarga
  speak_enabled: boolean; // Speaking simulyatori alohida obunasi sotuvda
  speak_plans: SpeakPlan[]; // kuniga nechta imtihon va 30 kunlik narx
  sat_enabled: boolean; // SAT®ga tayyorlov kursi alohida obunasi sotuvda
  sat_price: number; // SAT obunasi: 30 kunlik narx, so'm (administrator belgilaydi)
  check_daily: Record<TierId, number>; // dars tekshiruvidagi AI savol-javob: kuniga nechta dars (rejim bo'yicha)
};

/** Speaking simulyatorining alohida oylik obunasi: kuniga N ta imtihon (AI baholash bilan) */
export type SpeakPlan = { daily: number; price: number };
export const DEFAULT_SPEAK_PLANS: SpeakPlan[] = [
  { daily: 3, price: 25000 },
  { daily: 5, price: 35000 },
  { daily: 9, price: 49000 },
];
export const speakKind = (daily: number) => `speak${daily}`;
export const speakDailyOf = (kind: unknown) => {
  const m = /^speak(\d{1,2})$/.exec(String(kind ?? ""));
  return m ? Number(m[1]) : 0;
};

export const DEFAULT_SETTINGS: Settings = {
  price: 49000,
  card: "",
  holder: "",
  contact: "@nurillokimsanboyev_7",
  self_enabled: false,
  trial: true,
  ai_enabled: true,
  ai_daily: 30,
  ai_tiers: DEFAULT_TIERS,
  ai_global: DEFAULT_GLOBAL_TOKENS,
  ai_translate: DEFAULT_TRANSLATE_TOKENS,
  min_seconds: 60,
  owner_name: "",
  pro_enabled: true,
  pro_price: 299000,
  pro_schedule: "", // faqat administrator o'zi yozsa ko'rinadi
  pro_live_link: "",
  speak_enabled: true,
  speak_plans: DEFAULT_SPEAK_PLANS,
  // narxni administrator o'zi belgilaydi; belgilanmaguncha SAT obunasi sotuvda ko'rinmaydi
  sat_enabled: false,
  sat_price: 0,
  check_daily: { free: 3, sub: 15, pro: 40 },
};

export function cleanSettings(raw: unknown, base: Settings = DEFAULT_SETTINGS): Settings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const int = (v: unknown, d: number, lo: number, hi: number) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
  };
  const str = (v: unknown, d: string, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : d);
  return {
    price: int(r.price, base.price, 0, 100_000_000),
    card: str(r.card, base.card, 40),
    holder: str(r.holder, base.holder, 80),
    contact: str(r.contact, base.contact, 80),
    self_enabled: typeof r.self_enabled === "boolean" ? r.self_enabled : base.self_enabled,
    trial: typeof r.trial === "boolean" ? r.trial : base.trial,
    ai_enabled: typeof r.ai_enabled === "boolean" ? r.ai_enabled : base.ai_enabled,
    ai_daily: int(r.ai_daily, base.ai_daily, 0, 500),
    ai_tiers: (() => {
      const t = cleanTiers(r.ai_tiers, base.ai_tiers ?? DEFAULT_TIERS);
      // eski sozlamadagi "kuniga savollar" Obuna rejimiga ko'chiriladi
      if (!r.ai_tiers && r.ai_daily !== undefined) t.sub.msgs = int(r.ai_daily, t.sub.msgs, 0, 1000);
      return t;
    })(),
    ai_global: int(r.ai_global, base.ai_global ?? DEFAULT_GLOBAL_TOKENS, 0, 100_000_000),
    ai_translate: int(r.ai_translate, base.ai_translate ?? DEFAULT_TRANSLATE_TOKENS, 0, 50_000_000),
    min_seconds: int(r.min_seconds, base.min_seconds, 0, 3600),
    owner_name: str(r.owner_name, base.owner_name, 80),
    pro_enabled: typeof r.pro_enabled === "boolean" ? r.pro_enabled : base.pro_enabled ?? true,
    pro_price: int(r.pro_price, base.pro_price ?? 299000, 0, 100_000_000),
    pro_schedule: (() => {
      const v = str(r.pro_schedule, base.pro_schedule ?? "", 160);
      // avval avtomatik qo'yilgan namunaviy matn saqlanib qolgan bo'lsa — olib tashlanadi
      return v === "Haftasiga 2 marta, kechqurun — aniq vaqt guruhda kelishiladi" ? "" : v;
    })(),
    pro_live_link: (() => {
      const v = str(r.pro_live_link, base.pro_live_link ?? "", 300);
      return v === "" || /^https:\/\//.test(v) ? v : base.pro_live_link ?? "";
    })(),
    speak_enabled: typeof r.speak_enabled === "boolean" ? r.speak_enabled : base.speak_enabled ?? true,
    speak_plans: (() => {
      const raw = Array.isArray(r.speak_plans) ? r.speak_plans : base.speak_plans ?? DEFAULT_SPEAK_PLANS;
      const seen = new Set<number>();
      const out = raw
        .map((x: any) => ({ daily: int(x?.daily, 0, 0, 50), price: int(x?.price, 0, 0, 100_000_000) }))
        .filter((x: SpeakPlan) => x.daily > 0 && x.price > 0 && !seen.has(x.daily) && (seen.add(x.daily), true))
        .sort((a: SpeakPlan, b: SpeakPlan) => a.daily - b.daily)
        .slice(0, 6);
      return out.length ? out : DEFAULT_SPEAK_PLANS;
    })(),
    sat_enabled: typeof r.sat_enabled === "boolean" ? r.sat_enabled : base.sat_enabled ?? false,
    sat_price: int(r.sat_price, base.sat_price ?? 0, 0, 100_000_000),
    check_daily: (() => {
      const c = (r.check_daily && typeof r.check_daily === "object" ? r.check_daily : {}) as Record<string, unknown>;
      const b = base.check_daily ?? DEFAULT_SETTINGS.check_daily;
      return { free: int(c.free, b.free, 0, 500), sub: int(c.sub, b.sub, 0, 500), pro: int(c.pro, b.pro, 0, 500) };
    })(),
  };
}

export const isPaid = (paidUntil: string | null | undefined, now = Date.now()) => !!paidUntil && Date.parse(paidUntil) > now;

export const fmtSum = (n: number) => n.toLocaleString("ru-RU").replace(/,/g, " ") + " so'm";

/** Obunani uzaytirish: hali tugamagan bo'lsa oxiridan, tugagan bo'lsa bugundan boshlab. Manfiy kun — qisqartirish. */
export const extend = (paidUntil: string | null | undefined, days: number, now = Date.now()) => {
  const base = days >= 0 ? Math.max(now, paidUntil ? Date.parse(paidUntil) || 0 : 0) : paidUntil ? Date.parse(paidUntil) || now : now;
  return new Date(base + days * 86_400_000).toISOString();
};

/** "Maxsus" tarif imkoniyatlari (Obuna sahifasi va hisob-kitob uchun yagona ro'yxat) */
export const PRO_FEATURES = [
  "Haftasiga 2 marta jonli dars — o'qituvchidan real vaqtda o'rganish, savol-javob",
  "AI ustozdan kengaytirilgan foydalanish va batafsilroq javoblar",
  "Barcha kurslar, shu jumladan barcha ⭐ maxsus kurslar — chuqurlashtirilgan o'qish",
  "Speaking simulyatoridan ko'proq foydalanish: AI baho va namunaviy javoblar",
  "Shaxsiy o'quv reja va haftalik natijalar tahlili",
  "Uy vazifalarini o'qituvchi tekshiradi va izoh qoldiradi",
  "Yopiq Telegram guruh: dars yozuvlari va qo'shimcha materiallar",
];
