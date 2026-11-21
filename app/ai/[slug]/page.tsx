import { notFound } from "next/navigation";
import LessonPage from "@/components/LessonPage";
import PromptLab from "@/components/ai/PromptLab";
import { aiBySlug, aiLessons } from "@/lib/aiLessons";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = aiBySlug(slug);
  return { title: l ? `${l.title} — Kompyuter Akademiyasi` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/ai/${slug}`);
  const l = aiBySlug(slug);
  if (!l) notFound();
  return (
    <LessonPage lesson={l} list={aiLessons} base="/ai" baseLabel="AI va prompt engineering" quizId="ai" visual={null}>
      <PromptLab starter={l.lab} storeKey={l.slug} task={l.task} />
    </LessonPage>
  );
}
