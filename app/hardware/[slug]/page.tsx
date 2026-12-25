import LessonVideo from "@/features/learn/LessonVideo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HardwareVisual } from "@/features/learn/visuals/HardwareVisuals";
import PhotoGallery from "@/features/hardware/photos/PhotoGallery";
import PartList from "@/features/hardware/PartList";
import Part3D from "@/features/hardware/Part3D";
import { hardware, hardwareBySlug } from "@/lib/content/hardware/hardware";
import { deepFor } from "@/lib/content/hardware/partDeep";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return hardware.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const h = hardwareBySlug(slug);
  return { title: h ? `${h.title}` : "Topilmadi" };
}

export default async function HardwarePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await gate(`/hardware/${slug}`);
  const h = hardwareBySlug(slug);
  if (!h) notFound();
  const i = hardware.findIndex((x) => x.slug === slug);
  const prev = hardware[i - 1];
  const next = hardware[i + 1];

  return (
    <div>
      <div className="crumbs">
        <Link href="/">Asosiy sahifa</Link> / <Link href="/hardware">Kompyuter qismlari</Link> / {h.title}
      </div>
      <h1>
        {h.emoji} {h.title}
      </h1>
      <p style={{ color: "var(--a)", fontWeight: 600 }}>{h.tagline}</p>

      <LessonVideo k={`/hardware/${h.slug}`} />

      <Part3D slug={h.slug} parts={h.parts.map((p) => ({ name: p.name, desc: p.desc }))} />

      <div className="cols">
        <HardwareVisual slug={h.slug} title={h.title} />
        <div className="panel">
          <h3>Bu nima?</h3>
          <p>{h.what}</p>
          <h3>Qanday ishlaydi?</h3>
          <ol className="bullets" style={{ color: "var(--text)" }}>
            {h.how.map((s, n) => (
              <li key={n}>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      <PhotoGallery slug={h.slug} />

      <h2>Qismlari — batafsil</h2>
      <p style={{ color: "var(--muted)", margin: "-4px 0 10px", fontSize: ".9rem" }}>👆 Har bir qismni bosing — tarixi, kim ixtiro qilgani, qayerda ishlab chiqarilishi, qo'llanish sohalari va kelajagi infografika bilan ochiladi.</p>
      <PartList emoji={h.emoji} items={h.parts.map((p) => ({ ...p, deep: deepFor(h.slug, p.name) }))} />

      <h2>Xususiyatlar</h2>
      <div className="specs">
        {h.specs.map((s) => (
          <div className="spec" key={s.k}>
            <small>{s.k}</small>
            <b>{s.v}</b>
          </div>
        ))}
      </div>

      <h2>Qiziqarli faktlar va maslahatlar</h2>
      {h.facts.map((f, n) => (
        <div className="note" key={n}>
          <b>📌 Bilasizmi?</b>
          {f}
        </div>
      ))}
      {h.tips.map((t, n) => (
        <div className="note warn" key={n}>
          <b>💡 Maslahat</b>
          {t}
        </div>
      ))}

      <div className="pager">
        {prev ? <Link className="btn" href={`/hardware/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link className="btn pri" href={`/hardware/${next.slug}`}>{next.title} →</Link> : <span />}
      </div>
    </div>
  );
}
