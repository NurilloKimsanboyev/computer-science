"use client";
import Link from "next/link";
import HashFocus from "@/components/layout/HashFocus";
import SectionCard from "@/components/shared/SectionCard";
import { iconFor } from "@/lib/content/catalog/trackIcons";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, refreshMe, useMe } from "@/lib/progress/account";
import { refreshUnlocks, useUnlocks } from "@/lib/content/catalog/unlocks";
import { fmtDate } from "@/lib/utils/format";
import { fmtSum, isPaid, PRO_FEATURES } from "@/lib/config/plans";

type Pub = { price: number; card: string; holder: string; ai_enabled: boolean; pro_enabled: boolean; pro_price: number; pro_schedule: string; speak_enabled?: boolean; speak_plans?: { daily: number; price: number }[]; sat_enabled?: boolean; sat_price?: number };
type Pay = { id: string; kind: "sub" | "track" | "pro" | "speak" | "sat"; daily?: number | null; track_title: string | null; months: number; amount: number; note: string; status: "pending" | "approved" | "rejected"; admin_note: string; created_at: string };
type Tr = { slug: string; title: string; emoji: string; href: string; access: "open" | "paid"; price: number; lessons: number };

const STATUS: Record<Pay["status"], [string, string]> = {
  pending: ["⏳ Tekshirilmoqda", "warn"],
  approved: ["✅ Tasdiqlandi", "good"],
  rejected: ["❌ Rad etildi", "bad"],
};

/** Tanlov: oylik obuna (n oy) yoki bitta kurs (slug) */
type Choice = { kind: "sub"; months: number } | { kind: "pro"; months: number } | { kind: "speak"; daily: number; months: number } | { kind: "sat"; months: number } | { kind: "track"; slug: string };

function Subscribe() {
  const me = useMe();
  const u = useUnlocks();
  const want = useSearchParams().get("track") ?? "";
  const [cfg, setCfg] = useState<Pub | null>(null);
  const [paid, setPaid] = useState<Tr[]>([]);
  const [pays, setPays] = useState<Pay[]>([]);
  const [paidUntil, setPaidUntil] = useState<string | null>(null);
  const [proUntil, setProUntil] = useState<string | null>(null);
  const [speakSub, setSpeakSub] = useState<{ until: string | null; daily: number | null }>({ until: null, daily: null });
  const [satUntil, setSatUntil] = useState<string | null>(null);
  const [live, setLive] = useState<{ link: string; schedule: string } | null>(null);
  const [pst, setPst] = useState<{ blocked: boolean; stale: boolean; todayLeft: number; contact: { handle: string; url: string } | null }>({ blocked: false, stale: false, todayLeft: 2, contact: null });
  const [choice, setChoice] = useState<Choice>({ kind: "sub", months: 1 });
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const [a, t, b] = await Promise.all([
      api<Pub>("/api/settings"),
      api<{ items: Tr[] }>("/api/tracks"),
      api<{ items: Pay[]; paid_until: string | null; pro_until?: string | null; speak_until?: string | null; speak_daily?: number | null; sat_until?: string | null; live?: { link: string; schedule: string } | null; blocked?: boolean; stale?: boolean; today_left?: number; contact?: { handle: string; url: string } | null }>("/api/payments"),
    ]);
    if (a.ok) setCfg(a.data);
    if (t.ok) setPaid(t.data.items.filter((x) => x.access === "paid"));
    if (b.ok) {
      setPays(b.data.items);
      setPaidUntil(b.data.paid_until);
      setProUntil(b.data.pro_until ?? null);
      setSpeakSub({ until: b.data.speak_until ?? null, daily: b.data.speak_daily ?? null });
      setSatUntil(b.data.sat_until ?? null);
      setLive(b.data.live ?? null);
      setPst({ blocked: !!b.data.blocked, stale: !!b.data.stale, todayLeft: b.data.today_left ?? 2, contact: b.data.contact ?? null });
    }
  }, []);
  useEffect(() => {
    load();
  }, [load, me?.id]);

  // #maxsus havolasi bilan kelgan bo'lsa — Maxsus tarifni tanlab qo'yamiz
  useEffect(() => {
    if (cfg?.pro_enabled && typeof window !== "undefined" && window.location.hash === "#maxsus") setChoice({ kind: "pro", months: 1 });
    if (cfg?.sat_enabled && typeof window !== "undefined" && window.location.hash === "#sat") setChoice({ kind: "sat", months: 1 });
    // #speaking havolasi (ixtiyoriy ?d=5 — tarif)
    if (cfg?.speak_enabled && cfg.speak_plans?.length && typeof window !== "undefined" && window.location.hash === "#speaking") {
      const d = Number(new URLSearchParams(window.location.search).get("d"));
      const plan = cfg.speak_plans.find((x) => x.daily === d) ?? cfg.speak_plans[Math.min(1, cfg.speak_plans.length - 1)];
      setChoice({ kind: "speak", daily: plan.daily, months: 1 });
    }
  }, [cfg?.pro_enabled, cfg?.speak_enabled, cfg?.speak_plans, cfg?.sat_enabled]);

  // Kurs sahifasidan kelgan bo'lsa — o'sha kursni tanlab qo'yamiz
  useEffect(() => {
    const t = paid.find((x) => x.slug === want);
    if (t && t.price > 0) setChoice({ kind: "track", slug: t.slug });
  }, [want, paid]);

  // Tasdiqlanishi bilan sahifa o'zi yangilanadi
  useEffect(() => {
    if (!pays.some((p) => p.status === "pending")) return;
    const t = setInterval(async () => {
      await load();
      await refreshMe();
      refreshUnlocks(true);
    }, 30_000);
    return () => clearInterval(t);
  }, [pays, load]);

  if (me === undefined || !cfg) return <SubscribeFallback loading />;

  const owned = new Set(u?.owned ?? []);
  const subOn = isPaid(paidUntil);
  const pickTrack = choice.kind === "track" ? paid.find((t) => t.slug === choice.slug) : undefined;
  const proOn = isPaid(proUntil);
  const speakPlans = cfg.speak_enabled ? cfg.speak_plans ?? [] : [];
  const speakPrice = choice.kind === "speak" ? speakPlans.find((x) => x.daily === choice.daily)?.price ?? 0 : 0;
  const speakOn = isPaid(speakSub.until);
  const amount = choice.kind === "sub" ? cfg.price * choice.months : choice.kind === "pro" ? cfg.pro_price * choice.months : choice.kind === "speak" ? speakPrice * choice.months : choice.kind === "sat" ? (cfg.sat_price ?? 0) * choice.months : pickTrack?.price ?? 0;
  const label = choice.kind === "sub" ? `Samarali · ${choice.months} oy` : choice.kind === "pro" ? `💎 Maxsus tarif · ${choice.months} oy` : choice.kind === "speak" ? `🎤 Speaking · kuniga ${choice.daily} ta · ${choice.months} oy` : choice.kind === "sat" ? `🎓 SAT®ga tayyorlov · ${choice.months} oy` : `${pickTrack?.emoji ?? ""} ${pickTrack?.title ?? "Kurs"}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const body = choice.kind === "track" ? { kind: "track", track: choice.slug, note } : choice.kind === "speak" ? { kind: "speak", daily: choice.daily, months: choice.months, note } : { kind: choice.kind, months: choice.months, note };
    const r = await api("/api/payments", body);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setNote("");
    setMsg({ ok: true, t: "Xabaringiz yuborildi. To'lov tekshirilgach (odatda bir necha soat ichida) kurs avtomatik ochiladi." });
    load();
  };

  return (
    <div style={{ maxWidth: 1080 }}>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Obuna</div>
      <h1>Obuna va maxsus kurslar</h1>
      <p style={{ color: "var(--muted)", maxWidth: 680 }}>
        Boshlash rejasida har bir bo&apos;limning dastlabki 2 ta darsi ochiq. Qolgan darslar va ⭐ maxsus kurslar Samarali yoki Maxsus rejada, yoki kursni alohida sotib olish bilan ochiladi.
      </p>
      {me && proOn ? (
        <div className="msg good">💎 Maxsus tarifingiz faol: {fmtDate(proUntil)} gacha. Barcha kurslar, jonli darslar va kengaytirilgan AI ochiq.</div>
      ) : me && subOn ? (
        <div className="msg good">✅ Samarali rejangiz faol: {fmtDate(paidUntil)} gacha. Barcha maxsus kurslar ochiq.</div>
      ) : null}
      {proOn && live && (
        <div className="panel pro-live">
          <b>🎥 Jonli darslar</b>
          <div className="small">{live.schedule}</div>
          {live.link ? <a className="btn pri" href={live.link} target="_blank" rel="noreferrer">Jonli darsga qo&apos;shilish →</a> : <div className="small">Havola tez orada shu yerda paydo bo&apos;ladi — administrator ham yuboradi.</div>}
        </div>
      )}

      <HashFocus />
      <div className={`plans${cfg.pro_enabled ? " has-pro" : ""}`}>
        <div className={`plan${choice.kind === "sub" ? " on" : ""}`}>
          <span className="eyebrow">Samarali · oylik obuna</span>
          <div className="plan-price">{fmtSum(cfg.price)}<small> / 30 kun</small></div>
          <p className="small" style={{ margin: "0 0 10px" }}>Boshlash rejasiga nisbatan:</p>
          <ul className="ticks1">
            <li>Barcha darslar ochiq — ⭐ maxsus kurslar{paid.length ? ` (${paid.length} ta)` : ""} ham, yangi qo&apos;shilganlari ham</li>
            {cfg.ai_enabled && (
              <li>
                AI ustozdan ko&apos;proq foydalanish — tushunmagan joyni tushuntiradi, kodni tekshiradi
              </li>
            )}
            <li>Speaking imtihonini ko&apos;proq topshirish — AI baho va xatolar tahlili</li>
            {cfg.ai_enabled && <li>AI ustoz suhbatni ikki baravar uzoqroq eslaydi va kattaroq kodni tekshiradi</li>}
            <li>Muddat tugasa ham har bo&apos;limning dastlabki 2 ta darsi ochiq qoladi</li>
          </ul>
          <div className="row per-row" style={{ gap: 6 }}>
            {[1, 3, 6].map((m) => (
              <button key={m} type="button" className={`btn${choice.kind === "sub" && choice.months === m ? " pri" : ""}`} onClick={() => setChoice({ kind: "sub", months: m })}>
                {m} oy<i className="per-dot"> · </i><span className="per-p">{fmtSum(cfg.price * m)}</span>
              </button>
            ))}
          </div>
        </div>
        {cfg.pro_enabled && cfg.pro_price > 0 && (
          <div className={`plan plan-pro${choice.kind === "pro" ? " on" : ""}`} id="maxsus">
            <span className="plan-badge">💎 Eng to&apos;liq</span>
            <span className="eyebrow">Maxsus tarif</span>
            <div className="plan-price">{fmtSum(cfg.pro_price)}<small> / 30 kun</small></div>
            <p className="small" style={{ margin: "0 0 10px" }}>Samarali rejadagi hamma narsa, va qo&apos;shimcha:</p>
            <ul className="ticks1">
              {PRO_FEATURES.map((f) => <li key={f}>{f}</li>)}
            </ul>
            {cfg.pro_schedule && <p className="small" style={{ margin: "0 0 12px" }}>🗓 {cfg.pro_schedule}</p>}
            <div className="row per-row" style={{ gap: 6 }}>
              {[1, 3, 6].map((m) => (
                <button key={m} type="button" className={`btn${choice.kind === "pro" && choice.months === m ? " pri" : ""}`} onClick={() => setChoice({ kind: "pro", months: m })}>
                  {m} oy<i className="per-dot"> · </i><span className="per-p">{fmtSum(cfg.pro_price * m)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className={`plan${choice.kind === "track" ? " on" : ""}`}>
          <span className="eyebrow">Bitta kursni sotib olish</span>
          <p className="small" style={{ margin: "6px 0 10px" }}>Bir marta to&apos;laysiz — kurs muddatsiz ochiq qoladi.</p>
          {paid.filter((t) => t.price > 0).length === 0 ? (
            <p className="small">Hozircha alohida sotiladigan kurs yo&apos;q — maxsus kurslar obuna orqali ochiladi.</p>
          ) : (
            <div className="plan-list">
              {paid.filter((t) => t.price > 0).map((t) => (
                <button key={t.slug} type="button" disabled={owned.has(t.slug)} className={`plan-item${choice.kind === "track" && choice.slug === t.slug ? " on" : ""}`} onClick={() => setChoice({ kind: "track", slug: t.slug })}>
                  <span>{t.emoji} {t.title}<small> · {t.lessons} dars</small></span>
                  <b>{owned.has(t.slug) ? "✓ Sizda bor" : fmtSum(t.price)}</b>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {speakPlans.length > 0 && (
        <section className="spk-plans" id="speaking">
          <div className="spk-head">
            <div>
              <h2>🎤 Speaking simulyatori — alohida obuna</h2>
              <p className="small">
                Multilevel (CEFR) Speaking imtihoniga tayyorlanayotganlar uchun. Rasmiy formatdagi to&apos;liq test topshirasiz, har bir javobingiz
                mezonlar bo&apos;yicha asoslab baholanadi, xatolaringiz ko&apos;rsatiladi va namunaviy javob beriladi. Natija Telegram&apos;ga ham keladi.
                Bu obuna faqat Speaking simulyatorini ochadi — kurslar unga kirmaydi.
              </p>
            </div>
            {me && speakOn && <div className="msg good" style={{ margin: 0 }}>Faol: kuniga {speakSub.daily} ta · {fmtDate(speakSub.until)} gacha</div>}
          </div>
          <div className="spk-grid">
            {speakPlans.map((p, i) => {
              const on = choice.kind === "speak" && choice.daily === p.daily;
              return (
                <button key={p.daily} type="button" className={`spk-plan${on ? " on" : ""}${i === 1 ? " pop" : ""}`} onClick={() => setChoice({ kind: "speak", daily: p.daily, months: choice.kind === "speak" ? choice.months : 1 })}>
                  {i === 1 && <span className="plan-badge">Tavsiya</span>}
                  <span className="spk-top">
                    <b className="spk-n">{p.daily}</b>
                    <span className="spk-month" title="30 kun davomida jami">jami <b>{p.daily * 30}</b> ta / oyiga</span>
                  </span>
                  <span className="spk-l">ta imtihon / kuniga</span>
                  <span className="spk-p">{fmtSum(p.price)}<small> / 30 kun</small></span>
                </button>
              );
            })}
          </div>
          {choice.kind === "speak" && (
            <div className="row" style={{ gap: 6, marginTop: 10 }}>
              {[1, 3].map((m) => (
                <button key={m} type="button" className={`btn${choice.months === m ? " pri" : ""}`} onClick={() => setChoice({ ...choice, months: m })}>
                  {m} oy<i className="per-dot"> · </i><span className="per-p">{fmtSum(speakPrice * m)}</span>
                </button>
              ))}
            </div>
          )}
          <p className="small" style={{ marginTop: 10 }}>«Samarali» va «Maxsus» rejada ham Speaking imtihonlari bor. Bir nechta obunangiz bo&apos;lsa, qaysi birida kunlik limit ko&apos;proq ajratilgan bo&apos;lsa, o&apos;sha amal qiladi.</p>
        </section>
      )}

      {cfg.sat_enabled && (cfg.sat_price ?? 0) > 0 && (
        <section className="spk-plans" id="sat">
          <div className="spk-head">
            <div>
              <h2>🎓 SAT®ga tayyorlov — alohida obuna</h2>
              <p className="small">
                0 dan yuqori darajagacha to&apos;liq reja: Math va Reading &amp; Writing darslari, har darsdan keyin test va kerak bo&apos;lsa qayta tushuntirish,
                real formatdagi sinov imtihonlari (taymer, adaptiv 2-modul, taxminiy ball). Bu obuna faqat SAT bo&apos;limini ochadi — kurslar unga kirmaydi.
                Diagnostika testi va har bo&apos;limning dastlabki 2 ta darsi bepul.
              </p>
            </div>
            {me && isPaid(satUntil) && <div className="msg good" style={{ margin: 0 }}>Faol: {fmtDate(satUntil)} gacha</div>}
          </div>
          <div className="row" style={{ gap: 6, marginTop: 4 }}>
            {[1, 3, 6].map((m) => (
              <button key={m} type="button" className={`btn${choice.kind === "sat" && choice.months === m ? " pri" : ""}`} onClick={() => setChoice({ kind: "sat", months: m })}>
                {m} oy<i className="per-dot"> · </i><span className="per-p">{fmtSum((cfg.sat_price ?? 0) * m)}</span>
              </button>
            ))}
          </div>
          <p className="small" style={{ marginTop: 10 }}>SAT® — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi; College Board bu mahsulot bilan bog&apos;liq emas va uni qo&apos;llab-quvvatlamaydi.</p>
        </section>
      )}

      {paid.length > 0 && (
        <>
          <h2 id="maxsus-kurslar">Maxsus kurslar</h2>
          <div className="sc-grid compact">
            {paid.map((t) => (
              <SectionCard
                key={t.slug}
                compact
                href={t.href}
                icon={iconFor({ slug: t.href.startsWith("/yonalish/") ? undefined : t.slug, href: t.href, title: t.title })}
                title={t.title}
                meta={<span key="meta">{t.lessons} dars · {subOn || owned.has(t.slug) ? "✓ ochiq" : t.price > 0 ? fmtSum(t.price) + " yoki obuna" : "obuna bilan"}</span>}
              />
            ))}
          </div>
        </>
      )}

      {!me ? (
        <div className="panel" style={{ textAlign: "center", marginTop: 24 }}>
          <p>To&apos;lov qilish uchun avval ro&apos;yxatdan o&apos;ting (bepul, 1 daqiqa).</p>
          <Link href="/login?reg=1" className="btn pri">Ro&apos;yxatdan o&apos;tish</Link>
        </div>
      ) : (
        <>
          <h2>Qanday to&apos;lanadi?</h2>
          <ol className="bullets">
            <li>Yuqorida obuna muddatini yoki kursni tanlang va summani kartaga Click, Payme yoki bank ilovasi orqali o&apos;tkazing.</li>
            <li>Pastdagi formada to&apos;lov haqida yozing (qaysi kartadan, qachon).</li>
            <li>To&apos;lov tekshirilgach (odatda bir necha soat ichida) kurs avtomatik ochiladi.</li>
          </ol>

          {cfg.card ? (
            <div className="panel" style={{ marginBottom: 16 }}>
              <div className="small">Karta raqami</div>
              <div className="row" style={{ gap: 10 }}>
                <b style={{ fontSize: "1.4rem", letterSpacing: 1 }}>{cfg.card}</b>
                <button className="btn" style={{ padding: "4px 10px" }} onClick={async () => { try { await navigator.clipboard.writeText(cfg.card.replace(/\s/g, "")); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} }}>
                  {copied ? "✓ Nusxalandi" : "📋 Nusxalash"}
                </button>
              </div>
              {cfg.holder && <div className="small">Egasi: {cfg.holder}</div>}
            </div>
          ) : (
            <div className="msg">To&apos;lov ma&apos;lumotlari hali kiritilmagan. Birozdan keyin qayta kiring.</div>
          )}

          {pst.stale && !pst.blocked && (
            <div className="msg warn">
              ⏳ To&apos;lovingiz 3 kundan beri tasdiqlanmadi. Iltimos, administratorga Telegram orqali yozing
              {pst.contact ? <>: <a href={pst.contact.url} target="_blank" rel="noreferrer"><b>{pst.contact.handle}</b></a></> : "."}
            </div>
          )}
          {pst.blocked ? (
            <div className="panel pay-blocked">
              <h3 style={{ marginTop: 0 }}>To&apos;lov faqat Telegram orqali</h3>
              <p>To&apos;lovingiz 3 marta tasdiqlanmagani uchun keyingi to&apos;lovni administrator bilan Telegram orqali kelishib olishingiz kerak.</p>
              {pst.contact && <a className="btn pri" href={pst.contact.url} target="_blank" rel="noreferrer">{pst.contact.handle} ga yozish</a>}
            </div>
          ) : pst.todayLeft <= 0 ? (
            <div className="msg">Bugun to&apos;lov xabarini yuborish limiti tugadi. Ertaga qayta urinib ko&apos;ring.</div>
          ) : (
          <form className="panel" onSubmit={submit}>
            <h3 style={{ marginTop: 0 }}>To&apos;lov qildim: {label}</h3>
            <div className="field">
              <label>To&apos;lov haqida</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} style={{ minHeight: 70 }} placeholder="Masalan: 8600 **** 1234 kartadan, bugun 14:20 da" required />
              <span className="hint">Kartangizning oxirgi 4 raqami, vaqt va summa. To&apos;liq karta raqamini yoki SMS kodni yozmang!</span>
            </div>
            {msg && <div className={`msg ${msg.ok ? "good" : "err"}`}>{msg.t}</div>}
            <button className="btn pri" disabled={busy || amount <= 0 || (choice.kind === "track" && owned.has(choice.slug))}>
              {busy ? "Yuborilmoqda…" : `Yuborish (${fmtSum(amount)})`}
            </button>
          </form>
          )}

          {pays.length > 0 && (
            <>
              <h2>To&apos;lovlarim</h2>
              <div className="tblwrap pay-list">
                <table className="tbl">
                  <thead><tr><th>Sana</th><th>Nima uchun</th><th>Summa</th><th>Holat</th></tr></thead>
                  <tbody>
                    {pays.map((p) => (
                      <tr key={p.id}>
                        <td>{fmtDate(p.created_at)}</td>
                        <td>{p.kind === "track" ? p.track_title : p.kind === "pro" ? `💎 Maxsus tarif · ${p.months} oy` : p.kind === "speak" ? `🎤 Speaking · kuniga ${p.daily} ta · ${p.months} oy` : p.kind === "sat" ? `🎓 SAT · ${p.months} oy` : `Samarali · ${p.months} oy`}</td>
                        <td>{fmtSum(p.amount)}</td>
                        <td><span className={`pill ${STATUS[p.status][1]}`}>{STATUS[p.status][0]}</span>{p.admin_note && <div className="small">{p.admin_note}</div>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/** Server HTML'ida ham sarlavha bo'lsin (sahifa mazmuni brauzerda yuklanadi). */
function SubscribeFallback({ loading = false }: { loading?: boolean }) {
  return (
    <div style={{ maxWidth: 1080 }}>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Obuna</div>
      <h1>Obuna va maxsus kurslar</h1>
      <p style={{ color: "var(--muted)", maxWidth: 680 }}>
        Boshlash rejasida har bir bo&apos;limning dastlabki 2 ta darsi ochiq. Qolgan darslar va ⭐ maxsus kurslar Samarali yoki Maxsus rejada, yoki kursni alohida sotib olish bilan ochiladi.
      </p>
      {loading && <p className="small">Yuklanmoqda…</p>}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<SubscribeFallback />}>
      <Subscribe />
    </Suspense>
  );
}
