"use client";
import Link from "next/link";
import { typingLessons } from "@/lib/content/lessons/typing";
import { useProgress } from "@/lib/progress/progress";
import { Stars } from "./Stats";

export default function LevelsClient() {
  const p = useProgress();
  const levels = Array.from(new Set(typingLessons.map((l) => l.level)));
  const nextId = typingLessons.find((l) => !p.typing[l.id] || p.typing[l.id].stars === 0)?.id;
  const stars = typingLessons.reduce((a, l) => a + (p.typing[l.id]?.stars ?? 0), 0);

  return (
    <div>
      <div className="panel" style={{ marginBottom: 16 }}>
        <b>⭐ {stars} / {typingLessons.length * 3}</b> yulduz to'plandi
        <div className="progress" style={{ margin: "8px 0 0" }}>
          <i style={{ width: `${(stars / (typingLessons.length * 3)) * 100}%` }} />
        </div>
      </div>
      {levels.map((lv) => (
        <section key={lv}>
          <h2>{lv} daraja</h2>
          <div className="grid">
            {typingLessons.filter((l) => l.level === lv).map((l) => {
              const r = p.typing[l.id];
              const n = typingLessons.indexOf(l) + 1;
              return (
                <Link key={l.id} href={`/typing/learn/${l.id}`} className="card" style={l.id === nextId ? { borderColor: "var(--a)", boxShadow: "0 0 0 3px color-mix(in srgb, var(--a) 25%, transparent)" } : undefined}>
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <span className="badge">{n}-dars</span>
                    {l.id === nextId && <span className="badge" style={{ color: "var(--c)" }}>Navbatdagi</span>}
                  </div>
                  <h3 style={{ marginTop: 10 }}>{l.title}</h3>
                  <p>{l.desc}</p>
                  <p style={{ marginTop: 10 }}>
                    <Stars n={r?.stars ?? 0} size="1.1rem" /> <span style={{ color: "var(--muted)" }}>{r ? `${r.wpm} WPM · ${r.acc}%` : `Maqsad: ${l.goal} WPM`}</span>
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
