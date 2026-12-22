import Link from "next/link";
import { packages, type Hours } from "@/lib/content/lessons/packages";
import { unlockSections } from "@/lib/content/catalog/unlockCatalog";
import CoursesView, { type CourseData } from "./CoursesView";

export const metadata = {
  title: "Kurslar va o'quv rejalar",
  description: "Ustoz bilan guruhda o'qiladigan kurslar: 16 mashg'ulot (24 soat) yoki 24 mashg'ulot (36 soat), har biridan keyin platformada mashq va testlar.",
  alternates: { canonical: "/courses" },
};

/** Bir mashg'ulot davomiyligi (daqiqa). Soatlar shundan hisoblanadi. */
const SESSION_MIN = 90;

const titles: Record<string, string> = Object.fromEntries(unlockSections.flatMap((s) => s.lessons.map((l) => [l.href, l.title])));

export default function Courses() {
  const data: CourseData[] = packages.map((p) => {
    const variant = (h: Hours) => {
      const plan = p.plans[h];
      const topics = new Set(plan.flatMap((s) => s.lessons));
      return {
        sessions: plan.length,
        hours: Math.round((plan.length * SESSION_MIN) / 6) / 10,
        topics: topics.size,
        practice: plan.filter((s) => /amaliyot|loyiha|himoya/i.test(s.title)).length,
        rows: plan.map((s) => ({ title: s.title, note: s.note, items: s.lessons.map((k) => ({ href: k, t: titles[k] ?? k })) })),
      };
    };
    return { id: p.id, title: p.title, emoji: p.emoji, short: p.short, audience: p.audience, outcomes: p.outcomes, v: { 24: variant(24), 36: variant(36) } };
  });

  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Kurslar</div>
      <h1>Kurslar va o&apos;quv rejalar</h1>
      <p className="crs-lead">
        Ustoz bilan guruhda o&apos;qiladigan kurslar. Har bir kurs ikki variantda: <b>16 mashg&apos;ulot (24 soat)</b> yoki{" "}
        <b>24 mashg&apos;ulot (36 soat)</b>. Bir mashg&apos;ulot — {SESSION_MIN} daqiqa, online (Zoom / Google Meet / Telegram).
        Har mashg&apos;ulotdan keyin platformada unga bog&apos;langan qisqa darslar, mashqlar, quizlar va AI ustoz ochiladi.
      </p>
      <CoursesView courses={data} sessionMin={SESSION_MIN} />
    </div>
  );
}
