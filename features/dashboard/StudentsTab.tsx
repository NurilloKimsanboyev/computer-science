"use client";
import { avgPct, countableCount, masteredCount } from "@/lib/progress/mastery";
import { useMemo, useState } from "react";
import { api } from "@/lib/progress/account";
import { lessonSections } from "@/lib/content/lessons/lessons";
import { quizzes } from "@/lib/content/lessons/quiz";
import { ago, daysSince, fmtDate } from "@/lib/utils/format";
import { isPaid } from "@/lib/config/plans";
import { assignedTo, bestWpm, tgHandle, isLate, lessonPct, Overview, quizSummary, S, studentTaskStats } from "@/lib/dashboard/types";
import { SelectField } from "@/components/ui/select-field";

type SortKey = "name" | "group" | "last" | "progress" | "tasks";

export default function StudentsTab({ data, reload }: { data: Overview; reload: () => void }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [onlyIdle, setOnlyIdle] = useState(false);
  const [sort, setSort] = useState<{ k: SortKey; asc: boolean }>({ k: "last", asc: false });
  const [open, setOpen] = useState<S | null>(null);
  const [busy, setBusy] = useState(false);

  const gname = (id: string | null) => data.groups.find((g) => g.id === id)?.name ?? "—";
  const gnames = (st: S) => (st.group_ids.length ? st.group_ids.map((id) => gname(id)).join(", ") : "—");
  const pending = data.students.filter((s) => !s.approved && s.plan !== "self");
  const all = data.students.filter((s) => s.approved || s.plan === "self");

  const rows = useMemo(() => {
    const list = all
      .filter((s) => !group || (group === "__self" ? s.plan === "self" : group === "__group" ? s.plan !== "self" : s.group_ids.includes(group)))
      .filter((s) => !q || `${s.name} ${s.tg_username ?? ""}`.toLowerCase().includes(q.toLowerCase()))
      .filter((s) => !onlyIdle || daysSince(s.last_seen) >= 3)
      .map((s) => ({ s, pct: lessonPct(s.progress), quiz: quizSummary(s.progress), wpm: bestWpm(s.progress), t: studentTaskStats(s, data.assignments, data.submissions) }));
    const dir = sort.asc ? 1 : -1;
    const val = (r: (typeof list)[number]): string | number => {
      switch (sort.k) {
        case "name": return r.s.name.toLowerCase();
        case "group": return gnames(r.s).toLowerCase();
        case "last": return r.s.last_seen ? Date.parse(r.s.last_seen) : 0;
        case "progress": return r.pct;
        case "tasks": return r.t.total ? r.t.sent / r.t.total : -1;
      }
    };
    return list.sort((a, b) => (val(a) > val(b) ? dir : val(a) < val(b) ? -dir : 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, q, group, onlyIdle, sort]);

  const active24 = all.filter((s) => daysSince(s.last_seen) < 1).length;
  const idle3 = all.filter((s) => daysSince(s.last_seen) >= 3).length;
  const tt = all.reduce((x, s) => {
    const t = studentTaskStats(s, data.assignments, data.submissions);
    return { total: x.total + t.total, sent: x.sent + t.sent, graded: x.graded + t.graded };
  }, { total: 0, sent: 0, graded: 0 });
  const pendingGrade = tt.sent - tt.graded;

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    await fn();
    setBusy(false);
    reload();
  };

  const th = (k: SortKey, label: string) => (
    <th className="sort" onClick={() => setSort((p) => ({ k, asc: p.k === k ? !p.asc : k === "name" || k === "group" }))}>
      {label} {sort.k === k ? (sort.asc ? "▲" : "▼") : ""}
    </th>
  );

  return (
    <div>
      {pending.length > 0 && (
        <div className="panel" style={{ marginBottom: 18, borderColor: "var(--c)" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>⏳ Tasdiqlash kutayotganlar ({pending.length})</h3>
            <button className="btn pri" disabled={busy} onClick={() => act(() => api("/api/admin/students", { action: "approveAll" }))}>✓ Hammasini tasdiqlash</button>
          </div>
          <p className="small" style={{ margin: "6px 0 10px" }}>Faqat o'zingiz bilgan talabalarni tasdiqlang. Tasdiqlanmaguncha ular topshiriqlarni ko'ra olmaydi.</p>
          <div className="tblwrap">
            <table className="tbl">
              <tbody>
                {pending.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.name}</b><div className="small">{tgHandle(s)} · {gnames(s)} · {fmtDate(s.created_at)}</div></td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <button className="btn pri" style={{ padding: "4px 12px" }} disabled={busy} onClick={() => act(() => api(`/api/admin/students/${s.id}`, { action: "approve" }, "PATCH"))}>✓ Tasdiqlash</button>{" "}
                      <button className="btn" style={{ padding: "4px 12px", color: "var(--d)" }} disabled={busy} onClick={() => { if (window.confirm(`${s.name} rad etilsinmi? Hisob o'chiriladi.`)) act(() => api(`/api/admin/students/${s.id}`, undefined, "DELETE")); }}>✕ Rad etish</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="kpis">
        <div className="kpi"><small>Tasdiqlangan talabalar</small><b>{all.length}</b></div>
        <div className="kpi"><small>Oxirgi 24 soatda kirgan</small><b>{active24}</b></div>
        <div className="kpi"><small>3+ kun kirmaganlar</small><b style={{ color: idle3 ? "var(--d)" : undefined }}>{idle3}</b></div>
        <div className="kpi"><small>Topshirilgan javoblar</small><b>{tt.total ? `${tt.sent} / ${tt.total}` : "—"}</b></div>
        <div className="kpi"><small>Baholanmagan javoblar</small><b style={{ color: pendingGrade ? "var(--c)" : undefined }}>{pendingGrade}</b></div>
      </div>

      <div className="tbar">
        <input placeholder="🔍 Ism yoki @telegram" value={q} onChange={(e) => setQ(e.target.value)} />
        <SelectField value={group} onChange={(e) => setGroup(e.target.value)}>
          <option value="">Hamma talabalar</option>
          <option value="__group">Faqat guruh talabalari</option>
          <option value="__self">🎓 Mustaqil o'quvchilar</option>
          {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </SelectField>
        <label className="row" style={{ gap: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={onlyIdle} onChange={(e) => setOnlyIdle(e.target.checked)} /> Faqat 3+ kun kirmaganlar
        </label>
        <span className="small">{rows.length} ta talaba</span>
      </div>

      <div className="tblwrap">
        <table className="tbl">
          <thead>
            <tr>
              {th("name", "Talaba")}
              {th("group", "Guruh")}
              {th("last", "Oxirgi kirish")}
              {th("tasks", "Topshiriqlar (baho shu yerda)")}
              {th("progress", "Darslar*")}
              <th>Quiz*</th>
              <th>Typing*</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, pct, quiz, wpm, t }) => (
              <tr key={s.id} className="click" onClick={() => setOpen(s)}>
                <td>
                  <b>{s.name}</b>
                  <div className="small">{tgHandle(s)}</div>
                </td>
                <td>
                  {s.plan === "self" ? (
                    <>
                      🎓 Mustaqil{!s.approved && <span className="pill bad" style={{ marginLeft: 4 }}>to'xtatilgan</span>}
                      <div className="small">{isPaid(s.paid_until) ? `obuna: ${fmtDate(s.paid_until)} gacha` : "obunasiz"} · {s.lessons_done} dars tugatgan</div>
                    </>
                  ) : gnames(s)}
                </td>
                <td><span style={{ color: daysSince(s.last_seen) >= 3 ? "var(--d)" : undefined }}>{ago(s.last_seen)}</span></td>
                <td>
                  {t.total === 0 ? <span className="small">—</span> : (
                    <>
                      <span className={`pill ${t.sent === t.total ? "good" : t.sent === 0 ? "bad" : "warn"}`}>{t.sent} / {t.total} topshirdi</span>
                      <div className="small">{t.graded} ta baholangan</div>
                    </>
                  )}
                </td>
                <td style={{ minWidth: 110, color: "var(--muted)" }}>{pct}%<div className="mini"><i style={{ width: `${pct}%` }} /></div></td>
                <td style={{ color: "var(--muted)" }}>{quiz.done} / {quiz.total}</td>
                <td style={{ color: "var(--muted)" }}>{wpm > 0 ? `${wpm} WPM` : "—"}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>{all.length === 0 ? "Hali tasdiqlangan talaba yo'q. \"Guruhlar\" bo'limidan kod olib, talabalarga yuboring." : "Hech narsa topilmadi."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="small" style={{ marginTop: 8 }}>
        * <b>Taxminiy faollik.</b> Bu ma'lumotlar talabaning brauzeridan keladi: server ularni tekshiradi, lekin 100% ishonib bo'lmaydi. <b>Baho berishda faqat topshiriqlar natijasiga tayaning</b> (ular serverda saqlanadi va faqat siz baholaysiz).
      </p>

      {open && <StudentModal s={open} data={data} gname={gnames(open)} onClose={() => setOpen(null)} reload={() => { setOpen(null); reload(); }} />}
    </div>
  );
}

function StudentModal({ s, data, gname, onClose, reload }: { s: S; data: Overview; gname: string; onClose: () => void; reload: () => void }) {
  const [msg, setMsg] = useState("");
  const [paidUntil, setPaidUntil] = useState(s.paid_until);
  const extendBy = async (days: number) => {
    if (!window.confirm(days > 0 ? `${s.name} obunasi ${days} kunga uzaytirilsinmi?` : `${s.name} obunasidan ${-days} kun olib tashlansinmi?`)) return;
    const r = await api(`/api/admin/students/${s.id}`, { action: "extend", days }, "PATCH");
    if (!r.ok) return setMsg(r.data.error ?? "Xatolik");
    setPaidUntil(r.data.paid_until);
    setMsg(`Obuna: ${fmtDate(r.data.paid_until)} gacha`);
  };
  const usage = data.ai_usage.filter((u) => u.student_id === s.id);
  const aiTotal = usage.reduce((n, u) => n + u.count, 0);
  const p = s.progress;
  const mine = assignedTo(s, data.assignments);
  const subs = data.submissions.filter((x) => x.student_id === s.id);

  const logoutAll = async () => {
    if (!window.confirm(`${s.name} barcha qurilmalardan chiqarib yuborilsinmi? Keyingi kirish yana Telegram orqali bo'ladi.`)) return;
    const r = await api(`/api/admin/students/${s.id}`, { action: "logout" }, "PATCH");
    setMsg(r.ok ? "Barcha sessiyalar bekor qilindi." : r.data.error ?? "Xatolik");
  };
  const revoke = async () => {
    if (!window.confirm(`${s.name} ning kirish huquqi olib tashlansinmi? U chiqarib yuboriladi va qayta tasdiqlanguncha kira olmaydi.`)) return;
    const r = await api(`/api/admin/students/${s.id}`, { action: "revoke" }, "PATCH");
    if (r.ok) reload();
    else setMsg(r.data.error ?? "Xatolik");
  };
  const del = async () => {
    if (!window.confirm(`${s.name} va uning barcha natijalari o'chiriladi. Davom etasizmi?`)) return;
    const r = await api(`/api/admin/students/${s.id}`, undefined, "DELETE");
    if (r.ok) reload();
    else setMsg(r.data.error ?? "Xatolik");
  };

  return (
    <div className="modal" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h2 style={{ margin: 0 }}>{s.name}</h2>
            <p className="small" style={{ margin: "4px 0 0" }}>
              {tgHandle(s)} · {s.plan === "self" ? "🎓 Mustaqil o'quvchi" : gname} · ro'yxatdan o'tgan: {fmtDate(s.created_at)} · oxirgi kirish: {ago(s.last_seen)}
            </p>
          </div>
          <button className="btn" onClick={onClose}>✕ Yopish</button>
        </div>
        {msg && <div className="msg good" style={{ fontWeight: 700 }}>{msg}</div>}
        <div className="row" style={{ margin: "12px 0" }}>
          <button className="btn" onClick={logoutAll}>🚪 Barcha qurilmalardan chiqarish</button>
          {s.approved ? (
            <button className="btn" onClick={revoke}>🚫 Kirishni to'xtatish</button>
          ) : (
            <button className="btn" onClick={async () => { const r = await api(`/api/admin/students/${s.id}`, { action: "approve" }, "PATCH"); if (r.ok) reload(); }}>✓ Kirishni tiklash</button>
          )}
          <button className="btn" onClick={del} style={{ color: "var(--d)" }}>🗑️ O'chirish</button>
        </div>

        {s.plan === "self" && (
          <div className="panel" style={{ marginBottom: 16 }}>
            <b>💳 Obuna:</b> {isPaid(paidUntil) ? <span className="pill good">{fmtDate(paidUntil)} gacha</span> : <span className="pill warn">yo'q{paidUntil ? ` (tugagan: ${fmtDate(paidUntil)})` : ""}</span>}
            <div className="row" style={{ gap: 6, marginTop: 8 }}>
              <button className="btn" onClick={() => extendBy(30)}>+30 kun</button>
              <button className="btn" onClick={() => extendBy(7)}>+7 kun</button>
              {isPaid(paidUntil) && <button className="btn" onClick={() => extendBy(-30)}>−30 kun</button>}
            </div>
            <p className="small" style={{ margin: "8px 0 0" }}>Tugatgan darslari: {s.lessons_done} ta · AI ustozga jami {aiTotal} ta savol berilgan.</p>
          </div>
        )}
        {s.plan !== "self" && <h3>Topshiriqlar</h3>}
        {s.plan === "self" ? null : mine.length === 0 ? <p className="small">Bu talaba uchun e'lon qilingan topshiriq yo'q.</p> : (
          <div className="tblwrap">
            <table className="tbl">
              <thead><tr><th>Topshiriq</th><th>Holat</th><th>Ball</th><th>Birinchi topshirilgan</th></tr></thead>
              <tbody>
                {mine.map((a) => {
                  const sub = subs.find((x) => x.assignment_id === a.id);
                  return (
                    <tr key={a.id}>
                      <td>✍️ {a.title}</td>
                      <td>
                        {!sub ? <span className="pill bad">topshirmagan</span> : sub.status === "graded" ? <span className="pill good">baholangan</span> : <span className="pill warn">baholanmagan</span>}
                        {sub && isLate(a, sub) && <span className="pill bad" style={{ marginLeft: 4 }}>kech</span>}
                      </td>
                      <td>{sub?.score != null ? `${sub.score} / ${sub.max_score}` : "—"}</td>
                      <td>{fmtDate(sub?.first_submitted_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <h3 style={{ marginTop: 20 }}>O&apos;zlashtirish <span className="small">(dars oxiridagi test va AI savol-javob bo&apos;yicha)</span></h3>
        <div className="specs">
          {lessonSections.map((sec) => {
            const hrefs = sec.lessons.map((l) => l.href);
            const n = countableCount(hrefs);
            if (!n) return null;
            const pc = avgPct(p, hrefs);
            return (
              <div className="spec" key={sec.id}>
                <small>{sec.emoji} {sec.label}</small>
                <b>{pc}% <span className="small">· {masteredCount(p, hrefs)}/{n} dars</span></b>
                <div className="mini" style={{ marginTop: 6 }}><i style={{ width: `${pc}%` }} /></div>
              </div>
            );
          })}
          {quizzes.filter((qz) => p.quiz[qz.id]).map((qz) => (
            <div className="spec" key={qz.id}><small>{qz.emoji} Quiz: {qz.title}</small><b>{p.quiz[qz.id].best} / {p.quiz[qz.id].total}</b></div>
          ))}
          {bestWpm(p) > 0 && <div className="spec"><small>⏱️ Tezlik testi</small><b>{bestWpm(p)} WPM</b></div>}
        </div>
      </div>
    </div>
  );
}
