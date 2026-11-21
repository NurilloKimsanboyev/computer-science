/**
 * Boshqa saytdan yuborilgan (cross-site) o'zgartiruvchi so'rovlarni to'xtatadi.
 * Sof funksiya: middleware (Edge) da ham, sinovda ham ishlaydi.
 */
export function crossSiteBlocked(method: string, h: { get(name: string): string | null }): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) return false;
  const sfs = h.get("sec-fetch-site");
  if (sfs) return !(sfs === "same-origin" || sfs === "none");
  const origin = h.get("origin");
  if (origin) {
    const host = h.get("x-forwarded-host") ?? h.get("host");
    try {
      return new URL(origin).host !== host;
    } catch {
      return true;
    }
  }
  return false; // brauzersiz mijoz (cookie baribir kerak)
}
