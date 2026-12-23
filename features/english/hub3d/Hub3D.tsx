"use client";
// 3D zal ustidagi interfeys: yuklanish, zona belgilari, pastki tugmalar, panel. Sahnaning o'zi — hubScene.ts.
import { useCallback, useEffect, useRef, useState } from "react";
import { TEACHER_HELLO as HELLO, ZONES, type ZoneId } from "@/lib/english/hub";
import { BOOKS } from "@/lib/english/library";
import { levelOf, streakOf } from "@/lib/english/game";
import type { EnProgress } from "@/lib/english/types";
import { HubScene, type PinPos } from "./hubScene";
import { say } from "./voice";

export default function Hub3D({ zone, hidden, onOpen, onClose, onList, onScene, onFail, p, panel }: {
  zone: ZoneId | null; hidden: boolean; onOpen: (z: ZoneId, book?: string | null) => void; onClose: () => void; onList: () => void;
  onScene: (s: HubScene | null) => void; onFail: () => void; p: EnProgress; panel: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const sc = useRef<HubScene | null>(null);
  const pins = useRef<Partial<Record<ZoneId, HTMLButtonElement | null>>>({});
  const [load, setLoad] = useState(0.04);
  const [ready, setReady] = useState(false);
  const [hello, setHello] = useState(true);
  const cb = useRef({ onOpen, onFail });
  cb.current = { onOpen, onFail };
  const zoneRef = useRef(zone);
  zoneRef.current = zone;

  useEffect(() => {
    const top = document.querySelector<HTMLElement>(".ub-top");
    const set = () => {
      root.current?.style.setProperty("--eh-top", `${top?.offsetHeight ?? 64}px`);
      document.documentElement.style.setProperty("--sbw", `${window.innerWidth - document.documentElement.clientWidth}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    if (top) ro.observe(top);
    window.addEventListener("resize", set);
    return () => { ro.disconnect(); window.removeEventListener("resize", set); };
  }, []);

  useEffect(() => {
    if (!host.current) return;
    let s: HubScene;
    try {
      s = new HubScene(host.current, BOOKS, {
        onProgress: (k) => setLoad((x) => Math.max(x, k)),
        onReady: () => { setReady(true); if (zoneRef.current) s.goTo(zoneRef.current); },
        onFail: () => cb.current.onFail(),
        onPick: (z, b) => cb.current.onOpen(z, b ?? null),
        onPins: (pp: PinPos) => {
          for (const z of ZONES) {
            const el = pins.current[z.id], q = pp[z.id];
            if (!el || !q) continue;
            el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translate(-50%, -50%)`;
            if ((el.dataset.on === "1") !== q.on) el.dataset.on = q.on ? "1" : "0";
          }
        },
      });
    } catch { cb.current.onFail(); return; }
    sc.current = s;
    onScene(s);
    if (process.env.NODE_ENV !== "production") (window as any).__hub = s;
    return () => { sc.current = null; onScene(null); s.dispose(); };
  }, [onScene]);

  useEffect(() => { if (ready) sc.current?.goTo(zone); if (zone) setHello(false); }, [zone, ready]);
  useEffect(() => sc.current?.pause(hidden), [hidden]);

  /* panel sahnaning qancha qismini yopganini o'lchab, kamerani ochiq joy markaziga suramiz */
  const inset = useCallback(() => {
    const r = root.current, a = r?.querySelector<HTMLElement>(".eh-panel");
    if (!r || !a) return sc.current?.setInset(0, 0);
    const side = getComputedStyle(a).getPropertyValue("--eh-side").trim() === "1";
    if (side) sc.current?.setInset(a.offsetWidth + 16, 0);
    else sc.current?.setInset(0, Math.min(a.offsetHeight, r.clientHeight * 0.62));
  }, []);
  useEffect(() => {
    inset();
    const a = root.current?.querySelector<HTMLElement>(".eh-panel");
    const ro = new ResizeObserver(inset);
    if (a) ro.observe(a);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, [zone, inset]);

  const lv = levelOf(p.xp), st = streakOf(p);
  return (
    <div ref={root} className={`eh-stage${ready ? " ready" : ""}${zone ? " open" : ""}`}>
      <div ref={host} className="eh-cv" role="img" aria-label="Ingliz tili markazining 3D zali. Zonalarni pastdagi tugmalar bilan ham ochish mumkin." />
      {!ready && <div className="eh-load"><b>Ingliz tili markazi</b><span className="eh-lbar"><i style={{ width: `${Math.round(load * 100)}%` }} /></span><small>{Math.round(load * 100)}%</small></div>}
      <div className="eh-pins">
        {ZONES.map((z) => <button type="button" key={z.id} ref={(e) => { pins.current[z.id] = e; }} data-on="0" tabIndex={-1} className={z.id === "teacher" ? "main" : ""} onClick={() => onOpen(z.id)}><i aria-hidden>{z.icon}</i><span>{z.uz}</span></button>)}
      </div>
      {ready && (
        <>
          <div className="eh-hud">
            <button type="button" className="eh-chip" onClick={() => onOpen("plan")} title={`${lv.into}/${lv.need} XP`}><b>{lv.lv}-daraja</b><span>🔥 {st.n} kun</span></button>
            <button type="button" className="eh-chip" onClick={onList}>☰ Ro&apos;yxat</button>
          </div>
          {hello && !zone && (
            <div className="eh-hello">
              <p data-no-translit>{HELLO}</p>
              <small>Zalni surib aylantiring, zonani bosib kiring.</small>
              <div><button type="button" className="btn" onClick={() => { sc.current?.wave(); say(HELLO); }}>🔊 Tinglash</button><button type="button" className="btn pri" onClick={() => onOpen("teacher")}>Savol berish</button></div>
              <button type="button" className="eh-x" onClick={() => setHello(false)} aria-label="Yopish">✕</button>
            </div>
          )}
          <nav className="eh-dock" aria-label="Zonalar">
            {zone && <button type="button" className="back" onClick={onClose}><i aria-hidden>←</i><span>Zal</span></button>}
            {ZONES.map((z) => <button type="button" key={z.id} className={zone === z.id ? "on" : ""} aria-current={zone === z.id || undefined} onClick={() => onOpen(z.id)}><i aria-hidden>{z.icon}</i><span>{z.uz}</span></button>)}
          </nav>
        </>
      )}
      {panel}
    </div>
  );
}
