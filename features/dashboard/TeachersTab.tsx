"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";

type T = { id: string; name: string; active: boolean; telegram: boolean; created_at: string };
type Invite = { url: string; expires: string };

export default function TeachersTab() {
  const [items, setItems] = useState<T[]>([]);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [invite, setInvite] = useState<{ name: string; inv: Invite } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const r = await api<{ items: T[] }>("/api/admin/teachers");
    if (r.ok) setItems(r.data.items);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const act = async (t: T, action: string, extra: Record<string, unknown> = {}) => {
    const r = await api(`/api/admin/teachers/${t.id}`, { action, ...extra }, "PATCH");
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    if (r.data.invite) { setInvite({ name: t.name, inv: r.data.invite }); setCopied(false); }
    load();
  };
  const copy = async () => {
    if (!invite) return;
    try { await navigator.clipboard.writeText(invite.inv.url); setCopied(true); } catch {}
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <p className="small" style={{ marginTop: 0 }}>
        O&apos;qituvchilar faqat <b>Telegram orqali</b> kiradi — telefon raqami va parol saqlanmaydi. O&apos;qituvchi qo&apos;shilganda bir martalik bog&apos;lash havolasi
        yaratiladi (24 soat amal qiladi): uni o&apos;qituvchiga shaxsan yuboring, u havolani ochib botda «Start»ni bosadi. Keyin Ustoz paneli → «O&apos;qituvchi» → «Telegram orqali kirish».
        Materiallar <b>by [F.I.Sh.]</b> bo&apos;lib chiqadi. Sozlamalar, to&apos;lovlar va o&apos;chirish faqat administratorda.
      </p>
      <form className="tbar" onSubmit={async (e) => {
        e.preventDefault();
        setMsg(null);
        const r = await api("/api/admin/teachers", { name });
        if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
        setInvite({ name: r.data.teacher.name, inv: r.data.invite });
        setCopied(false);
        setName("");
        load();
      }}>
        <input placeholder="Ism-familiya (masalan: Karimova Dilnoza)" value={name} onChange={(e) => setName(e.target.value)} required style={{ minWidth: 260 }} />
        <button className="btn pri">＋ O&apos;qituvchi qo&apos;shish</button>
      </form>
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`} style={{ fontWeight: 600 }}>{msg.t}</div>}
      {invite && (
        <div className="msg good" style={{ display: "grid", gap: 8 }}>
          <b>🔗 {invite.name} uchun Telegram bog&apos;lash havolasi</b>
          <code style={{ wordBreak: "break-all" }}>{invite.inv.url}</code>
          <span className="small">Bir marta ishlaydi, {fmtDate(invite.inv.expires)} gacha amal qiladi. Faqat shu o&apos;qituvchiga shaxsan yuboring — havolani ochgan Telegram hisobi panelga kira oladi.</span>
          <div><button className="btn" onClick={copy}>{copied ? "✓ Nusxalandi" : "📋 Nusxalash"}</button> <button className="btn" onClick={() => setInvite(null)}>Yopish</button></div>
        </div>
      )}
      <div className="tblwrap">
        <table className="tbl">
          <thead><tr><th>Ism-familiya</th><th>Telegram</th><th>Holat</th><th>Qo&apos;shilgan</th><th></th></tr></thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id}>
                <td><b>{t.name}</b></td>
                <td>{t.telegram ? <span className="pill good">bog&apos;langan</span> : <span className="pill warn">bog&apos;lanmagan</span>}</td>
                <td>{t.active ? <span className="pill good">faol</span> : <span className="pill bad">to&apos;xtatilgan</span>}</td>
                <td>{fmtDate(t.created_at)}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn" style={{ padding: "4px 10px" }} title="Ism-familiyani o'zgartirish" onClick={() => { const n = window.prompt("Yangi ism-familiya:", t.name); if (n) act(t, "rename", { name: n }); }}>✏️</button>{" "}
                  <button className="btn" style={{ padding: "4px 10px" }} title="Yangi bog'lash havolasi" onClick={() => { if (t.telegram && !window.confirm(`${t.name} allaqachon bog'langan. Yangi havola yaratilsinmi? Havolani ochgan Telegram hisobi eskisining o'rnini egallaydi.`)) return; act(t, "invite"); }}>🔗 Havola</button>{" "}
                  {t.telegram && <><button className="btn" style={{ padding: "4px 10px" }} title="Telegram hisobini uzish" onClick={() => { if (window.confirm(`${t.name} ning Telegram hisobi uzilsinmi? U paneldan chiqarib yuboriladi.`)) act(t, "unlink"); }}>✂️</button>{" "}</>}
                  {t.active
                    ? <button className="btn" style={{ padding: "4px 10px" }} onClick={() => act(t, "deactivate")}>🚫 To&apos;xtatish</button>
                    : <button className="btn" style={{ padding: "4px 10px" }} onClick={() => act(t, "activate")}>✓ Faollashtirish</button>}{" "}
                  <button className="btn" style={{ padding: "4px 10px", color: "var(--d)" }} onClick={async () => { if (window.confirm(`${t.name} o'chirilsinmi? Qo'shgan materiallari saqlanib qoladi.`)) { await api(`/api/admin/teachers/${t.id}`, undefined, "DELETE"); load(); } }}>🗑️</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>Hali o&apos;qituvchi qo&apos;shilmagan.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
