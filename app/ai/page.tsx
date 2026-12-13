import Link from "next/link";
import { aiLessons } from "@/lib/content/lessons/aiLessons";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Sun'iy intellekt (AI) va prompt yozish", description: "ChatGPT, Claude kabi AI vositalaridan samarali foydalanish: to'g'ri prompt yozish, xatolardan saqlanish.", alternates: { canonical: "/ai" } };

export default function AiIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / AI va prompt engineering</div>
      <h1>AI dan samarali foydalanish</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        Sun'iy intellekt qanday ishlashi, to'g'ri prompt yozish, o'qish va ishda AI dan foydalanish, xavfsizlik. Har darsda Prompt
        laboratoriyasi bor: promptingizni yozib, AI javobini ko'rasiz va promptingizni baholatasiz.
      </p>
      <div className="grid">
        {aiLessons.map((l, i) => (
          <Link key={l.slug} href={`/ai/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{i + 1}. {l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
        <Link href="/ai/lab" className="card">
          <span className="emoji">🧪</span>
          <h3 style={{ marginTop: 10 }}>Erkin prompt laboratoriyasi</h3>
          <p>Istalgan promptni sinab ko'ring va baholating.</p>
        </Link>
      </div>
      <QuizCta id="ai" />
    </div>
  );
}
