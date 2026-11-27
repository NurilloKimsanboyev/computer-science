/** Sozlamalar (dashboarddan o'zgartiriladi). Brauzerga ham ko'rsatiladigan qismi. */
export type Settings = {
  price: number; // bir oy narxi, so'm
  card: string; // to'lov qabul qilinadigan karta raqami
  holder: string; // karta egasi
  contact: string; // Telegram, chek yuborish uchun
  self_enabled: boolean; // mustaqil (pullik) o'qish yoqilganmi
  trial: boolean; // har bo'limning 1-darsi bepul
  ai_enabled: boolean;
  ai_daily: number; // talabaga kuniga nechta AI savol
  min_seconds: number; // "Darsni tugatdim" uchun darsda kamida necha soniya bo'lish kerak
  owner_name: string; // administrator FIO (qo'shgan materiallari "by …" bo'lib chiqadi)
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
  min_seconds: 60,
  owner_name: "",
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
    min_seconds: int(r.min_seconds, base.min_seconds, 0, 3600),
    owner_name: str(r.owner_name, base.owner_name, 80),
  };
}

export const isPaid = (paidUntil: string | null | undefined, now = Date.now()) => !!paidUntil && Date.parse(paidUntil) > now;

export const fmtSum = (n: number) => n.toLocaleString("ru-RU").replace(/,/g, " ") + " so'm";

/** Obunani uzaytirish: hali tugamagan bo'lsa oxiridan, tugagan bo'lsa bugundan boshlab. Manfiy kun — qisqartirish. */
export const extend = (paidUntil: string | null | undefined, days: number, now = Date.now()) => {
  const base = days >= 0 ? Math.max(now, paidUntil ? Date.parse(paidUntil) || 0 : 0) : paidUntil ? Date.parse(paidUntil) || now : now;
  return new Date(base + days * 86_400_000).toISOString();
};
