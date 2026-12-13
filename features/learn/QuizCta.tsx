import Link from "next/link";
import { quizById } from "@/lib/content/lessons/quiz";

export default function QuizCta({ id, extra }: { id: string; extra?: { href: string; label: string } }) {
  const q = quizById(id);
  if (!q) return null;
  return (
    <div className="panel" style={{ marginTop: 40, display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
      <div>
        <h3 style={{ margin: 0 }}>Bilimingizni sinang</h3>
        <span style={{ color: "var(--muted)" }}>
          «{q.title}» bo'yicha {q.questions.length} ta savollik quiz
        </span>
      </div>
      <div className="row">
        {extra && (
          <Link href={extra.href} className="btn">
            {extra.label}
          </Link>
        )}
        <Link href={`/quiz/${q.id}`} className="btn pri">
          Quizni boshlash →
        </Link>
      </div>
    </div>
  );
}
