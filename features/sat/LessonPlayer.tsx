"use client";
// SAT darsi: tushuntirish → test (har savoldan keyin izoh) → 80% dan past bo'lsa boshqacha qayta tushuntirish
// + qo'shimcha test → asosiy testni qayta topshirish. 80% va undan yuqori — dars o'zlashtirildi.
import Link from "next/link";
import { useMemo, useState } from "react";
import Md from "./Md";
import Question from "./Question";
import { isCorrect } from "@/lib/sat/q";
import { useSat } from "@/lib/sat/client";
import type { Block, SatLesson, SatQuestion } from "@/lib/sat/types";

const MASTER = 80;

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="sl-blocks">
      {blocks.map((b, i) => {
        if (b.t === "vocab")
          return (
            <div key={i} className="sl-vocab">
              <b>Atamalar</b>
              <dl>
                {b.items.map((x) => (
                  <div key={x.en}>
                    <dt data-no-translit>{x.en}</dt>
                    <dd><Md text={x.uz} /></dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        if (b.t === "text") return <Md key={i} text={b.md} className="sl-text" />;
        const icon = b.t === "rule" ? "📌" : b.t === "example" ? "✏️" : b.t === "tip" ? "💡" : "⚠️";
        const title = b.t === "rule" || b.t === "example" ? b.title : b.t === "tip" ? "SAT strategiyasi" : "Tuzoq";
        return (
          <div key={i} className={`sl-box ${b.t}`}>
            <b>{icon} {title ?? "Misol"}</b>
            <Md text={b.md} />
          </div>
        );
      })}
    </div>
  );
}

type Phase = "learn" | "quiz" | "result" | "remedial" | "rquiz" | "rresult" | "challenge" | "cresult";

function Quiz({ qs, title, onDone }: { qs: SatQuestion[]; title: string; onDone: (score: number, answers: Record<string, number | string>) => void }) {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Record<string, number | string>>({});
  const [checked, setChecked] = useState(false);
  const q = qs[i];
  const val = ans[q.id];
  const has = val !== undefined && val !== "";
  const right = qs.filter((x) => isCorrect(x, ans[x.id])).length;
  const next = () => {
    if (i < qs.length - 1) {
      setI(i + 1);
      setChecked(false);
    } else onDone(Math.round((100 * right) / qs.length), ans);
  };
  return (
    <div className="sl-quiz">
      <div className="sl-qh">
        <b>{title}</b>
        <span>{i + 1} / {qs.length}</span>
      </div>
      <div className="sl-prog"><i style={{ width: `${(100 * (i + (checked ? 1 : 0))) / qs.length}%` }} /></div>
      <Question key={q.id} q={q} value={val} onChange={checked ? undefined : (v) => setAns({ ...ans, [q.id]: v })} reveal={checked} />
      {q.hint && !checked && (
        <details className="sl-hint"><summary>Yordam (hint)</summary><Md text={q.hint} /></details>
      )}
      <div className="sl-actions">
        {!checked ? (
          <button className="btn pri" disabled={!has} onClick={() => setChecked(true)}>Tekshirish</button>
        ) : (
          <button className="btn pri" onClick={next}>{i < qs.length - 1 ? "Keyingi savol →" : "Natijani ko'rish"}</button>
        )}
      </div>
    </div>
  );
}

/** savollar tartibini aralashtirish (qayta topshirishda yodlab qolmaslik uchun) */
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export default function LessonPlayer({ lesson, unitTitle, prev, next }: { lesson: SatLesson; unitTitle: string; prev: { id: string; title: string } | null; next: { id: string; title: string; locked: boolean } | null }) {
  const { p, update, access } = useSat();
  const st = p.lessons[lesson.id];
  const [phase, setPhase] = useState<Phase>("learn");
  const [score, setScore] = useState(0);
  const [rscore, setRscore] = useState(0);
  const [cscore, setCscore] = useState(0);
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<SatQuestion[]>([]);
  const quiz = useMemo(() => (round === 0 ? lesson.quiz : shuffle(lesson.quiz)), [lesson.quiz, round]);

  const record = (s: number, extra: Partial<{ remedial: boolean; challenge: boolean }> = {}) =>
    update((x) => {
      const cur = x.lessons[lesson.id] ?? {};
      x.lessons[lesson.id] = {
        attempts: (cur.attempts ?? 0) + 1,
        best: Math.max(cur.best ?? 0, s),
        first: cur.first ?? s,
        mastered: !!cur.mastered || s >= MASTER,
        remedial: !!cur.remedial || !!extra.remedial,
        challenge: !!cur.challenge || !!extra.challenge,
      };
      return x;
    });

  const top = (
    <div className="sl-top">
      <div className="crumbs"><Link href="/sat">SAT®ga tayyorlov</Link> / {unitTitle}</div>
      <h1>{lesson.title}</h1>
      <p className="sl-en" data-no-translit>{lesson.en}</p>
      <div className="sl-meta">
        <span>⏱ ~{lesson.minutes} daqiqa</span>
        <span>🎯 O&apos;zlashtirish: {MASTER}%</span>
        {st?.mastered && <span className="ok">✓ O&apos;zlashtirilgan{st.best ? ` · eng yaxshi ${st.best}%` : ""}</span>}
      </div>
      {access?.who === "guest" && <p className="small muted">Natijangiz shu brauzerda saqlanadi. <Link href="/login?next=/sat">Tizimga kirsangiz</Link>, istalgan qurilmada ko&apos;rinadi.</p>}
    </div>
  );

  const steps: { k: Phase[]; t: string }[] = [
    { k: ["learn"], t: "Tushuntirish" },
    { k: ["quiz", "result"], t: "Test" },
    { k: ["remedial", "rquiz", "rresult"], t: "Qayta tushuntirish" },
    { k: ["challenge", "cresult"], t: "Qiyin savol" },
  ];

  return (
    <div className="sl">
      {top}
      <ol className="sl-steps">
        {steps.map((s, i) => (
          <li key={i} className={s.k.includes(phase) ? "on" : ""}>{s.t}</li>
        ))}
      </ol>

      {phase === "learn" && (
        <>
          <div className="sl-goal"><b>Maqsad:</b> <Md text={lesson.goal} /></div>
          <Blocks blocks={lesson.blocks} />
          <div className="sl-actions">
            <button className="btn pri big" onClick={() => setPhase("quiz")}>Tushundim — testga o&apos;tish ({lesson.quiz.length} savol) →</button>
          </div>
        </>
      )}

      {phase === "quiz" && (
        <Quiz
          key={`q${round}`}
          qs={quiz}
          title={round === 0 ? "Mustahkamlash testi" : "Asosiy test — qayta"}
          onDone={(s, a) => {
            setScore(s);
            setWrong(quiz.filter((q) => !isCorrect(q, a[q.id])));
            record(s);
            setPhase("result");
          }}
        />
      )}

      {phase === "result" && (
        <div className={`sl-res ${score >= MASTER ? "ok" : "no"}`}>
          <div className="sl-res-n">{score}%</div>
          {score >= MASTER ? (
            <>
              <h2>Ajoyib! Mavzu o&apos;zlashtirildi ✓</h2>
              <p>Siz {MASTER}% chegarasidan o&apos;tdingiz.{lesson.challenge?.length ? " Xohlasangiz, SAT'ning qiyin darajasidagi savolni ham yechib ko'ring." : ""}</p>
              <div className="sl-actions">
                {lesson.challenge?.length ? <button className="btn" onClick={() => setPhase("challenge")}>🔥 Qiyin savol</button> : null}
                {next ? (
                  next.locked ? <Link className="btn pri" href="/sat#obuna">Keyingi dars — obuna bilan ochiladi</Link> : <Link className="btn pri" href={`/sat/lesson/${next.id}`}>Keyingi dars: {next.title} →</Link>
                ) : (
                  <Link className="btn pri" href="/sat">Rejaga qaytish</Link>
                )}
              </div>
            </>
          ) : (
            <>
              <h2>Hali to&apos;liq o&apos;zlashtirilmadi</h2>
              <p>O&apos;zlashtirish uchun {MASTER}% kerak. Xavotir olmang — mavzuni boshqacha, sekinroq tushuntiramiz, keyin qisqa qo&apos;shimcha test va asosiy testni qayta topshirasiz.</p>
              {wrong.length > 0 && (
                <div className="sl-wrong">
                  <b>Xato qilingan savollar:</b>
                  <ul>{wrong.map((q) => <li key={q.id} data-no-translit>{q.skill}</li>)}</ul>
                </div>
              )}
              <div className="sl-actions">
                <button className="btn pri big" onClick={() => setPhase("remedial")}>Qayta tushuntirish →</button>
              </div>
            </>
          )}
        </div>
      )}

      {phase === "remedial" && (
        <>
          <div className="sl-goal remedial"><b>Keling, boshqacha ko&apos;ramiz.</b> Quyidagi tushuntirish birinchisidan soddaroq va qadam-baqadam.</div>
          <Blocks blocks={lesson.remedial} />
          <div className="sl-actions">
            <button className="btn pri big" onClick={() => setPhase("rquiz")}>Qo&apos;shimcha testga o&apos;tish ({lesson.remedialQuiz.length} savol) →</button>
          </div>
        </>
      )}

      {phase === "rquiz" && (
        <Quiz
          qs={lesson.remedialQuiz}
          title="Qo'shimcha test"
          onDone={(s) => {
            setRscore(s);
            update((x) => {
              const cur = x.lessons[lesson.id] ?? {};
              x.lessons[lesson.id] = { ...cur, remedial: true };
              return x;
            });
            setPhase("rresult");
          }}
        />
      )}

      {phase === "rresult" && (
        <div className={`sl-res ${rscore >= 67 ? "ok" : "no"}`}>
          <div className="sl-res-n">{rscore}%</div>
          {rscore >= 67 ? (
            <>
              <h2>Endi tayyorsiz!</h2>
              <p>Asosiy testni qayta topshiring — savollar tartibi aralashtiriladi.</p>
            </>
          ) : (
            <>
              <h2>Yana bir marta ko&apos;rib chiqamiz</h2>
              <p>Tushuntirishni yana bir bor diqqat bilan o&apos;qing (ayniqsa misollarni qo&apos;lda yechib chiqing), keyin asosiy testni qayta topshiring.</p>
            </>
          )}
          <div className="sl-actions">
            <button className="btn" onClick={() => { setPhase("learn"); window.scrollTo({ top: 0 }); }}>Asosiy tushuntirishni o&apos;qish</button>
            <button className="btn pri" onClick={() => { setRound((r) => r + 1); setPhase("quiz"); }}>Asosiy testni qayta topshirish →</button>
          </div>
        </div>
      )}

      {phase === "challenge" && lesson.challenge && (
        <Quiz
          qs={lesson.challenge}
          title="Qiyin daraja"
          onDone={(s) => {
            setCscore(s);
            if (s >= MASTER) record(Math.max(score, st?.best ?? 0), { challenge: true });
            setPhase("cresult");
          }}
        />
      )}

      {phase === "cresult" && (
        <div className={`sl-res ${cscore >= MASTER ? "ok" : "no"}`}>
          <div className="sl-res-n">{cscore}%</div>
          <h2>{cscore >= MASTER ? "🔥 Qiyin savol ham yechildi!" : "Qiyin savol — keyingi safar albatta"}</h2>
          <p>{cscore >= MASTER ? "Bu mavzuda imtihonning eng qiyin savollariga tayyorsiz." : "Tushuntirishni ko'ring — qiyin savollar aynan shu qoidalarni birlashtiradi."}</p>
          <div className="sl-actions">
            {next ? (
              next.locked ? <Link className="btn pri" href="/sat#obuna">Keyingi dars — obuna bilan ochiladi</Link> : <Link className="btn pri" href={`/sat/lesson/${next.id}`}>Keyingi dars →</Link>
            ) : (
              <Link className="btn pri" href="/sat">Rejaga qaytish</Link>
            )}
          </div>
        </div>
      )}

      <nav className="sl-nav">
        {prev ? <Link href={`/sat/lesson/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next && !next.locked ? <Link href={`/sat/lesson/${next.id}`}>{next.title} →</Link> : <span />}
      </nav>
    </div>
  );
}
