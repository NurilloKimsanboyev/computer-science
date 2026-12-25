import LessonVideo from "@/features/learn/LessonVideo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { officeApps, officeBySlug, slugToShortcutTab } from "@/lib/content/lessons/office";
import { allShortcuts } from "@/lib/content/lessons/shortcuts";
import OfficeClient from "./OfficeClient";
import QuizCta from "@/features/learn/QuizCta";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return officeApps.map((a) => ({ app: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ app: string }> }) {
  const { app } = await params;
  const a = officeBySlug(app);
  return { title: a ? `${a.title} qo'llanma` : "Topilmadi" };
}

export default async function OfficePage({ params }: { params: Promise<{ app: string }> }) {
  const { app } = await params;
  await gate(`/office/${app}`);
  const a = officeBySlug(app);
  if (!a) notFound();
  const shortcuts = allShortcuts[slugToShortcutTab[a.slug]] ?? [];

  return (
    <div>
      <div className="crumbs">
        <Link href="/">Asosiy sahifa</Link> / <Link href="/office">Office</Link> / {a.title}
      </div>
      <h1>
        {a.emoji} {a.title}
      </h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>{a.intro}</p>
      <div className="row" style={{ marginBottom: 8 }}>
        {a.uses.map((u) => (
          <span key={u} className="badge">{u}</span>
        ))}
      </div>
      <LessonVideo k={`/office/${a.slug}`} />
      <OfficeClient app={a} shortcuts={shortcuts} />
      <QuizCta id={a.slug} />
    </div>
  );
}
