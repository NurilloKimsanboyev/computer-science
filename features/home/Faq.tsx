"use client";
import { useId, useState } from "react";

/** Bosh sahifadagi savol-javoblar: ochilish-yopilish silliq animatsiya bilan. */
export default function Faq({ items, initial = -1 }: { items: { q: string; a: string }[]; initial?: number }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(initial >= 0 ? [initial] : []));
  const base = useId();
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <div className="uh-acc">
      {items.map((f, i) => {
        const on = open.has(i);
        const id = `${base}-${i}`;
        return (
          <div key={f.q} className={`uh-acc-it${on ? " open" : ""}`}>
            <button type="button" className="uh-acc-q" aria-expanded={on} aria-controls={id} onClick={() => toggle(i)}>
              {f.q}
            </button>
            <div className="uh-acc-a" id={id} role="region" aria-hidden={!on}>
              <div>
                <p>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
