import LessonVideo from "@/features/learn/LessonVideo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { biosKeys, installBySlug, installGuides } from "@/lib/content/lessons/install";
import InstallClient from "./InstallClient";
import Kbd from "@/components/shared/Kbd";
import QuizCta from "@/features/learn/QuizCta";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return installGuides.map((g) => ({ os: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ os: string }> }) {
  const { os } = await params;
  const g = installBySlug(os);
  return { title: g ? `${g.title}` : "Topilmadi" };
}

export default async function InstallPage({ params }: { params: Promise<{ os: string }> }) {
  const { os } = await params;
  await gate(`/install/${os}`);
  const g = installBySlug(os);
  if (!g) notFound();

  return (
    <div>
      <div className="crumbs">
        <Link href="/">Asosiy sahifa</Link> / <Link href="/install">OS o'rnatish</Link> / {g.title}
      </div>
      <h1>
        {g.emoji} {g.title}
      </h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>{g.intro}</p>

      <LessonVideo k={`/install/${g.slug}`} />

      <div className="cols">
        <div className="panel">
          <h3>Minimal talablar</h3>
          <div className="specs">
            {g.requirements.map((r) => (
              <div className="spec" key={r.k}>
                <small>{r.k}</small>
                <b>{r.v}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h3>Tayyorgarlik ro'yxati</h3>
          <ul className="bullets" style={{ listStyle: "none", paddingLeft: 0 }}>
            {g.prepare.map((p, i) => (
              <li key={i}>☐ {p}</li>
            ))}
          </ul>
        </div>
      </div>

      <h2>O'rnatish bosqichlari</h2>
      <InstallClient steps={g.steps} />

      <h2>BIOS va Boot menyu tugmalari</h2>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="sheet">
          <thead>
            <tr>
              <th style={{ width: "auto" }}>Brend</th>
              <th style={{ width: "auto" }}>BIOS ga kirish</th>
              <th style={{ width: "auto" }}>Boot menyu</th>
            </tr>
          </thead>
          <tbody>
            {biosKeys.map(([b, a, c]) => (
              <tr key={b}>
                <td><b>{b}</b></td>
                <td><Kbd keys={a.replace(/ \/ /g, " / ")} /></td>
                <td><Kbd keys={c} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Muammolar va yechimlar</h2>
      {g.troubleshooting.map((t) => (
        <details key={t.q} className="panel" style={{ marginBottom: 10 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>{t.q}</summary>
          <p style={{ marginTop: 10, color: "var(--muted)" }}>{t.a}</p>
        </details>
      ))}
      <QuizCta id={g.slug} />
    </div>
  );
}
