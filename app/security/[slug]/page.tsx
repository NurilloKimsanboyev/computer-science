import { notFound } from "next/navigation";
import LessonPage from "@/components/LessonPage";
import PasswordTool from "@/components/PasswordTool";
import { securityBySlug, securityLessons } from "@/lib/topics";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return securityLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = securityBySlug(slug);
  return { title: l ? `${l.title} — Kompyuter Akademiyasi` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/security/${slug}`);
  const l = securityBySlug(slug);
  if (!l) notFound();
  return (
    <LessonPage lesson={l} list={securityLessons} base="/security" baseLabel="Xavfsizlik" quizId="security">
      {l.slug === "passwords" && <PasswordTool />}
    </LessonPage>
  );
}
