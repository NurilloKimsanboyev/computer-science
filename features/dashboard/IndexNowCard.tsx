"use client";
import { useState } from "react";
import { api } from "@/lib/progress/account";

/** Sayt sahifalarini Bing, Yandex va boshqa qidiruv tizimlariga bir bosishda yuborish (IndexNow) */
export default function IndexNowCard() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const send = async () => {
    setBusy(true);
    setMsg(null);
    const r = await api<{ sent: number }>("/api/admin/indexnow", {});
    setBusy(false);
    setMsg(r.ok ? { ok: true, t: `${r.data.sent} ta sahifa Bing, Yandex va boshqa qidiruv tizimlariga yuborildi.` } : { ok: false, t: r.data.error ?? "Yuborib bo'lmadi" });
  };
  return (
    <div className="panel" style={{ marginTop: 8 }}>
      <p className="small" style={{ marginTop: 0 }}>
        Yangi dars yoki kurs qo&apos;shganingizdan keyin bosing — sahifalar Bing (DuckDuckGo, Yahoo) va Yandex&apos;ga darhol xabar qilinadi.
        Google uchun Search Console&apos;da sitemap qo&apos;shilgan bo&apos;lishi kifoya.
      </p>
      <button className="btn" disabled={busy} onClick={send}>{busy ? "Yuborilmoqda…" : "🔎 Sahifalarni qidiruv tizimlariga yuborish"}</button>
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`}>{msg.t}</div>}
    </div>
  );
}
