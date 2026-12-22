import Link from "next/link";
import BuilderClient from "@/features/builder/BuilderClient";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Kompyuter yig'ish simulyatori (3D)", description: "Kompyuterni 3D'da noldan yig'ing: asosiy plata, protsessor, RAM, SSD, videokarta va kabellar qanday o'rnatilishi — bosqichma-bosqich demo bilan.", alternates: { canonical: "/builder" } };

export default async function BuilderPage() {
  await gate("/builder");
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Kompyuter yig'ish</div>
      <h1>Kompyuter yig'ish simulyatori (3D)</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        PC yoki noutbukni 3D'da ko'ring, qismlarga ajrating va 0 dan o'zingiz yig'ing: asosiy plata, protsessor, RAM, videokarta, SSD/HDD, kuller, kabellar va boshqalar. Har bir qism o'z joyiga qo'yiladi, xato bo'lsa tushuntirish chiqadi, oxirida kompyuterni yoqib sinaysiz.
      </p>
      <BuilderClient />
    </div>
  );
}
