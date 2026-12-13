"use client";
// AI bilan savol-javob: AI 3 ta savol beradi → o'quvchi inglizcha javob yozadi → AI tuzatadi va baholaydi
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/progress/account";

type Res = { items: { corrected: string; score: number; feedback: string }[]; tip: string; score: number };

export default function AiPractice({ kind, unit, words, who, title }: { kind: "grammar" | "words"; unit?: string; words?: string[]; who: "guest" | "student" | "staff"; title: string }) {
  const [qs, setQs] = useState<string[] | null>(null);
  const [ans, setAns] = useState<string[]>([]);
  const [res, setRes] = useState<Res | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const body = { kind, unit, words };

  if (who === "guest")
    return (
      <section className="ea card" data-no-translit>
        <h3>💬 AI bilan savol-javob</h3>
        <p className="small">AI sizga mavzu bo&apos;yicha savollar beradi, siz inglizcha javob yozasiz — xatolaringiz tuzatiladi va tushuntiriladi. <Link href="/login?next=/english">Tizimga kiring →</Link></p>
      </section>
    );

  const start = async () => {
    setBusy(true);
    setErr("");
    setRes(null);
    const r = await api<{ questions: string[] }>("/api/english/ai", { ...body, action: "questions" });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    setQs(r.data.questions);
    setAns(r.data.questions.map(() => ""));
  };
  const check = async () => {
    setBusy(true);
    setErr("");
    const r = await api<Res>("/api/english/ai", { ...body, action: "check", questions: qs, answers: ans });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    setRes(r.data);
  };

  return (
    <section className="ea card" data-no-translit>
      <h3>💬 AI bilan savol-javob: {title}</h3>
      {!qs ? (
        <>
          <p className="small">AI sizga 3 ta savol beradi — ularga inglizcha, to&apos;liq gap bilan javob yozing. AI har bir javobni tuzatadi, xatoni o&apos;zbekcha tushuntiradi va baho qo&apos;yadi.</p>
          <button className="btn pri" disabled={busy} onClick={start}>{busy ? "Savollar tayyorlanmoqda…" : "Boshlash"}</button>
        </>
      ) : (
        <>
          {qs.map((q, i) => (
            <div key={i} className="ea-q">
              <b data-no-translit>{i + 1}. {q}</b>
              <textarea rows={2} value={ans[i]} disabled={!!res} data-no-translit spellCheck={false} onChange={(e) => setAns(ans.map((x, j) => (j === i ? e.target.value : x)))} placeholder="Answer in English…" />
              {res && (
                <div className="ea-fb">
                  <span className={`ea-sc ${res.items[i].score >= 70 ? "ok" : res.items[i].score >= 40 ? "mid" : "lo"}`}>{res.items[i].score}</span>
                  <div>
                    <p className="ea-cor" data-no-translit>✔ {res.items[i].corrected}</p>
                    <p>{res.items[i].feedback}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
          {!res ? (
            <button className="btn pri" disabled={busy || ans.every((a) => a.trim().length < 3)} onClick={check}>{busy ? "AI tekshirmoqda…" : "Tekshirish"}</button>
          ) : (
            <>
              <p className="ea-total">Umumiy baho: <b>{res.score}</b>/100</p>
              {res.tip && <p className="ea-tip">💡 {res.tip}</p>}
              <button className="btn" onClick={start}>Yangi savollar</button>
            </>
          )}
        </>
      )}
      {err && <div className="msg err">{err}</div>}
    </section>
  );
}
