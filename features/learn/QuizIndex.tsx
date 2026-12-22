"use client";
import Link from "next/link";
import { quizzes } from "@/lib/content/lessons/quiz";
import { useProgress } from "@/lib/progress/progress";

export default function QuizIndex() {
  const p = useProgress();
  const drill = p.quiz["drill"];
  return (
    <div className="grid qz-grid">
      <Link href="/quiz/drill" className="card" style={{ borderTop: "4px solid var(--c)" }}>
        <span className="emoji">⚡</span>
        <h3 style={{ marginTop: 10 }}>Shortkey mashqi</h3>
        <p>Vazifa beriladi — siz haqiqiy klaviaturada tugmalarni bosasiz.</p>
        <p style={{ marginTop: 10 }}>
          <span className="badge">{drill ? `Eng yaxshi: ${drill.best}/${drill.total}` : "14 ta mashq"}</span>
        </p>
      </Link>
      {quizzes.map((q) => {
        const r = p.quiz[q.id];
        return (
          <Link key={q.id} href={`/quiz/${q.id}`} className="card">
            <span className="emoji">{q.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{q.title}</h3>
            <p>{q.questions.length} ta savol</p>
            <p style={{ marginTop: 10 }}>
              <span className="badge">{r ? `Eng yaxshi: ${r.best}/${r.total}` : "Hali topshirilmagan"}</span>
            </p>
          </Link>
        );
      })}
    </div>
  );
}
