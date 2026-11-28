"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Top = { rank: number; name: string; score: number; me: boolean };
type Data = { period: "day" | "week"; total: number; top: Top[]; me: { rank: number | null; score: number } | null };

const MEDAL = ["🥇", "🥈", "🥉"];

/** Tizimga kirgan o'quvchilar orasida kunlik / haftalik eng yaxshi natijalar */
export default function Leaderboard({ game, refresh = 0 }: { game: string; refresh?: number }) {
  const [period, setPeriod] = useState<"day" | "week">("day");
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"load" | "ok" | "err">("load");

  useEffect(() => {
    let live = true;
    setState("load");
    fetch(`/api/leaderboard?game=${encodeURIComponent(game)}&period=${period}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: Data) => { if (live) { setData(d); setState("ok"); } })
      .catch(() => { if (live) setState("err"); });
    return () => { live = false; };
  }, [game, period, refresh]);

  const meOutside = data?.me && data.me.rank && data.me.rank > 10;

  return (
    <section className="lb" aria-labelledby={`lb-${game}`}>
      <div className="lb-head">
        <h2 id={`lb-${game}`}>🏆 Reyting</h2>
        <div className="arc-seg" role="tablist" aria-label="Davr">
          <button type="button" role="tab" aria-selected={period === "day"} className={period === "day" ? "on" : ""} onClick={() => setPeriod("day")}>Bugun</button>
          <button type="button" role="tab" aria-selected={period === "week"} className={period === "week" ? "on" : ""} onClick={() => setPeriod("week")}>Shu hafta</button>
        </div>
      </div>
      <p className="lb-sub">
        {period === "day" ? "Bugungi eng yaxshi natijalar" : "Dushanbadan beri eng yaxshi natijalar"} — har o&apos;quvchidan bitta, eng yuqori ball.
        {data && data.total > 0 && <> Ishtirokchilar: <b>{data.total}</b>.</>}
      </p>

      {state === "load" && !data && (
        <ol className="lb-list" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => <li key={i} className="lb-row sk"><span /><span /><span /></li>)}
        </ol>
      )}
      {state === "err" && <div className="lb-empty">Reytingni yuklab bo&apos;lmadi. Keyinroq qayta urinib ko&apos;ring.</div>}
      {state !== "err" && data && data.top.length === 0 && (
        <div className="lb-empty">{period === "day" ? "Bugun hali hech kim o'ynamadi" : "Bu hafta hali natija yo'q"} — birinchi bo&apos;ling! 🚀</div>
      )}
      {state !== "err" && data && data.top.length > 0 && (
        <ol className={`lb-list${state === "load" ? " dim" : ""}`}>
          {data.top.map((r) => (
            <li key={r.rank + r.name} className={`lb-row${r.me ? " me" : ""}${r.rank <= 3 ? " podium" : ""}`}>
              <span className="lb-rank">{MEDAL[r.rank - 1] ?? r.rank}</span>
              <span className="lb-name">{r.name}{r.me && <em> (siz)</em>}</span>
              <span className="lb-score">{r.score.toLocaleString("uz-UZ")}</span>
            </li>
          ))}
          {meOutside && data.me && (
            <li className="lb-row me gap">
              <span className="lb-rank">{data.me.rank}</span>
              <span className="lb-name">Siz</span>
              <span className="lb-score">{data.me.score.toLocaleString("uz-UZ")}</span>
            </li>
          )}
        </ol>
      )}

      {data && data.me === null && (
        <div className="lb-cta">
          Reytingda qatnashish uchun <Link href="/login">tizimga kiring</Link> — natijalaringiz avtomatik qo&apos;shiladi.
        </div>
      )}
      {data && data.me && data.me.rank === null && (
        <div className="lb-cta">Siz {period === "day" ? "bugun" : "bu hafta"} hali o&apos;ynamadingiz. Bitta o&apos;yin — va ro&apos;yxatdasiz!</div>
      )}
    </section>
  );
}
