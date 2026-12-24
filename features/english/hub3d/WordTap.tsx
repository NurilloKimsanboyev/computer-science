"use client";
// Bosiladigan inglizcha matn: so'z bosilsa — tarjimasi, talaffuzi va misoli chiqadi.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { baseForms, glossOf } from "@/lib/english/glossary";
import { ALL_WORDS, POS_UZ } from "@/lib/english/vocab";
import { say } from "./voice";

type Hit = { w: string; uz: string; pos?: string; unit?: string };
let index: Map<string, Hit> | null = null;
function lookup(raw: string): Hit | null {
  if (!index) {
    index = new Map();
    for (const w of ALL_WORDS) { const k = w.w.toLowerCase(), o = index.get(k); if (o) { if (!o.uz.includes(w.uz)) o.uz += `; ${w.uz}`; } else index.set(k, { w: w.w, uz: w.uz, pos: POS_UZ[w.pos], unit: w.unit }); }
  }
  const f = baseForms(raw);
  // aynan shu shakl avval kurs lug'atidan, keyin kichik lug'atdan; so'ng asosiy shakllari
  const g0 = glossOf(f[0]);
  return index.get(f[0]) ?? (g0 && g0.w === f[0] ? g0 : null) ?? f.slice(1).map((x) => index!.get(x)).find(Boolean) ?? g0;
}
const cache = new Map<string, string>();
export async function translate(kind: "word" | "sentence", text: string, ctx?: string): Promise<string> {
  const k = `${kind}|${text}`;
  const c = cache.get(k);
  if (c) return c;
  const r = await fetch("/api/english/word", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, text, ctx }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.error || "Tarjima chiqmadi.");
  cache.set(k, d.uz);
  return d.uz;
}

export type Tap = { word: string; ctx: string; x: number; y: number; below: boolean };
/** Bitta xatboshi. hl — hozir o'qilayotgan harf o'rni (karaoke) */
export function TapText({ text, hl = -1, onTap }: { text: string; hl?: number; onTap: (t: Tap) => void }) {
  const out: React.ReactNode[] = [];
  const re = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const a = m.index, w = m[0];
    out.push(
      <span
        key={a}
        className={`eh-w${hl >= a && hl < a + w.length + 1 ? " on" : ""}`}
        onClick={(e) => {
          const r = (e.target as HTMLElement).getBoundingClientRect();
          const s = text.slice(0, a).search(/[^.!?]*$/), t = text.slice(a).search(/[.!?]/);
          const below = r.top < 230;
          onTap({ word: w, ctx: text.slice(s, t < 0 ? undefined : a + t + 1).trim(), x: r.left + r.width / 2, y: below ? r.bottom + 8 : r.top - 8, below });
        }}
      >{w}</span>,
    );
    last = a + w.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** So'z oynachasi */
/** dict=false — matn inglizcha emas: faqat qo'shimcha amallar (extra) ko'rsatiladi */
export function WordPop({ tap, onClose, extra, dict = true }: { tap: Tap; onClose: () => void; extra?: React.ReactNode; dict?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [hit, setHit] = useState<Hit | null>(null);
  const [st, setSt] = useState<"ok" | "load" | string>("load");
  const [sent, setSent] = useState("");
  useEffect(() => {
    let on = true;
    setSent("");
    if (!dict) return;
    const h = lookup(tap.word);
    setHit(h);
    if (h) setSt("ok");
    else {
      setSt("load");
      translate("word", tap.word.replace(/['’]s$/, ""), tap.ctx).then((uz) => { if (on) { setHit({ w: tap.word.toLowerCase(), uz }); setSt("ok"); } }, (e) => on && setSt(e.message));
    }
    return () => { on = false; };
  }, [tap, dict]);
  useEffect(() => {
    const h = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onClose(); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    document.addEventListener("pointerdown", h);
    document.addEventListener("keydown", k, true);
    return () => { document.removeEventListener("pointerdown", h); document.removeEventListener("keydown", k, true); };
  }, [onClose]);
  const W = Math.min(300, window.innerWidth - 24);
  return (
    <div ref={box} className={`eh-pop${tap.below ? " below" : ""}`} role="dialog" aria-label="Tarjima" style={{ width: W, left: Math.max(12, Math.min(window.innerWidth - W - 12, tap.x - W / 2)), top: tap.y }}>
      <div className="eh-pop-h">
        <b data-no-translit>{tap.word}</b>
        {hit && hit.w.toLowerCase() !== tap.word.toLowerCase() && <small data-no-translit>← {hit.w}</small>}
        {hit?.pos && <small>{hit.pos}</small>}
        {dict && <button type="button" className="eh-ib" onClick={() => say(tap.word)} aria-label="Talaffuzini tinglash">🔊</button>}
      </div>
      {dict && <>{st === "ok" ? <p className="eh-pop-uz">{hit?.uz}</p> : <p className="muted small">{st === "load" ? "Tarjima qilinmoqda…" : st}</p>}
      {sent ? <p className="eh-pop-s">{sent}</p> : <button type="button" className="eh-link" onClick={() => { setSent("Tarjima qilinmoqda…"); translate("sentence", tap.ctx.slice(0, 700)).then(setSent, (e) => setSent(e.message)); }}>Butun gapni tarjima qilish</button>}
      {hit?.unit && <Link className="eh-link" href={`/english/words/${hit.unit}`}>Shu so&apos;z darsini ochish →</Link>}</>}
      {extra}
    </div>
  );
}
