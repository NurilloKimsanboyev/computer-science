import { cleanLink, parseVideo } from "@/lib/content/hardware/media";
import { contentKeys } from "@/lib/content/catalog/contentTargets";

export const MAX_BODY = 8000;

/** Formadan kelgan materialni tekshiradi. Xato bo'lsa matn qaytaradi. */
export function cleanContent(b: any, partial = false): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  if (!partial || b?.key !== undefined) {
    const key = String(b?.key ?? "");
    if (!contentKeys.has(key)) return "Bo'lim yoki dars tanlanmagan.";
    out.key = key;
  }
  if (!partial || b?.kind !== undefined) {
    if (!["video", "note", "link"].includes(b?.kind)) return "Material turini tanlang.";
    out.kind = b.kind;
  }
  if (b?.title !== undefined) out.title = String(b.title).trim().slice(0, 150);
  if (b?.body !== undefined) out.body = String(b.body).replace(/\r/g, "").trim().slice(0, MAX_BODY);
  if (b?.published !== undefined) out.published = b.published !== false;
  if (b?.sort !== undefined) out.sort = Math.max(-1000, Math.min(1000, Math.round(Number(b.sort) || 0)));
  const kind = out.kind ?? b?.kind;
  if (b?.url !== undefined || (!partial && kind !== "note")) {
    if (kind === "video") {
      const v = parseVideo(b?.url);
      if (!v) return "Video havolasi tushunilmadi. YouTube, Vimeo yoki Google Drive havolasini qo'ying.";
      out.url = v.watch;
    } else if (kind === "link") {
      const u = cleanLink(b?.url);
      if (!u) return "Havola http:// yoki https:// bilan boshlanishi kerak.";
      out.url = u;
    } else out.url = "";
  }
  if (!partial) {
    if (kind === "note" && !out.body) return "Matnni yozing.";
    if (kind !== "note" && !out.title) out.title = kind === "video" ? "Video dars" : "Foydali havola";
  }
  return out;
}

/** Brauzerga yuboriladigan ko'rinish (video uchun xavfsiz embed manzil shu yerda quriladi). */
export const publicContent = (r: Record<string, any>) => {
  const v = r.kind === "video" ? parseVideo(r.url) : null;
  return {
    id: r.id as string,
    key: r.key as string,
    kind: r.kind as "video" | "note" | "link",
    title: r.title as string,
    body: r.body as string,
    url: r.url as string,
    embed: v?.embed ?? null,
    provider: v?.provider ?? null,
    author_name: r.author_name as string,
    author_id: r.author_id as string,
    published: r.published !== false,
    sort: (r.sort as number) ?? 0,
    created_at: r.created_at as string,
    updated_at: (r.updated_at as string) ?? null,
  };
};

export const byOrder = (a: Record<string, any>, b: Record<string, any>) => (a.sort ?? 0) - (b.sort ?? 0) || String(a.created_at).localeCompare(String(b.created_at));
