"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, useMe } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";

type Detail = {
  assignment: { id: string; title: string; description: string; due_at: string | null; config: { max: number; hard_deadline: boolean; questions: { q: string }[] } };
  max_edits: number;
  submission: {
    status: "submitted" | "graded";
    score: number | null;
    max_score: number | null;
    feedback: string;
    first_submitted_at: string;
    submitted_at: string;
    edits: number;
    answers: string[];
  } | null;
};

export default function AssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const me = useMe();
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);

  const load = async () => {
    const r = await api<Detail>(`/api/assignments/${id}`);
    if (!r.ok) return setErr(r.data.error ?? "Yuklab bo'lmadi");
    setD(r.data);
    const slots = Math.max(1, r.data.assignment.config.questions.length);
    const have = r.data.submission?.answers ?? [];
    setAnswers(Array.from({ length: slots }, (_, i) => have[i] ?? ""));
  };

  useEffect(() => {
    if (me?.approved) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me, id]);

  if (me === undefined) return <p style={{ color: "var(--muted)" }}>Yuklanmoqda…</p>;
  if (me === null || !me.approved)
    return (
      <div className="panel" style={{ maxWidth: 520 }}>
        <p>{me ? "Hisobingizni ustoz hali tasdiqlamagan." : "Avval tizimga kiring."}</p>
        <Link href={me ? "/assignments" : "/login"} className="btn pri">{me ? "Orqaga" : "Kirish"}</Link>
      </div>
    );
  if (err && !d) return <div className="msg err">{err} <Link href="/assignments" style={{ color: "var(--a)" }}>← Orqaga</Link></div>;
  if (!d) return <p style={{ color: "var(--muted)" }}>Yuklanmoqda…</p>;

  const a = d.assignment;
  const sub = d.submission;
  const qs = a.config.questions;
  const graded = sub?.status === "graded";
  const expired = a.config.hard_deadline && !!a.due_at && Date.parse(a.due_at) < Date.now();
  const late = !!a.due_at && Date.parse(a.due_at) < Date.now();
  const editsLeft = sub ? Math.max(0, d.max_edits - sub.edits) : d.max_edits;
  const locked = graded || expired || (!!sub && editsLeft === 0);
  const complete = answers.every((x) => x.trim().length > 0);

  const submit = async () => {
    setBusy(true);
    setErr("");
    setNote("");
    const r = await api(`/api/assignments/${id}/submit`, { answers });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Yuborib bo'lmadi");
    setNote("Javobingiz yuborildi. Ustoz tekshiradi.");
    await load();
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="crumbs"><Link href="/assignments">Topshiriqlar</Link> / {a.title}</div>
      <h1>{a.title}</h1>
      <p className="small">
        Yozma javob{a.due_at ? ` · muddat: ${fmtDate(a.due_at)}${a.config.hard_deadline ? " (qat'iy: muddatdan keyin qabul qilinmaydi)" : ""}` : ""}
        {late && !sub && !expired ? " · muddat o'tgan, kech topshirilgani ustozga ko'rinadi" : ""}
      </p>
      {a.description && <div className="panel" style={{ whiteSpace: "pre-wrap", margin: "14px 0" }}>{a.description}</div>}
      {err && <div className="msg err">{err}</div>}
      {note && <div className="msg good">{note}</div>}

      {graded && (
        <div className="msg good">
          Ustoz bahosi: <b>{sub!.score} / {sub!.max_score}</b>
          {sub!.feedback && <><br />{sub!.feedback}</>}
        </div>
      )}
      {sub && !graded && (
        <div className="msg">
          Javobingiz yuborilgan ({fmtDate(sub.submitted_at)}). Ustoz tekshirishini kuting.
          {editsLeft > 0 ? ` Baholanguncha o'zgartirishingiz mumkin (yana ${editsLeft} marta).` : " O'zgartirish imkoniyati tugagan."}
        </div>
      )}
      {expired && !sub && <div className="msg err">Topshirish muddati tugagan.</div>}

      {answers.map((val, i) => (
        <div className="field" key={i} style={{ marginTop: 14 }}>
          <label style={{ color: "var(--text)", fontSize: "1rem" }}>{qs.length > 0 ? `${i + 1}. ${qs[i].q}` : "Javobingiz"}</label>
          <textarea
            value={val}
            disabled={locked}
            maxLength={4000}
            placeholder="Javobni o'z so'zlaringiz bilan yozing…"
            onChange={(e) => setAnswers((p) => p.map((x, k) => (k === i ? e.target.value : x)))}
          />
          <span className="hint">{val.length} / 4000</span>
        </div>
      ))}

      {!locked && (
        <button className="btn pri" disabled={busy || !complete} onClick={submit}>
          {busy ? "Yuborilmoqda…" : !complete ? "Hamma savolga javob yozing" : sub ? "Javobni yangilash" : "Yuborish"}
        </button>
      )}
    </div>
  );
}
