import Link from "next/link";

/**
 * Alohida kurslar (asosiy yo'nalishlar xaritasidan tashqari): ingliz tili, SAT va maktab o'quvchilari uchun SI kursi.
 * Avval faqat «Xizmatlar» menyusida edi — endi bosh sahifa va yo'nalishlar sahifasining o'zida ko'rinadi.
 */
const ITEMS = [
  { href: "/english", icon: "🇬🇧", t: "Ingliz tili 0 dan", d: "Grammatika, lug'at, o'yinlar va takrorlash", c: "#2563EB" },
  { href: "/sat", icon: "🎓", t: "SAT® ga tayyorlov", d: "Math va Reading & Writing — 0 dan", c: "#DC2626" },
  { href: "/si", icon: "🤖", t: "Sun'iy intellekt kursi", d: "Maktab o'quvchilari uchun, 0 dan", c: "#7C3AED" },
];

export default function SpecialCourses({ title = "Alohida kurslar", sub = "Asosiy yo'nalishlardan tashqari — til, imtihon va maktab o'quvchilari uchun", heading = "h2" }: { title?: string; sub?: string; heading?: "h2" | "h3" }) {
  const H = heading;
  return (
    <section className="spc" aria-label={title}>
      <div className="spc-head">
        <H>{title}</H>
        <p>{sub}</p>
      </div>
      <div className="spc-grid">
        {ITEMS.map((x) => (
          <Link key={x.href} href={x.href} className="spc-card" style={{ ["--spc" as string]: x.c }}>
            <span className="spc-ic" aria-hidden>{x.icon}</span>
            <span className="spc-txt">
              <b>{x.t}</b>
              <small>{x.d}</small>
            </span>
            <span className="spc-go" aria-hidden>→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
