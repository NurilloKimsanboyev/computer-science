import Link from "next/link";
import { gate } from "@/lib/server/gate";
import Free from "./Free";

export const metadata = { title: "Kod maydoni — Kompyuter Akademiyasi" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await gate("/programming/playground");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/programming">Dasturlash asoslari</Link> / Kod maydoni</div>
      <h1>🧪 Erkin kod maydoni</h1>
      <p style={{ color: "var(--muted)" }}>Kod shu brauzerda saqlanib qoladi. Natija xavfsiz, alohida oynachada ishlaydi.</p>
      <Free />
    </div>
  );
}
