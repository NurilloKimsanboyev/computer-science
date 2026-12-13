"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/progress/account";

type Side = { ready: boolean; linked: boolean; name: string | null; link: string | null; bot?: string | null };
type St = { admin: Side; acct: Side };

/** To'lov xabarlari: administrator (UniBilim boti) va Hisobchi bot ulanishi */
export default function NotifyCard() {
  const [st, setSt] = useState<St | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    const r = await api<St>("/api/admin/notify");
    if (r.ok) setSt(r.data);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const act = async (action: string) => {
    setBusy(action);
    setMsg(null);
    const r = await api<{ name?: string; sent?: number }>("/api/admin/notify", { action });
    setBusy("");
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setMsg({ ok: true, t: action === "link-acct" ? `✅ Hisobchi bot ulandi: ${r.data.name}` : action === "test" ? `✅ Sinov xabari yuborildi (${r.data.sent} ta chat)` : "Uzildi" });
    load();
  };
  if (!st) return <p className="small">Yuklanmoqda…</p>;
  return (
    <div className="panel" style={{ marginTop: 8 }}>
      <p className="small" style={{ marginTop: 0 }}>O&apos;quvchi «To&apos;lov qildim» deb yozganda xabar administratorga va Hisobchi botga keladi. Tasdiqlash/rad etish natijasi ham Hisobchi botga yoziladi.</p>

      <div className="row" style={{ alignItems: "center", gap: 10, marginBottom: 10 }}>
        <b style={{ minWidth: 150 }}>👤 Administrator</b>
        {st.admin.linked ? (
          <>
            <span className="pill good">✓ Ulangan: {st.admin.name}</span>
            <button className="btn" onClick={() => act("unlink-admin")} disabled={!!busy}>Uzish</button>
          </>
        ) : st.admin.ready && st.admin.link ? (
          <>
            <a className="btn pri" href={st.admin.link} target="_blank" rel="noreferrer">📲 Telegram'da ulash</a>
            <span className="small">Botda «Start»ni bosing, so&apos;ng shu sahifani yangilang.</span>
          </>
        ) : (
          <span className="small">UniBilim boti sozlanmagan (TELEGRAM_BOT_TOKEN / TELEGRAM_BOT_USERNAME).</span>
        )}
      </div>

      <div className="row" style={{ alignItems: "center", gap: 10 }}>
        <b style={{ minWidth: 150 }}>🧾 Hisobchi bot</b>
        {!st.acct.ready ? (
          <span className="small">Vercel&apos;da <code>ACCOUNTANT_BOT_TOKEN</code> qo&apos;shing (BotFather&apos;dan olingan token), keyin qayta deploy qiling.</span>
        ) : st.acct.linked ? (
          <>
            <span className="pill good">✓ Ulangan: {st.acct.name}{st.acct.bot ? ` · @${st.acct.bot}` : ""}</span>
            <button className="btn" onClick={() => act("unlink-acct")} disabled={!!busy}>Uzish</button>
          </>
        ) : (
          <>
            {st.acct.link ? <a className="btn pri" href={st.acct.link} target="_blank" rel="noreferrer">1) 📲 @{st.acct.bot} ni ochish</a> : <span className="small">Token noto&apos;g&apos;ri bo&apos;lishi mumkin.</span>}
            <button className="btn" onClick={() => act("link-acct")} disabled={!!busy}>{busy === "link-acct" ? "Tekshirilmoqda…" : "2) ✅ Ulanishni tekshirish"}</button>
          </>
        )}
      </div>

      <div className="row" style={{ marginTop: 12, gap: 8 }}>
        <button className="btn" onClick={() => act("test")} disabled={!!busy || (!st.admin.linked && !st.acct.linked)}>🔔 Sinov xabari</button>
        <button className="btn" onClick={load}>↻ Yangilash</button>
      </div>
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`} style={{ marginTop: 10 }}>{msg.t}</div>}
    </div>
  );
}
