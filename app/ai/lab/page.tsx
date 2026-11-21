import Link from "next/link";
import PromptLab from "@/components/ai/PromptLab";
import { gate } from "@/lib/server/gate";

export const metadata = { title: "Prompt laboratoriyasi — Kompyuter Akademiyasi" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await gate("/ai/lab");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/ai">AI va prompt engineering</Link> / Prompt laboratoriyasi</div>
      <h1>🧪 Erkin prompt laboratoriyasi</h1>
      <p style={{ color: "var(--muted)" }}>
        Promptni yozing → <b>▶ AI ga yuborish</b> bilan natijani ko'ring → <b>🧐 Promptimni baholash</b> bilan 5 qism (rol, vazifa, kontekst,
        format, cheklov) bo'yicha baho va yaxshilangan variantni oling.
      </p>
      <PromptLab starter={"Sen [rol]san. [Kim uchun] [nima] qilib ber. [Format va hajm]. [Cheklovlar]."} storeKey="free" />
    </div>
  );
}
