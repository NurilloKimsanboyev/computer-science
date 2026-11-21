"use client";
import Link from "next/link";
import { allLessons, lessonSections } from "@/lib/lessons";
import { quizzes } from "@/lib/quiz";
import { resetProgress, useProgress } from "@/lib/progress";

export default function ProgressCard() {
  const p = useProgress();
  const seen = new Set(p.visited);
  const total = allLessons.length;
  const done = allLessons.filter((l) => seen.has(l.href)).length;
  const pct = Math.round((done / total) * 100);
  const next = allLessons.find((l) => !seen.has(l.href));
  const quizDone = quizzes.filter((q) => p.quiz[q.id]).length;

  return (
    <div className="panel">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h3 style={{ margin: 0 }}>📈 Sizning progressingiz</h3>
          <span style={{ color: "var(--muted)", fontSize: ".9rem" }}>
            {done} / {total} dars ko'rildi · {quizDone} / {quizzes.length} quiz topshirildi
          </span>
        </div>
        <b style={{ fontSize: "1.6rem", color: "var(--a)" }}>{pct}%</b>
      </div>
      <div className="progress" style={{ margin: "12px 0" }}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
        {lessonSections.map((s) => {
          const d = s.lessons.filter((l) => seen.has(l.href)).length;
          return (
            <div key={s.id} className="spec">
              <small>
                {s.emoji} {s.label}
              </small>
              <b>
                {d} / {s.lessons.length}
              </b>
              <div className="progress" style={{ margin: "6px 0 0", height: 4 }}>
                <i style={{ width: `${(d / s.lessons.length) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        {next ? (
          <Link href={next.href} className="btn pri">
            {done === 0 ? "Boshlash" : "Davom etish"}: {next.title} →
          </Link>
        ) : (
          <span className="badge">🎉 Barcha darslar ko'rib chiqildi!</span>
        )}
        {done > 0 && (
          <button
            className="btn"
            onClick={() => {
              if (window.confirm("Barcha progress o'chiriladi. Davom etasizmi?")) resetProgress();
            }}
          >
            Progressni tozalash
          </button>
        )}
      </div>
    </div>
  );
}
