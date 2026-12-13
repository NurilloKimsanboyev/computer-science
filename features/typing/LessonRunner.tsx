"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Keyboard from "./Keyboard";
import TextView from "./TextView";
import Stats, { Stars } from "./Stats";
import { useTyper } from "./useTyper";
import { calcAcc, calcWpm, lessonById, makeText, starsFor, typingLessons } from "@/lib/content/lessons/typing";
import type { Lang } from "@/lib/content/lessons/typingText";
import { saveTyping, useProgress } from "@/lib/progress/progress";

export default function LessonRunner({ id }: { id: string }) {
  const lesson = lessonById(id)!;
  const idx = typingLessons.findIndex((l) => l.id === id);
  const next = typingLessons[idx + 1];
  const prog = useProgress();
  const best = prog.typing[id];
  const [lang, setLang] = useState<Lang>("uz");
  const [text, setText] = useState("");
  const [res, setRes] = useState<null | { wpm: number; acc: number; stars: number }>(null);
  const langAware = ["words", "caps", "punct", "sentences", "pro"].includes(lesson.kind);

  const regen = useCallback(() => setText(makeText(lesson, lang)), [lesson, lang]);
  useEffect(() => regen(), [regen]);

  const t = useTyper(text, {
    strict: true,
    active: !res && !!text,
    onFinish: (r) => {
      const wpm = calcWpm(text.length, r.ms);
      const acc = calcAcc(r.ok, r.bad);
      const stars = starsFor(lesson, wpm, acc);
      saveTyping(id, { stars, wpm, acc });
      setRes({ wpm, acc, stars });
    },
  });

  const restart = () => {
    setRes(null);
    regen();
    t.reset();
  };

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <span className="badge">{lesson.level}</span>
          <span className="badge">Maqsad: {lesson.goal} WPM · 90%+ aniqlik</span>
          {best && <span className="badge">Eng yaxshi: {best.wpm} WPM · {"⭐".repeat(best.stars) || "—"}</span>}
        </div>
        {langAware && (
          <div className="chips" style={{ margin: 0 }}>
            {(["uz", "en"] as Lang[]).map((l) => (
              <button key={l} className={`chip${lang === l ? " on" : ""}`} onClick={() => { setLang(l); setRes(null); }}>
                {l === "uz" ? "O'zbek" : "English"}
              </button>
            ))}
          </div>
        )}
      </div>
      <p style={{ color: "var(--muted)" }}>{lesson.desc}</p>

      <Stats
        items={[
          { label: "WPM", value: t.started ? Math.round(calcWpm(t.pos, t.ms)) : 0 },
          { label: "Aniqlik", value: `${calcAcc(t.ok, t.bad)}%` },
          { label: "Vaqt", value: `${Math.round(t.ms / 1000)}s` },
          { label: "Jarayon", value: `${text ? Math.round((t.pos / text.length) * 100) : 0}%` },
        ]}
      />

      {res ? (
        <div className="quiz" style={{ textAlign: "center", maxWidth: "none", marginTop: 14 }}>
          <Stars n={res.stars} size="2.4rem" />
          <h2 style={{ marginTop: 8 }}>
            {res.stars === 3 ? "Zo'r natija!" : res.stars === 2 ? "Juda yaxshi!" : res.stars === 1 ? "O'tdingiz!" : "Yana bir urinib ko'ring"}
          </h2>
          <div className="tstats" style={{ justifyContent: "center" }}>
            <div><b>{Math.round(res.wpm)}</b><small>WPM</small></div>
            <div><b>{res.acc}%</b><small>Aniqlik</small></div>
            <div><b>{lesson.goal}</b><small>Maqsad</small></div>
          </div>
          {res.stars === 0 && <p style={{ color: "var(--muted)" }}>O'tish uchun kamida {Math.ceil(lesson.goal * 0.7)} WPM va 90% aniqlik kerak. Sekinroq, lekin aniq yozing.</p>}
          <div className="ctrls" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={restart}>↺ Qayta urinish</button>
            {next && res.stars > 0 && <Link className="btn pri" href={`/typing/learn/${next.id}`}>Keyingi dars →</Link>}
            <Link className="btn" href="/typing/learn">Darslar ro'yxati</Link>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginTop: 14 }}>
            <TextView text={text} pos={t.pos} states={t.states} pend={t.pend} flash={t.last && !t.last.good ? t.last.n : 0} />
          </div>
          {!t.started && <p style={{ textAlign: "center", color: "var(--a)", fontWeight: 700 }}>⌨️ Boshlash uchun birinchi harfni bosing</p>}
          <Keyboard next={t.next} pressed={t.last} legend />
          <div className="ctrls">
            <button className="btn" onClick={restart}>↺ Boshidan</button>
          </div>
        </>
      )}

      <h3 style={{ marginTop: 20 }}>Maslahatlar</h3>
      {lesson.tips.map((x, i) => (
        <div className="note" key={i}>{x}</div>
      ))}
    </div>
  );
}
