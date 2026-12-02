import Link from "next/link";
import TestRunner from "@/components/typing/TestRunner";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Typing tezlik testi (WPM)", description: "Yozish tezligingizni o'lchang: daqiqasiga so'zlar (WPM) va aniqlik. O'zbek va ingliz matnlari.", alternates: { canonical: "/typing/test" } };

export default async function Page() {
  await gate("/typing/test");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/typing">Typing</Link> / Tezlik testi</div>
      <h1>⏱️ Tezlik testi</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Vaqtni, tilni va matn turini tanlang. Natija WPM, aniqlik va grafik bilan ko'rsatiladi.</p>
      <TestRunner />
    </div>
  );
}
