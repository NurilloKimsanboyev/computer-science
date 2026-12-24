"use client";
// "Mening kitoblarim": PDF yuklash (tugma yoki sudrab tashlash) va yuklangan kitoblar javoni.
import { useCallback, useEffect, useRef, useState } from "react";
import { dropPlace, places, type Place } from "../hub3d/Reader";
import { addPdf, MAX_MB, myBooks, removeBook, type MyBook } from "./shelf";

export default function MyShelf({ onOpen, tick }: { onOpen: (id: string) => void; tick: number }) {
  const [list, setList] = useState<MyBook[]>([]);
  const [pl, setPl] = useState<Record<string, Place>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);
  const [del, setDel] = useState("");
  const inp = useRef<HTMLInputElement>(null);
  const refresh = useCallback(() => { setPl(places()); void myBooks().then(setList); }, []);
  useEffect(refresh, [refresh, tick]);
  const add = async (f?: File | null) => {
    if (!f || busy) return;
    setBusy(true); setErr("");
    try { const b = await addPdf(f); refresh(); onOpen(b.id); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); if (inp.current) inp.current.value = ""; }
  };
  return (
    <section className="ms" aria-label="Mening kitoblarim">
      <button type="button" className={`ms-add${over ? " over" : ""}`} disabled={busy} onClick={() => inp.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void add(e.dataTransfer.files[0]); }}>
        <i aria-hidden>{busy ? <span className="bk-spin" /> : "＋"}</i>
        <span><b>{busy ? "Kitob tayyorlanmoqda…" : "O'z PDF kitobingizni yuklang"}</b><small>Varaqlab o&apos;qing yoki tinglang. {MAX_MB} MB gacha, faqat shu qurilmada saqlanadi</small></span>
      </button>
      <input ref={inp} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => void add(e.target.files?.[0])} />
      {err && <p className="eh-off" role="alert">{err}</p>}
      {list.length > 0 && (
        <div className="eh-books">
          {list.map((b) => {
            const p = pl[b.id], k = p?.done.length ? 100 : Math.round((p?.f ?? 0) * 100);
            return (
              <div key={b.id} className="ms-b">
                <button type="button" className="eh-book" onClick={() => onOpen(b.id)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <span className="eh-cov ms-cov"><img src={b.cover} alt="" /></span>
                  <b data-no-translit>{b.title}</b>
                  {b.author && <small data-no-translit>{b.author}</small>}
                  <span className="eh-meta"><i>PDF</i>{b.pages} bet{!b.text && " · skaner"}{k > 0 && <em>{k === 100 ? "✓ o'qildi" : `${k}%`}</em>}</span>
                </button>
                {del === b.id
                  ? <div className="ms-del"><span>O&apos;chirilsinmi?</span><button type="button" onClick={() => { setDel(""); dropPlace(b.id); void removeBook(b.id).then(refresh); }}>Ha</button><button type="button" onClick={() => setDel("")}>Yo&apos;q</button></div>
                  : <button type="button" className="ms-x" onClick={() => setDel(b.id)} aria-label={`${b.title}: o'chirish`}>✕</button>}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
