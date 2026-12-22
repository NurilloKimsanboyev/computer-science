import { Suspense } from "react";
import Link from "next/link";
import ShortcutsClient from "./ShortcutsClient";
import QuizCta from "@/features/learn/QuizCta";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Klaviatura shortkeylari (tezkor tugmalar)", description: "Windows, Word, Excel va brauzer uchun 170+ tezkor tugma — klaviaturada sinab ko'rib yodlang.", alternates: { canonical: "/shortcuts" } };

export default async function ShortcutsPage() {
  await gate("/shortcuts");
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Shortkeylar</div>
      <h1>Tezkor tugmalar (shortkeylar)</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Sichqonchasiz ishlash — tezlikning asosi. Har bir kombinatsiya izohi bilan berilgan. Kartani bosing — tugmalar qaysi tartibda bosilishini ko'rasiz. «Klaviaturada sinab ko'rish» rejimida haqiqiy klaviaturada bosib, o'zingizni tekshiring.
      </p>
      <Suspense fallback={null}>
        <ShortcutsClient />
      </Suspense>
      <QuizCta id="shortcuts" extra={{ href: "/quiz/drill", label: "⚡ Shortkey mashqi" }} />
    </div>
  );
}
