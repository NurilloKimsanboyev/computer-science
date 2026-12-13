"use client";
import { useEffect, useRef, useState } from "react";
import type { AnimSpec } from "@/lib/content/lessons/anim";

/**
 * Animatsion infografika: bosqichlar birin-ketin ochiladi va har biri izohlanadi.
 * Ekranga chiqqanda o'zi boshlanadi; ◀ ▶ bilan qo'lda yurish, ⟲ bilan qayta ko'rish mumkin.
 * "Harakatni kamaytirish" yoqilgan bo'lsa — hammasi darhol ko'rinadi, animatsiyasiz.
 */
const KIND_LABEL: Record<AnimSpec["kind"], string> = {
  steps: "Bosqichlar",
  flow: "Jarayon oqimi",
  cycle: "Sikl",
  layers: "Qatlamlar",
  compare: "Taqqoslash",
  timeline: "Vaqt chizig'i",
};

export default function AnimInfo({ spec }: { spec: AnimSpec }) {
  const { kind, items } = spec;
  const n = items.length;
  const box = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState(-1); // -1: hali boshlanmagan
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);

  // Ekranga chiqqanda boshlanadi
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAct(0);
      setAuto(false);
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || !auto) return;
    if (act === -1) {
      const t = setTimeout(() => setAct(0), 250);
      return () => clearTimeout(t);
    }
    if (act >= n - 1) {
      if (kind !== "cycle") return;
    }
    const t = setTimeout(() => setAct((a) => (a + 1) % n), 2600);
    return () => clearTimeout(t);
  }, [seen, auto, act, n, kind]);

  const go = (i: number) => {
    setAuto(false);
    setAct(((i % n) + n) % n);
  };
  const replay = () => {
    setAct(-1);
    setAuto(true);
  };
  const cur = act >= 0 ? items[act] : null;
  const st = (i: number) => (act < 0 ? "" : i === act ? " on" : i < act || (kind === "cycle" && act >= 0) ? " done" : " wait");

  return (
    <figure ref={box} className={`ai-fig k-${kind}`} aria-label={spec.title ?? KIND_LABEL[kind]}>
      <figcaption className="ai-head">
        <span className="ai-kind">🎞️ {KIND_LABEL[kind]}</span>
        {spec.title && <b>{spec.title}</b>}
      </figcaption>

      {kind === "cycle" ? (
        <div className="ai-cycle">
          <svg viewBox="0 0 200 200" className="ai-ring" aria-hidden>
            <circle cx="100" cy="100" r="78" className="ai-ring-bg" />
            <circle cx="100" cy="100" r="78" className="ai-ring-fg" style={{ strokeDashoffset: act < 0 ? 490 : 490 - (490 * (act + 1)) / n }} />
          </svg>
          {items.map((it, i) => {
            const ang = (i / n) * Math.PI * 2 - Math.PI / 2;
            return (
              <button key={i} type="button" className={`ai-node${st(i)}`} style={{ left: `${50 + Math.cos(ang) * 39}%`, top: `${50 + Math.sin(ang) * 39}%` }} onClick={() => go(i)}>
                <span className="ai-ic">{it.icon ?? i + 1}</span>
                <span className="ai-lb">{it.label}</span>
              </button>
            );
          })}
          <div className="ai-center">{cur ? <><span>{cur.icon}</span><b>{cur.label}</b></> : <span>⟳</span>}</div>
        </div>
      ) : kind === "compare" ? (
        <div className="ai-cmp">
          <div className="ai-cmp-row head">
            <span />
            <b>{spec.a ?? "A"}</b>
            <b>{spec.b ?? "B"}</b>
          </div>
          {items.map((it, i) => (
            <button key={i} type="button" className={`ai-cmp-row${st(i)}`} onClick={() => go(i)}>
              <span className="ai-lb">{it.icon} {it.label}</span>
              <span>{it.a}</span>
              <span>{it.b}</span>
            </button>
          ))}
        </div>
      ) : kind === "layers" ? (
        <div className="ai-layers">
          {items.map((it, i) => (
            <button key={i} type="button" className={`ai-layer${st(i)}`} style={{ width: `${100 - (i * 40) / Math.max(1, n - 1)}%` }} onClick={() => go(i)}>
              <span className="ai-ic">{it.icon ?? i + 1}</span> {it.label}
            </button>
          ))}
        </div>
      ) : kind === "timeline" ? (
        <div className="ai-tl">
          <div className="ai-tl-pts" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, ["--n" as string]: n } as React.CSSProperties}>
            <div className="ai-tl-line"><i style={{ width: act < 0 ? 0 : `${(act / Math.max(1, n - 1)) * 100}%` }} /></div>
            {items.map((it, i) => (
              <button key={i} type="button" className={`ai-tl-pt${st(i)}`} onClick={() => go(i)}>
                <span className="ai-dot" />
                <b>{it.label}</b>
                <span className="ai-tl-ic">{it.icon}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className={`ai-row${kind === "flow" ? " flow" : ""}`}>
          {items.map((it, i) => (
            <div key={i} className="ai-cell">
              <button type="button" className={`ai-card${st(i)}`} onClick={() => go(i)}>
                {kind === "steps" && <span className="ai-num">{i + 1}</span>}
                <span className="ai-ic">{it.icon}</span>
                <span className="ai-lb">{it.label}</span>
              </button>
              {i < n - 1 && (
                <span className={`ai-arrow${act > i ? " lit" : ""}${act === i + 1 && kind === "flow" ? " move" : ""}`} aria-hidden>
                  <i />
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="ai-explain" aria-live="polite">
        {cur ? (
          <>
            <b>{cur.icon ? `${cur.icon} ` : ""}{cur.label}</b>
            {kind === "compare" ? <p>{cur.text ?? `${spec.a ?? "A"}: ${cur.a ?? "—"} · ${spec.b ?? "B"}: ${cur.b ?? "—"}`}</p> : cur.text ? <p>{cur.text}</p> : null}
          </>
        ) : (
          <p className="small">Animatsiya ekranga chiqqanda boshlanadi…</p>
        )}
      </div>
      <div className="ai-ctl">
        <button type="button" className="btn" onClick={() => go(act - 1)} disabled={act <= 0} aria-label="Oldingi">◀</button>
        <span className="small">{act < 0 ? 0 : act + 1} / {n}</span>
        <button type="button" className="btn" onClick={() => go(act + 1)} disabled={act >= n - 1 && kind !== "cycle"} aria-label="Keyingi">▶</button>
        <button type="button" className="btn" onClick={replay}>⟲ Qayta</button>
      </div>
    </figure>
  );
}
