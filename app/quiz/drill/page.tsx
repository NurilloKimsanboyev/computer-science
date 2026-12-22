import Link from "next/link";
import KeyDrill from "@/features/typing/KeyDrill";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Shortkey mashqi" };

export default async function Page() {
  await gate("/quiz/drill");
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / <Link href="/quiz">Quiz</Link> / Shortkey mashqi</div>
      <h1>Shortkey mashqi</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Vazifa o'qing va haqiqiy klaviaturada tugmalarni bosing. Birinchi urinishdagi to'g'ri javoblar hisoblanadi.
      </p>
      <KeyDrill />
    </div>
  );
}
