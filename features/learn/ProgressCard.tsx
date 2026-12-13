"use client";
import Link from "next/link";
import { allLessons, lessonSections } from "@/lib/content/lessons/lessons";
import { quizzes } from "@/lib/content/lessons/quiz";
import { resetProgress, useProgress } from "@/lib/progress/progress";
import { avgPct, countable, countableCount, isMastered, masteredCount } from "@/lib/progress/mastery";

export default function ProgressCard() {
  const p = useProgress();
  const hrefs = allLessons.map((l) => l.href);
  const total = countableCount(hrefs);
  const done = masteredCount(p, hrefs);
  const pct = avgPct(p, hrefs);
  const next = allLessons.find((l) => countable(l.href) && !isMastered(p, l.href));
  const quizDone = quizzes.filter((q) => p.quiz[q.id]).length;

  return (
    <div className="panel">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h3 style={{ margin: 0 }}>Sizning progressingiz</h3>
          <span style={{ color: "var(--muted)", fontSize: ".9rem" }}>
            {done} / {total} dars o'zlashtirildi · {quizDone} / {quizzes.length} quiz topshirildi
          </span>
        </div>
        <b style={{ fontSize: "1.6rem", color: "var(--a)" }}>{pct}%</b>
      </div>
      <div className="progress" style={{ margin: "12px 0" }}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
        {lessonSections.map((s) => {
          const hs = s.lessons.map((l) => l.href);
          const n = countableCount(hs);
          if (!n) return null;
          const sp = avgPct(p, hs);
          return (
            <div key={s.id} className="spec">
              <small>
                {s.emoji} {s.label}
              </small>
              <b>
                {sp}%
              </b>
              <div className="progress" style={{ margin: "6px 0 0", height: 4 }}>
                <i style={{ width: `${sp}%` }} />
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
          <span className="badge">🎉 Barcha darslar o'zlashtirildi!</span>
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
