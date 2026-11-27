"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { matches, norm } from "@/lib/translit";
import { LEVELS } from "@/lib/trackKeys";

type L = { title: string; href: string; module: string };
type T = { slug: string; kind: "builtin" | "custom"; title: string; emoji: string; summary: string; category: string; level: string; access: "open" | "group"; href: string; author_name: string; lessons: L[] };

export default function CatalogView({ items, cats }: { items: T[]; cats: string[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [level, setLevel] = useState("");
  const [openOnly, setOpenOnly] = useState(false);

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
      <div className="tbar" style={{ marginBottom: 8 }}>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Qidirish: Python, Excel, xavfsizlik, маркетинг…" style={{ flex: 1, minWidth: 260, fontSize: "1rem" }} />
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">Har qanday daraja</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <label className="row" style={{ gap: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} /> Faqat hammaga ochiq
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
          <div className="grid">
            {res.filter((r) => r.t.category === c).map(({ t, hits }) => (
              <div key={t.slug} className="card" style={{ display: "flex", flexDirection: "column" }}>
                <Link href={link(t)} style={{ color: "inherit" }}>
                  <span className="emoji">{t.emoji}</span>
                  <h3 style={{ marginTop: 10 }}>{t.title}</h3>
                  {t.summary && <p>{t.summary}</p>}
                </Link>
                <span className="small">{t.lessons.length} ta dars{t.level ? ` · ${t.level}` : ""}{t.access === "open" ? " · hammaga ochiq" : ""}</span>
                {hits.length > 0 && (
                  <div style={{ marginTop: 8 }}>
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
