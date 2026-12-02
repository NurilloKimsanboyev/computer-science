import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { catalog } from "@/lib/server/tracks";
import { desc, SITE_URL } from "@/lib/seo";
import { BRAND } from "@/lib/brand";
import { canSee, visibleKeys } from "@/lib/server/gate";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }): Promise<Metadata> {
  const { track } = await params;
  const t = (await catalog()).find((x) => x.slug === track);
  if (!t) return {};
  const d = desc(`${t.summary || t.title} — ${t.lessons.length} ta dars, ${t.access === "paid" ? "obuna bilan" : "bepul"}, o'zbek tilida.`);
  return { title: `${t.title} — online kurs`, description: d, alternates: { canonical: `/yonalish/${t.slug}` }, openGraph: { title: t.title, description: d, url: `/yonalish/${t.slug}` } };
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  const t = (await catalog()).find((x) => x.slug === track);
  if (!t) notFound();
  if (t.kind === "builtin") redirect(t.href);
  const v = await visibleKeys();
  const mods: { name: string; lessons: typeof t.lessons }[] = [];
  for (const l of t.lessons) {
    const last = mods[mods.length - 1];
    if (last && last.name === l.module) last.lessons.push(l);
    else mods.push({ name: l.module, lessons: [l] });
  }
  let n = 0;
  return (
    <div style={{ maxWidth: 900 }}>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/yonalish">Yo&apos;nalishlar</Link> / {t.title}</div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Course",
        name: t.title,
        description: t.summary || t.title,
        inLanguage: "uz",
        url: `${SITE_URL}/yonalish/${t.slug}`,
        provider: { "@type": "EducationalOrganization", name: BRAND.name, url: SITE_URL },
        isAccessibleForFree: t.access !== "paid",
        ...(t.access !== "paid" ? { offers: { "@type": "Offer", price: 0, priceCurrency: "UZS", category: "Free" } } : {}),
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: `PT${Math.max(1, t.lessons.length)}H` },
      }) }} />
      <h1>{t.emoji} {t.title}</h1>
      {t.summary && <p style={{ color: "var(--muted)" }}>{t.summary}</p>}
      <p className="small">{t.lessons.length} ta dars · {t.level}{t.author_name ? ` · by ${t.author_name}` : ""} · {t.access === "paid" ? "⭐ Obuna bilan" : "✅ Bepul"}</p>
      {t.access === "paid" && !v.all && !t.lessons.every((l) => canSee(v, l.href)) && (
        <div className="paywall">
          <div>
            <b>⭐ Bu maxsus kurs</b>
            <p>Darslari oylik obuna{t.price > 0 ? " yoki kursni alohida sotib olish" : ""} bilan ochiladi. Bir marta ochilgach, istalgan vaqtda takrorlaysiz.</p>
          </div>
          <Link href={`/subscribe?track=${t.slug}`} className="btn pri">{t.price > 0 ? `${t.price.toLocaleString("ru-RU")} so'm yoki obuna →` : "Obuna bo'lish →"}</Link>
        </div>
      )}
      {mods.map((m, i) => (
        <div key={i}>
          {m.name && <div className="trk-mod">{m.name}</div>}
          {m.lessons.map((l) => {
            n++;
            const open = canSee(v, l.href);
            return open ? (
              <Link key={l.href} href={l.href} className="trk-l"><b>{n}.</b> {l.title}</Link>
            ) : (
              <Link key={l.href} href={`/subscribe?track=${t.slug}`} className="trk-l locked" title="Obuna bilan ochiladi">🔒 <b>{n}.</b> {l.title}</Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
