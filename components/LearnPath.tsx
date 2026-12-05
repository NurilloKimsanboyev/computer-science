import Link from "next/link";
import { LEARN_PATH, pathPos } from "@/lib/learnPath";

type Item = { slug: string; title: string; emoji: string; href: string; access?: string; lessons: unknown[] | number };

/** Tavsiya etilgan o'rganish yo'li: 3 bosqich, har birida oddiydan murakkabga raqamlangan yo'nalishlar */
export default function LearnPath({ items }: { items: Item[] }) {
  const stages = LEARN_PATH.map((s) => ({
    ...s,
    list: items.filter((t) => pathPos(t.slug).stage === s.stage).sort((a, b) => pathPos(a.slug).rank - pathPos(b.slug).rank),
  })).filter((s) => s.list.length);
  if (!stages.length) return null;
  let n = 0;
  return (
    <div className="lpath">
      {stages.map((s, si) => (
        <section key={s.stage} className="lpath-stage" id={`bosqich-${si + 1}`}>
          <header>
            <span className="lpath-no">{si + 1}</span>
            <div><small>{si + 1}-bosqich</small><b>{s.stage.replace(/^\d+-bosqich:\s*/, "")}</b></div>
          </header>
          <ol>
            {s.list.map((t) => {
              n++;
              const count = Array.isArray(t.lessons) ? t.lessons.length : t.lessons;
              return (
                <li key={t.slug}>
                  <Link href={t.href}>
                    <span className="lpath-step">{n}</span>
                    <span className="lpath-em" aria-hidden>{t.emoji}</span>
                    <span className="lpath-t">{t.title}<small>{count} dars{t.access === "paid" ? " · ⭐ obuna" : ""}</small></span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
