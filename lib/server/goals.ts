import { CATEGORY_ICON, GOALS, type GoalCard } from "@/lib/content/catalog/goals";
import { pathPos, LEARN_PATH } from "@/lib/content/catalog/learnPath";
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

/* ───────── O'rganish yo'li xaritasi: har soha bo'yicha noldan kasbiy darajagacha ───────── */
export type MapStep = { title: string; emoji: string; href: string; level: string; sub: string; lessons: number; hrefs: string[]; en?: string };
export type MapGoal = { id: string; title: string; color: string; steps: MapStep[] };

export function goalPaths(tracks: CatalogTrack[]): MapGoal[] {
  const out: MapGoal[] = [];
  for (const g of GOALS) {
    const mine = tracks
      .filter((t) => t.lessons.length && ((g.categories ?? []).includes(t.category) || (g.include ?? []).includes(t.slug)))
      .sort((a, b) => pathPos(a.slug).rank - pathPos(b.slug).rank);
    const fromTracks: MapStep[] = mine.map((t) => {
      const si = pathPos(t.slug).si;
      return {
        title: t.title,
        emoji: t.emoji,
        href: t.href,
        level: si >= 0 ? LEARN_PATH[si].short : t.level || "Qo'shimcha",
        sub: (t.summary || "").split(/(?<=[.!?])\s/)[0].slice(0, 90),
        lessons: t.lessons.length,
        hrefs: t.lessons.map((l) => l.href),
      };
    });
    const extra = (g.path ?? []).map((p) => ({ title: p.title, emoji: p.emoji, href: p.href, level: p.level, sub: p.sub, lessons: 0, hrefs: [], en: p.en, before: !!p.before }));
    const steps = [...extra.filter((x) => x.before), ...fromTracks, ...extra.filter((x) => !x.before)].map(({ before: _b, ...x }: any) => x as MapStep);
    if (steps.length >= 2) out.push({ id: g.id, title: g.title, color: g.color, steps });
  }
  return out;
}
