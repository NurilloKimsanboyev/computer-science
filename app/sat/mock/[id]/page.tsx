import Link from "next/link";
import { notFound } from "next/navigation";
import { BREAK_MIN, HARD_THRESHOLD, MODULE_SPEC, mockById } from "@/lib/sat/bank";
import { satAccess } from "@/lib/server/sat";
import ExamRunner from "@/components/sat/ExamRunner";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT sinov imtihoni — real format", robots: { index: false } };

export default async function SatMockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = mockById(id);
  if (!m) notFound();
  const a = await satAccess();
  if (!a.full)
    return (
      <div className="wrap">
        <div className="crumbs"><Link href="/sat">SAT®ga tayyorlov</Link> / {m.title}</div>
        <div className="card sat-lock">
          <span className="sat-lock-ic">🔒</span>
          <h1>{m.title}</h1>
          <p>To&apos;liq sinov imtihoni SAT obunasi bilan ochiladi. Bepul diagnostika testidan boshlashingiz mumkin.</p>
          <div className="row" style={{ gap: 8, justifyContent: "center" }}>
            <Link href="/sat/diagnostic" className="btn pri">Diagnostika (bepul)</Link>
            <Link href="/sat#obuna" className="btn">Obuna haqida</Link>
          </div>
        </div>
      </div>
    );
  return (
    <div className="wrap ex-wrap">
      <ExamRunner plan={{ mode: "full", id: m.id, title: m.title, rw: m.rw, math: m.math, rwMin: MODULE_SPEC.rw.minutes, mathMin: MODULE_SPEC.math.minutes, breakMin: BREAK_MIN, threshold: HARD_THRESHOLD }} />
    </div>
  );
}
