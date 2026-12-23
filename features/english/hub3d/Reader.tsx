"use client";
// Kitob o'qish oynasi: bet-bet varaqlash, shrift va qog'oz rangi, so'z tarjimasi, ovoz chiqarib o'qish, qolgan joyni eslab qolish.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Book, Chapter } from "@/lib/english/library";
import { gain, sfx, toast } from "@/lib/english/game";
import type { EnProgress } from "@/lib/english/types";
import { hush, say } from "./voice";
import { TapText, WordPop, type Tap } from "./WordTap";

export type Place = { c: number; f: number; done: number[]; at: number };
const KEY = "ub-en-books", PREF = "ub-en-reader";
export function places(): Record<string, Place> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; }
}
const save = (id: string, p: Place) => { try { localStorage.setItem(KEY, JSON.stringify({ ...places(), [id]: p })); } catch { /* */ } };
export const bookPct = (b: Book, p?: Place) => (p ? Math.round((Math.min(b.ch.length, p.done.length) / b.ch.length) * 100) : 0);
const PAPER = ["krem", "oq", "tun"] as const;

export default function Reader({ book, update, onClose, onAsk }: { book: Book; update: (fn: (p: EnProgress) => EnProgress) => void; onClose: () => void; onAsk: () => void }) {
  const [place, setPlace] = useState<Place>(() => places()[book.id] ?? { c: 0, f: 0, done: [], at: 0 });
  const [ch, setCh] = useState<Chapter | null>(null);
  const [err, setErr] = useState(false);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [toc, setToc] = useState(false);
  const [tap, setTap] = useState<Tap | null>(null);
  const [reading, setReading] = useState<{ i: number; ci: number } | null>(null);
  const [pref, setPref] = useState<{ size: number; paper: (typeof PAPER)[number] }>({ size: 1, paper: "krem" });
  const view = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const step = useRef(1);
  const want = useRef<number | "end">(place.f); // bob ochilganda qaysi joydan (0..1)
  const c = Math.min(place.c, book.ch.length - 1);

  useEffect(() => { try { const p = JSON.parse(localStorage.getItem(PREF) || "null"); if (p?.size) setPref(p); } catch { /* */ } }, []);
  const setP = (p: typeof pref) => { want.current = pages > 1 ? page / pages : 0; setPref(p); try { localStorage.setItem(PREF, JSON.stringify(p)); } catch { /* */ } };

  /* bob matni */
  useEffect(() => {
    let on = true;
    setCh(null); setErr(false);
    fetch(`/en-books/${book.id}/${c + 1}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => on && setCh(d), () => on && setErr(true));
    return () => { on = false; };
  }, [book.id, c]);

  /* betlarga bo'lish: CSS ustunlari, har bet — bitta (keng ekranda ikkita) ustun */
  const measure = useCallback(() => {
    const v = view.current, f = flow.current;
    if (!v || !f || !ch) return;
    const two = v.clientWidth >= 860, gap = two ? 72 : 32, w = v.clientWidth;
    f.style.columnGap = `${gap}px`;
    f.style.columnWidth = `${two ? (w - gap) / 2 : w}px`;
    step.current = w + gap;
    const n = Math.max(1, Math.round((f.scrollWidth + gap) / (w + gap) + (two ? 0.2 : 0)));
    setPages(n);
    const k = want.current;
    setPage(k === "end" ? n - 1 : Math.min(n - 1, Math.floor(k * n + 1e-6)));
  }, [ch]);
  useLayoutEffect(measure, [measure, pref.size]);
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    let w = v.clientWidth, h = v.clientHeight;
    const ro = new ResizeObserver(() => { if (v.clientWidth === w && v.clientHeight === h) return; w = v.clientWidth; h = v.clientHeight; measure(); });
    ro.observe(v);
    return () => ro.disconnect();
  }, [measure]);

  /* joyni saqlash */
  useEffect(() => {
    if (!ch) return;
    want.current = page / pages;
    save(book.id, { ...place, c, f: page / pages, at: Date.now() });
  }, [ch, page, pages, place, c, book.id]);

  const stopRead = useCallback(() => { hush(); setReading(null); }, []);
  const goCh = useCallback((n: number, at: number | "end" = 0) => { stopRead(); want.current = at; setPage(0); setToc(false); setPlace((p) => ({ ...p, c: n, f: 0 })); }, [stopRead]);
  const finish = useCallback(() => {
    if (!place.done.includes(c)) {
      const done = [...place.done, c];
      setPlace((p) => ({ ...p, done }));
      sfx("win");
      update((x) => gain(x, 15));
      if (done.length >= book.ch.length) toast({ kind: "badge", text: `📚 «${book.title}» kitobini tugatdingiz!` });
    }
    if (c + 1 < book.ch.length) goCh(c + 1);
    else onClose();
  }, [place.done, c, book, update, goCh, onClose]);
  const next = useCallback(() => { setTap(null); if (page + 1 < pages) setPage(page + 1); }, [page, pages]);
  const prev = useCallback(() => { setTap(null); if (page > 0) setPage(page - 1); else if (c > 0) goCh(c - 1, "end"); }, [page, c, goCh]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "PageDown") next();
      else if (e.key === "ArrowLeft" || e.key === "PageUp") prev();
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [next, prev, onClose]);
  useEffect(() => {
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.focus();
    return () => { document.body.style.overflow = o; hush(); };
  }, []);

  /* ovoz chiqarib o'qish: xatboshi-xatboshi, bet o'zi varaqlanadi */
  const pageOf = (i: number) => {
    const el = flow.current?.querySelector<HTMLElement>(`[data-p="${i}"]`);
    return el ? Math.floor((el.offsetLeft + 4) / step.current) : page;
  };
  const readFrom = (i: number) => {
    if (!ch) return;
    while (i < ch.p.length && typeof ch.p[i] !== "string") i++;
    if (i >= ch.p.length) return setReading(null);
    setReading({ i, ci: -1 });
    setPage(Math.min(pages - 1, pageOf(i)));
    say(ch.p[i] as string, { rate: 0.85, onWord: (ci) => setReading((r) => (r && r.i === i ? { i, ci } : r)), onEnd: () => setReading((r) => { if (r && r.i === i) setTimeout(() => contRef.current(i + 1), 250); return r; }) });
  };
  const contRef = useRef(readFrom);
  contRef.current = (i) => { if (reading) readFrom(i); };
  const toggleRead = () => {
    if (reading) return stopRead();
    let i = 0;
    while (ch && i < ch.p.length && (typeof ch.p[i] !== "string" || pageOf(i) < page)) i++;
    readFrom(ch && i < ch.p.length ? i : 0);
  };

  /* barmoq bilan varaqlash */
  const sw = useRef<{ x: number; y: number } | null>(null);
  const swipe = (e: React.PointerEvent) => {
    const s = sw.current;
    sw.current = null;
    if (!s || e.pointerType === "mouse") return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) (dx < 0 ? next : prev)();
  };
  const last = page >= pages - 1;

  return createPortal(
    <div ref={root} tabIndex={-1} className={`en eh-rd p-${pref.paper}`} role="dialog" aria-modal aria-label={book.title}>
      <header className="eh-rd-h">
        <button type="button" className="eh-ib" onClick={onClose} aria-label="Kutubxonaga qaytish">←</button>
        <button type="button" className="eh-rd-t" onClick={() => setToc(!toc)} aria-expanded={toc} data-no-translit><b>{book.title}</b><small>{book.ch.length > 1 ? `${c + 1}. ${ch?.t ?? book.ch[c]}` : book.author}</small></button>
        <button type="button" className={`eh-ib${reading ? " on" : ""}`} onClick={toggleRead} disabled={!ch} title="Ovoz chiqarib o'qish" aria-label="Ovoz chiqarib o'qish">{reading ? "⏹" : "🔊"}</button>
        <button type="button" className="eh-ib" onClick={() => setP({ ...pref, size: Math.max(0.85, +(pref.size - 0.1).toFixed(2)) })} aria-label="Harfni kichraytirish">A−</button>
        <button type="button" className="eh-ib" onClick={() => setP({ ...pref, size: Math.min(1.6, +(pref.size + 0.1).toFixed(2)) })} aria-label="Harfni kattalashtirish">A+</button>
        <button type="button" className="eh-ib" onClick={() => setP({ ...pref, paper: PAPER[(PAPER.indexOf(pref.paper) + 1) % 3] })} aria-label="Qog'oz rangi">◐</button>
        <button type="button" className="eh-ib" onClick={onAsk} title="AI ustozdan so'rash" aria-label="AI ustozdan so'rash">👩‍🏫</button>
      </header>
      {toc && (
        <nav className="eh-rd-toc" aria-label="Mundarija" data-no-translit>
          {book.ch.map((t, i) => <button type="button" key={i} className={i === c ? "on" : ""} onClick={() => goCh(i)}><span>{i + 1}</span>{t}{place.done.includes(i) && <em>✓</em>}</button>)}
        </nav>
      )}
      <div className="eh-rd-b" onPointerDown={(e) => { sw.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={swipe} onPointerCancel={() => { sw.current = null; }}>
        <button type="button" className="eh-rd-nav" onClick={prev} disabled={page === 0 && c === 0} aria-label="Oldingi bet">‹</button>
        <div className="eh-rd-v" ref={view}>
          {err ? <p className="eh-rd-msg">Sahifa yuklanmadi. Internetni tekshirib, qayta oching.</p> : !ch ? <p className="eh-rd-msg">Yuklanmoqda…</p> : (
            <div ref={flow} className="eh-rd-f" data-no-translit lang="en" style={{ fontSize: `${(book.level === "A1" || book.level === "A2" ? 1.28 : 1.1) * pref.size}rem`, transform: `translateX(${-page * step.current}px)` }}>
              <h2>{ch.t}</h2>
              {ch.p.map((p, i) => typeof p === "string"
                ? <p key={i} data-p={i} className={reading?.i === i ? "cur" : ""}><TapText text={p} hl={reading?.i === i ? reading.ci : -1} onTap={setTap} /></p>
                // eslint-disable-next-line @next/next/no-img-element
                : <figure key={i} data-p={i}><img src={`/en-books/${book.id}/${p.i}`} alt={p.a} onLoad={measure} /></figure>)}
            </div>
          )}
        </div>
        <button type="button" className="eh-rd-nav" onClick={next} disabled={last} aria-label="Keyingi bet">›</button>
      </div>
      <footer className="eh-rd-ft">
        <div className="en-bar"><i style={{ width: `${((page + 1) / pages) * 100}%` }} /></div>
        <span>{page + 1} / {pages}</span>
        {last && ch ? <button type="button" className="btn pri" onClick={finish}>{c + 1 < book.ch.length ? "Keyingi bob →" : "✓ Tugatdim"}</button> : <small className="muted">So&apos;zni bosing — tarjimasi chiqadi</small>}
      </footer>
      {tap && <WordPop tap={tap} onClose={() => setTap(null)} />}
    </div>,
    document.body,
  );
}
