"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, refreshMe, useMe } from "@/lib/account";
import { refreshUnlocks } from "@/lib/unlocks";
import { fmtDate } from "@/lib/format";
import { fmtSum, isPaid } from "@/lib/plans";

type Pub = { self_enabled: boolean; price: number; card: string; holder: string; contact: string; trial: boolean; ai_enabled: boolean };
type Pay = { id: string; months: number; amount: number; note: string; status: "pending" | "approved" | "rejected"; admin_note: string; created_at: string };

const STATUS: Record<Pay["status"], [string, string]> = {
  pending: ["⏳ Tekshirilmoqda", "warn"],
  approved: ["✅ Tasdiqlandi", "good"],
  rejected: ["❌ Rad etildi", "bad"],
};

export default function SubscribePage() {
  const me = useMe();
  const [cfg, setCfg] = useState<Pub | null>(null);
  const [pays, setPays] = useState<Pay[]>([]);
  const [paidUntil, setPaidUntil] = useState<string | null>(null);
  const [months, setMonths] = useState(1);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([api<Pub>("/api/settings"), api<{ items: Pay[]; paid_until: string | null }>("/api/payments")]);
    if (a.ok) setCfg(a.data);
    if (b.ok) {
      setPays(b.data.items);
      setPaidUntil(b.data.paid_until);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load, me?.id]);

  // Ustoz tasdiqlashi bilan sahifa o'zi yangilanadi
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

  const perks = [
    "Barcha darslar (kompyuter savodxonligi + dasturlash asoslari) ketma-ket ochiladi",
    "Har darsda interaktiv mashqlar, quizlar, typing va 3D simulyator",
    ...(cfg.ai_enabled ? ["🤖 AI ustoz: tushunmagan joyingizni tushuntiradi, kodingizni tekshiradi, bilimingizni sinaydi"] : []),
    "O'z tezligingizda, istalgan vaqtda, telefondan ham",
  ];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const r = await api("/api/payments", { months, note });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setNote("");
    setMsg({ ok: true, t: "Xabaringiz yuborildi. To'lov tekshirilgach (odatda bir necha soat ichida) darslar avtomatik ochiladi." });
    load();
  };

  return (
    <div style={{ maxWidth: 760 }}>
      <h1>💳 Obuna</h1>
      {!cfg.self_enabled ? (
        <div className="panel">Mustaqil o'qish hozircha yopiq. Kursga yozilish uchun {cfg.contact || "administrator"} ga murojaat qiling.</div>
      ) : me && me.plan !== "self" ? (
        <div className="panel">Siz guruh talabasisiz — kurs to'lovi ustozingiz orqali. Bu sahifa mustaqil o'quvchilar uchun.</div>
      ) : (
        <>
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="small">Bir oylik obuna</div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--a)" }}>{fmtSum(cfg.price)}</div>
              </div>
              {me && (isPaid(paidUntil) ? <span className="pill good">Faol: {fmtDate(paidUntil)} gacha</span> : <span className="pill warn">Obuna yo'q</span>)}
            </div>
            <ul className="bullets" style={{ marginBottom: 0 }}>
              {perks.map((p) => <li key={p}>{p}</li>)}
            </ul>
            {cfg.trial && <p className="small" style={{ marginBottom: 0 }}>Obunasiz ham har bo'limning birinchi darsi va kuniga bir nechta AI savol bepul.</p>}
          </div>

          {!me ? (
            <div className="panel" style={{ textAlign: "center" }}>
              <p>Obuna bo'lish uchun avval ro'yxatdan o'ting.</p>
              <Link href="/login" className="btn pri">Ro'yxatdan o'tish</Link>
            </div>
          ) : (
            <>
              <h2>Qanday to'lanadi?</h2>
              <ol className="bullets">
                <li>Muddatni tanlang va summani quyidagi kartaga Click, Payme yoki bank ilovasi orqali o'tkazing.</li>
                <li>Pastdagi formada to'lov haqida yozing (qaysi kartadan, qachon).</li>
                <li>To'lov tekshirilgach darslar avtomatik ochiladi. Chek rasmini {cfg.contact || "administratorga"} ga yuborsangiz tezroq tasdiqlanadi.</li>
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
                <div className="msg">To'lov ma'lumotlari hali kiritilmagan. {cfg.contact} ga yozing.</div>
              )}

              <form className="panel" onSubmit={submit}>
                <h3 style={{ marginTop: 0 }}>To'lov qildim</h3>
                <div className="field">
                  <label>Muddat</label>
                  <div className="row" style={{ gap: 6 }}>
                    {[1, 3, 6].map((m) => (
                      <button key={m} type="button" className={`btn${months === m ? " pri" : ""}`} onClick={() => setMonths(m)}>
                        {m} oy · {fmtSum(cfg.price * m)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <label>To'lov haqida</label>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} style={{ minHeight: 70 }} placeholder="Masalan: 8600 **** 1234 kartadan, bugun 14:20 da, 49 000 so'm" required />
                  <span className="hint">Kartangizning oxirgi 4 raqami, vaqt va summa. To'liq karta raqamini yoki SMS kodni yozmang!</span>
                </div>
                {msg && <div className={`msg ${msg.ok ? "good" : "err"}`}>{msg.t}</div>}
                <button className="btn pri" disabled={busy}>{busy ? "Yuborilmoqda…" : `Yuborish (${fmtSum(cfg.price * months)})`}</button>
              </form>

              {pays.length > 0 && (
                <>
                  <h2>To'lovlarim</h2>
                  <div className="tblwrap">
                    <table className="tbl">
                      <thead><tr><th>Sana</th><th>Muddat</th><th>Summa</th><th>Holat</th></tr></thead>
                      <tbody>
                        {pays.map((p) => (
                          <tr key={p.id}>
                            <td>{fmtDate(p.created_at)}</td>
                            <td>{p.months} oy</td>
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
        </>
      )}
    </div>
  );
}
