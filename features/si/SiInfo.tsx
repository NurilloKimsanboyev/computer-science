"use client";
// SI kursi infografikasi: har bir band matni bilan ko'rinadi, ketma-ket "jonlanadi",
// SI ustoz gapirayotgan band yoritiladi (active). 6 xil ko'rinish: steps, flow, cycle, layers, compare, timeline.
import { useEffect, useRef, useState } from "react";
import type { AnimSpec } from "@/lib/content/lessons/anim";

const KIND: Record<AnimSpec["kind"], string> = {
  steps: "Bosqichlar",
  flow: "Jarayon",
  cycle: "Sikl",
  layers: "Qatlamlar",
  compare: "Taqqoslash",
  timeline: "Vaqt chizig'i",
};

export default function SiInfo({ spec, active }: { spec: AnimSpec; active?: number | null }) {
  const { kind, items } = spec;
  const n = items.length;
  const box = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [auto, setAuto] = useState(0); // avtomatik yurish
  const [pick, setPick] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || pick != null || active != null) return;
    if (auto >= n - 1 && kind !== "cycle") return;
    const t = setTimeout(() => setAuto((a) => (a + 1) % n), 2600);
    return () => clearTimeout(t);
  }, [seen, auto, pick, active, n, kind]);

  const act = active ?? pick ?? auto;
  const st = (i: number) => (i === act ? " on" : i < act ? " past" : "");
  const sel = (i: number) => setPick(i);
  const cur = items[act];

  return (
    <figure ref={box} className={`si-ig k-${kind}${seen ? " seen" : ""}`}>
      <figcaption className="si-ig-h">
        <span className="si-ig-kind">◆ {KIND[kind]}</span>
        {spec.title && <b>{spec.title}</b>}
      </figcaption>

      {(kind === "steps" || kind === "flow") && (
        <div className="si-ig-flow">
          {items.map((it, i) => (
            <div key={i} className="si-ig-cell" style={{ ["--i" as string]: i }}>
              <button className={`si-ig-card${st(i)}`} onClick={() => sel(i)}>
                <span className="si-ig-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="si-ig-ic">{it.icon}</span>
                <b>{it.label}</b>
                {it.text && <small>{it.text}</small>}
              </button>
              {i < n - 1 && (
                <span className={`si-ig-arrow${i < act ? " lit" : ""}`} aria-hidden>
                  <svg viewBox="0 0 40 16"><path d="M2 8 H34" /><path d="M28 2 L36 8 L28 14" /></svg>
                  {kind === "flow" && i === act && <i />}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {kind === "cycle" && (
        <div className="si-ig-cyc">
          <div className="si-ig-wheel">
            <svg viewBox="0 0 220 220" aria-hidden>
              {items.map((_, i) => {
                const a0 = (i / n) * 2 * Math.PI - Math.PI / 2 + 0.06, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2 - 0.06;
                const r = 92;
                const p = `M ${110 + r * Math.cos(a0)} ${110 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${110 + r * Math.cos(a1)} ${110 + r * Math.sin(a1)}`;
                return <path key={i} d={p} className={`si-ig-arc${st(i)}`} style={{ ["--h" as string]: (i * 360) / n }} />;
              })}
              <circle r="6" className="si-ig-orb" style={{ offsetPath: `path("M 110 18 A 92 92 0 1 1 109.9 18")` } as React.CSSProperties} />
            </svg>
            {items.map((it, i) => {
              const a = (i / n) * 2 * Math.PI - Math.PI / 2 + Math.PI / n;
              return (
                <button key={i} className={`si-ig-node${st(i)}`} style={{ left: `${50 + Math.cos(a) * 41.8}%`, top: `${50 + Math.sin(a) * 41.8}%`, ["--h" as string]: (i * 360) / n }} onClick={() => sel(i)} title={it.label}>
                  {it.icon ?? i + 1}
                </button>
              );
            })}
            <div className="si-ig-center" key={act}>
              <span>{cur?.icon}</span>
              <b>{cur?.label}</b>
              <small>{act + 1}/{n}</small>
            </div>
          </div>
          <ol className="si-ig-list">
            {items.map((it, i) => (
              <li key={i} className={st(i).trim()} onClick={() => sel(i)}>
                <span className="si-ig-dot" style={{ ["--h" as string]: (i * 360) / n }}>{i + 1}</span>
                <div><b>{it.icon} {it.label}</b>{it.text && <small>{it.text}</small>}</div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {kind === "layers" && (
        <div className="si-ig-stack">
          <div className="si-ig-axis" aria-hidden><span>oddiy</span><i /><span>murakkab</span></div>
          <div className="si-ig-layers">
            {items.map((it, i) => (
              <button key={i} className={`si-ig-layer${st(i)}`} style={{ ["--i" as string]: i, ["--w" as string]: `${72 + (28 * i) / Math.max(1, n - 1)}%` }} onClick={() => sel(i)}>
                <span className="si-ig-ic">{it.icon}</span>
                <span className="si-ig-lt"><b>{it.label}</b>{it.text && <small>{it.text}</small>}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {kind === "compare" && (
        <div className="si-ig-cmp">
          <div className="si-ig-cmph">
            <span />
            <b className="ca">{spec.a ?? "A"}</b>
            <span className="si-ig-vs">VS</span>
            <b className="cb">{spec.b ?? "B"}</b>
          </div>
          {items.map((it, i) => (
            <button key={i} className={`si-ig-crow${st(i)}`} style={{ ["--i" as string]: i }} onClick={() => sel(i)}>
              <span className="si-ig-cl">{it.icon} {it.label}</span>
              <span className="ca">{it.a}</span>
              <span className="si-ig-vs sm" />
              <span className="cb">{it.b}</span>
            </button>
          ))}
        </div>
      )}

      {kind === "timeline" && (
        <ol className="si-ig-tl">
          {items.map((it, i) => (
            <li key={i} className={`si-ig-tli${st(i)}`} style={{ ["--i" as string]: i }} onClick={() => sel(i)}>
              <span className="si-ig-year">{it.label}</span>
              <span className="si-ig-pin">{it.icon}</span>
              <div className="si-ig-tlc">{it.text}</div>
            </li>
          ))}
        </ol>
      )}

      <div className="si-ig-foot">
        <div className="si-ig-dots">
          {items.map((_, i) => <button key={i} className={i === act ? "on" : ""} onClick={() => sel(i)} aria-label={`${i + 1}-band`} />)}
        </div>
        <button className="si-ig-replay" onClick={() => { setPick(null); setAuto(0); }}>⟲ Qayta</button>
      </div>
    </figure>
  );
}
