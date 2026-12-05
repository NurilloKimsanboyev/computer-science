import { notFound, redirect } from "next/navigation";
import ResultView from "@/components/speaking/ResultView";
import { canSee, getExam, viewer } from "@/lib/server/speaking/exams";
import { tgEnabled } from "@/lib/server/telegram";
import { demoExam } from "@/lib/speaking/demo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Speaking — test natijasi", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // faqat lokal: namunaviy natija ko'rinishini tekshirish
  if (id === "demo" && process.env.NODE_ENV !== "production") return <ResultView initial={demoExam()} admin={false} telegramOn={false} />;
  const v = await viewer().catch(() => null);
  if (!v) redirect(`/login?next=/speaking/r/${id}`);
  const e = await getExam(id);
  if (!e || !canSee(v, e)) notFound();
  return <ResultView initial={e} admin={v.kind === "staff"} telegramOn={tgEnabled() && v.kind === "student"} />;
}
