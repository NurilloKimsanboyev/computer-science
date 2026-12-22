import Link from "next/link";
import { installGuides } from "@/lib/content/lessons/install";

export const metadata = { title: "Windows o'rnatish (OS o'rnatish) bosqichma-bosqich", description: "Windows va operatsion tizimni o'zingiz o'rnatishni o'rganing: fleshka tayyorlash, BIOS, bo'limlar va drayverlar — bosqichma-bosqich.", alternates: { canonical: "/install" } };

export default function InstallIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / OS o'rnatish</div>
      <h1>Operatsion tizim o'rnatish</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Bosqichma-bosqich, har bir qadam animatsiyali infografika bilan. Boshlashdan oldin zaxira nusxa olishni unutmang.
      </p>
      <div className="grid">
        {installGuides.map((g) => (
          <Link key={g.slug} href={`/install/${g.slug}`} className="card" style={{ borderTop: `4px solid ${g.color}` }}>
            <span className="emoji">{g.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{g.title}</h3>
            <p>{g.tagline}</p>
            <p style={{ marginTop: 10 }}><span className="badge">{g.steps.length} bosqich</span></p>
          </Link>
        ))}
      </div>
    </div>
  );
}
