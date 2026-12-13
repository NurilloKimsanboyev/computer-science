"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/progress/account";
import { DEFAULT_SETTINGS, fmtSum, Settings } from "@/lib/config/plans";
import type { Overview } from "@/lib/dashboard/types";
import TelegramCard from "./TelegramCard";
import IndexNowCard from "./IndexNowCard";
import NotifyCard from "./NotifyCard";
import { TIER_EMOJI, TIER_IDS, TIER_LABEL, type TierId } from "@/lib/config/aiTiers";

const TIER_WHO: Record<TierId, string> = { free: "Obunasiz mustaqil o'quvchi", sub: "Obunasi faol yoki guruh talabasi", pro: "Maxsus tarif yoki maxsus kurs sotib olgan o'quvchi" };

export default function SettingsTab({ data }: { data: Overview }) {
  const [s, setS] = useState<Settings | null>(null);
  const [meta, setMeta] = useState<{ ai_key: boolean; ai_model: string } | null>(null);
  const [glob, setGlob] = useState<{ used: number; limit: number; tr: number; trLimit: number } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ settings: Settings; ai_key: boolean; ai_model: string }>("/api/admin/settings").then((r) => {
      if (r.ok) {
        setS(r.data.settings);
        setMeta({ ai_key: r.data.ai_key, ai_model: r.data.ai_model });
      }
    });
    api<{ global?: { used: number; limit: number; tr: number; trLimit: number }; down?: string | null }>("/api/ai/chat").then((r) => {
      if (r.ok && r.data.global) setGlob(r.data.global);
      if (r.ok && r.data.down) setMsg({ ok: false, t: `Anthropic javobi: ${r.data.down} — hisobni to'ldiring yoki kalitni tekshiring.` });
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
      <h3>⭐ Obuna va to'lov</h3>
      <p className="small" style={{ marginTop: 0 }}>Har bir bo'limning dastlabki 2 ta darsi hammaga bepul. Maxsus kurslarni Yo'nalishlar bo'limida "⭐ Maxsus kurs" deb belgilaysiz; ular oylik obuna yoki alohida narxi bilan ochiladi.</p>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ width: 200 }}>
          <label>Oylik obuna narxi (so'm)</label>
          <input type="number" min={0} value={s.price} onChange={(e) => set("price", Number(e.target.value))} />
          <span className="hint">{fmtSum(s.price)}</span>
        </div>
        <div className="field" style={{ flex: 1, minWidth: 220 }}>
          <label>Karta raqami</label>
          <input value={s.card} onChange={(e) => set("card", e.target.value)} placeholder="8600 1234 5678 9012" />
          <span className="hint">O'quvchilar shu kartaga o'tkazadi (Obuna sahifasida ko'rinadi).</span>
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

      <h3 style={{ marginTop: 24 }}>💎 Maxsus tarif</h3>
      <p className="small" style={{ marginTop: 0 }}>Jonli darslar (haftasiga 2 marta), kengaytirilgan AI va Speaking, barcha maxsus kurslar. Tasdiqlangan to&apos;lov oddiy obunani ham, Maxsus muddatini ham uzaytiradi.</p>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ width: 200 }}>
          <label>Oylik narx (so&apos;m)</label>
          <input type="number" min={0} value={s.pro_price} onChange={(e) => set("pro_price", Number(e.target.value))} />
          <span className="hint">{fmtSum(s.pro_price)}</span>
        </div>
        <div className="field" style={{ flex: 1, minWidth: 240 }}>
          <label>Jonli darslar jadvali</label>
          <input value={s.pro_schedule} onChange={(e) => set("pro_schedule", e.target.value)} placeholder="Seshanba va payshanba, 19:00–20:30" />
          <span className="hint">Obuna sahifasida hammaga ko&apos;rinadi.</span>
        </div>
      </div>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ flex: 1, minWidth: 240 }}>
          <label>Jonli dars havolasi (Telegram guruh / Zoom / Meet)</label>
          <input value={s.pro_live_link} onChange={(e) => set("pro_live_link", e.target.value)} placeholder="https://t.me/+…" />
          <span className="hint">Faqat Maxsus tarifi faol o&apos;quvchilarga ko&apos;rsatiladi. https:// bilan boshlanishi kerak.</span>
        </div>
        <label className="row" style={{ gap: 6, marginTop: 28 }}>
          <input type="checkbox" checked={s.pro_enabled} onChange={(e) => set("pro_enabled", e.target.checked)} /> Sotuvda
        </label>
      </div>

      <h3 style={{ marginTop: 24 }}>🎤 Speaking simulyatori obunasi</h3>
      <p className="small" style={{ marginTop: 0 }}>Faqat Speaking uchun alohida 30 kunlik obuna. Har tarif — kuniga nechta imtihon va narxi. Obuna/Maxsus limiti bilan solishtirilib, kattasi amal qiladi.</p>
      <div className="row" style={{ alignItems: "flex-end", gap: 10 }}>
        {(s.speak_plans ?? []).map((p, i) => (
          <div key={i} className="field" style={{ width: 190 }}>
            <label>{i + 1}-tarif: kuniga / narx</label>
            <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
              <input type="number" min={1} max={50} style={{ width: 64, minWidth: 0 }} value={p.daily} onChange={(e) => set("speak_plans", s.speak_plans.map((x, j) => (j === i ? { ...x, daily: Number(e.target.value) } : x)))} />
              <input type="number" min={0} style={{ minWidth: 0 }} value={p.price} onChange={(e) => set("speak_plans", s.speak_plans.map((x, j) => (j === i ? { ...x, price: Number(e.target.value) } : x)))} />
            </div>
            <span className="hint">{p.daily} ta · {fmtSum(p.price)}</span>
          </div>
        ))}
        <label className="row" style={{ gap: 6, marginBottom: 26 }}>
          <input type="checkbox" checked={s.speak_enabled} onChange={(e) => set("speak_enabled", e.target.checked)} /> Sotuvda
        </label>
      </div>

      <h3 style={{ marginTop: 24 }}>🎓 SAT®ga tayyorlov obunasi</h3>
      <p className="small" style={{ marginTop: 0 }}>SAT bo&apos;limi uchun alohida 30 kunlik obuna: barcha darslar va sinov imtihonlari. Diagnostika testi va har bo&apos;limning dastlabki 2 ta darsi hammaga bepul. Narx 0 bo&apos;lsa, obuna sotuvda ko&apos;rinmaydi.</p>
      <div className="row" style={{ alignItems: "flex-end", gap: 10 }}>
        <div className="field" style={{ width: 200 }}>
          <label>30 kunlik narx, so&apos;m</label>
          <input type="number" min={0} value={s.sat_price ?? 0} onChange={(e) => set("sat_price", Number(e.target.value))} />
          <span className="hint">{fmtSum(s.sat_price ?? 0)}</span>
        </div>
        <label className="row" style={{ gap: 6, marginBottom: 26 }}>
          <input type="checkbox" checked={!!s.sat_enabled} onChange={(e) => set("sat_enabled", e.target.checked)} /> Sotuvda
        </label>
      </div>

      <h3 style={{ marginTop: 24 }}>📣 To&apos;lov xabarlari (Telegram)</h3>
      <NotifyCard />

      <h3 style={{ marginTop: 24 }}>🔎 Qidiruv tizimlari</h3>
      <IndexNowCard />

      <h3 style={{ marginTop: 24 }}>🤖 AI ustoz</h3>
      {!meta.ai_key && (
        <div className="msg err">
          API kaliti o'rnatilmagan: AI ustoz talabalarga ko'rinmaydi. Vercel → Settings → Environment Variables ga <code>ANTHROPIC_API_KEY</code> qo'shing (SETUP.md).
        </div>
      )}
      <label className="row" style={{ gap: 8, cursor: "pointer", marginBottom: 6 }}>
        <input type="checkbox" checked={s.ai_enabled} onChange={(e) => set("ai_enabled", e.target.checked)} /> AI ustoz yoqilgan
      </label>
      <p className="small" style={{ marginTop: 0 }}>Har bir o&apos;quvchiga rejimiga qarab kunlik limit (Toshkent vaqti bilan yarim tunda yangilanadi). Token — AI matn birligi: ~1 token ≈ 3 harf.</p>
      <div className="ai-tiers">
        {TIER_IDS.map((id) => {
          const t = s.ai_tiers[id];
          const setT = (k: "msgs" | "tokens" | "reply" | "exams", v: number) => set("ai_tiers", { ...s.ai_tiers, [id]: { ...t, [k]: v } });
          return (
            <div key={id} className={`ai-tier-card t-${id}`}>
              <b>{TIER_EMOJI[id]} {TIER_LABEL[id]}</b>
              <small className="hint">{TIER_WHO[id]}</small>
              <label>Kuniga savollar<input type="number" min={0} max={1000} value={t.msgs} onChange={(e) => setT("msgs", Number(e.target.value))} /></label>
              <label>Kunlik token byudjeti<input type="number" min={0} step={1000} value={t.tokens} onChange={(e) => setT("tokens", Number(e.target.value))} /></label>
              <label>Bitta javob (max token)<input type="number" min={100} max={4000} step={50} value={t.reply} onChange={(e) => setT("reply", Number(e.target.value))} /></label>
              <label>🎤 Speaking imtihoni / kun<input type="number" min={0} max={100} value={t.exams} onChange={(e) => setT("exams", Number(e.target.value))} /></label>
              <label>📝 Dars tekshiruvi (AI savol-javob) / kun<input type="number" min={0} max={500} value={s.check_daily?.[id] ?? 0} onChange={(e) => set("check_daily", { ...s.check_daily, [id]: Number(e.target.value) })} /></label>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ width: 260 }}>
          <label>Butun sayt: kunlik token chegarasi</label>
          <input type="number" min={0} step={50000} value={s.ai_global} onChange={(e) => set("ai_global", Number(e.target.value))} />
          <span className="hint">Shundan oshsa, AI ustoz o&apos;sha kuni hamma uchun to&apos;xtaydi (hisobni himoya qiladi).{glob ? ` Bugun: ${k(glob.used)} / ${k(glob.limit)}` : ""}</span>
        </div>
        <div className="field" style={{ width: 260 }}>
          <label>Tarjima (RU/EN): kunlik token chegarasi</label>
          <input type="number" min={0} step={50000} value={s.ai_translate} onChange={(e) => set("ai_translate", Number(e.target.value))} />
          <span className="hint">Tarjimalar bir marta qilinib saqlanadi.{glob ? ` Bugun: ${k(glob.tr)} / ${k(glob.trLimit)}` : ""}</span>
        </div>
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
      <TelegramCard />
    </div>
  );
}
