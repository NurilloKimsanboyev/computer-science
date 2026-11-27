"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/account";
import { DEFAULT_SETTINGS, fmtSum, Settings } from "@/lib/plans";
import type { Overview } from "@/lib/dashboardTypes";

export default function SettingsTab({ data }: { data: Overview }) {
  const [s, setS] = useState<Settings | null>(null);
  const [meta, setMeta] = useState<{ ai_key: boolean; ai_model: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ settings: Settings; ai_key: boolean; ai_model: string }>("/api/admin/settings").then((r) => {
      if (r.ok) {
        setS(r.data.settings);
        setMeta({ ai_key: r.data.ai_key, ai_model: r.data.ai_model });
      }
    });
  }, []);

  if (!s || !meta) return <p className="small">Yuklanmoqda…</p>;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS({ ...s, [k]: v });

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const r = await api<{ settings: Settings }>("/api/admin/settings", s, "PUT");
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Saqlab bo'lmadi" });
    setS(r.data.settings);
    setMsg({ ok: true, t: "Saqlandi ✓" });
  };

  // AI sarfi (oxirgi 30 kun)
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
  const today = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  const recent = data.ai_usage.filter((u) => u.day >= since);
  const q30 = recent.reduce((n, u) => n + u.count, 0);
  const inTok = recent.reduce((n, u) => n + u.in_tok, 0);
  const outTok = recent.reduce((n, u) => n + u.out_tok, 0);
  const todayQ = data.ai_usage.filter((u) => u.day === today).reduce((n, u) => n + u.count, 0);
  const users30 = new Set(recent.map((u) => u.student_id)).size;
  const k = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + " mln" : n >= 1e3 ? (n / 1e3).toFixed(1) + " ming" : String(n));

  return (
    <div style={{ maxWidth: 760 }}>
      <h3>👤 Administrator</h3>
      <div className="field" style={{ maxWidth: 420 }}>
        <label>Sizning F.I.Sh.</label>
        <input value={s.owner_name} onChange={(e) => set("owner_name", e.target.value)} placeholder="Masalan: Kimsanboyev Nurillo" />
        <span className="hint">Siz qo'shgan materiallar talabalarga "by …" bo'lib shu ism bilan ko'rinadi.</span>
      </div>
      <h3>🎓 Mustaqil (pullik) o'qish</h3>
      <label className="row" style={{ gap: 8, cursor: "pointer", marginBottom: 6 }}>
        <input type="checkbox" checked={s.self_enabled} onChange={(e) => set("self_enabled", e.target.checked)} /> Yoqilgan: istalgan odam guruh ro'yxatisiz ro'yxatdan o'tib, obuna bilan o'qiy oladi
      </label>
      <p className="small" style={{ marginTop: 0 }}>O'chiq bo'lsa (hozir): faqat guruh ro'yxatidagi raqamlar kiradi; quyidagi obuna sozlamalari ishlatilmaydi.</p>
      <h3>💳 Obuna va to'lov</h3>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ width: 200 }}>
          <label>Bir oy narxi (so'm)</label>
          <input type="number" min={0} value={s.price} onChange={(e) => set("price", Number(e.target.value))} />
          <span className="hint">{fmtSum(s.price)}</span>
        </div>
        <div className="field" style={{ flex: 1, minWidth: 220 }}>
          <label>Karta raqami</label>
          <input value={s.card} onChange={(e) => set("card", e.target.value)} placeholder="8600 1234 5678 9012" />
          <span className="hint">Talabalar shu kartaga o'tkazadi (Obuna sahifasida ko'rinadi).</span>
        </div>
      </div>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ flex: 1, minWidth: 200 }}>
          <label>Karta egasi</label>
          <input value={s.holder} onChange={(e) => set("holder", e.target.value)} placeholder="N. Kimsanboyev" />
        </div>
        <div className="field" style={{ flex: 1, minWidth: 200 }}>
          <label>Aloqa (chek yuborish uchun)</label>
          <input value={s.contact} onChange={(e) => set("contact", e.target.value)} placeholder="@telegram" />
        </div>
      </div>
      <label className="row" style={{ gap: 8, cursor: "pointer", marginBottom: 6 }}>
        <input type="checkbox" checked={s.trial} onChange={(e) => set("trial", e.target.checked)} /> Sinov: obunasiz ham har bo'limning 1-darsi ochiq
      </label>
      <div className="field" style={{ width: 280 }}>
        <label>"Darsni tugatdim" uchun minimal vaqt (soniya)</label>
        <input type="number" min={0} max={3600} value={s.min_seconds} onChange={(e) => set("min_seconds", Number(e.target.value))} />
        <span className="hint">Mustaqil o'quvchi darsni ochgandan keyin shuncha vaqt o'tmaguncha keyingisini ocha olmaydi.</span>
      </div>

      <h3 style={{ marginTop: 24 }}>🤖 AI ustoz</h3>
      {!meta.ai_key && (
        <div className="msg err">
          API kaliti o'rnatilmagan: AI ustoz talabalarga ko'rinmaydi. Vercel → Settings → Environment Variables ga <code>ANTHROPIC_API_KEY</code> qo'shing (SETUP.md).
        </div>
      )}
      <label className="row" style={{ gap: 8, cursor: "pointer", marginBottom: 6 }}>
        <input type="checkbox" checked={s.ai_enabled} onChange={(e) => set("ai_enabled", e.target.checked)} /> AI ustoz yoqilgan
      </label>
      <div className="field" style={{ width: 280 }}>
        <label>Bir talabaga kuniga savollar</label>
        <input type="number" min={0} max={500} value={s.ai_daily} onChange={(e) => set("ai_daily", Number(e.target.value))} />
        <span className="hint">Obunasiz (sinov) o'quvchilarga kuniga {Math.min(3, s.ai_daily)} ta. Guruh talabalari ham foydalanadi.</span>
      </div>
      <div className="kpis">
        <div className="kpi"><small>Bugun savollar</small><b>{todayQ}</b></div>
        <div className="kpi"><small>30 kunda savollar</small><b>{q30}</b></div>
        <div className="kpi"><small>30 kunda foydalanganlar</small><b>{users30}</b></div>
        <div className="kpi"><small>30 kunda tokenlar (kirish / chiqish)</small><b>{k(inTok)} / {k(outTok)}</b></div>
      </div>
      <p className="small">Model: <code>{meta.ai_model}</code>. Haqiqiy xarajatni console.anthropic.com → Usage bo'limida ko'ring; u yerda oylik xarajat chegarasini (limit) ham qo'yib qo'ying.</p>

      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`}>{msg.t}</div>}
      <div className="row">
        <button className="btn pri" disabled={busy} onClick={save}>{busy ? "Saqlanmoqda…" : "Saqlash"}</button>
        <button className="btn" onClick={() => setS({ ...DEFAULT_SETTINGS, card: s.card, holder: s.holder })}>Standart qiymatlar</button>
      </div>
    </div>
  );
}
