import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getStaff, getStudent } from "@/lib/server/auth";
import { GUEST_PREVIEW } from "@/lib/server/gate";
import { SI_LESSONS, lessonById } from "@/lib/si/course";
import LessonPlayer from "@/components/si/LessonPlayer";

type P = { params: Promise<{ lesson: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const l = lessonById((await params).lesson);
  return { title: l ? `${l.title} — SI kursi` : "SI kursi" };
}
export const dynamic = "force-dynamic";

export default async function SiLessonPage({ params }: P) {
  const id = (await params).lesson;
  const lesson = lessonById(id);
  if (!lesson) notFound();
  // mehmonga dastlabki GUEST_PREVIEW ta dars ochiq, keyingilari uchun tizimga kirish kerak
  const idx = SI_LESSONS.findIndex((l) => l.id === id);
  if (idx >= GUEST_PREVIEW) {
    const [s, staff] = await Promise.all([getStudent().catch(() => null), getStaff().catch(() => null)]);
    if (!s && !staff) redirect(`/login?next=${encodeURIComponent(`/si/${id}`)}&why=guest`);
  }
  return <LessonPlayer lesson={lesson} />;
}
