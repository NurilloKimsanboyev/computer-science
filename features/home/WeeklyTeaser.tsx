"use client";
import Link from "next/link";
import { MEDAL, useContest, useLeft, type CBoard } from "@/features/contest/useContest";
import { useMiniApp } from "@/lib/telegram/miniapp";

function Mini({ title, icon, b, unit, href, cta }: { title: string; icon: string; b?: CBoard; unit: string; href: string; cta: string }) {
  const top = b?.top.slice(0, 3) ?? [];
  return (
    <div className="wt-col">
      <div className="wt-h"><span>{icon}</span><b>{title}</b></div>
      {top.length ? (
        <ol className="wt-list">
          {top.map((r) => <li key={r.rank} className={r.me ? "me" : ""}><span className="wt-m">{MEDAL[r.rank - 1]}</span><span className="wt-n">{r.name}</span><b>{r.score.toLocaleString("ru-RU")} {unit}</b></li>)}
        </ol>
      ) : (
        <p className="wt-empty">Bu hafta hali hech kim ochko to&apos;plamadi — birinchi bo&apos;ling!</p>
      )}
      <Link href={href} className="wt-go">{cta} →</Link>
    </div>
  );
}

/** Bosh sahifadagi haftalik tanlov kartasi: har yo'nalishning top-3 i va tugashigacha qolgan vaqt */
export default function WeeklyTeaser() {
  const { c } = useContest();
  const mini = useMiniApp(); // Mini App'da Typing yo'q
  const left = useLeft(c?.ends_at);
  return (
    <section className="uh-sec wt" id="tanlov">
      <div className="uh-head">
        <div>
          <h2>🏆 Haftalik tanlov</h2>
          <p>Har dushanba yangi hafta boshlanadi. {mini ? "Ingliz" : "Tez yozish o'yinlarida va ingliz"} tili mashqlarida ochko to&apos;plang{left ? ` — tugashiga ${left} qoldi` : ""}</p>
        </div>
        <Link href="/tanlov" className="btn">Batafsil reyting →</Link>
      </div>
      <div className="wt-grid">
        {!mini && <Mini title="Tez yozish" icon="⌨️" b={c?.typing} unit="ochko" href="/typing/games" cta="O'yinlarga o'tish" />}
        <Mini title="Ingliz tili" icon="🇬🇧" b={c?.english} unit="XP" href="/english" cta="Mashq qilish" />
        {c && ((!mini && c.last.typing.length > 0) || c.last.english.length > 0) && (
          <div className="wt-col wt-last">
            <div className="wt-h"><span>👑</span><b>O&apos;tgan hafta g&apos;oliblari</b></div>
            {!mini && c.last.typing[0] && <p>⌨️ Tez yozish: <b>{c.last.typing[0].name}</b></p>}
            {c.last.english[0] && <p>🇬🇧 Ingliz tili: <b>{c.last.english[0].name}</b></p>}
          </div>
        )}
      </div>
    </section>
  );
}
