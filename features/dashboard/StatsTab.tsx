"use client";
import { useCallback, useEffect, useState } from "react";
import { ago, fmtDate, fmtShort } from "@/lib/utils/format";

type Count = { k: string; n: number };
type Stats = {
  range: string;
  days: string[];
  totals: { visitors: number; logged: number; guests: number; views: number; new_visitors: number; avg_minutes: number; pages_per_visit: number; bounce_pct: number };
  series: { day: string; visitors: number; logged: number; guests: number; views: number }[];
  hours: { logged: number; guests: number }[] | null;
  breakdown: Record<"devices" | "os" | "browsers" | "countries" | "cities" | "refs" | "landing" | "pages" | "langs", Count[]>;
  logged: { id: string; name: string; plan: string; days: number; views: number; minutes: number; device: string; os: string; browser: string; city: string | null; last_at: string; last_path: string | null }[];
  guests: { day: string; first_at: string; last_at: string; device: string; os: string; browser: string; city: string | null; country: string | null; ref: string | null; landing: string | null; views: number; minutes: number; is_new: boolean; screen: string | null }[];
};

const RANGES = [
  { k: "today", t: "Bugun" },
  { k: "yesterday", t: "Kecha" },
  { k: "7", t: "7 kun" },
  { k: "30", t: "30 kun" },
];

const COUNTRY: Record<string, string> = { UZ: "O'zbekiston", RU: "Rossiya", KZ: "Qozog'iston", KG: "Qirg'iziston", TJ: "Tojikiston", TR: "Turkiya", US: "AQSH", KR: "Janubiy Koreya", DE: "Germaniya", GB: "Buyuk Britaniya", AE: "BAA" };
const hm = (iso: string) => new Date(iso).toLocaleTimeString("ru-RU", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit" });

/** Ikki qatlamli ustun (kirganlar + mehmonlar), bitta o'q */
function Bars({ data, labels }: { data: { logged: number; guests: number }[]; labels: string[] }) {
  const max = Math.max(1, ...data.map((d) => d.logged + d.guests));
  return (
    <div className="st-chart">
      <div className="st-bars" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((d, i) => {
          const tot = d.logged + d.guests;
          return (
            <div key={i} className={`st-col${i < 2 ? " edge-l" : i >= data.length - 2 ? " edge-r" : ""}`} tabIndex={0} aria-label={`${labels[i]}: jami ${tot}, kirganlar ${d.logged}, mehmonlar ${d.guests}`}>
              <div className="st-stack" style={{ height: `${(tot / max) * 100}%` }}>
                {d.guests > 0 && <span className="st-g" style={{ flexGrow: d.guests }} />}
                {d.logged > 0 && <span className="st-l" style={{ flexGrow: d.logged }} />}
              </div>
              <div className="st-tip" role="tooltip">
                <b>{labels[i]}</b>
                <span><i className="st-dot l" />Kirganlar: {d.logged}</span>
                <span><i className="st-dot g" />Mehmonlar: {d.guests}</span>
                <span>Jami: {tot}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="st-xl" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {labels.map((l, i) => (
          <span key={i}>{data.length > 12 && i % Math.ceil(data.length / 10) !== 0 ? "" : l}</span>
        ))}
      </div>
      <div className="st-legend">
        <span><i className="st-dot l" />Tizimga kirganlar</span>
        <span><i className="st-dot g" />Mehmonlar (kirmasdan)</span>
        <span className="st-max">eng ko&apos;p: {max}</span>
      </div>
    </div>
  );
}

function List({ title, items, total, fmt, raw }: { title: string; items: Count[]; total: number; fmt?: (k: string) => string; raw?: boolean }) {
  return (
    <div className="st-box">
      <h3>{title}</h3>
      {items.length === 0 ? (
        <p className="small">Ma&apos;lumot yo&apos;q</p>
      ) : (
        <ul className="st-list">
          {items.map((c) => {
            const pct = total ? Math.round((c.n / total) * 100) : 0;
            return (
              <li key={c.k} title={`${c.n} (${pct}%)`}>
                <span className="st-bar" style={{ width: `${Math.max(2, pct)}%` }} />
                <span className="st-k" data-no-translit={raw ? "" : undefined}>{fmt ? fmt(c.k) : c.k}</span>
                <span className="st-n">{c.n}<small>{pct}%</small></span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function StatsTab() {
  const [range, setRange] = useState("today");
  const [d, setD] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [who, setWho] = useState<"logged" | "guests">("logged");

  const load = useCallback(async (r: string) => {
    setBusy(true);
    setErr("");
    try {
      const res = await fetch(`/api/admin/visits?range=${r}`, { cache: "no-store" });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Xatolik");
      setD(j);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    load(range);
  }, [range, load]);

  const t = d?.totals;
  const sum = (a: Count[] | undefined) => (a ?? []).reduce((n, c) => n + c.n, 0);

  return (
    <div className="st">
      <div className="st-top">
        <div className="tabs" style={{ margin: 0 }} role="radiogroup" aria-label="Davr">
          {RANGES.map((r) => (
            <button key={r.k} role="radio" aria-checked={range === r.k} className={`tab${range === r.k ? " on" : ""}`} onClick={() => setRange(r.k)}>{r.t}</button>
          ))}
        </div>
        <button className="btn" onClick={() => load(range)} disabled={busy}>{busy ? "Yuklanmoqda…" : "🔄 Yangilash"}</button>
      </div>

      {err && <div className="msg err">{err}</div>}
      {!d && !err && <p className="small">Yuklanmoqda…</p>}

      {d && t && (
        <>
          <div className="st-kpis">
            <div className="st-kpi main"><span>Jami tashrif buyuruvchilar</span><b>{t.visitors}</b><small>noyob qurilmalar</small></div>
            <div className="st-kpi"><span><i className="st-dot l" />Tizimga kirganlar</span><b>{t.logged}</b><small>o&apos;quvchi</small></div>
            <div className="st-kpi"><span><i className="st-dot g" />Kirmasdan (mehmon)</span><b>{t.guests}</b><small>qurilma</small></div>
            <div className="st-kpi"><span>Yangi tashrifchilar</span><b>{t.new_visitors}</b><small>birinchi marta</small></div>
            <div className="st-kpi"><span>Ko&apos;rilgan sahifalar</span><b>{t.views}</b><small>{t.pages_per_visit} ta / tashrif</small></div>
            <div className="st-kpi"><span>O&apos;rtacha vaqt</span><b>{t.avg_minutes} daq.</b><small>{t.bounce_pct}% bitta sahifada chiqqan</small></div>
          </div>

          <div className="st-box">
            <h3>{d.hours ? "Soatlar bo'yicha (Toshkent vaqti)" : "Kunlar bo'yicha"}</h3>
            {d.hours ? (
              <Bars data={d.hours} labels={d.hours.map((_, i) => String(i).padStart(2, "0"))} />
            ) : (
              <Bars data={d.series} labels={d.series.map((s) => fmtShort(`${s.day}T12:00:00Z`))} />
            )}
          </div>

          <div className="st-grid">
            <List title="Qurilma" items={d.breakdown.devices} total={sum(d.breakdown.devices)} />
            <List raw title="Operatsion tizim" items={d.breakdown.os} total={sum(d.breakdown.os)} />
            <List raw title="Brauzer / ilova" items={d.breakdown.browsers} total={sum(d.breakdown.browsers)} />
            <List title="Qayerdan keldi" items={d.breakdown.refs} total={sum(d.breakdown.refs)} />
            <List raw title="Shahar" items={d.breakdown.cities} total={sum(d.breakdown.cities)} />
            <List title="Mamlakat" items={d.breakdown.countries} total={sum(d.breakdown.countries)} fmt={(k) => COUNTRY[k] ?? k} />
            <List raw title="Birinchi ochilgan sahifa" items={d.breakdown.landing} total={sum(d.breakdown.landing)} />
            <List raw title="Eng ko'p ko'rilgan sahifalar" items={d.breakdown.pages} total={sum(d.breakdown.pages)} />
            <List raw title="Brauzer tili" items={d.breakdown.langs} total={sum(d.breakdown.langs)} />
          </div>

          <div className="st-box">
            <div className="st-top" style={{ marginBottom: 10 }}>
              <div className="tabs" style={{ margin: 0 }}>
                <button className={`tab${who === "logged" ? " on" : ""}`} onClick={() => setWho("logged")}>👤 Kirganlar ({d.logged.length})</button>
                <button className={`tab${who === "guests" ? " on" : ""}`} onClick={() => setWho("guests")}>👀 Mehmonlar ({t.guests})</button>
              </div>
            </div>
            {who === "logged" ? (
              d.logged.length === 0 ? <p className="small">Bu davrda tizimga kirgan o&apos;quvchi yo&apos;q.</p> : (
                <div className="tblwrap">
                  <table className="tbl">
                    <thead><tr><th>O&apos;quvchi</th><th>Tarif</th><th>Qurilma</th><th>Shahar</th><th>Sahifalar</th><th>Vaqt</th>{d.days.length > 1 && <th>Kunlar</th>}<th>Oxirgi faollik</th></tr></thead>
                    <tbody>
                      {d.logged.map((s) => (
                        <tr key={s.id}>
                          <td><b>{s.name}</b>{s.last_path && <div className="small" data-no-translit>{s.last_path}</div>}</td>
                          <td>{s.plan}</td>
                          <td>{s.device}<div className="small" data-no-translit>{s.os} · {s.browser}</div></td>
                          <td data-no-translit>{s.city ?? "—"}</td>
                          <td>{s.views}</td>
                          <td>{s.minutes} daq.</td>
                          {d.days.length > 1 && <td>{s.days}</td>}
                          <td title={fmtDate(s.last_at)}>{ago(s.last_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : d.guests.length === 0 ? <p className="small">Bu davrda mehmon bo&apos;lmagan.</p> : (
              <div className="tblwrap">
                <table className="tbl">
                  <thead><tr><th>Vaqt</th><th>Qurilma</th><th>Joy</th><th>Qayerdan</th><th>Kirish sahifasi</th><th>Sahifalar</th><th>Davomiylik</th></tr></thead>
                  <tbody>
                    {d.guests.map((g, i) => (
                      <tr key={i}>
                        <td>{d.days.length > 1 ? fmtShort(`${g.day}T12:00:00Z`) + " " : ""}{hm(g.first_at)}–{hm(g.last_at)}{g.is_new && <span className="st-new">yangi</span>}</td>
                        <td>{g.device}<div className="small" data-no-translit>{g.os} · {g.browser}{g.screen ? ` · ${g.screen}` : ""}</div></td>
                        <td><span data-no-translit>{g.city ?? "—"}</span>{g.country && <div className="small">{COUNTRY[g.country] ?? g.country}</div>}</td>
                        <td>{g.ref ?? "To'g'ridan-to'g'ri"}</td>
                        <td data-no-translit>{g.landing ?? "—"}</td>
                        <td>{g.views}</td>
                        <td>{g.minutes} daq.</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {t.guests > d.guests.length && <p className="small" style={{ padding: "8px 12px" }}>Oxirgi {d.guests.length} ta tashrif ko&apos;rsatilgan.</p>}
              </div>
            )}
          </div>
          <p className="small st-note">
            Admin va o&apos;qituvchilarning o&apos;z kirishlari hisobga olinmaydi. Bitta qurilma kuniga bir marta sanaladi; IP manzil saqlanmaydi.
            Shahar va mamlakat Vercel orqali aniqlanadi (lokal sinovda bo&apos;sh qoladi).
          </p>
        </>
      )}
    </div>
  );
}
