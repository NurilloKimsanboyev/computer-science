"use client";
import Link from "next/link";
import type { useEn } from "@/lib/english/client";
import { XpBar } from "./Fx";
import { BADGES } from "@/lib/english/game";
import { ICON } from "@/lib/english/vocab/icons";
import { addDays, today } from "@/lib/english/progress";
import { dayLog, dueWords, grammarLeft, wordsLeft } from "@/lib/english/progress";

const WD = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
import { GRAMMAR } from "@/lib/english/plan";
import { VOCAB_PLANNED, VUNITS, wordKey } from "@/lib/english/vocab";
import { GRAMMAR_GOALS, LEVEL_UZ, LEVELS, MAX_GRAMMAR_PER_DAY, MAX_WORDS_PER_DAY, WORD_GOALS } from "@/lib/english/types";
import type React from "react";
import { SelectField } from "@/components/ui/select-field";

export type En = ReturnType<typeof useEn>;
const pct = (a: number, b: number) => (b ? Math.min(100, Math.round((100 * a) / b)) : 0);

/** So'nggi 7 kun va nishonlar */
export function BoardSection({ p }: { p: En["p"] }) {
  return (
    <section className="en-board">
      <div className="card en-week">
        <b>📈 So&apos;nggi 7 kun</b>
        <div className="en-week-bars">
          {(() => {
            const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
            const xs = days.map((d) => p.days[d]?.xp ?? 0);
            const mx = Math.max(50, ...xs);
            return days.map((d, i) => (
              <div key={d} title={`${d}: ${xs[i]} XP`} className={d === today() ? "today" : ""}>
                <span>{xs[i] || ""}</span>
                <i style={{ height: `${Math.max(4, (xs[i] / mx) * 100)}%`, opacity: xs[i] ? 1 : 0.25 }} />
                <small>{WD[new Date(d + "T12:00:00").getDay()]}</small>
              </div>
            ));
          })()}
        </div>
      </div>
      <div className="card en-badges">
        <b>🏅 Nishonlar <small className="muted">{p.badges.length}/{BADGES.length}</small></b>
        <div className="en-badge-grid">
          {BADGES.map((b) => {
            const has = p.badges.includes(b.id);
            return <span key={b.id} className={`en-bdg${has ? " on" : ""}`} title={`${b.name} — ${b.desc}`}>{b.icon}</span>;
          })}
        </div>
      </div>
    </section>
  );
}

/** Bugungi reja: so'zlar, takrorlash, grammatika */
export function TodaySection({ en: { p, update, ready, who } }: { en: En }) {
  const log = dayLog(p);
  const due = dueWords(p).length;
  const wl = wordsLeft(p);
  const gl = grammarLeft(p);
  const nextG = GRAMMAR.flatMap((l) => l.units).find((u) => !p.grammar[u.id]?.done);
  const nextV = VUNITS.find((u) => u.words.some((w) => !p.words[wordKey(w)]));
  return (
    <section className="card en-today">
      <div className="en-today-h">
        <h2>📅 Bugungi reja</h2>
        {!ready && <span className="small muted">yuklanmoqda…</span>}
      </div>
      <div className="en-today-grid">
        <div className="en-goal">
          <div className="en-goal-h"><b>Yangi so&apos;zlar</b><span>{log.words}/{p.goal.words}</span></div>
          <div className="en-bar"><i style={{ width: `${pct(log.words, p.goal.words)}%` }} /></div>
          <label className="small">Kunlik maqsad:
            <SelectField value={p.goal.words} onChange={(e) => update((x) => ({ ...x, goal: { ...x.goal, words: Number(e.target.value) } }))}>
              {WORD_GOALS.map((n) => <option key={n} value={n}>{n} ta{n === 10 ? " (tavsiya)" : ""}</option>)}
            </SelectField>
          </label>
          <small className="muted">Chegara: kuniga ko&apos;pi bilan {MAX_WORDS_PER_DAY} ta yangi so&apos;z. Bugun yana {wl.max} ta mumkin.</small>
          {nextV && <Link className="btn pri" href={`/english/words/${nextV.id}`}>{wl.goal > 0 ? "O'rganish" : "Yana o'rganish"} → {nextV.n}-unit</Link>}
        </div>
        <div className="en-goal">
          <div className="en-goal-h"><b>Takrorlash</b><span>{due} ta kutmoqda</span></div>
          <div className="en-bar rev"><i style={{ width: `${due ? pct(log.reviews, log.reviews + due) : log.reviews ? 100 : 0}%` }} /></div>
          <p className="small">Bugun takrorlangan: {log.reviews}. Takrorlashni o&apos;tkazib yubormang — so&apos;zlar xotirada aynan shu bilan qoladi.</p>
          <Link className={`btn${due ? " pri" : ""}`} href="/english/review">{due ? `Takrorlash (${due})` : "Takrorlash"}</Link>
        </div>
        <div className="en-goal">
          <div className="en-goal-h"><b>Grammatika</b><span>{log.grammar}/{p.goal.grammar}</span></div>
          <div className="en-bar gr"><i style={{ width: `${pct(log.grammar, p.goal.grammar)}%` }} /></div>
          <label className="small">Kunlik maqsad:
            <SelectField value={p.goal.grammar} onChange={(e) => update((x) => ({ ...x, goal: { ...x.goal, grammar: Number(e.target.value) } }))}>
              {GRAMMAR_GOALS.map((n) => <option key={n} value={n}>{n} ta mavzu{n === 1 ? " (tavsiya)" : ""}</option>)}
            </SelectField>
          </label>
          <small className="muted">Chegara: kuniga ko&apos;pi bilan {MAX_GRAMMAR_PER_DAY} ta yangi mavzu. Bugun yana {gl.max} ta mumkin.</small>
          {nextG && <Link className="btn pri" href={`/english/grammar/${nextG.id}`}>Davom etish → {nextG.title}</Link>}
        </div>
      </div>
      {who === "guest" && <p className="small muted">Natijalar shu brauzerda saqlanadi. <Link href="/login?next=/english">Tizimga kirsangiz</Link>, istalgan qurilmada ko&apos;rinadi va AI bilan savol-javob ochiladi.</p>}
    </section>
  );
}

/** Uchta test */
export function TestsSection({ p }: { p: En["p"] }) {
  const lastPl = [...p.tests].reverse().find((t) => t.kind === "placement");
  return (
    <section className="en-tests">
      <Link href="/english/test/placement" className="card en-test"><b>🧭 Darajani aniqlash</b><span>{lastPl ? `Oxirgi natija: ${lastPl.level} (${lastPl.score}/${lastPl.of})` : "Qayerdan boshlashni bilish uchun — 10 daqiqa"}</span></Link>
      <Link href="/english/test/grammar" className="card en-test"><b>📝 Grammatika testi</b><span>O&apos;zlashtirilgan mavzular bo&apos;yicha 20 ta savol</span></Link>
      <Link href="/english/test/vocab" className="card en-test"><b>🔤 Lug&apos;at testi</b><span>O&apos;rgangan so&apos;zlaringizdan 20 ta savol</span></Link>
    </section>
  );
}

/** Grammatika darslari ro'yxati */
export function GrammarSection({ p }: { p: En["p"] }) {
  return (
    <section id="grammatika" className="en-sec">
      <h2>📘 Grammatika</h2>
      {GRAMMAR.map((l) => (
        <div key={l.level} className={`en-lvl${l.units.length ? "" : " soon"}`}>
          <div className="en-lvl-h"><span className="chip">{l.level}</span><b>{LEVEL_UZ[l.level]}</b><small>{l.about}</small>{l.units.length > 0 && <span className="en-cnt">{l.units.filter((u) => p.grammar[u.id]?.done).length}/{l.units.length}</span>}</div>
          {l.units.length ? (
            <div className="en-units">
              {l.units.map((u) => {
                const s = p.grammar[u.id];
                return (
                  <Link key={u.id} href={`/english/grammar/${u.id}`} className={`en-unit${s?.done ? " done" : ""}`}>
                    <span className="ic">{s?.done ? "✓" : s?.tries ? "◐" : "○"}</span>
                    <span className="t"><b>{u.title}</b><small data-no-translit>{u.en}</small></span>
                    {s?.best ? <span className="pc">{s.best}%</span> : <span className="pc">{u.minutes} daq</span>}
                  </Link>
                );
              })}
            </div>
          ) : (
            <details className="en-planned"><summary>Rejadagi mavzular ({l.planned.length}) — tez orada</summary><ul>{l.planned.map((t) => <li key={t}>{t}</li>)}</ul></details>
          )}
        </div>
      ))}
    </section>
  );
}

/** Lug'at unitlari ro'yxati */
export function VocabSection({ p }: { p: En["p"] }) {
  return (
    <section id="lugat" className="en-sec">
      <h2>🔤 Lug&apos;at</h2>
      <p className="small">Eng ko&apos;p ishlatiladigan so&apos;zlar, mavzular bo&apos;yicha 20 tadan. Har so&apos;z: ma&apos;nosi, so&apos;z turkumi, misol va talaffuz (🔊).</p>
      {LEVELS.filter((lv) => VUNITS.some((u) => u.level === lv)).map((lv) => (
        <div key={lv} className="en-lvl">
          <div className="en-lvl-h"><span className="chip">{lv}</span><b>{LEVEL_UZ[lv]}</b></div>
          <div className="en-vunits">
            {VUNITS.filter((u) => u.level === lv).map((u) => {
              const n = u.words.filter((w) => p.words[wordKey(w)]).length;
              return (
                <Link key={u.id} href={`/english/words/${u.id}`} className={`en-vu${n === u.words.length ? " done" : ""}`}>
                  <small>{u.n}-unit <span className="en-vu-ic" aria-hidden>{u.words.map((w) => ICON[w.w]).filter(Boolean).slice(0, 4).join("")}</span></small>
                  <b>{u.title}</b>
                  <div className="en-bar"><i style={{ width: `${pct(n, u.words.length)}%` }} /></div>
                  <span>{n}/{u.words.length}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
      {VOCAB_PLANNED.map((v) => (
        <div key={v.level} className="en-lvl soon"><div className="en-lvl-h"><span className="chip">{v.level}</span><b>{LEVEL_UZ[v.level]}</b><small>~{v.words} so&apos;z · {v.about} — tez orada</small></div></div>
      ))}
    </section>
  );
}

export default function EnglishHub({ en, top }: { en: En; top?: React.ReactNode }) {
  const { p } = en;
  const learned = Object.keys(p.words).length;
  const strong = Object.values(p.words).filter((w) => w.b >= 3).length;
  const gDone = Object.values(p.grammar).filter((g) => g.done).length;
  const gTotal = GRAMMAR.reduce((n, l) => n + l.units.length, 0);

  return (
    <div className="wrap en-hub">
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Ingliz tili</div>
      <header className="en-hero">
        <div>
          <span className="en-badge">0 dan · o&apos;zbek tilida</span>
          <h1>Ingliz tili: 0 dan yuqori darajagacha</h1>
          <p>Grammatika A1 → C2 darajalar bo&apos;yicha va eng ko&apos;p ishlatiladigan so&apos;zlar — o&apos;zbekcha tushuntirish, mashqlar, takrorlash tizimi va AI bilan savol-javob. Har kuni oz-ozdan, lekin muntazam.</p>
          {p.level && <p className="small">Darajangiz (test bo&apos;yicha): <b>{p.level} — {LEVEL_UZ[p.level]}</b></p>}
        </div>
        <div className="en-stats">
          <div><b>{learned}</b><span>so&apos;z o&apos;rganilgan</span></div>
          <div><b>{strong}</b><span>mustahkam so&apos;z</span></div>
          <div><b>{gDone}<em>/{gTotal}</em></b><span>grammatika mavzusi</span></div>
        </div>
      </header>

      {top}
      <XpBar p={p} />
      <BoardSection p={p} />

      <TodaySection en={en} />

      <TestsSection p={p} />

      <GrammarSection p={p} />

      <VocabSection p={p} />

      <p className="en-note small muted">Barcha tushuntirishlar, mashqlar va misollar UniBilim tomonidan tuzilgan ochiq material. Tijoriy darsliklar matni ishlatilmagan.</p>
    </div>
  );
}
