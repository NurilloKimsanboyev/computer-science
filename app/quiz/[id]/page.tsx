import Link from "next/link";
import { notFound } from "next/navigation";
import Quiz from "@/components/Quiz";
import { quizById, quizzes } from "@/lib/quiz";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return quizzes.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = quizById(id);
  return { title: q ? `Quiz: ${q.title} — Kompyuter Akademiyasi` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await gate(`/quiz/${id}`);
  const q = quizById(id);
  if (!q) notFound();
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/quiz">Quiz</Link> / {q.title}</div>
      <h1>{q.emoji} Quiz: {q.title}</h1>
      <Quiz id={q.id} />
    </div>
  );
}
