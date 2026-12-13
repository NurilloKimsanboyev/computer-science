"use client";
import Link from "next/link";
import { useMemo } from "react";
import AnimInfo from "@/features/learn/blocks/AnimInfo";
import { PACE_LABEL, PASS, badgesOf, depthOf, lessonXp, paceOf, rankOf, stats, dayKey } from "@/lib/si/engine";
import { SI_LESSONS, SI_MODULES, SI_TOTAL_MIN } from "@/lib/si/course";
import type { Depth, LessonState } from "@/lib/si/types";
import { updateSi, useSi } from "./useSi";
import SiBoard from "./SiBoard";

const DAILY_GOAL = 60;

function status(s: LessonState | undefined, open: boolean) {
  if (!open) return { icon: "🔒", cls: "lock", txt: "Yopiq — oldingi darsdan kamida 60% oling" };
  if (s?.mastered) return { icon: s.challenge ? "🚀" : "🏆", cls: "done", txt: s.challenge ? "O'zlashtirildi + qo'shimcha sinov" : "O'zlashtirildi" };
  if (s?.attempts) return { icon: "🔁", cls: "work", txt: `Eng yaxshi natija ${s.best ?? 0}% — mustahkamlang` };
  return { icon: "▶", cls: "open", txt: "Boshlash" };
}

export default function CourseMap({ guest }: { guest: boolean }) {
  const { p } = useSi();
  const st = stats(p);
  const rank = rankOf(st.xp);
  const pace = paceOf(p);
  const badges = badgesOf(p, SI_MODULES);
  const today = p.days[dayKey()] ?? 0;
  const openSet = useMemo(() => {
    const s = new Set<string>();
    SI_LESSONS.forEach((l, i) => {
      if (i === 0 || (p.lessons[SI_LESSONS[i - 1].id]?.best ?? 0) >= PASS) s.add(l.id);
    });
    return s;
  }, [p]);
  const nextL = SI_LESSONS.find((l) => openSet.has(l.id) && !p.lessons[l.id]?.mastered) ?? SI_LESSONS.find((l) => !p.lessons[l.id]?.mastered);
  const allDone = st.mastered === SI_LESSONS.length;
  const setDepth = (d: Depth) => updateSi((x) => ({ ...x, depth: d }));

  return (
    <div className="si-map">
      <section className="si-hero">
        <div className="si-hero-l">
          <span className="si-kicker">🤖 Maktab o'quvchilari uchun · 0 dan</span>
          <h1>Sun'iy intellekt: noldan tushunib o'rganamiz</h1>
          <p>{SI_MODULES.length} ta modul · {SI_LESSONS.length} ta dars · ~{Math.round(SI_TOTAL_MIN / 60)} soat. Har mavzudan keyin test, kerak bo'lsa — boshqacha va chuqurroq tushuntirish. Kurs sizning sur'atingizga moslashadi.</p>
          <div className="si-cta">
            {nextL && <Link className="btn primary big" href={`/si/${nextL.id}`}>{st.attempted ? "▶ Davom etish" : "🚀 Boshlash"}: {nextL.emoji} {nextL.title}</Link>}
          </div>
        </div>
        <div className="si-hero-r">
          <div className="si-rank">
            <span className="si-rank-ic">{rank.icon}</span>
            <div>
              <div className="si-mute">{rank.level}-daraja</div>
              <b>{rank.name}</b>
            </div>
          </div>
          <div className="si-meter big"><i style={{ width: `${Math.round(rank.frac * 100)}%` }} /></div>
          <div className="si-mute">{st.xp} XP{rank.next ? ` · keyingi daraja «${rank.next.name}» uchun yana ${rank.next.xp - st.xp} XP` : " · eng yuqori daraja!"}</div>
          <div className="si-chips">
            <span>🏆 {st.mastered}/{SI_LESSONS.length} dars</span>
            <span>🔥 {st.streak} kun</span>
            <span title={PACE_LABEL[pace].about}>{PACE_LABEL[pace].icon} {PACE_LABEL[pace].name}</span>
            {st.calibration != null && <span title="«Aniq bilaman» deb belgilagan javoblaringizning necha foizi to'g'ri">🎯 {st.calibration}%</span>}
          </div>
          <div className="si-goal-d">
            <div className="si-mute">Bugungi maqsad: {Math.min(today, DAILY_GOAL)}/{DAILY_GOAL} XP {today >= DAILY_GOAL && "✅"}</div>
            <div className="si-meter"><i style={{ width: `${Math.min(100, (today / DAILY_GOAL) * 100)}%`, background: "#f59e0b" }} /></div>
          </div>
          <div className="si-depth" role="radiogroup" aria-label="Tushuntirish chuqurligi">
            <span className="si-mute">Tushuntirish:</span>
            {(["auto", "short", "deep"] as Depth[]).map((d) => (
              <button key={d} role="radio" aria-checked={p.depth === d} className={p.depth === d ? "on" : ""} onClick={() => setDepth(d)}>
                {d === "auto" ? `🤖 Avto (${depthOf({ ...p, depth: "auto" }) === "short" ? "qisqa" : depthOf({ ...p, depth: "auto" }) === "deep" ? "chuqur" : "me'yoriy"})` : d === "short" ? "⚡ Qisqa" : "🔬 Chuqur"}
              </button>
            ))}
          </div>
          {guest && <p className="si-mute">Natijalar shu brauzerda saqlanmoqda. <Link href="/login?next=/si">Tizimga kiring</Link> — ular hisobingizga o'tadi va reytingga qo'shiladi.</p>}
        </div>
      </section>

      <details className="si-how">
        <summary>🧭 Bu kurs qanday o'qitadi? (dunyodagi samarali metodikalar)</summary>
        <AnimInfo
          spec={{
            kind: "cycle",
            title: "Har bir dars sikli",
            items: [
              { icon: "📖", label: "O'rganish", text: "Infografika, hayotiy o'xshatish, ishlangan misol va interaktiv tajriba (dual coding)." },
              { icon: "🔤", label: "Faol eslash", text: "Atamalarni javobga qaramay eslash — retrieval practice." },
              { icon: "📝", label: "Mastery test", text: "80% — o'zlashtirish chegarasi (Bloom). Har javobdan keyin darhol izoh." },
              { icon: "🔁", label: "Moslashuv", text: "Yaxshi o'zlashtirilmasa — boshqacha, soddaroq tushuntirish va yangi savollar." },
              { icon: "🗓️", label: "Takrorlash", text: "Har testga oldingi darslardan savollar qo'shiladi — spaced repetition." },
              { icon: "🎯", label: "Metakognitsiya", text: "«Aniq bilaman / taxmin» — o'z bilimingizni to'g'ri baholashni o'rganasiz." },
              { icon: "🗣️", label: "Feynman usuli", text: "O'z so'zingiz bilan tushuntirish — chuqur tushunish belgisi." },
            ],
          }}
        />
      </details>

      <div className="si-mods">
        {SI_MODULES.map((m, mi) => {
          const ls = m.lessons;
          const done = ls.filter((l) => p.lessons[l.id]?.mastered).length;
          const bossOpen = ls.every((l) => (p.lessons[l.id]?.best ?? 0) >= PASS);
          const boss = p.bosses[m.id];
          return (
            <section key={m.id} className="si-mod" style={{ ["--mc" as string]: m.color }}>
              <header>
                <span className="si-mod-ic">{m.emoji}</span>
                <div>
                  <div className="si-mute">{mi + 1}-modul · {done}/{ls.length} o'zlashtirildi</div>
                  <h2>{m.title}</h2>
                  <p className="si-mute">{m.about}</p>
                </div>
              </header>
              <div className="si-meter"><i style={{ width: `${(done / ls.length) * 100}%`, background: m.color }} /></div>
              <ol className="si-path">
                {ls.map((l) => {
                  const s = p.lessons[l.id];
                  const open = openSet.has(l.id);
                  const sx = status(s, open);
                  const inner = (
                    <>
                      <span className="si-node">{sx.icon}</span>
                      <span className="si-ln">
                        <b>{l.emoji} {l.title}</b>
                        <small>{sx.txt} · ~{l.minutes} daq{lessonXp(s) ? ` · ${lessonXp(s)} XP` : ""}</small>
                      </span>
                    </>
                  );
                  return (
                    <li key={l.id} className={`si-li ${sx.cls}`}>
                      {open ? <Link href={`/si/${l.id}`}>{inner}</Link> : <div aria-disabled>{inner}</div>}
                    </li>
                  );
                })}
                <li className={`si-li boss ${bossOpen ? "open" : "lock"}`}>
                  {bossOpen ? (
                    <Link href={`/si/boss/${m.id}`}>
                      <span className="si-node">{boss != null && boss >= 70 ? "👑" : "👾"}</span>
                      <span className="si-ln"><b>Boss jangi: {m.title}</b><small>{boss != null ? `Eng yaxshi natija ${boss}%` : "Moduldagi barcha mavzular aralash · 3 ta yurak"}</small></span>
                    </Link>
                  ) : (
                    <div aria-disabled>
                      <span className="si-node">🔒</span>
                      <span className="si-ln"><b>Boss jangi</b><small>Moduldagi barcha darslardan 60%+ oling</small></span>
                    </div>
                  )}
                </li>
              </ol>
            </section>
          );
        })}
      </div>

      <section className="si-badges">
        <h2>Nishonlar ({badges.filter((b) => b.ok).length}/{badges.length})</h2>
        <div className="si-bgrid">
          {badges.map((b) => (
            <div key={b.id} className={`si-badge${b.ok ? " ok" : ""}`} title={b.desc}>
              <span>{b.ok ? b.icon : "🔒"}</span>
              <b>{b.title}</b>
              <small>{b.desc}</small>
            </div>
          ))}
        </div>
      </section>

      {allDone && (
        <section className="si-cert">
          <div className="si-cert-in">
            <div>🎓</div>
            <h2>Sertifikat</h2>
            <p>«Sun'iy intellekt: noldan» kursini muvaffaqiyatli tamomladi</p>
            <p className="si-mute">{SI_LESSONS.length} ta dars · {st.xp} XP · {rank.name} · UniBilim</p>
            <button className="btn" onClick={() => window.print()}>🖨️ Chop etish / PDF</button>
          </div>
        </section>
      )}

      <SiBoard guest={guest} />
    </div>
  );
}
