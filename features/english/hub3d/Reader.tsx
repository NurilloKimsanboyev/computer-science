"use client";
// Kitobni ochish: kutubxona kitobi yoki foydalanuvchining PDF'i → umumiy o'qish oynasi (book/BookView). Qolgan joy shu yerda eslab qolinadi.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Book, Chapter } from "@/lib/english/library";
import { gain, sfx, toast } from "@/lib/english/game";
import type { EnProgress } from "@/lib/english/types";
import { loadEnVoice } from "@/lib/english/voice";
import { enKey } from "@/lib/english/voiceKey";
import BookView, { type Start } from "../book/BookView";
import { CHUNK, openPdf, PdfText, pdfSource } from "../book/pdf";
import { myBook, myFile, type MyBook } from "../book/shelf";
import { textDoc } from "../book/text";
import type { Source } from "../book/types";
import { hush } from "./voice";

export type Place = { c: number; f: number; done: number[]; at: number };
const KEY = "ub-en-books";
export function places(): Record<string, Place> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; }
}
const save = (id: string, p: Place) => { try { localStorage.setItem(KEY, JSON.stringify({ ...places(), [id]: p })); } catch { /* */ } };
export const dropPlace = (id: string) => { try { const p = places(); delete p[id]; localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* */ } };
export const bookPct = (b: Book, p?: Place) => (p ? Math.round((Math.min(b.ch.length, p.done.length) / b.ch.length) * 100) : 0);

export default function Reader({ book, update, onClose, onAsk }: { book: Book; update: (fn: (p: EnProgress) => EnProgress) => void; onClose: () => void; onAsk: () => void }) {
  const [place, setPlace] = useState<Place>(() => places()[book.id] ?? { c: 0, f: 0, done: [], at: 0 });
  const ref = useRef(place);
  const clips = book.lic.startsWith("CC BY");
  const src = useMemo<Source>(() => ({
    id: book.id, title: book.title, sub: book.author, parts: book.ch, reflow: true,
    load: async (c, box) => {
      const [r, keys] = await Promise.all([fetch(`/en-books/${book.id}/${c + 1}.json`), clips ? loadEnVoice() : null]);
      if (!r.ok) throw new Error(String(r.status));
      const ch = (await r.json()) as Chapter;
      return textDoc({ title: ch.t, emoji: !book.cover && c === 0 ? book.emoji : undefined, paras: ch.p, box, base: `/en-books/${book.id}`, clip: keys ? (t) => keys.has(enKey(t)) : undefined });
    },
  }), [book, clips]);
  const put = useCallback((p: Place) => { ref.current = p; save(book.id, p); }, [book.id]);
  const onPlace = useCallback((s: Start) => put({ ...ref.current, ...s, at: Date.now() }), [put]);
  const finish = (c: number) => {
    if (!ref.current.done.includes(c)) {
      const done = [...ref.current.done, c];
      put({ ...ref.current, done });
      setPlace((p) => ({ ...p, done }));
      sfx("win");
      update((x) => gain(x, 15));
      if (done.length >= book.ch.length) toast({ kind: "badge", text: `📚 «${book.title}» kitobini tugatdingiz!` });
    }
    if (c + 1 >= book.ch.length) onClose();
  };
  return <BookView src={src} start={place} lang="en" base={book.level === "A1" || book.level === "A2" ? 1.15 : 1} clips={clips} done={place.done} onPlace={onPlace} onClose={onClose} onAsk={onAsk} onFinish={finish} finishLabel={(c) => (c + 1 < book.ch.length ? "Keyingi bob →" : "✓ Tugatdim")} />;
}

/** Foydalanuvchining o'z PDF kitobi */
export function MyReader({ id, onClose }: { id: string; onClose: () => void }) {
  const [st, setSt] = useState<{ b: MyBook; pdf: any; src: Source; text: Source } | null>(null);
  const [err, setErr] = useState("");
  const start = useMemo<Start>(() => ({ c: 0, f: places()[id]?.f ?? 0 }), [id]);
  useEffect(() => {
    let on = true, pdf: any = null;
    (async () => {
      const [b, f] = await Promise.all([myBook(id), myFile(id)]).catch(() => [undefined, undefined] as const);
      if (!b || !f) throw new Error("Bu kitob shu brauzerda topilmadi. PDF'ni kutubxonaga qayta yuklang.");
      pdf = await openPdf(f);
      if (!on) return void pdf.destroy();
      const o = { id, title: b.title, sub: b.author || `${b.pages} bet`, pdf, text: new PdfText(pdf) };
      setSt({ b, pdf, src: pdfSource({ ...o, reflow: false }), text: pdfSource({ ...o, reflow: true }) });
    })().catch((e) => on && setErr((e as Error).message || "Kitob ochilmadi."));
    return () => { on = false; hush(); if (pdf) void pdf.destroy(); };
  }, [id]);
  const n = st?.b.pages ?? 1;
  // "Matn" ko'rinishi bo'laklarga bo'lingan: joy asl betga aylantirib saqlanadi
  const conv = useMemo(() => ({
    to: (s: Start) => { const p = Math.min(n - 1, s.f * n + 1e-6), c = Math.floor(p / CHUNK); return { c, f: (Math.floor(p) - c * CHUNK) / Math.min(CHUNK, n - c * CHUNK) }; },
    from: (s: Start) => ({ c: 0, f: (s.c * CHUNK + Math.floor(s.f * Math.min(CHUNK, n - s.c * CHUNK) + 1e-6)) / n }),
  }), [n]);
  const onPlace = useCallback((s: Start, last: boolean, text: boolean) => {
    const f = text ? conv.from(s).f : s.f, o = places()[id];
    save(id, { c: 0, f, done: last && (!text || (s.c + 1) * CHUNK >= n) ? [0] : (o?.done ?? []), at: Date.now() });
  }, [conv, id, n]);
  if (!st)
    return createPortal(
      <div className="en bk p-krem" role="dialog" aria-modal aria-label="Kitob ochilmoqda" style={{ "--ink": "#2b2418", "--pg": "#f8f1e2" } as React.CSSProperties}>
        <header className="bk-h"><button type="button" className="bk-b" onClick={onClose} aria-label="Kutubxonaga qaytish">←</button></header>
        <p className="bk-msg">{err || "Kitob ochilmoqda…"}</p>
      </div>, document.body);
  return <BookView src={st.src} text={{ src: st.text, ...conv }} start={start} lang={st.b.lang} hasText={st.b.text} onPlace={onPlace} onClose={onClose} note="Bu kitob faqat shu qurilmada saqlanadi." />;
}
