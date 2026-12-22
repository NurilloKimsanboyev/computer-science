"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Me } from "@/lib/progress/account";
import type { Unlocks } from "@/lib/content/catalog/unlocks";
import { useProgress, type Progress } from "@/lib/progress/progress";
import { dayKey } from "@/lib/progress/progressMerge";
import { lessonSections as allSections, type LessonSection } from "@/lib/content/lessons/lessons";
import { LEARN_PATH, EXTRA_STAGE, pathPos } from "@/lib/content/catalog/learnPath";
import { fmtDate } from "@/lib/utils/format";
import { countable, isMastered } from "@/lib/progress/mastery";
import { useMiniApp } from "@/lib/telegram/miniapp";
import DailyFact from "@/features/home/DailyFact";
import { factIndexFor } from "@/lib/content/lessons/facts";

/* =====================================================================
   O'quvchi dashboardi — zamonaviy EdTech andozalari asosida:
   • Duolingo: streak 🔥, kunlik maqsad halqasi, XP va daraja, yutuqlar
   • Coursera / Udemy: "Davom etish" kartasi — keyingi dars bir bosishda
   • Khan Academy: bosqich va bo'limlar bo'yicha o'zlashtirish (mastery) halqalari
   • GitHub / Codecademy: faollik xaritasi (oxirgi 15 hafta)
   ===================================================================== */

const GOAL = 3; // kunlik maqsad: 3 ta amal (dars, mashq yoki o'yin)
const DAY = 86400000;
const WEEK = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

const CHALLENGES = [
  { href: "/typing/games/jump", icon: "🏃", t: "Super Mario", d: "Kamida 3-darajaga yeting" },
  { href: "/typing/test", icon: "⏱️", t: "Tezlik testi", d: "60 soniyalik testda rekordingizni yangilang" },
  { href: "/typing/games/mole", icon: "🔨", t: "Whack-A-Mole", d: "60 soniyada 30 ta ko'rsichqon" },
  { href: "/quiz/drill", icon: "🎯", t: "Shortkey mashqi", d: "Xatosiz 10 ta savol" },
  { href: "/typing/games/strike", icon: "🎯", t: "Counter Strike", d: "3-raundgacha omon qoling" },
  { href: "/builder", icon: "🔧", t: "3D yig'ish", d: "Kompyuterni 3 yulduz bilan yig'ing" },
];

const shift = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const mondayIdx = (d: Date) => (d.getDay() + 6) % 7;

function Ring({ v, size = 64, stroke = 7, color = "var(--brand)", children }: { v: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, v));
  return (
    <span className="ld-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dasharray .8s ease" }} />
      </svg>
      <span className="ld-ring-in">{children}</span>
    </span>
  );
}

export default function StudentDashboard({ me, u, demo }: { me: Me; u: Unlocks; demo?: Progress }) {
  const real = useProgress();
  const p = demo ?? real;
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const today = now ?? new Date(0);

  const mini = useMiniApp(); // Mini App'da Typing yo'q
  const lessonSections = useMemo(() => (mini ? allSections.filter((s) => s.id !== "typing") : allSections), [mini]);
  // Tugatilgan dars: dars oxiridagi tekshiruvda o'zlashtirilgan (80%+); simulyator va laboratoriyalar — ochib ko'rilgan bo'lsa
  const done = useMemo(() => {
    const out = new Set(u.done ?? []);
    for (const l of lessonSections.flatMap((s) => s.lessons)) if (countable(l.href) ? isMastered(p, l.href) : p.visited.includes(l.href)) out.add(l.href);
    return out;
  }, [u.done, p, lessonSections]);
  const isOpen = (h: string) => u.all || u.keys.includes(h);
  const all = lessonSections.flatMap((s) => s.lessons);
  const total = all.length;
  const doneN = all.filter((l) => done.has(l.href)).length;
  const next = all.find((l) => isOpen(l.href) && !done.has(l.href));
  const nextSec = next ? lessonSections.find((s) => s.lessons.some((l) => l.href === next.href)) : undefined;

  /* ---- faollik: streak, bugun, hafta ---- */
  const days = p.days ?? {};
  const cnt = (d: Date) => days[dayKey(d)] ?? 0;
  const todayN = now ? cnt(today) : 0;
  let streak = 0;
  if (now) {
    let d = todayN > 0 ? today : shift(today, -1); // bugun hali o'qimagan bo'lsa ham kechagi streak saqlanadi
    while (cnt(d) > 0) { streak++; d = shift(d, -1); }
  }
  const atRisk = now && todayN === 0 && streak > 0;
  const bestStreak = useMemo(() => {
    const ks = Object.keys(days).filter((k) => days[k] > 0).sort();
    let best = 0, run = 0, prev = 0;
    for (const k of ks) {
      const t = Date.parse(k + "T12:00:00");
      run = prev && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = t;
    }
    return best;
  }, [days]);

  /* ---- XP va daraja ---- */
  const typingStars = Object.values(p.typing).reduce((n, t) => n + t.stars, 0);
  const quizRight = Object.values(p.quiz).reduce((n, q) => n + q.best, 0);
  const actions = Object.values(days).reduce((n, v) => n + v, 0);
  const xp = doneN * 20 + typingStars * 10 + quizRight * 5 + Math.min(actions, 2000) * 2;
  const level = Math.floor(Math.sqrt(xp / 60)) + 1;
  const lvFrom = 60 * (level - 1) ** 2, lvTo = 60 * level ** 2;

  /* ---- ko'rsatkichlar ---- */
  const bestWpm = Math.max(0, ...Object.values(p.typing).map((t) => t.wpm), ...Object.entries(p.scores).filter(([k]) => k.startsWith("test:") || k === "race").map(([, v]) => v));
  const quizList = Object.values(p.quiz);
  const quizAcc = quizList.length ? Math.round((quizList.reduce((n, q) => n + q.best / q.total, 0) / quizList.length) * 100) : 0;
  const games = ["jump", "mole", "strike", "stars", "archer", "rain", "race", "blitz"];
  const gamesPlayed = games.filter((g) => (p.scores[g] ?? 0) > 0).length;

  /* ---- yutuqlar ---- */
  const badges = [
    { i: "👣", t: "Birinchi qadam", d: "1 ta darsni tugating", ok: doneN >= 1 },
    { i: "📚", t: "Bilimdon", d: "10 ta dars", ok: doneN >= 10 },
    { i: "🏔️", t: "Yarim yo'l", d: "Darslarning yarmi", ok: total > 0 && doneN >= total / 2 },
    { i: "🔥", t: "Olov", d: "3 kunlik streak", ok: bestStreak >= 3 },
    { i: "🏆", t: "Haftalik qahramon", d: "7 kunlik streak", ok: bestStreak >= 7 },
    { i: "⚡", t: "Tez barmoqlar", d: "40 WPM tezlik", ok: bestWpm >= 40 },
    { i: "🎓", t: "A'lochi", d: "Quizda 100%", ok: quizList.some((q) => q.best === q.total) },
    { i: "🔧", t: "Usta yig'uvchi", d: "3D yig'ishda 3 ⭐", ok: (p.scores["build:pc"] ?? 0) >= 3 },
    { i: "🎮", t: "O'yinchi", d: "3 xil o'yin o'ynang", ok: gamesPlayed >= 3 },
    { i: "🎯", t: "Snayper", d: "Counter Strike: 1000 ball", ok: (p.scores.strike ?? 0) >= 1000 },
  ];
  if (mini) for (const t of ["Tez barmoqlar", "O'yinchi", "Snayper"]) badges.splice(badges.findIndex((b) => b.t === t), 1); // typing yutuqlari
  const badgesOk = badges.filter((b) => b.ok).length;

  /* ---- bosqichlar (Khan Academy uslubida) ---- */
  const stages = useMemo(() => {
    const groups = LEARN_PATH.map((st) => ({ name: st.short, sub: st.sub, color: st.color, secs: [] as LessonSection[] }));
    const extra = { name: EXTRA_STAGE, sub: "Mashq va qo'shimcha mavzular", color: "#8B5CF6", secs: [] as LessonSection[] };
    for (const s of lessonSections) {
      const pos = pathPos(s.id);
      (pos.si >= 0 ? groups[pos.si] : extra).secs.push(s);
    }
    for (const g of groups) g.secs.sort((a, b) => pathPos(a.id).rank - pathPos(b.id).rank);
    return [...groups, extra].filter((g) => g.secs.length);
  }, [lessonSections]);
  const secDone = (s: LessonSection) => s.lessons.filter((l) => done.has(l.href)).length;
  const stageOf = nextSec ? pathPos(nextSec.id) : null;
  const nextColor = stageOf && stageOf.si >= 0 ? LEARN_PATH[stageOf.si].color : "#2563EB";
  const [openSec, setOpenSec] = useState<string | null>(null);

  /* ---- faollik xaritasi: 15 hafta ---- */
  const heat = useMemo(() => {
    if (!now) return [] as { k: string; n: number; future: boolean }[][];
    const end = shift(today, 6 - mondayIdx(today)); // shu haftaning yakshanbasi
    const start = shift(end, -15 * 7 + 1);
    const cols: { k: string; n: number; future: boolean }[][] = [];
    for (let w = 0; w < 15; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const dt = shift(start, w * 7 + d);
        col.push({ k: dayKey(dt), n: cnt(dt), future: dt > today });
      }
      cols.push(col);
    }
    return cols;
  }, [now, days]); // eslint-disable-line react-hooks/exhaustive-deps
  const activeDays = Object.values(days).filter((v) => v > 0).length;

  const pool = mini ? CHALLENGES.filter((x) => !x.href.startsWith("/typing")) : CHALLENGES;
  const challenge = now ? pool[Math.floor(today.getTime() / DAY) % pool.length] : pool[0];
  const hour = now?.getHours() ?? 12;
  const hello = hour < 11 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";
  const first = me.name.split(" ")[0];
  const pct = total ? Math.round((doneN / total) * 100) : 0;

  return (
    <div className="ld">
      {/* ---------- sarlavha ---------- */}
      <header className="ld-head">
        <div>
          <p className="ld-kick">{hello}, {first} 👋</p>
          <h1>{todayN >= GOAL ? "Bugungi maqsad bajarildi — zo'r!" : atRisk ? `${streak} kunlik streakni saqlab qoling!` : streak > 0 ? "Ritmni ushlab turibsiz, davom eting!" : "Bugun kichik qadamdan boshlaymiz"}</h1>
        </div>
        <div className="ld-chips">
          <span className={"ld-chip fire" + (streak > 0 ? " on" : "")} title="Ketma-ket faol kunlar"><b>🔥 {streak}</b><small>kun</small></span>
          <span className="ld-chip xp" title="Tajriba ballari"><b>⚡ {xp}</b><small>XP</small></span>
          <span className="ld-chip lv" title="Daraja"><b>🏅 {level}</b><small>daraja</small></span>
        </div>
      </header>

      <div className="ld-grid">
        <div className="ld-main">
          <DailyFact index={factIndexFor()} compact />
          {/* ---------- davom etish ---------- */}
          {next && nextSec ? (
            <section className="ld-card ld-continue" style={{ ["--sc" as string]: nextColor }}>
              <div className="ld-cont-l">
                <span className="ld-pill">{stageOf && stageOf.si >= 0 ? LEARN_PATH[stageOf.si].short : EXTRA_STAGE} · {nextSec.emoji} {nextSec.label}</span>
                <h2>{next.title}</h2>
                <div className="ld-bar"><i style={{ width: `${(secDone(nextSec) / nextSec.lessons.length) * 100}%` }} /></div>
                <small>Bo&apos;lim: {secDone(nextSec)} / {nextSec.lessons.length} dars</small>
                <div className="ld-cont-act">
                  <Link href={next.href} className="btn pri ld-go">▶ Davom etish</Link>
                  <span className="ld-mut">≈ 10 daqiqa · +20 XP</span>
                </div>
              </div>
              <ol className="ld-upnext">
                <li className="hd">Keyingi darslar</li>
                {nextSec.lessons.filter((l) => !done.has(l.href)).slice(1, 4).map((l) => (
                  <li key={l.href}>{isOpen(l.href) ? <Link href={l.href}>{l.title}</Link> : <span>🔒 {l.title}</span>}</li>
                ))}
                {nextSec.lessons.filter((l) => !done.has(l.href)).length <= 1 && <li className="ld-mut">Bu bo&apos;limning oxirgi darsi 🎉</li>}
              </ol>
            </section>
          ) : (
            <section className="ld-card ld-continue done">
              <div className="ld-cont-l">
                <span className="ld-pill">🎉 Tabriklaymiz</span>
                <h2>{doneN === total ? "Barcha darslarni tugatdingiz!" : "Ochiq darslarning hammasini tugatdingiz"}</h2>
                <div className="ld-cont-act">
                  {doneN < total && <Link href="/subscribe" className="btn pri">Qolgan darslarni ochish</Link>}
                  <Link href={mini ? "/quiz" : "/typing/games"} className="btn">{mini ? "Quizlarda" : "O'yinlarda"} mashq qilish</Link>
                </div>
              </div>
            </section>
          )}

          {/* ---------- ko'rsatkichlar ---------- */}
          <section className="ld-stats">
            <div className="ld-stat">
              <Ring v={pct / 100} size={54} stroke={6}><b>{pct}%</b></Ring>
              <span><b>{doneN}<small> / {total}</small></b><small>dars tugatildi</small></span>
            </div>
            {!mini && <div className="ld-stat"><span className="ld-ic" style={{ background: "#fef3c7" }}>⌨️</span><span><b>{bestWpm || "—"}<small>{bestWpm ? " WPM" : ""}</small></b><small>eng yaxshi tezlik</small></span></div>}
            <div className="ld-stat"><span className="ld-ic" style={{ background: "#dcfce7" }}>🎯</span><span><b>{quizList.length ? `${quizAcc}%` : "—"}</b><small>quiz aniqligi</small></span></div>
            {!mini && <div className="ld-stat"><span className="ld-ic" style={{ background: "#fee2e2" }}>🎮</span><span><b>{gamesPlayed}<small> / {games.length}</small></b><small>o&apos;yin o&apos;ynalgan</small></span></div>}
          </section>

          {/* ---------- o'rganish yo'li ---------- */}
          <section className="ld-card">
            <div className="ld-sec-h">
              <h3>O&apos;rganish yo&apos;li</h3>
              <span className="ld-mut">Bo&apos;limlarni istalgan tartibda o&apos;qish mumkin</span>
            </div>
            <div className="ld-stages">
              {stages.map((st) => {
                const n = st.secs.reduce((a, s) => a + s.lessons.length, 0);
                const d = st.secs.reduce((a, s) => a + secDone(s), 0);
                return (
                  <div key={st.name} className="ld-stage" style={{ ["--sc" as string]: st.color }}>
                    <div className="ld-stage-h">
                      <Ring v={n ? d / n : 0} size={48} stroke={5} color={st.color}><b style={{ fontSize: ".72rem" }}>{n ? Math.round((d / n) * 100) : 0}%</b></Ring>
                      <span><b>{st.name}</b><small>{st.sub}</small></span>
                    </div>
                    {st.secs.map((s) => {
                      const sd = secDone(s);
                      const curL = s.lessons.find((l) => isOpen(l.href) && !done.has(l.href));
                      const opened = openSec === s.id;
                      return (
                        <div key={s.id} className={"ld-row" + (opened ? " open" : "")}>
                          <button type="button" className="ld-row-h" onClick={() => setOpenSec(opened ? null : s.id)} aria-expanded={opened}>
                            <span className="ld-row-t">{s.emoji} {s.label}</span>
                            <span className="ld-mini"><i style={{ width: `${(sd / s.lessons.length) * 100}%` }} /></span>
                            <small>{sd === s.lessons.length ? "✓" : `${sd}/${s.lessons.length}`}</small>
                            <span className="ld-chev" aria-hidden>▾</span>
                          </button>
                          {opened && (
                            <div className="ld-road">
                              {s.lessons.map((l) =>
                                isOpen(l.href) ? (
                                  <Link key={l.href} href={l.href} className={(done.has(l.href) ? "ok" : "") + (l.href === curL?.href ? " cur" : "")}>
                                    <i>{done.has(l.href) ? "✓" : l.href === curL?.href ? "▶" : "○"}</i>{l.title}
                                  </Link>
                                ) : (
                                  <span key={l.href} className="lk"><i>🔒</i>{l.title}</span>
                                ),
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="ld-side">
          {/* ---------- kunlik maqsad ---------- */}
          <section className="ld-card ld-goal">
            <Ring v={todayN / GOAL} size={92} stroke={9} color={todayN >= GOAL ? "#10B981" : "#F59E0B"}>
              <b>{Math.min(todayN, GOAL)}/{GOAL}</b><small>bugun</small>
            </Ring>
            <div>
              <h3>Kunlik maqsad</h3>
              <p className="ld-mut">{todayN >= GOAL ? "Bajarildi! Ertaga ham qaytib keling 🔥" : `Yana ${GOAL - todayN} ta dars yoki mashq`}</p>
              <div className="ld-week">
                {now && WEEK.map((w, i) => {
                  const dt = shift(today, i - mondayIdx(today));
                  const n = cnt(dt);
                  const isT = i === mondayIdx(today);
                  return <span key={w} className={(n > 0 ? "on" : "") + (isT ? " t" : "") + (dt > today ? " f" : "")} title={`${dayKey(dt)}: ${n} ta amal`}><i>{n > 0 ? "🔥" : ""}</i>{w}</span>;
                })}
              </div>
            </div>
          </section>

          {/* ---------- daraja ---------- */}
          <section className="ld-card ld-level">
            <div className="ld-sec-h"><h3>{level}-daraja</h3><span className="ld-mut">{xp} XP</span></div>
            <div className="ld-bar xp"><i style={{ width: `${((xp - lvFrom) / (lvTo - lvFrom)) * 100}%` }} /></div>
            <small className="ld-mut">Keyingi darajagacha {lvTo - xp} XP · eng uzun streak: {bestStreak} kun</small>
          </section>

          {/* ---------- bugungi mashq ---------- */}
          <Link href={challenge.href} className="ld-card ld-chal">
            <span className="ld-chal-i">{challenge.icon}</span>
            <span><small>BUGUNGI MASHQ</small><b>{challenge.t}</b><span className="ld-mut">{challenge.d}</span></span>
            <span className="ld-chal-go">→</span>
          </Link>

          {/* ---------- faollik xaritasi ---------- */}
          <section className="ld-card">
            <div className="ld-sec-h"><h3>Faollik</h3><span className="ld-mut">{activeDays} faol kun</span></div>
            <div className="ld-heat" role="img" aria-label="Oxirgi 15 haftadagi faollik">
              {heat.map((col, w) => (
                <span key={w} className="ld-hcol">
                  {col.map((c) => <i key={c.k} className={c.future ? "f" : c.n >= 6 ? "l4" : c.n >= 4 ? "l3" : c.n >= 2 ? "l2" : c.n >= 1 ? "l1" : ""} title={`${c.k}: ${c.n} ta amal`} />)}
                </span>
              ))}
            </div>
            <div className="ld-heat-k ld-mut"><span>Kam</span><i /><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /><span>Ko&apos;p</span></div>
          </section>

          {/* ---------- yutuqlar ---------- */}
          <section className="ld-card">
            <div className="ld-sec-h"><h3>Yutuqlar</h3><span className="ld-mut">{badgesOk} / {badges.length}</span></div>
            <div className="ld-badges">
              {badges.map((b) => (
                <span key={b.t} className={"ld-badge" + (b.ok ? " ok" : "")} title={`${b.t} — ${b.d}`}>
                  <i>{b.i}</i><small>{b.t}</small>
                </span>
              ))}
            </div>
          </section>

          {/* ---------- obuna / guruh ---------- */}
          {me.plan === "self" ? (
            <section className="ld-card ld-plan">
              {u.paid ? (
                <><b>✅ Obuna faol</b><span className="ld-mut">{fmtDate(u.paid_until)} gacha</span><Link href="/subscribe" className="btn">Uzaytirish</Link></>
              ) : (
                <><b>🌱 Boshlash rejasi</b><span className="ld-mut">Har bo&apos;limning dastlabki darslari ochiq. Hammasini ochish uchun Samarali yoki Maxsus rejaga o&apos;ting.</span><Link href="/subscribe" className="btn pri">Rejani tanlash</Link></>
              )}
            </section>
          ) : (
            <Link href="/assignments" className="ld-card ld-plan ld-link">
              <b>📝 Ustoz topshiriqlari</b>
              <span className="ld-mut">{me.group ? `Guruh: ${me.group.name}` : "Guruhingiz"} — darslarni ustozingiz ochib boradi</span>
              <span className="btn">Topshiriqlarni ko&apos;rish →</span>
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
