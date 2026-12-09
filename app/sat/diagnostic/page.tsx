import { DIAG } from "@/lib/sat/bank";
import ExamRunner from "@/components/sat/ExamRunner";

export const metadata = {
  title: "SAT diagnostika testi — darajangizni aniqlang",
  description: "12 ta Math va 12 ta Reading & Writing savoli: SAT'ga tayyorgarlik darajangizni aniqlang va o'zingizga mos rejani oling. Bepul.",
  alternates: { canonical: "/sat/diagnostic" },
};

export default function SatDiagnosticPage() {
  return (
    <div className="wrap ex-wrap">
      <ExamRunner plan={{ mode: "diag", id: "diag", title: "Diagnostika testi", rw: DIAG.rw, math: DIAG.math, rwMin: 15, mathMin: 15 }} />
    </div>
  );
}
