import { notFound } from "next/navigation";
import LessonPage from "@/features/learn/LessonPage";
import RecoveryGuide from "@/features/recovery/RecoveryGuide";
import { FsTable, RecoveryOdds, RootsTable } from "@/features/files/FilesExtras";
import { filesLessons, filesBySlug } from "@/lib/content/lessons/topics2";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return filesLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = filesBySlug(slug);
  return { title: l ? `${l.title}` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/files/${slug}`);
  const l = filesBySlug(slug);
  if (!l) notFound();
  return (
    <LessonPage lesson={l} list={filesLessons} base="/files" baseLabel="Fayllar va jildlar" quizId="files">
      {slug === "file-system" && <FsTable />}
      {slug === "paths" && <RootsTable />}
      {slug === "deletion" && <RecoveryOdds />}
      {slug === "recovery" && <RecoveryGuide />}
    </LessonPage>
  );
}
