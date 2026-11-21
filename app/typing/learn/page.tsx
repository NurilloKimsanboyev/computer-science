import Link from "next/link";
import LevelsClient from "@/components/typing/LevelsClient";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Typing darslari" };

export default async function Learn() {
  await gate("/typing/learn");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/typing">Typing</Link> / Darslar</div>
      <h1>📚 Typing darslari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Darslar ketma-ket: har birida yangi tugmalar. 1 yulduz olish uchun 90% aniqlik va maqsad tezlikning 70% i kerak.</p>
      <LevelsClient />
    </div>
  );
}
