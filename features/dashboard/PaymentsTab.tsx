"use client";
import { useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";
import { fmtSum, isPaid } from "@/lib/config/plans";
import { tgHandle, Overview, Pay } from "@/lib/dashboard/types";
import { SelectField } from "@/components/ui/select-field";

export default function PaymentsTab({ data, reload }: { data: Overview; reload: () => void }) {
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const stu = (id: string) => data.students.find((s) => s.id === id);
  const trackTitle = (id?: string | null) => data.tracks_lite?.find((t) => t.id === id)?.title ?? "Kurs";

  const rows = data.payments.filter((p) => filter === "all" || p.status === "pending");
  const now = Date.now();
  const self = data.students.filter((s) => s.plan === "self");
  const active = self.filter((s) => isPaid(s.paid_until)).length;
  const month = new Date().toISOString().slice(0, 7);
  const monthSum = data.payments.filter((p) => p.status === "approved" && (p.decided_at ?? p.created_at).slice(0, 7) === month).reduce((n, p) => n + p.amount, 0);
  const allSum = data.payments.filter((p) => p.status === "approved").reduce((n, p) => n + p.amount, 0);
  const expiring = self.filter((s) => isPaid(s.paid_until) && Date.parse(s.paid_until!) - now < 3 * 86_400_000);

  const act = async (p: Pay, action: "approve" | "reject") => {
    let note = "";
    if (action === "reject") {
      const n = window.prompt("Rad etish sababi (talabaga ko'rinadi):", "To'lov topilmadi");
      if (n === null) return;
      note = n;
    }
    setErr("");
    setBusy(p.id);
    const r = await api(`/api/admin/payments/${p.id}`, { action, note }, "PATCH");
    setBusy("");
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    reload();
  };

  return (
    <div>
      <div className="kpis">
        <div className="kpi"><small>Mustaqil o'quvchilar</small><b>{self.length}</b></div>
        <div className="kpi"><small>Faol obunalar</small><b>{active}</b></div>
        <div className="kpi"><small>Shu oy tushum</small><b>{fmtSum(monthSum)}</b></div>
        <div className="kpi"><small>Jami tushum</small><b>{fmtSum(allSum)}</b></div>
        <div className="kpi"><small>Tekshirilmagan</small><b style={{ color: data.payments.some((p) => p.status === "pending") ? "var(--c)" : undefined }}>{data.payments.filter((p) => p.status === "pending").length}</b></div>
      </div>
      <p className="small">
        Talaba kartangizga pul o'tkazib, "To'lov qildim" xabarini yuboradi. Bank ilovangizdan pul tushganini tekshiring va <b>✓ Tasdiqlash</b> ni bosing:
        obuna avtomatik uzayadi (tugamagan bo'lsa, oxiridan qo'shiladi). Pul tushmagan bo'lsa — <b>✕ Rad etish</b>.
      </p>
      {expiring.length > 0 && (
        <div className="msg">⏰ 3 kun ichida obunasi tugaydi: {expiring.map((s) => `${s.name} (${tgHandle(s)})`).join(", ")}</div>
      )}
      <div className="tbar">
        <SelectField value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
          <option value="pending">Faqat tekshirilmaganlar</option>
          <option value="all">Hammasi</option>
        </SelectField>
      </div>
      {err && <div className="msg err">{err}</div>}
      <div className="tblwrap">
        <table className="tbl">
          <thead><tr><th>Sana</th><th>Talaba</th><th>Nima uchun · summa</th><th>Talaba yozgan</th><th>Holat</th></tr></thead>
          <tbody>
            {rows.map((p) => {
              const s = stu(p.student_id);
              return (
                <tr key={p.id}>
                  <td>{fmtDate(p.created_at)}</td>
                  <td><b>{s?.name ?? "o'chirilgan"}</b><div className="small">{s ? tgHandle(s) : ""}{s?.paid_until ? ` · hozir: ${fmtDate(s.paid_until)} gacha` : ""}</div></td>
                  <td>{p.kind === "track" ? `⭐ ${trackTitle(p.track_id)}` : p.kind === "pro" ? `💎 Maxsus tarif · ${p.months} oy` : p.kind === "sat" ? `🎓 SAT · ${p.months} oy` : /^speak\d+$/.test(p.kind ?? "") ? `🎤 Speaking · kuniga ${p.kind!.slice(5)} ta · ${p.months} oy` : `Obuna · ${p.months} oy`}<div className="small">{fmtSum(p.amount)}</div></td>
                  <td style={{ maxWidth: 280, whiteSpace: "pre-wrap" }}>{p.note}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {p.status === "pending" ? (
                      <>
                        <button className="btn pri" style={{ padding: "4px 12px" }} disabled={!!busy} onClick={() => act(p, "approve")}>✓ Tasdiqlash</button>{" "}
                        <button className="btn" style={{ padding: "4px 12px", color: "var(--d)" }} disabled={!!busy} onClick={() => act(p, "reject")}>✕ Rad etish</button>
                      </>
                    ) : (
                      <>
                        <span className={`pill ${p.status === "approved" ? "good" : "bad"}`}>{p.status === "approved" ? "tasdiqlangan" : "rad etilgan"}</span>
                        <div className="small">{fmtDate(p.decided_at)}{p.admin_note ? ` · ${p.admin_note}` : ""}</div>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>{filter === "pending" ? "Tekshirilmagan to'lov yo'q." : "Hali to'lov yo'q."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
