"use client";
// Shaharcha tablosi (dashboard uslubida): hozir saytdagilar, haftalik tanlov top-3, eng gavjum binolar.
import Link from "next/link";
import { MEDAL, useContest, useLeft, type CBoard } from "@/features/contest/useContest";
import type { CityBuilding } from "./cityData";

function Top({ title, icon, b, unit }: { title: string; icon: string; b?: CBoard; unit: string }) {
  const top = b?.top.slice(0, 3) ?? [];
  return (
    <div className="cb-box">
      <div className="cb-h"><span aria-hidden>{icon}</span> {title}</div>
      {top.length ? (
        <ol className="cb-list">
          {top.map((r) => (
            <li key={r.rank} className={r.me ? "me" : ""}>
              <span aria-hidden>{MEDAL[r.rank - 1]}</span>
              <span className="cb-n">{r.name}</span>
              <b>{r.score.toLocaleString("ru-RU")}</b>
              <small>{unit}</small>
            </li>
          ))}
        </ol>
      ) : (
        <p className="cb-empty">Hali hech kim yo&apos;q — birinchi bo&apos;ling!</p>
      )}
    </div>
  );
}

export default function CityBoard({ online, busy, onFocus, onClose }: { online: number | null; busy: { b: CityBuilding; n: number }[]; onFocus: (slug: string) => void; onClose: () => void }) {
  const { c } = useContest();
  const left = useLeft(c?.ends_at);
  return (
    <aside className="cty-cb" aria-label="Bugungi tablo">
      <div className="cb-top">
        <b>📊 Bugungi tablo</b>
        <button type="button" className="cb-x" onClick={onClose} aria-label="Tabloni yopish">✕</button>
      </div>
      <div className="cb-live">
        <span className="cb-dot" aria-hidden />
        <b>{online ?? "—"}</b>
        <span>kishi hozir saytda</span>
      </div>
      {busy.length > 0 && (
        <div className="cb-box">
          <div className="cb-h"><span aria-hidden>🔥</span> Eng gavjum binolar</div>
          <ol className="cb-list">
            {busy.slice(0, 3).map(({ b, n }) => (
              <li key={b.slug}>
                <span aria-hidden>{b.emoji}</span>
                <button type="button" className="cb-n cb-link" onClick={() => onFocus(b.slug)}>{b.title}</button>
                <b>{n}</b>
                <small>👤</small>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="cb-sub">🏆 Haftalik tanlov{left ? ` · ${left} qoldi` : ""}</div>
      <Top title="Tez yozish" icon="⌨️" b={c?.typing} unit="ochko" />
      <Top title="Ingliz tili" icon="🇬🇧" b={c?.english} unit="XP" />
      <Link href="/tanlov" className="cb-more">Batafsil reyting →</Link>
    </aside>
  );
}
