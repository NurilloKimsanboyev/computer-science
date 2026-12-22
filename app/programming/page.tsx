import Link from "next/link";
import { progLessons } from "@/lib/content/lessons/programming";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Dasturlash asoslari o'zbek tilida", description: "Dasturlashni noldan o'rganing: o'zgaruvchilar, shartlar, sikllar va funksiyalar — brauzerning o'zida kod yozib.", alternates: { canonical: "/programming" } };

export default function ProgrammingIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Dasturlash asoslari</div>
      <h1>Dasturlash asoslari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        Algoritmdan boshlab JavaScript, HTML va CSS gacha. Har bir darsda kod maydoni bor: hech narsa o'rnatmasdan, shu yerning o'zida
        kod yozib, natijani darhol ko'rasiz.
      </p>
      <div className="grid">
        {progLessons.map((l, i) => (
          <Link key={l.slug} href={`/programming/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{i + 1}. {l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
        <Link href="/programming/playground" className="card">
          <span className="emoji">🧪</span>
          <h3 style={{ marginTop: 10 }}>Erkin kod maydoni</h3>
          <p>Istalgan JavaScript yoki HTML/CSS kodini yozib sinab ko'ring.</p>
        </Link>
      </div>
      <QuizCta id="programming" />
    </div>
  );
}
