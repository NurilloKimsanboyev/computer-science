import Link from "next/link";
import { securityLessons } from "@/lib/topics";
import QuizCta from "@/components/QuizCta";

export const metadata = { title: "Xavfsizlik — Kompyuter Akademiyasi" };

export default function SecurityIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / Xavfsizlik</div>
      <h1>🔒 Kompyuter va internet xavfsizligi</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Parollar, fishing, viruslar, xavfsiz ulanish va zaxira nusxa — o'zingizni va ma'lumotlaringizni himoya qilish asoslari.
      </p>
      <div className="grid">
        {securityLessons.map((l) => (
          <Link key={l.slug} href={`/security/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
      </div>
      <QuizCta id="security" />
    </div>
  );
}
