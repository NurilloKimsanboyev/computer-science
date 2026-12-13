import { notFound } from "next/navigation";
import LessonPage from "@/features/learn/LessonPage";
import { networkLessons, networkBySlug } from "@/lib/content/lessons/topics2";
import { gate } from "@/lib/server/gate";
import { netExtraSlugs } from "@/lib/content/lessons/topics3";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return networkLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = networkBySlug(slug);
  return { title: l ? `${l.title}` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/networks/${slug}`);
  const l = networkBySlug(slug);
  if (!l) notFound();
  return <LessonPage lesson={l} list={networkLessons} base="/networks" baseLabel="Kompyuter tarmoqlari" quizId="networks" visual={netExtraSlugs.has(l.slug) ? null : undefined} />;
}
