import { notFound } from "next/navigation";
import LessonPage from "@/features/learn/LessonPage";
import Win3D from "@/features/windows/Win3D";
import { windowsBySlug, windowsLessons } from "@/lib/content/lessons/windows";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return windowsLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = windowsBySlug(slug);
  return { title: l ? `${l.title}` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/windows/${slug}`);
  const l = windowsBySlug(slug);
  if (!l) notFound();
  return <LessonPage lesson={l} list={windowsLessons} base="/windows" baseLabel="Windows" quizId="desktop" visual={<Win3D slug={l.slug} steps={l.how} />} />;
}
