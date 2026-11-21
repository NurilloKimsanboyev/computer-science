import { notFound } from "next/navigation";
import LessonPage from "@/components/LessonPage";
import Playground from "@/components/code/Playground";
import { progBySlug, progLessons } from "@/lib/programming";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = progBySlug(slug);
  return { title: l ? `${l.title} — Kompyuter Akademiyasi` : "Topilmadi" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/programming/${slug}`);
  const l = progBySlug(slug);
  if (!l) notFound();
  return (
    <LessonPage lesson={l} list={progLessons} base="/programming" baseLabel="Dasturlash asoslari" quizId="programming" visual={null}>
      <Playground mode={l.mode} starter={l.starter} storeKey={l.slug} />
      <div className="panel task">
        <h3 style={{ marginTop: 0 }}>✍️ Mustaqil mashq</h3>
        <p style={{ margin: 0 }}>{l.task}</p>
        <p className="small" style={{ margin: "8px 0 0" }}>Kodingiz shu brauzerda avtomatik saqlanadi. Ustoz topshiriq bersa, javobni &quot;Topshiriqlar&quot; bo&apos;limiga yozing.</p>
      </div>
    </LessonPage>
  );
}
