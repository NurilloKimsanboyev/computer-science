"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSat } from "@/lib/sat/client";
import { fmtSum } from "@/lib/config/plans";
import type { SatSection } from "@/lib/sat/types";

export type HubLesson = { id: string; title: string; en: string; minutes: number; free: boolean; open: boolean };
export type HubUnit = { id: string; section: SatSection; level: number; levelName: string; levelScore: string; title: string; en: string; about: string; planned: string[]; lessons: HubLesson[] };

type Props = {
  units: HubUnit[];
  sections: Record<SatSection, { uz: string; en: string }>;
  mocks: { id: string; title: string }[];
  access: { who: "guest" | "student" | "staff"; full: boolean; until: string | null };
  sale: { price: number } | null;
};

const fmtDate = (s: string | null) => (s ? new Date(s).toLocaleDateString("uz-UZ", { day: "numeric", month: "long", year: "numeric" }) : "");

export default function SatHub({ units, sections, mocks, access, sale }: Props) {
  const { p } = useSat();
  const [sec, setSec] = useState<SatSection>("math");
  const all = units.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
  const mastered = all.filter((l) => p.lessons[l.id]?.mastered).length;
  const best = p.mocks.filter((m) => m.kind === "full").reduce((b, m) => Math.max(b, m.total), 0);
  const last = [...p.mocks].reverse().find((m) => m.kind === "full");

  // diagnostika bo'yicha tavsiya etilgan daraja
  const startLevel = useMemo(() => {
    const d = p.diag;
    if (!d) return null;
    const f = (s: SatSection) => {
      const doms = s === "math" ? ["algebra", "advanced", "data", "geometry"] : ["info", "craft", "expression", "conventions"];
      const [c, t] = doms.reduce(([c, t], k) => [c + (d.byDomain[k]?.[0] ?? 0), t + (d.byDomain[k]?.[1] ?? 0)], [0, 0]);
      const r = t ? c / t : 0;
      return r < 0.35 ? 0 : r < 0.6 ? 1 : r < 0.85 ? 2 : 3;
    };
    return { math: f("math"), rw: f("rw") } as Record<SatSection, number>;
  }, [p.diag]);

  const nextLesson = (s: SatSection) => all.find((l) => l.unit.section === s && l.open && !p.lessons[l.id]?.mastered && (startLevel ? l.unit.level >= Math.min(startLevel[s], 1) : true));

  const status = access.who === "staff" ? "Administrator: barcha bo'limlar ochiq" : access.full ? `Obuna faol: ${fmtDate(access.until)} gacha` : null;

  return (
    <div className="wrap sat-hub">
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / SAT®ga tayyorlov</div>
      <header className="sat-hero">
        <div>
          <span className="sat-kicker">UniBilim · SAT®ga tayyorlov</span>
          <h1>SAT: 0 dan yuqori darajagacha</h1>
          <p>
            Math va Reading &amp; Writing — o&apos;zbekcha tushuntirish, inglizcha atamalar bilan. Har mavzudan keyin test: 80% to&apos;plamasangiz, mavzu boshqacha
            tushuntiriladi va qayta mustahkamlanadi. Tayyor bo&apos;lgach — real formatdagi sinov imtihoni.
          </p>
          {status && <div className="msg good" style={{ display: "inline-block", marginTop: 6 }}>{status}</div>}
        </div>
        <div className="sat-stats">
          <div><b>{mastered}<em>/{all.length}</em></b><span>dars o&apos;zlashtirildi</span></div>
          <div><b>{p.diag ? p.diag.total : "—"}</b><span>diagnostika</span></div>
          <div><b>{best || "—"}</b><span>eng yaxshi sinov bali</span></div>
        </div>
      </header>

      <ol className="sat-how">
        <li><b>1. Diagnostika</b><span>24 savol, 30 daqiqa — darajangiz aniqlanadi</span></li>
        <li><b>2. Reja</b><span>Sizga mos darajadan boshlaysiz</span></li>
        <li><b>3. Dars → test</b><span>80% — o&apos;zlashtirildi; past bo&apos;lsa — qayta tushuntirish</span></li>
        <li><b>4. Sinov imtihoni</b><span>Real format: 98 savol, 2 soat 14 daqiqa</span></li>
      </ol>

      <div className="sat-top-grid">
        <section className="card sat-diag">
          <h2>🧭 Diagnostika testi <span className="chip free">bepul</span></h2>
          {p.diag ? (
            <>
              <p>Natijangiz: <b>{p.diag.total}</b> (R&amp;W {p.diag.rw} · Math {p.diag.math}) — {p.diag.correct}/{p.diag.of} to&apos;g&apos;ri.</p>
              {startLevel && (
                <p className="small">Tavsiya: Math — <b>{startLevel.math}-daraja</b>dan, Reading &amp; Writing — <b>{startLevel.rw}-daraja</b>dan boshlang.</p>
              )}
              <Link href="/sat/diagnostic" className="btn">Qayta topshirish</Link>
            </>
          ) : (
            <>
              <p>Nimani bilishingiz va nimani o&apos;rganishingiz kerakligini aniqlaymiz. 12 ta Math + 12 ta Reading &amp; Writing savoli, osondan qiyinga.</p>
              <Link href="/sat/diagnostic" className="btn pri big">Diagnostikadan boshlash →</Link>
            </>
          )}
        </section>
        <section className="card sat-mock">
          <h2>📝 Sinov imtihonlari</h2>
          {mocks.map((m) => {
            const res = p.mocks.filter((x) => x.id.startsWith(m.id + "-"));
            const top = res.reduce((b, x) => Math.max(b, x.total), 0);
            return (
              <div key={m.id} className="sat-mock-row">
                <div>
                  <b>{m.title}</b>
                  <span className="small">4 modul · adaptiv · taxminiy ball 400–1600{top ? ` · eng yaxshi: ${top}` : ""}</span>
                </div>
                {access.full ? <Link href={`/sat/mock/${m.id}`} className="btn pri">{res.length ? "Qayta topshirish" : "Boshlash"}</Link> : <Link href="#obuna" className="btn">🔒 Obuna bilan</Link>}
              </div>
            );
          })}
          {last && <p className="small">Oxirgi natija: <b>{last.total}</b> (R&amp;W {last.rw} · Math {last.math}), {fmtDate(last.at)}</p>}
        </section>
      </div>

      <section className="sat-plan">
        <div className="sat-plan-h">
          <h2>O&apos;quv reja</h2>
          <div className="sat-tabs" role="tablist">
            {(["math", "rw"] as SatSection[]).map((s) => (
              <button key={s} role="tab" aria-selected={sec === s} className={sec === s ? "on" : ""} onClick={() => setSec(s)}>
                {sections[s].uz} <small data-no-translit>{sections[s].en}</small>
              </button>
            ))}
          </div>
        </div>
        {(() => {
          const n = nextLesson(sec);
          return n ? (
            <Link href={`/sat/lesson/${n.id}`} className="sat-next">
              <span>Keyingi qadam</span>
              <b>{n.title}</b>
              <small>{n.unit.title} · ~{n.minutes} daqiqa</small>
              <em>Davom etish →</em>
            </Link>
          ) : null;
        })()}
        <div className="sat-units">
          {units.filter((u) => u.section === sec).map((u) => {
            const done = u.lessons.filter((l) => p.lessons[l.id]?.mastered).length;
            const rec = startLevel && startLevel[sec] === u.level;
            return (
              <article key={u.id} id={u.id} className={`sat-unit lv${u.level}${u.lessons.length ? "" : " soon"}`}>
                <div className="sat-unit-h">
                  <span className="sat-lv">{u.level}-daraja · {u.levelName} <small>{u.levelScore}</small></span>
                  {rec && <span className="chip rec">Sizga tavsiya</span>}
                  {u.lessons.length > 0 && <span className="sat-unit-p">{done}/{u.lessons.length}</span>}
                </div>
                <h3>{u.title}</h3>
                <p className="sat-en" data-no-translit>{u.en}</p>
                <p className="small">{u.about}</p>
                {u.lessons.length > 0 ? (
                  <ul className="sat-lessons">
                    {u.lessons.map((l) => {
                      const s = p.lessons[l.id];
                      return (
                        <li key={l.id}>
                          {l.open ? (
                            <Link href={`/sat/lesson/${l.id}`} className={s?.mastered ? "done" : ""}>
                              <span className="ic">{s?.mastered ? "✓" : s?.attempts ? "◐" : "○"}</span>
                              <span className="t">{l.title}</span>
                              {l.free && !access.full && <span className="chip free">bepul</span>}
                              {s?.best ? <span className="pc">{s.best}%</span> : <span className="pc">{l.minutes} daq</span>}
                            </Link>
                          ) : (
                            <Link href="#obuna" className="locked">
                              <span className="ic">🔒</span>
                              <span className="t">{l.title}</span>
                              <span className="pc">{l.minutes} daq</span>
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <details className="sat-planned">
                    <summary>Rejadagi darslar ({u.planned.length}) — hali qo&apos;shilmagan</summary>
                    <ul>{u.planned.map((t) => <li key={t}>{t}</li>)}</ul>
                  </details>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="card sat-sub" id="obuna">
        <h2>🎓 SAT obunasi</h2>
        {access.full ? (
          <p>{status}. Barcha darslar va sinov imtihonlari ochiq.</p>
        ) : (
          <>
            <ul className="clean">
              <li>Bepul: diagnostika testi va har bo&apos;limning dastlabki 2 ta darsi</li>
              <li>Obuna bilan: barcha darslar, qayta tushuntirishlar, qiyin savollar va real formatdagi sinov imtihonlari</li>
            </ul>
            {sale ? (
              <div className="row" style={{ gap: 10, alignItems: "center" }}>
                <b className="sat-price">{fmtSum(sale.price)} <small>/ 30 kun</small></b>
                {access.who === "guest" ? <Link href="/login?next=/subscribe%23sat" className="btn pri">Kirish va obuna bo&apos;lish</Link> : <Link href="/subscribe#sat" className="btn pri">Obuna bo&apos;lish →</Link>}
              </div>
            ) : (
              <p className="small">SAT obunasi hozircha sotuvda emas.</p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
