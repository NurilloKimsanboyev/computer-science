import Link from "next/link";
import { officeApps } from "@/lib/office";

export const metadata = { title: "Word, Excel, PowerPoint — Kompyuter Akademiyasi" };

export default function OfficeIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / Office</div>
      <h1>📊 Microsoft Office qo'llanmalari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Har bir dastur uchun: interaktiv lenta (ribbon) infografikasi, bosqichma-bosqich yo'riqnomalar va shortkeylar.
      </p>
      <div className="grid">
        {officeApps.map((a) => (
          <Link key={a.slug} href={`/office/${a.slug}`} className="card" style={{ borderTop: `4px solid ${a.color}` }}>
            <span className="emoji">{a.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{a.title}</h3>
            <p>{a.tagline}</p>
            <p style={{ marginTop: 10 }}><span className="badge">{a.guides.length} ta yo'riqnoma</span></p>
          </Link>
        ))}
      </div>
    </div>
  );
}
