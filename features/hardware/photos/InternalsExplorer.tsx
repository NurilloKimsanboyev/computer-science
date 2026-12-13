"use client";
import Link from "next/link";
import { useState } from "react";
import Photo, { Credit } from "./Photo";
import { backSpots, caseSpots, explodedSlugs, type Spot } from "@/lib/content/hardware/explorer";
import { hardwareBySlug } from "@/lib/content/hardware/hardware";

type View = "case" | "parts" | "back";
const views: { id: View; label: string }[] = [
  { id: "case", label: "🖥️ Korpus ichida" },
  { id: "parts", label: "🧩 Qismlarga ajratilgan" },
  { id: "back", label: "🔌 Orqa panel (portlar)" },
];

const partSpots: Spot[] = explodedSlugs.map(({ slug, photo }) => {
  const h = hardwareBySlug(slug)!;
  return { id: slug, x: 0, y: 0, title: h.title, emoji: h.emoji, text: `${h.tagline}.`, bullets: h.specs.slice(0, 3).map((s) => `${s.k}: ${s.v}`), href: `/hardware/${slug}`, photo };
});

function Info({ s }: { s: Spot | undefined }) {
  if (!s) {
    return (
      <div className="xinfo empty">
        <div style={{ fontSize: "2.2rem" }}>👆</div>
        <p>Rasmdagi nuqta yoki qism ustiga olib boring (telefonda — bosing). Shu yerda u haqida ma'lumot chiqadi.</p>
      </div>
    );
  }
  return (
    <div className="xinfo" key={s.id}>
      <h3 style={{ marginTop: 0 }}>{s.emoji} {s.title}</h3>
      <p>{s.text}</p>
      {s.bullets && (
        <ul className="bullets">
          {s.bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
      )}
      {s.href && <Link href={s.href} className="btn pri">Batafsil o'rganish →</Link>}
    </div>
  );
}

export default function InternalsExplorer() {
  const [view, setView] = useState<View>("case");
  const [id, setId] = useState<string | null>(null);
  const spots = view === "case" ? caseSpots : view === "back" ? backSpots : partSpots;
  const active = spots.find((s) => s.id === id);
  const switchView = (v: View) => {
    setView(v);
    setId(null);
  };

  return (
    <div>
      <div className="tabs">
        {views.map((v) => (
          <button key={v.id} className={`tab${view === v.id ? " on" : ""}`} onClick={() => switchView(v.id)}>{v.label}</button>
        ))}
      </div>
      <div className="xgrid">
        <div>
          {view !== "parts" ? (
            <div className={`xstage ${view}`} onMouseLeave={() => setId(null)}>
              <Photo id={view === "case" ? "case" : "back"} fit="contain" loading="eager" />
              {spots.map((s, i) => (
                <button
                  key={s.id}
                  className={`hs${s.id === id ? " on" : ""}`}
                  style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${i * 0.18}s` }}
                  aria-label={s.title}
                  onMouseEnter={() => setId(s.id)}
                  onFocus={() => setId(s.id)}
                  onClick={() => setId(s.id)}
                >
                  <span>{i + 1}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="xparts">
              {partSpots.map((s) => (
                <button
                  key={s.id}
                  className={`xp${s.id === id ? " on" : ""}`}
                  onMouseEnter={() => setId(s.id)}
                  onFocus={() => setId(s.id)}
                  onClick={() => setId(s.id)}
                >
                  <div className="xpimg"><Photo id={s.photo!} fit="cover" /></div>
                  <b>{s.emoji} {s.title}</b>
                </button>
              ))}
            </div>
          )}
          <div className="chips">
            {spots.map((s, i) => (
              <button key={s.id} className={`chip${s.id === id ? " on" : ""}`} onMouseEnter={() => setId(s.id)} onClick={() => setId(s.id)}>
                {view !== "parts" ? `${i + 1}. ` : ""}{s.title}
              </button>
            ))}
          </div>
          <p style={{ margin: 0 }}>
            {view === "case" && <Credit id="case" />}
            {view === "back" && <Credit id="back" />}
            {view === "parts" && <small className="credit">{(active?.photo && <Credit id={active.photo} />) || "Rasm manbalari: Wikimedia Commons (qism ustiga olib borsangiz muallif ko'rinadi)"}</small>}
          </p>
        </div>
        <Info s={active} />
      </div>
    </div>
  );
}
