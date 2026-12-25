/**
 * Video havolasini tekshirib, xavfsiz "embed" manzilga aylantiradi.
 * Video serverga yuklanmaydi: YouTube / Vimeo / Google Drive o'zi tarqatadi.
 * Foydalanuvchi yozgan iframe kodi HECH QACHON sahifaga qo'yilmaydi — faqat shu yerda qurilgan manzil.
 */
export type Video = { provider: "youtube" | "vimeo" | "drive"; id: string; embed: string; watch: string };

export function parseVideo(raw: unknown): Video | null {
  let s = String(raw ?? "").trim();
  // <iframe src="..."> kodi tashlangan bo'lsa, ichidan manzilni olamiz
  const src = s.match(/src=["']([^"']+)["']/i);
  if (src) s = src[1];
  let u: URL;
  try {
    u = new URL(s.startsWith("http") ? s : `https://${s}`);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");
  const yt = (id: string | null | undefined) => {
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    const t = Number(u.searchParams.get("t")?.replace(/s$/, "") ?? u.searchParams.get("start") ?? 0);
    // rel=0: to'xtatganda faqat shu kanal videolari taklif qilinadi, begona videolar emas
    const start = Number.isFinite(t) && t > 0 ? `&start=${Math.floor(t)}` : "";
    return { provider: "youtube" as const, id, embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0${start}`, watch: `https://www.youtube.com/watch?v=${id}` };
  };
  if (host === "youtu.be") return yt(u.pathname.split("/")[1]);
  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    if (u.pathname === "/watch") return yt(u.searchParams.get("v"));
    const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([^/?]+)/);
    return m ? yt(m[2]) : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/(?:^|\/)(\d{6,12})(?:\/|$)/);
    return m ? { provider: "vimeo", id: m[1], embed: `https://player.vimeo.com/video/${m[1]}`, watch: `https://vimeo.com/${m[1]}` } : null;
  }
  if (host === "drive.google.com") {
    const m = u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/) ?? (u.searchParams.get("id") ? [null, u.searchParams.get("id")!] : null);
    const id = m?.[1];
    return id && /^[A-Za-z0-9_-]{10,}$/.test(id) ? { provider: "drive", id, embed: `https://drive.google.com/file/d/${id}/preview`, watch: `https://drive.google.com/file/d/${id}/view` } : null;
  }
  return null;
}

/** Oddiy havola: faqat http(s) */
export function cleanLink(raw: unknown): string | null {
  try {
    const u = new URL(String(raw ?? "").trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
