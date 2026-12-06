"use client";
// Dars oqimi (mastery learning):
//   o'qish → atamalar → test → natija
//     ≥80%  : o'zlashtirildi → Feynman mashqi, qo'shimcha sinov, keyingi dars
//     60–79%: mustahkamlash taklif qilinadi (chuqurroq tushuntirish + yangi savollar)
//     <60%  : chuqurroq tushuntirish majburiy → yangi va xato qilingan savollar bilan qayta test
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MASTER, PASS, PACE_LABEL, depthOf, paceOf, planQuiz, mixOptions, verdict, shuffle, type PlannedQ } from "@/lib/si/engine";
import { SI_LESSONS, moduleOf, neighbors } from "@/lib/si/course";
import type { SiLesson } from "@/lib/si/types";
import { patchLesson, useSi } from "./useSi";
import { SiBlocks } from "./Blocks";
import SiTutor, { type TutorFocus } from "./SiTutor";
import { buildNarration, learnBlocksFor, termsNarration, type Seg } from "@/lib/si/narration";
import SiQuiz, { type QuizResult } from "./SiQuiz";
import Markdownish from "@/components/ai/Markdownish";

type Phase = "learn" | "terms" | "quiz" | "result" | "remedial" | "challenge" | "chdone" | "nores";

export default function LessonPlayer({ lesson }: { lesson: SiLesson }) {
  const { p } = useSi();
  const st = p.lessons[lesson.id] ?? {};
  const mod = moduleOf(lesson.id)!;
  const { prev, next, index } = neighbors(lesson.id);
  const pace = paceOf(p);
  const depth = depthOf(p);
  const [phase, setPhase] = useState<Phase>("learn");
  const [qs, setQs] = useState<PlannedQ[]>([]);
  const [res, setRes] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0); // 0 — birinchi test, 1+ — qayta test
  const [fey, setFey] = useState(st.feynman ?? "");
  const [chOk, setChOk] = useState<boolean | null>(null);
  const missed = useRef<string[]>([]);
  const [focus, setFocus] = useState<TutorFocus>(null);
  const onFocus = useCallback((f: TutorFocus) => setFocus(f), []);
  const learnBlocks = useMemo(() => learnBlocksFor(lesson, depth), [lesson, depth]);
  const segs: Seg[] | null = useMemo(() => {
    if (phase === "learn") return buildNarration(lesson, learnBlocks, "learn");
    if (phase === "remedial") return buildNarration(lesson, lesson.remedial, "remedial");
    if (phase === "terms") return termsNarration(lesson);
    return null;
  }, [phase, lesson, learnBlocks]);
  useEffect(() => setFocus(null), [phase]);
  const top = useRef<HTMLDivElement>(null);

  // darsda o'tkazilgan vaqt (sahifa ko'rinib turganda)
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") patchLesson(lesson.id, (s) => ({ ...s, timeSec: (s.timeSec ?? 0) + 15 }));
    }, 15000);
    return () => clearInterval(t);
  }, [lesson.id]);
  useEffect(() => {
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [phase]);

  const startQuiz = (attempt: number) => {
    setQs(planQuiz(lesson, SI_LESSONS, p, attempt, missed.current));
    setRound(attempt);
    setPhase("quiz");
  };

  const finish = (r: QuizResult) => {
    const main = r.total;
    const pct = Math.round((r.correct / main) * 100);
    missed.current = r.missed;
    setRes(r);
    patchLesson(lesson.id, (s) => ({
      ...s,
      read: true,
      attempts: (s.attempts ?? 0) + 1,
      first: s.first ?? pct,
      best: Math.max(s.best ?? 0, pct),
      mastered: s.mastered || pct >= MASTER,
      conf: { sure: (s.conf?.sure ?? 0) + r.sure, sureRight: (s.conf?.sureRight ?? 0) + r.sureRight },
    }));
    setPhase("result");
  };

  // bosqich tugmalari: o'rganish, atamalar, test, natija
  const goStep = (k: number) => {
    if (k === 0) setPhase("learn");
    else if (k === 1) setPhase("terms");
    else if (k === 2) {
      if (phase !== "quiz") startQuiz(st.attempts && st.best != null && st.best < PASS ? round + 1 : 0);
    } else setPhase(res ? "result" : "nores");
  };

  const pct = res ? Math.round((res.correct / res.total) * 100) : 0;
  const v = verdict(pct);
  const chQs = useMemo(() => shuffle(lesson.challenge.quiz).map(mixOptions), [lesson]);

  const stepNames: [Phase[], string][] = [
    [["learn"], "📖 O'rganish"],
    [["terms"], "🔤 Atamalar"],
    [["quiz", "remedial"], "📝 Test"],
    [["result", "challenge", "chdone", "nores"], "🏁 Natija"],
  ];

  return (
    <div className="si-lesson" ref={top} style={{ ["--mc" as string]: mod.color }}>
      <nav className="si-crumb">
        <Link href="/si">🤖 SI kursi</Link> <span>›</span> <span>{mod.emoji} {mod.title}</span>
      </nav>
      <header className="si-lhead">
        <div className="si-lemoji">{lesson.emoji}</div>
        <div>
          <div className="si-mute">{index + 1}-dars · ~{lesson.minutes} daqiqa {st.mastered && <span className="si-pill ok">🏆 O'zlashtirilgan</span>}</div>
          <h1>{lesson.title}</h1>
          <p className="si-goal">🎯 <b>Maqsad:</b> {lesson.goal}</p>
        </div>
      </header>
      <div className="si-steps">
        {stepNames.map(([ph, name], k) => (
          <button key={k} type="button" className={`si-step${ph.includes(phase) ? " on" : ""}`} onClick={() => goStep(k)} aria-current={ph.includes(phase) ? "step" : undefined}>{name}</button>
        ))}
        <span className="si-pace" title={PACE_LABEL[pace].about}>{PACE_LABEL[pace].icon} {PACE_LABEL[pace].name} sur'at</span>
      </div>

      <div className={`si-lgrid${segs ? " has-tutor" : ""}`}>
      <div className="si-lmain">
      {phase === "learn" && (
        <>
          {depth === "short" && <div className="si-note">⚡ Siz tez o'zlashtiryapsiz — tushuntirish qisqartirildi. Batafsil ko'rish uchun kurs sahifasida «Chuqur» rejimini tanlang.</div>}
          {depth === "deep" && <div className="si-note">🔬 Batafsil rejim: qo'shimcha misollar va testda maslahatlar ochiq.</div>}
          <SiBlocks blocks={learnBlocks} focus={focus} />
          <div className="si-cta">
            <button className="btn primary big" onClick={() => { patchLesson(lesson.id, (s) => ({ ...s, read: true })); setPhase("terms"); }}>Davom etish: asosiy atamalar →</button>
          </div>
        </>
      )}

      {phase === "terms" && (
        <>
          <h2>🔤 Asosiy atamalar</h2>
          <p className="si-mute">Kartani bosib, ta'rifni avval o'zingiz eslashga harakat qiling — bu <b>faol eslash</b> (retrieval practice) xotirani mustahkamlaydi.</p>
          <div className="si-terms">{lesson.terms.map((t) => <TermCard key={t.term} term={t.term} def={t.def} />)}</div>
          <div className="si-cta">
            <button className="btn ghost" onClick={() => setPhase("learn")}>← Darsga qaytish</button>
            <button className="btn primary big" onClick={() => startQuiz(0)}>📝 Bilimni tekshirish</button>
          </div>
        </>
      )}

      {phase === "quiz" && (
        <>
          <h2>{round === 0 ? "📝 Bilimni tekshiramiz" : "🔁 Qayta tekshiruv — yangi savollar"}</h2>
          <p className="si-mute">O'zlashtirish chegarasi — <b>{MASTER}%</b>. Har javobdan keyin izoh ko'rsatiladi.</p>
          <SiQuiz key={`${round}-${qs.length}-${qs[0]?.q}`} qs={qs} onDone={finish} hints={pace === "chuqur" || round > 0} />
        </>
      )}

      {phase === "result" && res && (
        <div className="si-result">
          <div className={`si-score s-${v.key}`}>
            <div className="si-ring" style={{ ["--p" as string]: pct }}><span>{pct}%</span></div>
            <div>
              <h2>{v.icon} {v.text}</h2>
              <p>{res.correct} / {res.total} to'g'ri{res.sure > 0 && <> · «aniq bilaman» javoblarning {Math.round((res.sureRight / res.sure) * 100)}% i to'g'ri</>}</p>
            </div>
          </div>

          {pct >= MASTER ? (
            <>
              <p>Zo'r! Mavzuni o'zlashtirdingiz. {(st.first ?? pct) >= MASTER && (st.attempts ?? 1) <= 1 ? "Birinchi urinishda — ⚡ tezkor o'zlashtirish bonusi!" : "Qiyinchilikni yengdingiz — 💪 qat'iyat bonusi!"}</p>
              <section className="si-fey">
                <h3>🗣️ Feynman mashqi</h3>
                <p className="si-mute">Mavzuni 6-sinfdagi ukangizga tushuntirayotgandek 2–3 gap bilan o'z so'zlaringizda yozing. O'zingiz tushuntira olsangiz — haqiqatan tushungansiz.</p>
                <textarea value={fey} onChange={(e) => setFey(e.target.value)} maxLength={600} rows={3} placeholder="Masalan: Sun'iy intellekt — bu…" />
                <button className="btn" disabled={fey.trim().length < 40} onClick={() => patchLesson(lesson.id, (s) => ({ ...s, feynman: fey.trim() }))}>
                  {st.feynman && st.feynman === fey.trim() ? "✅ Saqlandi" : "Saqlash"}
                </button>
              </section>
              <div className="si-cta">
                {!st.challenge && <button className={`btn ${pace === "tez" ? "primary" : ""}`} onClick={() => setPhase("challenge")}>🚀 Qo'shimcha sinov (+40 XP)</button>}
                {next ? <Link className="btn primary big" href={`/si/${next.id}`}>Keyingi dars: {next.emoji} {next.title} →</Link> : <Link className="btn primary big" href="/si">🎓 Kurs sahifasiga</Link>}
              </div>
            </>
          ) : pct >= PASS ? (
            <>
              <p>Yaxshi natija, lekin hali {MASTER}% ga yetmadi. Tavsiya: mavzuni <b>boshqacha tushuntirish</b> bilan mustahkamlang va yangi savollarga javob bering.</p>
              <div className="si-cta">
                <button className="btn primary big" onClick={() => setPhase("remedial")}>🔬 Chuqurroq o'rganish va qayta tekshirish</button>
                {next && <Link className="btn ghost" href={`/si/${next.id}`}>Hozircha keyingi darsga →</Link>}
              </div>
            </>
          ) : (
            <>
              <p>Hechqisi yo'q — xato ham o'rganishning bir qismi! Endi mavzuni <b>boshqa usulda, soddaroq va misollar bilan</b> tushuntiramiz, keyin yangi savollar bilan tekshiramiz.</p>
              <div className="si-cta"><button className="btn primary big" onClick={() => setPhase("remedial")}>🔁 Boshqacha tushuntirish</button></div>
            </>
          )}
          {res.missed.length > 0 && (
            <details className="si-missed">
              <summary>❌ Xato qilingan savollar ({res.missed.length})</summary>
              <ul>{res.missed.map((m) => <li key={m}>{m}</li>)}</ul>
            </details>
          )}
        </div>
      )}

      {phase === "remedial" && (
        <>
          <div className="si-note">🔁 <b>Boshqacha tushuntiramiz.</b> Diqqat bilan o'qing — keyin sizga <b>yangi</b> savollar va oldin xato qilgan savollaringiz beriladi.</div>
          <SiBlocks blocks={lesson.remedial} focus={focus} />
          <h3>🔤 Atamalarni yana bir bor eslang</h3>
          <div className="si-terms">{lesson.terms.map((t) => <TermCard key={t.term} term={t.term} def={t.def} />)}</div>
          <div className="si-cta">
            <button className="btn primary big" onClick={() => { patchLesson(lesson.id, (s) => ({ ...s, remedial: true })); startQuiz(round + 1); }}>📝 Qayta tekshirish</button>
          </div>
        </>
      )}

      {phase === "challenge" && (
        <>
          <h2>🚀 {lesson.challenge.title}</h2>
          <div className="si-box si-box-example"><Markdownish text={lesson.challenge.md} /></div>
          <p className="si-mute">Topshiriqni bajaring, keyin quyidagi qiyinroq savollarga javob bering. Hammasi to'g'ri bo'lsa — sinov bajarilgan hisoblanadi.</p>
          <SiQuiz
            qs={chQs}
            hints={false}
            onDone={(r) => {
              const ok = r.correct === r.total;
              setChOk(ok);
              if (ok) patchLesson(lesson.id, (s) => ({ ...s, challenge: true }));
              setPhase("chdone");
            }}
          />
        </>
      )}

      {phase === "nores" && (
        <div className="si-result">
          {st.best != null ? (
            <div className={`si-score s-${verdict(st.best).key}`}>
              <div className="si-ring" style={{ ["--p" as string]: st.best }}><span>{st.best}%</span></div>
              <div>
                <h2>{verdict(st.best).icon} Eng yaxshi natijangiz: {st.best}%</h2>
                <p>Urinishlar: {st.attempts ?? 0}{st.first != null && <> · birinchi urinish: {st.first}%</>}{st.mastered ? " · 🏆 o'zlashtirilgan" : ""}</p>
              </div>
            </div>
          ) : (
            <p className="si-note">Natija test topshirilgandan keyin shu yerda chiqadi.</p>
          )}
          <div className="si-cta">
            <button className="btn primary big" onClick={() => startQuiz(st.best != null && st.best < PASS ? 1 : 0)}>📝 {st.best != null ? "Testni qayta topshirish" : "Testni boshlash"}</button>
            {st.mastered && !st.challenge && <button className="btn" onClick={() => setPhase("challenge")}>🚀 Qo'shimcha sinov</button>}
            {next && st.best != null && st.best >= PASS && <Link className="btn ghost" href={`/si/${next.id}`}>Keyingi dars →</Link>}
          </div>
        </div>
      )}

      {phase === "chdone" && (
        <div className="si-result">
          <h2>{chOk ? "🏅 Qo'shimcha sinov bajarildi! +40 XP" : "Deyarli! Qo'shimcha sinovni yana urinib ko'ring."}</h2>
          <div className="si-cta">
            {!chOk && <button className="btn" onClick={() => setPhase("challenge")}>🔁 Qayta urinish</button>}
            {next ? <Link className="btn primary big" href={`/si/${next.id}`}>Keyingi dars →</Link> : <Link className="btn primary big" href="/si">Kurs sahifasiga</Link>}
          </div>
        </div>
      )}

      </div>
      {segs && <SiTutor segs={segs} onFocus={onFocus} label={phase === "terms" ? "Atamalarni o'qib beraman" : phase === "remedial" ? "Boshqacha tushuntiraman" : "Bosing — darsni tushuntirib beraman"} />}
      </div>

      <footer className="si-lfoot">
        {prev ? <Link href={`/si/${prev.id}`}>← {prev.title}</Link> : <span />}
        <Link href="/si">Kurs xaritasi</Link>
        {next && st.best != null && st.best >= PASS ? <Link href={`/si/${next.id}`}>{next.title} →</Link> : <span />}
      </footer>
    </div>
  );
}

function TermCard({ term, def }: { term: string; def: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button className={`si-term${open ? " open" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
      <b>{term}</b>
      <span>{open ? def : "Bosing — ta'rifni ko'rish"}</span>
    </button>
  );
}
