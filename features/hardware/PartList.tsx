"use client";
import { useCallback, useEffect, useState } from "react";
import type { Deep } from "@/lib/content/hardware/partDeepTypes";

type Item = { name: string; desc: string; deep?: Deep };

export default function PartList({ items, emoji }: { items: Item[]; emoji: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, go]);

  const it = open === null ? null : items[open];
  const d = it?.deep;

  return (
    <>
      <ul className="partlist">
        {items.map((p, i) => (
          <li key={p.name} className="partitem" role="button" tabIndex={0} onClick={() => setOpen(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(i); } }}>
            <b>{p.name}</b>
            <span>{p.desc}</span>
            <em className="pd-more">Batafsil: tarixi, ishlab chiqarilishi, kelajagi →</em>
          </li>
        ))}
      </ul>

      {it && (
        <div className="pd-back" onClick={() => setOpen(null)}>
          <div className="pd-modal" role="dialog" aria-modal="true" aria-label={it.name} onClick={(e) => e.stopPropagation()}>
            <div className="pd-head">
              <div className="pd-ico">{emoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="pd-count">{(open ?? 0) + 1} / {items.length}</div>
                <h2>{it.name}</h2>
                <p>{it.desc}</p>
              </div>
              <button className="pd-x" onClick={() => setOpen(null)} aria-label="Yopish">✕</button>
            </div>

            {d ? (
              <div className="pd-body">
                <div className="pd-stats">
                  {d.s.map(([v, l], i) => (
                    <div key={i} className="pd-stat" style={{ animationDelay: `${i * 90}ms` }}>
                      <b>{v}</b>
                      <small>{l}</small>
                    </div>
                  ))}
                </div>

                <section className="pd-card">
                  <h3>Qayerdan paydo bo'lgan va kim o'ylab topgan?</h3>
                  <p>{d.w}</p>
                </section>

                <section>
                  <h3>Rivojlanish xronologiyasi</h3>
                  <div className="pd-tl">
                    {d.t.map(([y, e], i) => (
                      <div key={i} className="pd-ev" style={{ animationDelay: `${i * 110}ms` }}>
                        <div className="pd-dot" />
                        <b>{y}</b>
                        <span>{e}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="pd-card pd-made">
                  <div className="pd-flags">{d.f}</div>
                  <div>
                    <h3>Qayerda ishlab chiqariladi?</h3>
                    <p>{d.m}</p>
                  </div>
                </section>

                <section>
                  <h3>Qayerda va qaysi sohalarda qo'llaniladi?</h3>
                  <div className="pd-uses">
                    {d.u.map((u, i) => {
                      const sp = u.indexOf(" ");
                      return (
                        <div key={i} className="pd-use" style={{ animationDelay: `${i * 70}ms` }}>
                          <span>{u.slice(0, sp)}</span>
                          <small>{u.slice(sp + 1)}</small>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="pd-nf">
                  <div className="pd-now">
                    <h3>Hozirgi holat</h3>
                    <p>{d.n}</p>
                  </div>
                  <div className="pd-arrow">➜</div>
                  <div className="pd-future">
                    <h3>Kelajakdagi o'rni</h3>
                    <p>{d.x}</p>
                  </div>
                </section>
              </div>
            ) : (
              <div className="pd-body"><p style={{ color: "var(--muted)" }}>Bu qism uchun batafsil ma'lumot tayyorlanmoqda.</p></div>
            )}

            <div className="pd-foot">
              <button className="btn" onClick={() => go(-1)}>← Oldingi</button>
              <button className="btn" onClick={() => setOpen(null)}>Yopish</button>
              <button className="btn pri" onClick={() => go(1)}>Keyingi →</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
