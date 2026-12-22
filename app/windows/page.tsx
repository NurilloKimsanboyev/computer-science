import Link from "next/link";
import { windowsLessons } from "@/lib/content/lessons/windows";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = {
  title: "Windows bilan ishlash — kompyuterni boshqarishni 0 dan o'rganing",
  description: "Ish stoli, oynalar, dastur o'rnatish, sozlamalar, foydalanuvchi hisoblari, yangilanish, Dispetcher, printer va kompyuter sekinlashganda nima qilish.",
  alternates: { canonical: "/windows" },
};

export default function WindowsIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Windows</div>
      <h1>Windows bilan ishlash</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Kompyuterni yoqishdan tortib, dastur o'rnatish, sozlamalarni o'zgartirish va sekinlashgan kompyuterni tartibga solishgacha — kundalik amallar bosqichma-bosqich.
      </p>
      <div className="grid">
        {windowsLessons.map((l) => (
          <Link key={l.slug} href={`/windows/${l.slug}`} className="card">
            <span className="emoji">{l.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{l.title}</h3>
            <p>{l.tagline}</p>
          </Link>
        ))}
      </div>
      <QuizCta id="desktop" />
    </div>
  );
}
