import Link from "next/link";
import { networkLessons } from "@/lib/content/lessons/topics2";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Kompyuter tarmoqlari asoslari", description: "IP manzil, router, Wi-Fi, DNS va internet qanday ishlashi — interaktiv sxemalar bilan o'zbek tilida.", alternates: { canonical: "/networks" } };

export default function Index() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Kompyuter tarmoqlari</div>
      <h1>Kompyuter tarmoqlari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Tarmoq turlari, qurilmalari, OSI/TCP-IP, IP manzili va tarmoqni tekshirish vositalari.</p>
      <div className="grid">
        {networkLessons.map((l) => (
          <Link key={l.slug} href={`/networks/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
      </div>
      <QuizCta id="networks" />
    </div>
  );
}
