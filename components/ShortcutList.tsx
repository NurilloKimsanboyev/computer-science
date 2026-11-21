"use client";
import { useMemo, useState } from "react";
import Kbd from "./Kbd";
import type { Sc } from "@/lib/shortcuts";

export default function ShortcutList({ items, initialQuery = "" }: { items: Sc[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState("Hammasi");
  const cats = useMemo(() => ["Hammasi", ...Array.from(new Set(items.map((s) => s.cat)))], [items]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter(
      (s) =>
        (cat === "Hammasi" || s.cat === cat) &&
        (!t || `${s.keys} ${s.title} ${s.detail}`.toLowerCase().includes(t)),
    );
  }, [items, q, cat]);

  const groups = useMemo(() => {
    const m = new Map<string, Sc[]>();
    list.forEach((s) => m.set(s.cat, [...(m.get(s.cat) ?? []), s]));
    return Array.from(m.entries());
  }, [list]);

  return (
    <div>
      <input
        className="input"
        placeholder="Qidirish: masalan, nusxalash, Ctrl + C, skrinshot…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={`chip${c === cat ? " on" : ""}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".85rem" }}>{list.length} ta shortkey topildi</p>
      {groups.length === 0 && <div className="note warn">Hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring.</div>}
      {groups.map(([name, rows]) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {rows.map((s, n) => (
              <div className="sc" key={n}>
                <Kbd keys={s.keys} anim />
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
