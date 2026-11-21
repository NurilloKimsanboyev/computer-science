const TZ = "Asia/Tashkent";

export const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("ru-RU", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export const fmtShort = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("ru-RU", { timeZone: TZ, day: "2-digit", month: "2-digit" }) : "—";

/** "3 soat oldin" ko'rinishida. */
export function ago(iso?: string | null): string {
  if (!iso) return "hech qachon";
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 90) return "hozirgina";
  if (s < 3600) return `${Math.round(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.round(s / 3600)} soat oldin`;
  return `${Math.round(s / 86400)} kun oldin`;
}

export const daysSince = (iso?: string | null) => (iso ? (Date.now() - Date.parse(iso)) / 86400000 : Infinity);

export const kindLabel = (k: string) => (k === "test" ? "Test" : k === "text" ? "Matnli javob" : k === "typing" ? "Typing" : k);
export const kindEmoji = (k: string) => (k === "test" ? "📋" : k === "text" ? "✍️" : "⌨️");
