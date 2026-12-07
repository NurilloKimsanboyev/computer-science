"use client";
import Link from "next/link";
import { trackText } from "@/lib/trackDesc";
import SectionCard from "@/components/SectionCard";
import { iconFor } from "@/lib/trackIcons";
import { useEffect, useMemo, useState } from "react";
import { matches, norm } from "@/lib/translit";
import { LEVELS } from "@/lib/trackKeys";

type L = { title: string; href: string; module: string };
type T = { slug: string; kind: "builtin" | "custom"; title: string; emoji: string; summary: string; category: string; level: string; access: "open" | "paid"; price: number; href: string; author_name: string; lessons: L[] };

export default function CatalogView({ items, cats }: { items: T[]; cats: string[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [level, setLevel] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  // bosh sahifadagi maqsad kartasidan kelinganda: /yonalish?cat=Toifa
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cat");
    if (c && cats.includes(c)) setCat(c);
  }, [cats]);

  const res = useMemo(() => {
    const out: { t: T; hits: L[] }[] = [];
    for (const t of items) {
      if (cat && t.category !== cat) continue;
      if (level && t.level !== level) continue;
      if (openOnly && t.access !== "open") continue;
      if (!norm(q)) {
        out.push({ t, hits: [] });
        continue;
      }
      const head = matches(`${t.title} ${t.summary} ${t.category}`, q);
      const hits = t.lessons.filter((l) => matches(`${l.title} ${l.module}`, q));
      if (head || hits.length) out.push({ t, hits: hits.slice(0, 5) });
    }
    return out;
  }, [items, q, cat, level, openOnly]);

  const shownCats = cats.filter((c) => res.some((r) => r.t.category === c));
  const link = (t: T) => (t.kind === "builtin" ? t.href : `/yonalish/${t.slug}`);

  return (
    <div>
      <div className="tbar cat-bar">
        <label className="cat-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish: Python, Excel, xavfsizlik, маркетинг…" aria-label="Yo'nalishlarni qidirish" />
        </label>
        <select value={level} onChange={(e) => setLevel(e.target.value)} data-translit>
          <option value="">Har qanday daraja</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <label className="row" style={{ gap: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} /> Faqat bepul
        </label>
      </div>
      <div className="cat-filter">
        <button className={`btn${cat === "" ? " pri" : ""}`} style={{ padding: "4px 12px" }} onClick={() => setCat("")}>Hammasi</button>
        {cats.map((c) => <button key={c} className={`btn${cat === c ? " pri" : ""}`} style={{ padding: "4px 12px" }} onClick={() => setCat(cat === c ? "" : c)}>{c}</button>)}
      </div>
      {res.length === 0 && (
        <div className="panel" style={{ textAlign: "center" }}>
          Hech narsa topilmadi. Boshqa so&apos;z bilan qidiring yoki <Link href="/yonalish/tanlash">qaysi yo&apos;nalish mosligini aniqlang</Link>.
        </div>
      )}
      {shownCats.map((c) => (
        <section key={c} style={{ marginBottom: 30 }}>
          <h2>{c}</h2>
          <div className="sc-grid">
            {res.filter((r) => r.t.category === c).map(({ t, hits }) => (
              <div key={t.slug} className="sc-wrap">
                <SectionCard
                  href={link(t)}
                  icon={iconFor({ slug: t.kind === "builtin" ? t.slug : undefined, href: link(t), title: t.title, category: t.category })}
                  title={t.title}
                  text={trackText(t)}
                  meta={<span key="meta">{t.lessons.length} dars{t.level ? ` · ${t.level}` : ""}</span>}
                  badge={<span key="badge" className={`tag${t.access === "paid" ? " star" : ""}`}>{t.access === "paid" ? "Obuna bilan" : "Bepul"}</span>}
                />
                {hits.length > 0 && (
                  <div className="sc-hits">
                    <div className="small">🔎 Mos darslar:</div>
                    {hits.map((l) => <Link key={l.href} href={l.href} className="small" style={{ display: "block" }}>• {l.title}</Link>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
