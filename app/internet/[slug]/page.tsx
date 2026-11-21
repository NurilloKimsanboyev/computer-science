import { notFound } from "next/navigation";
import LessonPage from "@/components/LessonPage";
import { internetBySlug, internetLessons } from "@/lib/topics";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return internetLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = internetBySlug(slug);
  return { title: l ? `${l.title} — Kompyuter Akademiyasi` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/internet/${slug}`);
  const l = internetBySlug(slug);
  if (!l) notFound();
  return <LessonPage lesson={l} list={internetLessons} base="/internet" baseLabel="Internet" quizId="internet" />;
}
