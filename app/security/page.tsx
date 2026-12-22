import Link from "next/link";
import { securityLessons } from "@/lib/content/lessons/topics";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Kiberxavfsizlik: parol, fishing, himoya", description: "Internetda xavfsiz bo'lish: kuchli parol, ikki bosqichli himoya, fishing va firibgarlikni tanish — oddiy tilda.", alternates: { canonical: "/security" } };

export default function SecurityIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Xavfsizlik</div>
      <h1>Kompyuter va internet xavfsizligi</h1>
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
