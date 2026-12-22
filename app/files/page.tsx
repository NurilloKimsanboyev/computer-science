import Link from "next/link";
import { filesLessons } from "@/lib/content/lessons/topics2";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Fayllar va jildlar bilan ishlash", description: "Fayl, jild, kengaytma, nusxalash va tartiblash — kompyuterda ishlashning asosiy ko'nikmalari.", alternates: { canonical: "/files" } };

export default function Index() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Fayllar va jildlar</div>
      <h1>Fayllar va jildlar</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Fayl, jild, formatlar, arxivlash va tartibli saqlash — animatsiyali infografikalar bilan.</p>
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
