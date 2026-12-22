"use client";
import Link from "next/link";
import { useMe } from "@/lib/progress/account";
import { MEDAL, useContest, useLeft, type CBoard, type CRow } from "./useContest";
import { useMiniApp } from "@/lib/telegram/miniapp";

const fmt = (d: string) => { const [y, m, dd] = d.split("-"); return `${dd}.${m}.${y}`; };

function Podium({ rows, unit }: { rows: CRow[]; unit: string }) {
  const order = [rows[1], rows[0], rows[2]];
  return (
    <div className="ct-podium">
      {order.map((r, i) => r ? (
        <div key={r.rank} className={`ct-pod p${r.rank}${r.me ? " me" : ""}`} style={{ animationDelay: `${i * 120}ms` }}>
          <span className="ct-medal">{MEDAL[r.rank - 1]}</span>
          <b>{r.name}</b>
          <small>{r.score.toLocaleString("ru-RU")} {unit}</small>
          <i />
        </div>
      ) : <div key={i} className="ct-pod empty" />)}
    </div>
  );
}

function Board({ title, icon, b, unit, how, href, cta }: { title: string; icon: string; b?: CBoard; unit: string; how: string; href: string; cta: string }) {
  const rest = b?.top.slice(3) ?? [];
  return (
    <section className="ct-board card">
      <header><span className="ct-ic">{icon}</span><div><h2>{title}</h2><p className="small muted">{how}</p></div></header>
      {!b ? <p className="muted">Yuklanmoqda…</p> : b.top.length === 0 ? (
        <div className="ct-empty">Bu hafta hali natija yo&apos;q. Birinchi bo&apos;lib ochko to&apos;plang — shohsupa sizniki!</div>
      ) : (
        <>
          <Podium rows={b.top.slice(0, 3)} unit={unit} />
          {rest.length > 0 && (
            <ol className="ct-list" start={4}>
              {rest.map((r) => <li key={r.rank} className={r.me ? "me" : ""}><span className="ct-rk">{r.rank}</span><span className="ct-nm">{r.name}{r.extra ? <small> · {r.extra}</small> : null}</span><b>{r.score.toLocaleString("ru-RU")} {unit}</b></li>)}
            </ol>
          )}
          <p className="small muted">Jami qatnashchilar: {b.total}</p>
        </>
      )}
      {b?.me && (
        <div className="ct-me">{b.me.rank ? <>Sizning o&apos;rningiz: <b>{b.me.rank}</b> · {b.me.score.toLocaleString("ru-RU")} {unit}</> : <>Siz bu hafta hali qatnashmadingiz.</>}</div>
      )}
      <Link href={href} className="btn pri">{cta} →</Link>
    </section>
  );
}

export default function ContestView() {
  const { c, err } = useContest();
  const mini = useMiniApp(); // Mini App'da Typing yo'q
  const me = useMe();
  const left = useLeft(c?.ends_at);
  return (
    <div className="ct">
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Haftalik tanlov</div>
      <header className="ct-hero">
        <div>
          <span className="ct-kick">🏆 Haftalik tanlov</span>
          <h1>Bu haftaning eng faollari</h1>
          <p>Har dushanba 00:00 da yangi hafta boshlanadi (Toshkent vaqti). Ochko o&apos;yin va mashqlardan avtomatik yig&apos;iladi — alohida ro&apos;yxatdan o&apos;tish shart emas.</p>
        </div>
        <div className="ct-timer">
          <small>Hafta tugashiga</small>
          <b>{left || "…"}</b>
          {c && <small>{fmt(c.from)} dan boshlangan</small>}
        </div>
      </header>
      {err && <div className="msg err">Reytingni yuklab bo&apos;lmadi. Birozdan keyin qayta urinib ko&apos;ring.</div>}
      {!me && <div className="msg">Reytingga tushish uchun <Link href="/login?next=/tanlov">Telegram orqali kiring</Link> — natijalaringiz shu hisobga yoziladi.</div>}

      <div className="ct-grid">
        {!mini && <Board title="Tez yozish" icon="⌨️" b={c?.typing} unit="ochko" href="/typing/games" cta="O'yinlarni ochish"
          how="5 ta typing o'yinining har birida haftalik o'rningiz ochkoga aylanadi: 1-o'rin — 10, 2-o'rin — 9 … qatnashgan har kim kamida 1 ochko oladi." />}
        <Board title="Ingliz tili" icon="🇬🇧" b={c?.english} unit="XP" href="/english" cta="Mashq qilish"
          how="Lug'at, grammatika, takrorlash va o'yinlarda to'plangan XP. Kuniga ko'pi bilan 1500 XP hisoblanadi — har kuni oz-ozdan o'qigan yutadi." />
      </div>

      {c && ((!mini && c.last.typing.length > 0) || c.last.english.length > 0) && (
        <section className="ct-last card">
          <h2>👑 O&apos;tgan hafta g&apos;oliblari <small className="muted">{fmt(c.last.from)} – {fmt(c.last.to)}</small></h2>
          <div className="ct-last-grid">
            {[["⌨️ Tez yozish", c.last.typing, "ochko"], ["🇬🇧 Ingliz tili", c.last.english, "XP"]].slice(mini ? 1 : 0).map(([t, rows, u]) => (
              <div key={t as string}>
                <b>{t as string}</b>
                <ol>{(rows as CRow[]).map((r) => <li key={r.rank}>{MEDAL[r.rank - 1]} {r.name} <small className="muted">· {r.score.toLocaleString("ru-RU")} {u as string}</small></li>)}</ol>
                {(rows as CRow[]).length === 0 && <p className="small muted">Qatnashchi bo&apos;lmagan</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
