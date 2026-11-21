"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useMe } from "@/lib/account";
import { refreshUnlocks, useUnlocks } from "@/lib/unlocks";
import { lessonSections } from "@/lib/lessons";
import { fmtDate } from "@/lib/format";

export default function LearnPage() {
  const me = useMe();
  const u = useUnlocks();
  useEffect(() => {
    refreshUnlocks(true);
  }, []);

  if (me === undefined || !u) return <p className="small">Yuklanmoqda…</p>;
  if (!me)
    return (
      <div className="panel" style={{ maxWidth: 620, margin: "30px auto", textAlign: "center" }}>
        <div style={{ fontSize: "3rem" }}>🎓</div>
        <h1>Mening yo'lim</h1>
        <p>Darslarni ko'rish uchun tizimga kiring.</p>
        <Link href="/login" className="btn pri">Kirish</Link>
      </div>
    );

  const done = new Set(u.done ?? []);
  const isOpen = (h: string) => u.all || u.keys.includes(h);
  const total = lessonSections.reduce((n, s) => n + s.lessons.length, 0);
  const doneN = lessonSections.flatMap((s) => s.lessons).filter((l) => done.has(l.href)).length;
  const firstNext = lessonSections.flatMap((s) => s.lessons).find((l) => isOpen(l.href) && !done.has(l.href));

  return (
    <div>
      <h1>🗺️ Mening yo'lim</h1>
      {me.plan !== "self" ? (
        <p className="small">Siz guruh talabasisiz: darslarni ustozingiz ochib boradi. Ochiq darslar chap menyuda.</p>
      ) : (
        <>
          <div className="panel" style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginBottom: 18 }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <b>{doneN} / {total} dars tugatildi</b>
              <div className="progress" style={{ marginTop: 8 }}><i style={{ width: `${Math.round((doneN / total) * 100)}%` }} /></div>
              <div className="small" style={{ marginTop: 8 }}>
                {u.paid ? <>✅ Obuna faol: <b>{fmtDate(u.paid_until)}</b> gacha</> : <>🔓 Sinov rejimi: har bo'limning 1-darsi ochiq. Hammasini ochish uchun obuna bo'ling.</>}
              </div>
            </div>
            {firstNext && <Link href={firstNext.href} className="btn pri">▶ Davom etish: {firstNext.title}</Link>}
            <Link href="/subscribe" className="btn">💳 {u.paid ? "Obunani uzaytirish" : "Obuna bo'lish"}</Link>
          </div>
          <p className="small" style={{ marginTop: 0 }}>
            Har bo'lim ichida darslar ketma-ket ochiladi: darsni o'qib, oxiridagi <b>"✓ Darsni tugatdim"</b> tugmasini bosing — keyingisi ochiladi.
            Bo'limlarni istalgan tartibda o'qishingiz mumkin. Savollar bo'lsa pastdagi 🤖 AI ustozdan so'rang.
          </p>
        </>
      )}
      {lessonSections.map((s) => {
        const n = s.lessons.filter((l) => done.has(l.href)).length;
        return (
          <div className="panel road-sec" key={s.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b>{s.emoji} {s.label}</b>
              <span className="small">{n} / {s.lessons.length}</span>
            </div>
            <div className="mini" style={{ marginTop: 6 }}><i style={{ width: `${(n / s.lessons.length) * 100}%` }} /></div>
            <div className="road">
              {s.lessons.map((l) =>
                isOpen(l.href) ? (
                  <Link key={l.href} href={l.href} className={!done.has(l.href) && l.href === firstNext?.href ? "cur" : ""}>
                    {done.has(l.href) ? "✅" : "▶️"} {l.title}
                  </Link>
                ) : (
                  <span key={l.href} className="rl">🔒 {l.title}</span>
                ),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
