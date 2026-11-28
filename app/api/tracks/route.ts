import { ok, serverError } from "@/lib/server/http";
import { catalog } from "@/lib/server/tracks";

/** Ommaviy katalog (menyu va qidiruv uchun): e'lon qilingan yo'nalishlar */
export async function GET() {
  try {
    const items = (await catalog()).map((t) => ({ slug: t.slug, kind: t.kind, title: t.title, emoji: t.emoji, category: t.category, href: t.href, access: t.access, price: t.price, lessons: t.lessons.length, lesson_list: t.kind === "custom" ? t.lessons.map((l) => ({ title: l.title, href: l.href })) : [] }));
    return ok({ items });
  } catch (e) {
    return serverError(e);
  }
}
