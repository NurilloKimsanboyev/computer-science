import Link from "next/link";
import { internetLessons } from "@/lib/content/lessons/topics";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Internet va brauzerdan to'g'ri foydalanish", description: "Brauzer, qidiruv, elektron pochta va bulutli xizmatlardan samarali foydalanish bo'yicha amaliy darslar.", alternates: { canonical: "/internet" } };

export default function InternetIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Internet</div>
      <h1>Internet asoslari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Internet qanday ishlashi, brauzer, elektron pochta, Wi-Fi va bulutli xizmatlar — animatsiyali infografikalar bilan.
      </p>
      <div className="grid">
        {internetLessons.map((l) => (
          <Link key={l.slug} href={`/internet/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
      </div>
      <QuizCta id="internet" />
    </div>
  );
}
