import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { catalog } from "@/lib/server/tracks";
import { canSee, visibleKeys } from "@/lib/server/gate";

export const dynamic = "force-dynamic";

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
      <h1>{t.emoji} {t.title}</h1>
      {t.summary && <p style={{ color: "var(--muted)" }}>{t.summary}</p>}
      <p className="small">{t.lessons.length} ta dars · {t.level}{t.author_name ? ` · by ${t.author_name}` : ""}</p>
      {mods.map((m, i) => (
        <div key={i}>
          {m.name && <div className="trk-mod">{m.name}</div>}
          {m.lessons.map((l) => {
            n++;
            const open = canSee(v, l.href);
            return open ? (
              <Link key={l.href} href={l.href} className="trk-l"><b>{n}.</b> {l.title}</Link>
            ) : (
              <div key={l.href} className="trk-l locked" title="Ustoz hali ochmagan">🔒 <b>{n}.</b> {l.title}</div>
            );
          })}
        </div>
      ))}
      {t.access === "group" && <p className="small" style={{ marginTop: 16 }}>Bu yo&apos;nalish darslari guruhlarga ustoz o&apos;tgan sari ochiladi.</p>}
    </div>
  );
}
