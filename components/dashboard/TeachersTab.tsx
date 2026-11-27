"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/account";
import { fmtDate } from "@/lib/format";
import { formatPhone } from "@/lib/dashboardTypes";

type T = { id: string; name: string; phone: string; active: boolean; created_at: string };

export default function TeachersTab() {
  const [items, setItems] = useState<T[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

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
    if (r.data.password) setMsg({ ok: true, t: `${t.name} uchun yangi parol: ${r.data.password} — shaxsan yuboring.` });
    load();
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <p className="small" style={{ marginTop: 0 }}>
        O'qituvchilar o'z telefon raqami va parol bilan dashboardga kiradi (Ustoz paneli → "O'qituvchi"). Ular darslarni ocha oladi, topshiriq beradi,
        baholaydi va materiallar qo'shadi — materiallar <b>by [F.I.Sh.]</b> bo'lib chiqadi. Sozlamalar, to'lovlar va o'chirish faqat administratorda.
      </p>
      <form className="tbar" onSubmit={async (e) => {
        e.preventDefault();
        setMsg(null);
        const r = await api("/api/admin/teachers", { name, phone });
        if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
        setMsg({ ok: true, t: `${r.data.teacher.name} qo'shildi. Kirish: ${formatPhone(r.data.teacher.phone)}, parol: ${r.data.password} — buni faqat hozir ko'rasiz, o'qituvchiga shaxsan yuboring.` });
        setName("");
        setPhone("");
        load();
      }}>
        <input placeholder="F.I.Sh. (masalan: Karimova Dilnoza)" value={name} onChange={(e) => setName(e.target.value)} required style={{ minWidth: 260 }} />
        <input placeholder="Telefon: 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" />
        <button className="btn pri">＋ O'qituvchi qo'shish</button>
      </form>
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`} style={{ fontWeight: 600 }}>{msg.t}</div>}
      <div className="tblwrap">
        <table className="tbl">
          <thead><tr><th>F.I.Sh.</th><th>Telefon</th><th>Holat</th><th>Qo'shilgan</th><th></th></tr></thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id}>
                <td><b>{t.name}</b></td>
                <td>{formatPhone(t.phone)}</td>
                <td>{t.active ? <span className="pill good">faol</span> : <span className="pill bad">to'xtatilgan</span>}</td>
                <td>{fmtDate(t.created_at)}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn" style={{ padding: "4px 10px" }} title="F.I.Sh.ni o'zgartirish" onClick={() => { const n = window.prompt("Yangi F.I.Sh.:", t.name); if (n) act(t, "rename", { name: n }); }}>✏️</button>{" "}
                  <button className="btn" style={{ padding: "4px 10px" }} onClick={() => { if (window.confirm(`${t.name} uchun yangi parol yaratilsinmi? Eski parol ishlamaydi.`)) act(t, "resetPassword"); }}>🔑 Parol</button>{" "}
                  {t.active
                    ? <button className="btn" style={{ padding: "4px 10px" }} onClick={() => act(t, "deactivate")}>🚫 To'xtatish</button>
                    : <button className="btn" style={{ padding: "4px 10px" }} onClick={() => act(t, "activate")}>✓ Faollashtirish</button>}{" "}
                  <button className="btn" style={{ padding: "4px 10px", color: "var(--d)" }} onClick={async () => { if (window.confirm(`${t.name} o'chirilsinmi? Qo'shgan materiallari saqlanib qoladi.`)) { await api(`/api/admin/teachers/${t.id}`, undefined, "DELETE"); load(); } }}>🗑️</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>Hali o'qituvchi qo'shilmagan.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
