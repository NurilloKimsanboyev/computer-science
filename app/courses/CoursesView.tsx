"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Row = { title: string; note?: string; items: { href: string; t: string }[] };
type Variant = { sessions: number; hours: number; topics: number; practice: number; rows: Row[] };
export type CourseData = {
  id: string;
  title: string;
  emoji: string;
  short: string;
  audience: string;
  outcomes: string[];
  v: Record<24 | 36, Variant>;
};

export default function CoursesView({ courses, sessionMin }: { courses: CourseData[]; sessionMin: number }) {
  const [sel, setSel] = useState(courses[0]?.id ?? "");
  const [h, setH] = useState<24 | 36>(24);

  // /courses#web kabi havola bilan kelganda o'sha kurs tanlanadi
  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (courses.some((c) => c.id === id)) setSel(id);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [courses]);

  const pick = (id: string) => {
    setSel(id);
    history.replaceState(null, "", `#${id}`);
  };

  const c = courses.find((x) => x.id === sel) ?? courses[0];
  if (!c) return null;
  const v = c.v[h];

  return (
    <>
      <div className="crs-cards" role="tablist" aria-label="Kurslar">
        {courses.map((x) => {
          const on = x.id === c.id;
          return (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="crs-detail"
              className={`crs-card${on ? " on" : ""}`}
              onClick={() => pick(x.id)}
            >
              <span className="crs-ic" aria-hidden>{x.emoji}</span>
              <b>{x.title}</b>
              <span className="crs-short">{x.short}</span>
              <span className="crs-meta">
                {x.v[24].sessions} yoki {x.v[36].sessions} mashg&apos;ulot · {x.v[24].hours} / {x.v[36].hours} soat
              </span>
            </button>
          );
        })}
      </div>

      <section id="crs-detail" className="crs-detail" role="tabpanel" aria-label={c.title} key={c.id}>
        <div className="crs-head">
          <span className="crs-ic big" aria-hidden>{c.emoji}</span>
          <div>
            <h2>{c.title}</h2>
            <p>{c.short}</p>
          </div>
        </div>

        <div className="crs-cols">
          <div>
            <h3>Kim uchun</h3>
            <p className="crs-muted">{c.audience}</p>
            <h3>Kurs yakunida talaba</h3>
            <ul className="crs-out">
              {c.outcomes.map((o) => <li key={o}>{o}</li>)}
            </ul>
          </div>

          <div className="crs-pick">
            <h3>Variantni tanlang</h3>
            <div className="crs-var" role="radiogroup" aria-label="Kurs davomiyligi">
              {([24, 36] as const).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={h === k} className={h === k ? "on" : ""} onClick={() => setH(k)}>
                  <b>{c.v[k].hours} soat</b>
                  <small>{c.v[k].sessions} mashg&apos;ulot</small>
                </button>
              ))}
            </div>
            <dl className="crs-stats">
              <div><dt>Mashg&apos;ulotlar</dt><dd>{v.sessions} × {sessionMin} daq.</dd></div>
              <div><dt>Ustoz bilan</dt><dd>{v.hours} soat</dd></div>
              <div><dt>Platformadagi mavzular</dt><dd>{v.topics} ta</dd></div>
              <div><dt>Amaliyot va loyiha</dt><dd>{v.practice} ta mashg&apos;ulot</dd></div>
            </dl>
          </div>
        </div>

        <h3 className="crs-plan-h">Mashg&apos;ulotma-mashg&apos;ulot reja <span>({v.sessions} ta, har biri {sessionMin} daqiqa)</span></h3>
        <ol className="crs-plan">
          {v.rows.map((r, i) => (
            <li key={i}>
              <span className="crs-n">{i + 1}</span>
              <div className="crs-body">
                <b>{r.title}</b>
                {r.note && <span className="crs-note">{r.note}</span>}
                {r.items.length > 0 && (
                  <div className="crs-mats">
                    {r.items.map((m) => (
                      <Link key={m.href} href={m.href} className="crs-mat">{m.t}</Link>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
