"use client";
import { useState } from "react";
import Part3D from "./Part3D";

/** «Kompyuter qanday tuzilgan?» — 3D sahna turini tanlash: kompyuter (standart), noutbuk, kvant kompyuter */
const OPTS = [
  { slug: "overview", label: "🖥️ Kompyuter", title: "Faylni ochganda kompyuter ichida nima bo'ladi? — 3D" },
  { slug: "overview-laptop", label: "💻 Noutbuk", title: "Noutbuk ichida nima bor va qanday ishlaydi? — 3D" },
  { slug: "overview-quantum", label: "⚛️ Kvant kompyuter", title: "Kvant kompyuter qanday ishlaydi? — 3D" },
];

export default function Overview3D() {
  const [v, setV] = useState(0);
  const o = OPTS[v];
  const head = (
    <div className="p3d-vars" role="radiogroup" aria-label="Model turi">
      {OPTS.map((x, i) => (
        <button type="button" key={x.slug} role="radio" aria-checked={i === v} className={`p3d-var${i === v ? " on" : ""}`} onClick={() => setV(i)}>{x.label}</button>
      ))}
    </div>
  );
  return <Part3D key={o.slug} slug={o.slug} title={o.title} head={head} />;
}
