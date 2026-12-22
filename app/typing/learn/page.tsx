import Link from "next/link";
import LevelsClient from "@/features/typing/LevelsClient";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Typing darslari: 0 dan Pro gacha",
  description: "O'n barmoq bilan ko'r-ko'rona tez yozishni bosqichma-bosqich o'rganing: rangli klaviatura, barmoq ko'rsatmalari, WPM va aniqlik statistikasi.",
  alternates: { canonical: "/typing/learn" },
};

export default async function Learn() {
  await gate("/typing/learn");
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / <Link href="/typing">Typing</Link> / Darslar</div>
      <h1>Typing darslari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Darslar ketma-ket: har birida yangi tugmalar. 1 yulduz olish uchun 90% aniqlik va maqsad tezlikning 70% i kerak.</p>
      <LevelsClient />
    </div>
  );
}
