"use client";
import Link from "next/link";
import { useState } from "react";
import { FACTS } from "@/lib/content/lessons/facts";

/** «Bilasizmi?» — kunlik fakt. Indeks serverdan keladi (Toshkent sanasi), «Yana bittasi» keyingisini ko'rsatadi. */
export default function DailyFact({ index, compact }: { index: number; compact?: boolean }) {
  const [i, setI] = useState(index);
  const [k, setK] = useState(0);
  const f = FACTS[i % FACTS.length];
  return (
    <section className={`df${compact ? " compact" : ""}`} aria-label="Kunning fakti">
      <div className="df-badge"><span aria-hidden>💡</span> Bilasizmi?</div>
      <div className="df-body" key={k}>
        <span className="df-tag">{f.tag}{i === index ? " · bugungi fakt" : ""}</span>
        <p>{f.t}</p>
      </div>
      <div className="df-act">
        <Link href={f.href} className="btn pri">{f.cta} →</Link>
        <button type="button" className="btn" onClick={() => { setI((x) => (x + 1) % FACTS.length); setK((x) => x + 1); }}>🔄 Yana bittasi</button>
      </div>
    </section>
  );
}
