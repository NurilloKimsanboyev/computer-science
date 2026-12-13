"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Ribbon from "@/components/shared/Ribbon";
import Kbd from "@/components/shared/Kbd";
import OfficePreview from "./OfficePreview";
import { fxForStep, fxForTool } from "@/lib/content/lessons/officeFx";
import type { OfficeApp, Tool } from "@/lib/content/lessons/office";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Yo'riqnoma qadamining jonli namoyishi:
 *  1) kursor kerakli tabga borib bosadi, 2) tugmani bosadi, 3) pastdagi hujjatda natija animatsiya bilan ko'rinadi.
 * Har bosqichda tepada "hozir nima bo'lyapti" izohi chiqadi. ⟲ bilan qayta ko'rish mumkin.
 */
export default function OfficeDemo({ app, title, tab, tool, keys }: { app: OfficeApp; title: string; tab?: string; tool?: string; keys?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [nonce, setNonce] = useState(0);
  const [cur, setCur] = useState<{ x: number; y: number; show: boolean; click: number }>({ x: 0, y: 0, show: false, click: 0 });
  const [shownTab, setShownTab] = useState<string | undefined>(undefined);
  const [shownTool, setShownTool] = useState<string | undefined>(undefined);
  const [run, setRun] = useState(false);
  const [phase, setPhase] = useState(0);
  const fx = fxForStep(app.slug, title) ?? (tool ? fxForTool(app.slug, tool, "") : { fx: "generic", result: "" });
  const hasTool = !!(tab && tool);

  const posOf = useCallback((sel: string) => {
    const root = box.current;
    const el = root?.querySelector<HTMLElement>(sel);
    if (!root || !el) return null;
    const a = root.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2 };
  }, []);

  useEffect(() => {
    let alive = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setRun(false);
    setShownTab(undefined);
    setShownTool(undefined);
    setPhase(0);
    (async () => {
      if (!hasTool || reduce) {
        if (hasTool) {
          setShownTab(tab);
          setShownTool(tool);
        }
        await wait(reduce ? 0 : 450);
        if (!alive) return;
        setPhase(3);
        setRun(true);
        return;
      }
      const root = box.current;
      if (!root) return;
      setCur({ x: root.clientWidth * 0.82, y: 210, show: true, click: 0 });
      await wait(450);
      if (!alive) return;
      const esc = (s: string) => s.replace(/"/g, '\\"');
      const pt = posOf(`[data-tab="${esc(tab!)}"]`);
      setPhase(1);
      if (pt) setCur((c) => ({ ...c, ...pt }));
      await wait(950);
      if (!alive) return;
      setCur((c) => ({ ...c, click: c.click + 1 }));
      setShownTab(tab);
      await wait(380);
      if (!alive) return;
      const pt2 = posOf(`[data-tool="${esc(tool!)}"]`);
      setPhase(2);
      if (pt2) setCur((c) => ({ ...c, ...pt2 }));
      await wait(950);
      if (!alive) return;
      setCur((c) => ({ ...c, click: c.click + 1 }));
      setShownTool(tool);
      await wait(300);
      if (!alive) return;
      setPhase(3);
      setRun(true);
      await wait(1400);
      if (alive) setCur((c) => ({ ...c, show: false }));
    })();
    return () => {
      alive = false;
    };
  }, [nonce, tab, tool, hasTool, posOf]);

  const steps = hasTool
    ? [
        { n: 1, t: <>«{tab}» tabini ochamiz</> },
        { n: 2, t: <>«{tool}» tugmasini bosamiz</> },
        { n: 3, t: <>Natija</> },
      ]
    : [{ n: 1, t: <>Natijani kuzating</> }];

  return (
    <div className="od" ref={box}>
      <div className="od-steps">
        {steps.map((s, i) => {
          const on = hasTool ? phase === s.n || (s.n === 3 && phase === 3) : phase === 3;
          const done = hasTool ? phase > s.n : false;
          return (
            <span key={s.n} className={`od-chip${on ? " on" : ""}${done ? " done" : ""}`}>
              <b>{done ? "✓" : s.n}</b> {s.t}
              {i < steps.length - 1 && <i className="od-sep">›</i>}
            </span>
          );
        })}
        {keys && (
          <span className="od-keys">
            yoki <Kbd keys={keys} anim />
          </span>
        )}
        <button type="button" className="od-replay" onClick={() => setNonce((n) => n + 1)}>⟲ Qayta ko&apos;rsatish</button>
      </div>

      {hasTool && <Ribbon app={app} tab={shownTab} tool={shownTool} />}

      <OfficePreview app={app.slug} fx={fx.fx} run={run} icon={undefined} label={undefined} />

      <div className={`od-result${phase === 3 ? " on" : ""}`}>
        <span>✅</span>
        <p>{fx.result || "Natija hujjatda ko'rinadi."}</p>
      </div>

      {cur.show && (
        <div className="od-cursor" style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }} aria-hidden>
          <svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2l17 11-7.5 1.6L15 23l-3.4 1.4-3.6-8.2L2 21z" fill="#0b1220" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          {cur.click > 0 && <span key={cur.click} className="od-click" />}
        </div>
      )}
    </div>
  );
}

/** 1-bo'lim: lentadagi istalgan tugma bosilganda natija pastdagi hujjatda animatsiya bilan ko'rinadi */
export function OfficeExplorer({ app }: { app: OfficeApp }) {
  const [pick, setPick] = useState<Tool | null>(null);
  const [run, setRun] = useState(false);
  const onPick = (t: Tool) => {
    setPick(t);
    setRun(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setRun(true)));
  };
  const fx = pick ? fxForTool(app.slug, pick.n, pick.d) : null;
  return (
    <div className="od">
      <Ribbon app={app} onPick={onPick} />
      <OfficePreview app={app.slug} fx={fx?.fx ?? "none"} run={run} icon={pick?.i} label={pick?.n} />
      <div className={`od-result${pick ? " on" : ""}`}>
        <span>{pick ? pick.i : "👆"}</span>
        <p>{pick ? <><b>{pick.n}</b> — {pick.d}</> : "Lentadagi istalgan tugmani bosing — natijasini shu hujjatda ko'rasiz."}</p>
      </div>
    </div>
  );
}
