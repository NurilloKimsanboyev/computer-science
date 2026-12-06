"use client";
// Reytinglar: eng ko'p XP, tez o'zlashtiruvchilar, eng faollar, bu hafta.
// Har bir o'quvchiga o'z o'rni va oldingi o'ringacha qolgan farq ko'rsatiladi — bu qolganlarni ham undaydi.
import { useEffect, useState } from "react";
import Link from "next/link";

type Row = { name: string; xp: number; mastered: number; first_mastered: number; first_rate: number; active7: number; streak: number; week_xp: number; me: boolean };
type Resp = { kind: string; total: number; top: Row[]; me: null | { place: number; row: Row; ahead: Row | null } };

const TABS = [
  { k: "xp", t: "🏆 Eng ko'p XP", about: "Kurs davomida to'plangan umumiy tajriba ballari." },
  { k: "fast", t: "⚡ Tez o'zlashtiruvchilar", about: "Birinchi urinishda 80%+ bilan o'zlashtirilgan darslar soni." },
  { k: "active", t: "🔥 Eng faollar", about: "Oxirgi 7 kunda o'qilgan kunlar soni va ketma-ket kunlar." },
  { k: "week", t: "📅 Bu hafta", about: "Shu haftada (dushanbadan) to'plangan XP — har hafta hamma noldan boshlaydi!" },
] as const;

const metric = (k: string, r: Row) =>
  k === "fast" ? `${r.first_mastered} ta dars · ${r.first_rate}%` : k === "active" ? `${r.active7}/7 kun · 🔥${r.streak}` : k === "week" ? `${r.week_xp} XP` : `${r.xp} XP`;
const val = (k: string, r: Row) => (k === "fast" ? r.first_mastered : k === "active" ? r.active7 : k === "week" ? r.week_xp : r.xp);
const unit = (k: string) => (k === "fast" ? "ta dars" : k === "active" ? "faol kun" : "XP");

export default function SiBoard({ guest }: { guest: boolean }) {
  const [k, setK] = useState<(typeof TABS)[number]["k"]>("xp");
  const [d, setD] = useState<Resp | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let live = true;
    setD(null);
    fetch(`/api/si/leaderboard?k=${k}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => live && setD(j))
      .catch(() => live && setErr(true));
    return () => {
      live = false;
    };
  }, [k]);
  const tab = TABS.find((t) => t.k === k)!;
  const gap = d?.me?.ahead ? Math.max(1, val(k, d.me.ahead) - val(k, d.me.row) + (k === "active" ? 0 : 1)) : 0;
  return (
    <section className="si-board">
      <h2>🏅 Reytinglar</h2>
      <div className="si-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.k} role="tab" aria-selected={k === t.k} className={k === t.k ? "on" : ""} onClick={() => setK(t.k)}>{t.t}</button>
        ))}
      </div>
      <p className="si-mute">{tab.about}</p>
      {err && <p className="si-mute">Reytingni yuklab bo'lmadi.</p>}
      {!d && !err && <div className="si-skel" />}
      {d && (
        <>
          {d.me && (
            <div className="si-mine">
              <b>Siz: {d.me.place}-o'rin</b> / {d.total} · {metric(k, d.me.row)}
              {d.me.ahead ? <span> · {d.me.place - 1}-o'ringa chiqish uchun yana <b>{gap} {unit(k)}</b> kerak! 💪</span> : <span> · 👑 Siz peshqadamsiz!</span>}
            </div>
          )}
          {guest && <div className="si-mine"><Link href="/login?next=/si">Tizimga kiring</Link> — natijalaringiz saqlanadi va reytingda ko'rinasiz.</div>}
          {d.top.length === 0 ? (
            <p className="si-mute">Hali hech kim yo'q — birinchi bo'ling! 🚀</p>
          ) : (
            <ol className="si-lb">
              {d.top.map((r, i) => (
                <li key={i} className={r.me ? "me" : ""}>
                  <span className="si-lb-n">{i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>
                  <span className="si-lb-name">{r.name}{r.me && " (siz)"}</span>
                  <span className="si-lb-v">{metric(k, r)}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
