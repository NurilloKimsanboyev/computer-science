import Link from "next/link";
import { notFound } from "next/navigation";
import LessonRunner from "@/features/typing/LessonRunner";
import { lessonById, typingLessons } from "@/lib/content/lessons/typing";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return typingLessons.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Typing: ${lessonById(id)?.title ?? "dars"}` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await gate(`/typing/learn/${id}`);
  const l = lessonById(id);
  if (!l) notFound();
  const n = typingLessons.indexOf(l) + 1;
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / <Link href="/typing">Typing</Link> / <Link href="/typing/learn">Darslar</Link> / {n}-dars</div>
      <h1>{n}. {l.title}</h1>
      <LessonRunner id={id} />
    </div>
  );
}
