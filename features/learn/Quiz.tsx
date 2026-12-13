"use client";
import Link from "next/link";
import { useState } from "react";
import { quizById, quizzes } from "@/lib/content/lessons/quiz";
import { saveQuiz } from "@/lib/progress/progress";

export default function Quiz({ id }: { id: string }) {
  const quiz = quizById(id);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  if (!quiz) return null;

  const total = quiz.questions.length;
  const q = quiz.questions[i];

  const choose = (n: number) => {
    if (pick !== null) return;
    setPick(n);
    if (n === q.a) setScore((s) => s + 1);
    else setWrong((w) => [...w, i]);
  };

  const next = () => {
    if (i + 1 >= total) {
      saveQuiz(id, score, total);
      setDone(true);
    } else {
      setI(i + 1);
      setPick(null);
    }
  };

  const restart = () => {
    setI(0);
    setPick(null);
    setScore(0);
    setWrong([]);
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / total) * 100);
    const msg = pct === 100 ? "Ajoyib! Mukammal natija 🏆" : pct >= 70 ? "Yaxshi natija 👍" : pct >= 50 ? "Yomon emas, lekin yana takrorlang 📚" : "Darsni qayta ko'rib chiqing 🔁";
    const other = quizzes.filter((x) => x.id !== id).slice(0, 3);
    return (
      <div className="quiz">
        <div className="score" style={{ ["--p" as string]: `${pct}%` }}>
          <b>{pct}%</b>
        </div>
        <h2 style={{ textAlign: "center", marginTop: 0 }}>
          {score} / {total} to'g'ri
        </h2>
        <p style={{ textAlign: "center" }}>{msg}</p>
        {wrong.length > 0 && (
          <>
            <h3>Xatolar tahlili</h3>
            {wrong.map((w) => (
              <div className="note bad" key={w}>
                <b>{quiz.questions[w].q}</b>
                To'g'ri javob: {quiz.questions[w].o[quiz.questions[w].a]}. {quiz.questions[w].why}
              </div>
            ))}
          </>
        )}
        <div className="ctrls" style={{ justifyContent: "center" }}>
          <button className="btn pri" onClick={restart}>↺ Qayta urinish</button>
          <Link className="btn" href={quiz.href}>Darsga qaytish</Link>
        </div>
        <div className="chips" style={{ justifyContent: "center", marginTop: 16 }}>
          {other.map((o) => (
            <Link key={o.id} className="chip" href={`/quiz/${o.id}`}>
              {o.emoji} {o.title}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="quiz">
      <div className="dots">
        {quiz.questions.map((_, n) => (
          <i key={n} className={n < i ? "d" : n === i ? "c" : ""} />
        ))}
      </div>
      <span className="badge">
        Savol {i + 1} / {total}
      </span>
      <h2 style={{ marginTop: 12 }}>{q.q}</h2>
      <div className="opts" key={i}>
        {q.o.map((t, n) => {
          const state = pick === null ? "" : n === q.a ? " ok" : n === pick ? " bad" : " dim";
          return (
            <button key={n} className={`opt${state}`} onClick={() => choose(n)} disabled={pick !== null}>
              <span className="ol">{"ABCD"[n]}</span>
              {t}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className={`note ${pick === q.a ? "" : "bad"}`} style={{ animation: "fadein .3s" }}>
          <b>{pick === q.a ? "✅ To'g'ri!" : "❌ Noto'g'ri"}</b>
          {q.why}
        </div>
      )}
      <div className="ctrls">
        <button className="btn pri" onClick={next} disabled={pick === null}>
          {i + 1 >= total ? "Natijani ko'rish" : "Keyingi →"}
        </button>
      </div>
    </div>
  );
}
