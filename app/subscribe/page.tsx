"use client";
import Link from "next/link";
import HashFocus from "@/components/HashFocus";
import SectionCard from "@/components/SectionCard";
import { iconFor } from "@/lib/trackIcons";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, refreshMe, useMe } from "@/lib/account";
import { refreshUnlocks, useUnlocks } from "@/lib/unlocks";
import { fmtDate } from "@/lib/format";
import { fmtSum, isPaid } from "@/lib/plans";

type Pub = { price: number; card: string; holder: string; contact: string; ai_enabled: boolean };
type Pay = { id: string; kind: "sub" | "track"; track_title: string | null; months: number; amount: number; note: string; status: "pending" | "approved" | "rejected"; admin_note: string; created_at: string };
type Tr = { slug: string; title: string; emoji: string; href: string; access: "open" | "paid"; price: number; lessons: number };

const STATUS: Record<Pay["status"], [string, string]> = {
  pending: ["⏳ Tekshirilmoqda", "warn"],
  approved: ["✅ Tasdiqlandi", "good"],
  rejected: ["❌ Rad etildi", "bad"],
};

/** Tanlov: oylik obuna (n oy) yoki bitta kurs (slug) */
type Choice = { kind: "sub"; months: number } | { kind: "track"; slug: string };

function Subscribe() {
  const me = useMe();
  const u = useUnlocks();
  const want = useSearchParams().get("track") ?? "";
  const [cfg, setCfg] = useState<Pub | null>(null);
  const [paid, setPaid] = useState<Tr[]>([]);
  const [pays, setPays] = useState<Pay[]>([]);
  const [paidUntil, setPaidUntil] = useState<string | null>(null);
  const [choice, setChoice] = useState<Choice>({ kind: "sub", months: 1 });
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const [a, t, b] = await Promise.all([
      api<Pub>("/api/settings"),
      api<{ items: Tr[] }>("/api/tracks"),
      api<{ items: Pay[]; paid_until: string | null }>("/api/payments"),
    ]);
    if (a.ok) setCfg(a.data);
    if (t.ok) setPaid(t.data.items.filter((x) => x.access === "paid"));
    if (b.ok) {
      setPays(b.data.items);
      setPaidUntil(b.data.paid_until);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load, me?.id]);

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

  if (me === undefined || !cfg) return <p className="small">Yuklanmoqda…</p>;

  const owned = new Set(u?.owned ?? []);
  const subOn = isPaid(paidUntil);
  const pickTrack = choice.kind === "track" ? paid.find((t) => t.slug === choice.slug) : undefined;
  const amount = choice.kind === "sub" ? cfg.price * choice.months : pickTrack?.price ?? 0;
  const label = choice.kind === "sub" ? `Obuna · ${choice.months} oy` : `${pickTrack?.emoji ?? ""} ${pickTrack?.title ?? "Kurs"}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const body = choice.kind === "sub" ? { kind: "sub", months: choice.months, note } : { kind: "track", track: choice.slug, note };
    const r = await api("/api/payments", body);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setNote("");
    setMsg({ ok: true, t: "Xabaringiz yuborildi. To'lov tekshirilgach (odatda bir necha soat ichida) kurs avtomatik ochiladi." });
    load();
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / Obuna</div>
      <h1>⭐ Obuna va maxsus kurslar</h1>
      <p style={{ color: "var(--muted)", maxWidth: 680 }}>
        Asosiy darslar bepul va hammaga ochiq. ⭐ belgili maxsus kurslar oylik obuna yoki kursni alohida sotib olish bilan ochiladi.
      </p>
      {me && subOn && <div className="msg good">✅ Obunangiz faol: {fmtDate(paidUntil)} gacha. Barcha maxsus kurslar ochiq.</div>}

      <div className="plans">
        <div className={`plan${choice.kind === "sub" ? " on" : ""}`}>
          <span className="eyebrow">Oylik obuna</span>
          <div className="plan-price">{fmtSum(cfg.price)}<small> / 30 kun</small></div>
          <ul className="ticks1">
            <li>Barcha maxsus kurslar{paid.length ? ` (${paid.length} ta)` : ""} — yangi qo&apos;shilganlari ham</li>
            {cfg.ai_enabled && <li>AI ustoz: tushunmagan joyni tushuntiradi, kodni tekshiradi</li>}
            <li>Muddat tugasa, bepul darslar ochiqligicha qoladi</li>
          </ul>
          <div className="row" style={{ gap: 6 }}>
            {[1, 3, 6].map((m) => (
              <button key={m} type="button" className={`btn${choice.kind === "sub" && choice.months === m ? " pri" : ""}`} onClick={() => setChoice({ kind: "sub", months: m })}>
                {m} oy · {fmtSum(cfg.price * m)}
              </button>
            ))}
          </div>
        </div>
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

      {paid.length > 0 && (
        <>
          <HashFocus />
          <h2 id="maxsus">Maxsus kurslar</h2>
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
            <li>To&apos;lov tekshirilgach kurs avtomatik ochiladi. Chekni {cfg.contact || "administratorga"} ga yuborsangiz tezroq tasdiqlanadi.</li>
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
            <div className="msg">To&apos;lov ma&apos;lumotlari hali kiritilmagan. {cfg.contact} ga yozing.</div>
          )}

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

          {pays.length > 0 && (
            <>
              <h2>To&apos;lovlarim</h2>
              <div className="tblwrap">
                <table className="tbl">
                  <thead><tr><th>Sana</th><th>Nima uchun</th><th>Summa</th><th>Holat</th></tr></thead>
                  <tbody>
                    {pays.map((p) => (
                      <tr key={p.id}>
                        <td>{fmtDate(p.created_at)}</td>
                        <td>{p.kind === "track" ? p.track_title : `Obuna · ${p.months} oy`}</td>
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

export default function Page() {
  return (
    <Suspense>
      <Subscribe />
    </Suspense>
  );
}
