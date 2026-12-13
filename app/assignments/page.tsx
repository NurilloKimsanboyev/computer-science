"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useMe } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";

type Item = {
  id: string;
  title: string;
  due_at: string | null;
  config: { max: number; hard_deadline: boolean; questions: { q: string }[] };
  submission: { status: string; score: number | null; max_score: number | null } | null;
};

function StatusPill({ it }: { it: Item }) {
  const s = it.submission;
  if (!s) return <span className="pill warn">Topshirilmagan</span>;
  if (s.status === "graded") return <span className="pill good">Baholandi: {s.score} / {s.max_score}</span>;
  return <span className="pill">Tekshirilmoqda</span>;
}

export default function AssignmentsPage() {
  const me = useMe();
  const [items, setItems] = useState<Item[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!me?.approved) return;
    api("/api/assignments").then((r) => (r.ok ? setItems(r.data.items) : setErr(r.data.error ?? "Yuklab bo'lmadi")));
  }, [me]);

  if (me === undefined) return <p style={{ color: "var(--muted)" }}>Yuklanmoqda…</p>;
  if (me === null)
    return (
      <div className="panel" style={{ maxWidth: 520 }}>
        <h2>Topshiriqlar</h2>
        <p>Topshiriqlarni ko'rish uchun avval tizimga kiring.</p>
        <Link href="/login" className="btn pri">Kirish / Ro'yxatdan o'tish</Link>
      </div>
    );
  if (!me.approved)
    return (
      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>Tasdiqlash kutilmoqda</h2>
        <p>
          <b>{me.name}</b>, ro'yxatdan o'tdingiz. Ustoz hisobingizni tasdiqlagach topshiriqlar shu yerda ko'rinadi. Ustozga yozib, ismingiz ({me.name}) va raqamingiz bilan
          tasdiqlashni so'rashingiz mumkin.
        </p>
        <button className="btn" onClick={() => window.location.reload()}>🔄 Qayta tekshirish</button>
      </div>
    );

  const graded = items?.filter((i) => i.submission?.status === "graded").length ?? 0;
  const sent = items?.filter((i) => i.submission).length ?? 0;

  return (
    <div>
      <h1>Topshiriqlar</h1>
      <p style={{ color: "var(--muted)" }}>
        {me.name} · {me.group?.name ?? "Guruhsiz"}
        {items && items.length > 0 && ` · ${sent} / ${items.length} topshirildi · ${graded} ta baholandi`}
      </p>
      {err && <div className="msg err">{err}</div>}
      {items && items.length === 0 && <div className="panel">Hozircha topshiriq yo'q. Ustoz qo'shganda shu yerda paydo bo'ladi.</div>}
      <div className="grid" style={{ marginTop: 16 }}>
        {items?.map((it) => (
          <Link key={it.id} href={`/assignments/${it.id}`} className="card">
            <span className="emoji">✍️</span>
            <h3 style={{ marginTop: 10 }}>{it.title}</h3>
            <p>
              {it.config.questions.length > 1 ? `${it.config.questions.length} ta savol` : "Yozma javob"}
              {it.due_at ? ` · muddat: ${fmtDate(it.due_at)}` : ""}
              {it.config.hard_deadline ? " (qat'iy)" : ""}
            </p>
            <p style={{ marginTop: 12 }}><StatusPill it={it} /></p>
          </Link>
        ))}
      </div>
    </div>
  );
}
