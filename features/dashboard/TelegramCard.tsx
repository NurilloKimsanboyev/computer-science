"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/progress/account";

type Info = { enabled: boolean; bot?: string; webhook?: string; pending?: number; error?: string | null; polling?: boolean };

/** Sozlamalar: Telegram orqali kirish holati va webhook'ni ulash (faqat egasi) */
export default function TelegramCard() {
  const [info, setInfo] = useState<Info | null>(null);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  const load = () =>
    api<Info>("/api/admin/telegram").then((r) => {
      if (r.status === 401 || r.status === 403) return setHidden(true);
      if (r.ok) setInfo(r.data);
      else setMsg({ ok: false, t: r.data.error ?? "Holatni olib bo'lmadi." });
    });
  useEffect(() => { void load(); }, []);

  const connect = async () => {
    setBusy(true);
    setMsg(null);
    const r = await api<{ url: string }>("/api/admin/telegram", {});
    setBusy(false);
    setMsg(r.ok ? { ok: true, t: `Webhook ulandi: ${r.data.url}` } : { ok: false, t: r.data.error ?? "Ulab bo'lmadi." });
    if (r.ok) void load();
  };

  if (hidden) return null;
  return (
    <div className="panel" style={{ marginTop: 18 }}>
      <h3 style={{ marginTop: 0 }}>✈️ Telegram orqali kirish</h3>
      {!info && !msg && <p className="small">Yuklanmoqda…</p>}
      {info && !info.enabled && (
        <p className="small">
          O&apos;chiq. Yoqish uchun: Telegram&apos;da <b>@BotFather</b> → <code>/newbot</code> → olingan tokenni Vercel → Settings → Environment Variables&apos;ga
          <code> TELEGRAM_BOT_TOKEN</code> va bot nomini <code>TELEGRAM_BOT_USERNAME</code> sifatida kiriting, so&apos;ng qayta deploy qiling. Tokenni chatga yoki GitHub&apos;ga yozmang.
        </p>
      )}
      {info?.enabled && (
        <>
          <p className="small">
            Bot: <b>@{info.bot}</b> ·{" "}
            {info.polling ? "lokal rejim (TELEGRAM_POLLING=1)" : info.webhook ? <>webhook: <code>{info.webhook}</code></> : <b style={{ color: "var(--d)" }}>webhook ulanmagan</b>}
            {info.error && <> · oxirgi xato: {info.error}</>}
          </p>
          {!info.polling && (
            <button className="btn pri" disabled={busy} onClick={connect}>{busy ? "Ulanmoqda…" : info.webhook ? "Webhook'ni qayta ulash" : "Webhook'ni shu saytga ulash"}</button>
          )}
        </>
      )}
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`} style={{ marginTop: 10 }}>{msg.t}</div>}
    </div>
  );
}
