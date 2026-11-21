import Link from "next/link";
import { filesLessons } from "@/lib/topics2";
import QuizCta from "@/components/QuizCta";

export const metadata = { title: "Fayllar va papkalar — Kompyuter Akademiyasi" };

export default function Index() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / Fayllar va papkalar</div>
      <h1>📁 Fayllar va papkalar</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Fayl, papka, formatlar, arxivlash va tartibli saqlash — animatsiyali infografikalar bilan.</p>
      <div className="grid">
        {filesLessons.map((l) => (
          <Link key={l.slug} href={`/files/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
      </div>
      <QuizCta id="files" />
    </div>
  );
}
