import Link from "next/link";
import { notFound } from "next/navigation";
import { allLessons, lessonById } from "@/lib/sat/plan";
import { canOpenLesson, satAccess } from "@/lib/server/sat";
import LessonPlayer from "@/components/sat/LessonPlayer";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = lessonById(id);
  return x ? { title: `${x.lesson.title} — SAT®ga tayyorlov`, description: x.lesson.goal.replace(/\$/g, ""), alternates: { canonical: `/sat/lesson/${id}` } } : {};
}

export default async function SatLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = lessonById(id);
  if (!x) notFound();
  const a = await satAccess();
  if (!canOpenLesson(a, id)) {
    return (
      <div className="wrap sl">
        <div className="crumbs"><Link href="/sat">SAT®ga tayyorlov</Link> / {x.unit.title}</div>
        <div className="card sat-lock">
          <span className="sat-lock-ic">🔒</span>
          <h1>{x.lesson.title}</h1>
          <p>Bu dars SAT obunasi bilan ochiladi. Bepul: diagnostika testi va har bo&apos;limning dastlabki 2 ta darsi.</p>
          <div className="row" style={{ gap: 8, justifyContent: "center" }}>
            <Link href="/sat#obuna" className="btn pri">Obuna haqida</Link>
            <Link href="/sat" className="btn">Rejaga qaytish</Link>
          </div>
        </div>
      </div>
    );
  }
  // bir bo'lim ichidagi oldingi / keyingi dars
  const list = allLessons().filter((l) => l.unit.section === x.unit.section);
  const i = list.findIndex((l) => l.lesson.id === id);
  const prev = i > 0 ? { id: list[i - 1].lesson.id, title: list[i - 1].lesson.title } : null;
  const nx = i < list.length - 1 ? list[i + 1] : null;
  const next = nx ? { id: nx.lesson.id, title: nx.lesson.title, locked: !canOpenLesson(a, nx.lesson.id) } : null;
  return (
    <div className="wrap">
      <LessonPlayer lesson={x.lesson} unitTitle={x.unit.title} prev={prev} next={next} />
    </div>
  );
}
