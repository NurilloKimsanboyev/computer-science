"use client";
import { useEffect, useMemo, useState } from "react";
import type { Term } from "@/lib/content/lessons/glossary";
import { matches } from "@/lib/i18n/translit";
import { SelectField } from "@/components/ui/select-field";

export default function GlossaryView({ items, groups }: { items: Term[]; groups: string[] }) {
  const [q, setQ] = useState("");
  const [g, setG] = useState("");
  // Qidiruv oynasidan kelganda: /lugat?q=atama
  useEffect(() => {
    try {
      const v = new URLSearchParams(window.location.search).get("q");
      if (v) setQ(v);
    } catch {}
  }, []);
  const list = useMemo(
    () => items.filter((t) => (!g || t.group === g) && (!q.trim() || matches(`${t.uz} ${t.en} ${t.ru} ${(t.avoid ?? []).join(" ")}`, q))),
    [items, q, g],
  );
  return (
    <div>
      <div className="tbar cat-bar" style={{ margin: "14px 0" }}>
        <label className="cat-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish: jild, folder, папка…" aria-label="Atamalarni qidirish" />
        </label>
        <SelectField value={g} onChange={(e) => setG(e.target.value)} data-translit>
          <option value="">Barcha bo&apos;limlar</option>
          {groups.map((x) => <option key={x} value={x}>{x}</option>)}
        </SelectField>
      </div>
      <p className="small">{list.length} ta atama</p>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left" }}>
              <th style={{ padding: "8px 10px" }}>O&apos;zbekcha</th>
              <th style={{ padding: "8px 10px" }}>English</th>
              <th style={{ padding: "8px 10px" }}>Русский</th>
              <th style={{ padding: "8px 10px" }}>Izoh</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.uz + t.en} style={{ borderTop: "1px solid var(--line, rgba(127,127,127,.2))" }}>
                <td style={{ padding: "8px 10px" }}><b>{t.uz}</b></td>
                <td style={{ padding: "8px 10px" }} data-no-translit>{t.en}</td>
                <td style={{ padding: "8px 10px" }} data-no-translit>{t.ru}</td>
                <td style={{ padding: "8px 10px" }} className="small">
                  {t.avoid?.length ? <>❌ {t.avoid.map((a) => `"${a}"`).join(", ")} emas. </> : null}
                  {t.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
