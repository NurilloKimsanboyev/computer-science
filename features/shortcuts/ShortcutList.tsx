"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Kbd from "@/components/shared/Kbd";
import type { Sc } from "@/lib/content/lessons/shortcuts";
import { comboSigs, eventSig } from "@/lib/utils/scMatch";

type Hit = { label: string[]; found: Sc[]; t: number };
const LS = "kn-sk-tried";

export default function ShortcutList({ items, initialQuery = "" }: { items: Sc[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState("Hammasi");
  const [test, setTest] = useState(false);
  const [hit, setHit] = useState<Hit | null>(null);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [play, setPlay] = useState<string | null>(null);
  const [tried, setTried] = useState<Set<string>>(new Set());
  const cards = useRef(new Map<string, HTMLDivElement>());

  const cats = useMemo(() => ["Hammasi", ...Array.from(new Set(items.map((s) => s.cat)))], [items]);
  const id = (s: Sc) => `${s.os}|${s.keys}|${s.title}`;
  const sigMap = useMemo(() => {
    const m = new Map<string, Sc[]>();
    for (const s of items) for (const g of comboSigs(s.keys)) m.set(g, [...(m.get(g) ?? []), s]);
    return m;
  }, [items]);
  const testable = useMemo(() => items.filter((s) => comboSigs(s.keys).length > 0), [items]);
  const triedHere = testable.filter((s) => tried.has(id(s))).length;

  useEffect(() => {
    try { setTried(new Set(JSON.parse(localStorage.getItem(LS) || "[]"))); } catch {}
  }, []);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter((s) => (cat === "Hammasi" || s.cat === cat) && (!t || `${s.keys} ${s.title} ${s.detail}`.toLowerCase().includes(t)));
  }, [items, q, cat]);
  const groups = useMemo(() => {
    const m = new Map<string, Sc[]>();
    list.forEach((s) => m.set(s.cat, [...(m.get(s.cat) ?? []), s]));
    return Array.from(m.entries());
  }, [list]);

  // Sinash rejimi: bosilgan kombinatsiyaga mos shortkeyni topish
  useEffect(() => {
    if (!test) return;
    const down = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.repeat) return;
      const { sigs, label } = eventSig(e);
      const found = [...new Set(sigs.flatMap((g) => sigMap.get(g) ?? []))];
      const onlyMod = /\|$/.test(sigs[0]);
      // brauzer o'zi bajarib yubormasin (Ctrl + S, Ctrl + P, F5 …) — imkoni boricha
      if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key) || found.length || e.key === " " || e.key === "Tab") e.preventDefault();
      if (onlyMod && !found.length) { setHit({ label, found: [], t: Date.now() }); return; }
      setHit({ label, found, t: Date.now() });
      if (!found.length) return;
      setFlash(new Set(found.map(id)));
      setTried((prev) => {
        const n = new Set(prev);
        found.forEach((s) => n.add(id(s)));
        try { localStorage.setItem(LS, JSON.stringify([...n].slice(-800))); } catch {}
        return n;
      });
      const first = cards.current.get(id(found[0]));
      first?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [test, sigMap]);

  useEffect(() => {
    if (!flash.size) return;
    const t = setTimeout(() => setFlash(new Set()), 1400);
    return () => clearTimeout(t);
  }, [flash]);
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setPlay(null), 1100);
    return () => clearTimeout(t);
  }, [play]);

  return (
    <div>
      <div className="sk-top">
        <input className="input" placeholder="Qidirish: masalan, nusxalash, Ctrl + C, skrinshot…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className={`btn${test ? " pri" : ""}`} onClick={() => { setTest((x) => !x); setHit(null); }} aria-pressed={test}>
          ⌨️ {test ? "Sinashni to'xtatish" : "Klaviaturada sinab ko'rish"}
        </button>
      </div>

      {test && (
        <div className="sk-test" aria-live="polite">
          <div className="sk-test-keys">
            {hit ? hit.label.map((k, i) => <kbd key={hit.t + "-" + i} className="sk-hitkey">{k}</kbd>) : <span className="sk-wait">Istalgan kombinatsiyani bosing, masalan <b>Ctrl + C</b></span>}
          </div>
          <div className="sk-test-res">
            {hit && hit.found.length > 0 && <span className="sk-ok">✓ {hit.found.map((s) => s.title).join(" · ")}</span>}
            {hit && !hit.found.length && hit.label.length > 0 && <span className="sk-no">Bu kombinatsiya ushbu ro&apos;yxatda yo&apos;q</span>}
          </div>
          <div className="sk-prog">
            <span>Sinab ko&apos;rildi: <b>{triedHere}</b> / {testable.length}</span>
            <i><b style={{ width: `${testable.length ? (triedHere / testable.length) * 100 : 0}%` }} /></i>
          </div>
          <p className="sk-note">Ba&apos;zi kombinatsiyalarni (Alt + Tab, Ctrl + W, Win tugmalari, Ctrl + Alt + Del) tizim yoki brauzer o&apos;zi ushlab qoladi — ular shu yerda ko&apos;rinmasligi mumkin.</p>
        </div>
      )}

      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={`chip${c === cat ? " on" : ""}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".85rem" }}>{list.length} ta shortkey topildi · kartani bosing — tugmalar qanday bosilishini ko&apos;rasiz</p>
      {groups.length === 0 && <div className="note warn">Hech narsa topilmadi. Boshqa so&apos;z bilan urinib ko&apos;ring.</div>}
      {groups.map(([name, rows]) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className="sk-grid">
            {rows.map((s) => {
              const k = id(s);
              const can = comboSigs(s.keys).length > 0;
              return (
                <div
                  key={k}
                  ref={(el) => { if (el) cards.current.set(k, el); else cards.current.delete(k); }}
                  className={`skc${flash.has(k) ? " hit" : ""}${play === k ? " play" : ""}${tried.has(k) ? " tried" : ""}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setPlay(k)}
                  onKeyDown={(e) => { if (e.key === "Enter") setPlay(k); }}
                >
                  <div className="skc-keys"><Kbd keys={s.keys} /></div>
                  <h3>{s.title}</h3>
                  <p>{s.detail}</p>
                  {tried.has(k) && <span className="skc-badge" title="Klaviaturada sinab ko'rilgan">✓</span>}
                  {!can && <span className="skc-tag">🖱 sichqoncha / ketma-ket</span>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
