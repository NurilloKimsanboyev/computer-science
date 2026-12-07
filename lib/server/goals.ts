import { CATEGORY_ICON, GOALS, type GoalCard } from "@/lib/goals";
import type { CatalogTrack } from "./tracks";

const PALETTE = ["#0D9488", "#9333EA", "#CA8A04", "#4F46E5", "#E11D48"];
const DIRECT: Record<string, string> = { "/si": "Sun'iy intellekt: noldan", "/speaking": "Speaking imtihoni" };

/** Katalogdan maqsad kartalarini yig'adi: sonlar avtomatik, yo'q kurslar yashiriladi, yangi toifalar o'zi qo'shiladi */
export function goalCards(tracks: CatalogTrack[]): GoalCard[] {
  const bySlug = new Map(tracks.map((t) => [t.slug, t]));
  const covered = new Set<string>();
  const out: GoalCard[] = [];

  for (const g of GOALS) {
    const mine = tracks.filter((t) => (g.categories ?? []).includes(t.category) || (g.include ?? []).includes(t.slug));
    mine.forEach((t) => covered.add(t.slug));
    let href = "", startTitle = "";
    if (g.start.startsWith("/")) {
      href = g.start;
      startTitle = DIRECT[g.start] ?? "";
    } else {
      const t = bySlug.get(g.start) ?? mine[0];
      if (!t) continue; // boshlanish kursi yo'q — maqsad ko'rsatilmaydi
      href = t.href;
      startTitle = t.title;
    }
    out.push({
      id: g.id,
      title: g.title,
      sub: g.sub,
      icon: g.icon,
      color: g.color,
      href,
      startTitle,
      courses: mine.length,
      lessons: mine.reduce((n, t) => n + t.lessons.length, 0),
      note: g.note,
    });
  }

  // katalogda paydo bo'lgan yangi toifalar (hech qaysi maqsadga kirmagan) — alohida karta
  const rest = new Map<string, CatalogTrack[]>();
  for (const t of tracks) if (!covered.has(t.slug) && t.lessons.length) rest.set(t.category, [...(rest.get(t.category) ?? []), t]);
  let k = 0;
  for (const [cat, list] of rest) {
    const first = list[0];
    out.push({
      id: "cat:" + cat,
      title: cat,
      sub: list.slice(0, 3).map((t) => t.title).join(", "),
      icon: CATEGORY_ICON[cat] ?? "book",
      color: PALETTE[k++ % PALETTE.length],
      href: list.length > 1 ? `/yonalish?cat=${encodeURIComponent(cat)}` : first.href,
      startTitle: first.title,
      courses: list.length,
      lessons: list.reduce((n, t) => n + t.lessons.length, 0),
    });
  }
  return out;
}
