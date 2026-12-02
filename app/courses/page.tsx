import Link from "next/link";
import { packages } from "@/lib/packages";
import { unlockSections } from "@/lib/unlockCatalog";
import CoursePlan from "./CoursePlan";

export const metadata = { title: "Kurslar va o'quv rejalar", description: "O'quv markazlari va ustozlar uchun tayyor kurs rejalari: 24 va 36 soatlik dasturlar.", alternates: { canonical: "/courses" } };

const titles: Record<string, string> = Object.fromEntries(unlockSections.flatMap((s) => s.lessons.map((l) => [l.href, l.title])));

export default function Courses() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / Kurslar</div>
      <h1>📄 Kurslar va o'quv rejalar</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        Har bir kurs 24 soatlik (16 dars) yoki 36 soatlik (24 dars) variantda. Bir dars — 90 daqiqa, online (Zoom / Google Meet / Telegram).
        Har darsdan keyin mavzular platformada mustahkamlash uchun ochiladi: interaktiv darslar, mashqlar, quizlar va AI ustoz.
      </p>
      <div className="grid" style={{ marginBottom: 30 }}>
        {packages.map((p) => (
          <a key={p.id} href={`#${p.id}`} className="card">
            <span className="emoji">{p.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{p.title}</h3>
            <p>{p.short}</p>
            <span className="small">24 soat · 36 soat</span>
          </a>
        ))}
      </div>
      {packages.map((p) => (
        <section key={p.id} id={p.id} className="panel" style={{ marginBottom: 24, scrollMarginTop: 80 }}>
          <h2 style={{ marginTop: 0 }}>{p.emoji} {p.title}</h2>
          <p style={{ margin: "0 0 6px" }}>{p.short}</p>
          <p className="small" style={{ marginTop: 0 }}>Kim uchun: {p.audience}</p>
          <b>Kurs yakunida talaba:</b>
          <ul className="bullets" style={{ marginTop: 6 }}>
            {p.outcomes.map((o) => <li key={o}>{o}</li>)}
          </ul>
          <CoursePlan plans={{ 24: p.plans[24].map((s) => ({ ...s, names: s.lessons.map((k) => titles[k] ?? k) })), 36: p.plans[36].map((s) => ({ ...s, names: s.lessons.map((k) => titles[k] ?? k) })) }} />
        </section>
      ))}
    </div>
  );
}
