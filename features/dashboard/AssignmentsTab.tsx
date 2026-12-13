"use client";
import { Fragment, useMemo, useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";
import { parseQuestions, questionsToText } from "@/lib/content/lessons/questionsParse";
import { findSimilar } from "@/lib/utils/similarity";
import { A, tgHandle, isLate, Overview, S, Sub } from "@/lib/dashboard/types";
import { SelectField } from "@/components/ui/select-field";

const scopeStudents = (a: A, students: S[]) => students.filter((s) => s.approved && s.plan !== "self" && (!a.group_id || s.group_ids.includes(a.group_id)));

const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function AssignmentsTab({ data, reload }: { data: Overview; reload: () => void }) {
  const [edit, setEdit] = useState<A | "new" | null>(null);
  const [results, setResults] = useState<A | null>(null);
  const gname = (id: string | null) => (id ? data.groups.find((g) => g.id === id)?.name ?? "?" : "Hamma guruhlar");

  const toggle = async (a: A) => {
    await api(`/api/admin/assignments/${a.id}`, { published: !a.published }, "PUT");
    reload();
  };
  const del = async (a: A) => {
    if (!window.confirm(`"${a.title}" va barcha topshirilgan javoblar o'chiriladi. Davom etasizmi?`)) return;
    await api(`/api/admin/assignments/${a.id}`, undefined, "DELETE");
    reload();
  };

  return (
    <div>
      <div className="tbar">
        <button className="btn pri" onClick={() => setEdit("new")}>＋ Yangi topshiriq</button>
        <span className="small">Barcha topshiriqlar yozma javob: talaba o'z so'zlari bilan yozadi, siz baholaysiz. Talabalar faqat "E'lon qilingan"larni ko'radi.</span>
      </div>
      <div className="tblwrap">
        <table className="tbl">
          <thead><tr><th>Topshiriq</th><th>Kimga</th><th>Muddat</th><th>Topshirdi</th><th>Baholandi</th><th>Holat</th><th></th></tr></thead>
          <tbody>
            {data.assignments.map((a) => {
              const scope = scopeStudents(a, data.students);
              const subs = data.submissions.filter((x) => x.assignment_id === a.id && scope.some((s) => s.id === x.student_id));
              const graded = subs.filter((x) => x.status === "graded").length;
              const toGrade = subs.length - graded;
              const nq = a.config.questions?.length ?? 0;
              return (
                <tr key={a.id}>
                  <td>
                    <b>✍️ {a.title}</b>
                    <div className="small">{nq > 0 ? `${nq} ta savol` : "erkin javob"} · maks. {a.config.max ?? 100} ball{a.config.hard_deadline ? " · qat'iy muddat" : ""}</div>
                  </td>
                  <td>{gname(a.group_id)}</td>
                  <td>{a.due_at ? fmtDate(a.due_at) : "—"}</td>
                  <td>{subs.length} / {scope.length}</td>
                  <td>{graded} / {subs.length}</td>
                  <td>
                    <button className={`pill ${a.published ? "good" : ""}`} style={{ cursor: "pointer", font: "inherit", fontSize: ".75rem", fontWeight: 700 }} onClick={() => toggle(a)}>
                      {a.published ? "E'lon qilingan" : "Qoralama"}
                    </button>
                    {toGrade > 0 && <div className="pill warn" style={{ marginTop: 4 }}>{toGrade} ta baholanmagan</div>}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn" style={{ padding: "4px 10px" }} onClick={() => setResults(a)}>Javoblar</button>{" "}
                    <button className="btn" style={{ padding: "4px 10px" }} onClick={() => setEdit(a)}>✏️</button>{" "}
                    <button className="btn" style={{ padding: "4px 10px", color: "var(--d)" }} onClick={() => del(a)}>🗑️</button>
                  </td>
                </tr>
              );
            })}
            {data.assignments.length === 0 && <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>Hali topshiriq yo'q. "Yangi topshiriq" tugmasini bosing.</td></tr>}
          </tbody>
        </table>
      </div>
      {edit && <Editor a={edit === "new" ? null : edit} data={data} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
      {results && <Results a={results} data={data} onClose={() => setResults(null)} reload={reload} />}
    </div>
  );
}

/* ───────── Yaratish / tahrirlash ───────── */

function Editor({ a, data, onClose, onSaved }: { a: A | null; data: Overview; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(a?.title ?? "");
  const [description, setDescription] = useState(a?.description ?? "");
  const [group, setGroup] = useState(a?.group_id ?? "");
  const [due, setDue] = useState(toLocalInput(a?.due_at ?? null));
  const [hard, setHard] = useState(a?.config.hard_deadline === true);
  const [published, setPublished] = useState(a?.published ?? true);
  const [max, setMax] = useState(String(a?.config.max ?? 100));
  const [qtext, setQtext] = useState(questionsToText(a?.config.questions ?? []));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const parsed = useMemo(() => parseQuestions(qtext), [qtext]);
  const hasSubs = !!a && data.submissions.some((s) => s.assignment_id === a.id);

  const save = async () => {
    setErr("");
    if (parsed.errors.length) return setErr(parsed.errors[0]);
    if (hard && !due) return setErr("Qat'iy muddat uchun muddat sanasini kiriting.");
    const body = {
      title,
      description,
      group_id: group || null,
      due_at: due ? new Date(due).toISOString() : null,
      published,
      config: { max: Number(max), hard_deadline: hard, questions: parsed.questions },
    };
    setBusy(true);
    const r = a ? await api(`/api/admin/assignments/${a.id}`, body, "PUT") : await api("/api/admin/assignments", body);
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Saqlab bo'lmadi");
    onSaved();
  };

  return (
    <div className="modal" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>{a ? "Topshiriqni tahrirlash" : "Yangi yozma topshiriq"}</h2>
          <button className="btn" onClick={onClose}>✕</button>
        </div>
        <div style={{ marginTop: 16 }}>
          <div className="field"><label>Sarlavha</label><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Masalan: 1-dars. Kompyuter qismlari" /></div>
          <div className="field"><label>Ko'rsatma (ixtiyoriy)</label><textarea style={{ minHeight: 70 }} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="field">
            <label>Savollar (ixtiyoriy)</label>
            <textarea
              style={{ minHeight: 190, fontFamily: "ui-monospace, monospace", fontSize: ".9rem" }}
              value={qtext}
              onChange={(e) => setQtext(e.target.value)}
              placeholder={"Protsessor nima va nima uchun kerak?\nNamuna: CPU kompyuterning \"miyasi\": buyruqlarni bajaradi, hisob-kitob qiladi.\n\nRAM va SSD farqini tushuntiring.\nNamuna: RAM tezkor, vaqtinchalik; SSD doimiy xotira."}
            />
            <span className="hint">
              Har bir savol alohida blok (bo'sh qator bilan ajratiladi). <b>"Namuna:"</b> bilan boshlangan qator — to'g'ri javob namunasi, <b>faqat sizga</b> ko'rinadi (baholashda yordam beradi).
              Savol yozmasangiz, talaba bitta erkin javob yozadi.
            </span>
          </div>
          {parsed.errors.length > 0 ? <div className="msg err">{parsed.errors.slice(0, 3).map((e) => <div key={e}>{e}</div>)}</div>
            : parsed.questions.length > 0 && <div className="msg good">✓ {parsed.questions.length} ta savol{parsed.questions.filter((q) => q.ref).length ? `, ${parsed.questions.filter((q) => q.ref).length} tasida namuna javob bor` : ""}</div>}
          <div className="row" style={{ alignItems: "flex-start" }}>
            <div className="field" style={{ flex: 1, minWidth: 180 }}>
              <label>Kimga</label>
              <SelectField value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">Hamma guruhlar</option>
                {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </SelectField>
            </div>
            <div className="field" style={{ flex: 1, minWidth: 200 }}>
              <label>Muddat (ixtiyoriy)</label>
              <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
            </div>
            <div className="field" style={{ width: 150 }}>
              <label>Maksimal ball</label>
              <input type="number" min={1} max={1000} value={max} onChange={(e) => setMax(e.target.value)} />
            </div>
          </div>
          <label className="row" style={{ gap: 8, cursor: "pointer", margin: "0 0 8px" }}>
            <input type="checkbox" checked={hard} onChange={(e) => setHard(e.target.checked)} /> Qat'iy muddat: muddatdan keyin javob qabul qilinmasin
          </label>
          <p className="small" style={{ margin: "0 0 10px" }}>Qat'iy bo'lmasa, kech topshirilgan javoblar qabul qilinadi va "kech" belgisi bilan ko'rinadi (vaqt server soati bo'yicha, o'zgartirib bo'lmaydi).</p>
          <label className="row" style={{ gap: 8, cursor: "pointer", margin: "6px 0 14px" }}>
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> E'lon qilish (talabalar ko'ra boshlaydi)
          </label>
          {hasSubs && <div className="msg">⚠️ Javoblar topshirilgan: savollar sonini o'zgartirib bo'lmaydi, faqat matnini tuzatish mumkin.</div>}
          {err && <div className="msg err">{err}</div>}
          <button className="btn pri" disabled={busy} onClick={save}>{busy ? "Saqlanmoqda…" : "Saqlash"}</button>
        </div>
      </div>
    </div>
  );
}

/* ───────── Javoblar, baholash, ko'chirishni aniqlash ───────── */

function Results({ a, data, onClose, reload }: { a: A; data: Overview; onClose: () => void; reload: () => void }) {
  const [filter, setFilter] = useState<"all" | "todo" | "graded" | "missing">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const scope = scopeStudents(a, data.students);
  const subOf = (s: S): Sub | undefined => data.submissions.find((x) => x.assignment_id === a.id && x.student_id === s.id);
  const gname = (id: string | null) => data.groups.find((g) => g.id === id)?.name ?? "—";
  const nameOf = (id: string) => data.students.find((s) => s.id === id)?.name ?? "?";

  const similar = useMemo(
    () =>
      findSimilar(
        scope.flatMap((s) => {
          const sub = data.submissions.find((x) => x.assignment_id === a.id && x.student_id === s.id);
          return sub ? [{ id: s.id, text: (sub.answer.answers ?? []).join(" ") }] : [];
        }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, a.id],
  );

  const rows = scope
    .map((s) => ({ s, sub: subOf(s) }))
    .filter((r) => (filter === "all" ? true : filter === "missing" ? !r.sub : filter === "todo" ? r.sub?.status === "submitted" : r.sub?.status === "graded"))
    .sort((x, y) => Number(!!x.sub && x.sub.status === "graded") - Number(!!y.sub && y.sub.status === "graded") || Number(!x.sub) - Number(!y.sub) || x.s.name.localeCompare(y.s.name));

  const missing = scope.filter((s) => !subOf(s));
  const todo = scope.filter((s) => subOf(s)?.status === "submitted").length;
  const copyMissing = async () => {
    try {
      await navigator.clipboard.writeText(missing.map((s) => `${s.name} — ${tgHandle(s)}`).join("\n"));
    } catch {}
  };

  return (
    <div className="modal" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>✍️ {a.title}</h2>
          <button className="btn" onClick={onClose}>✕ Yopish</button>
        </div>
        <div className="tbar" style={{ marginTop: 14 }}>
          <SelectField value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">Hammasi ({scope.length})</option>
            <option value="todo">Baholanmagan ({todo})</option>
            <option value="graded">Baholangan ({scope.length - missing.length - todo})</option>
            <option value="missing">Topshirmaganlar ({missing.length})</option>
          </SelectField>
          {missing.length > 0 && <button className="btn" onClick={copyMissing}>📋 Topshirmaganlar ro'yxatini nusxalash</button>}
        </div>
        <div className="tblwrap">
          <table className="tbl">
            <thead><tr><th>Talaba</th><th>Guruh</th><th>Holat</th><th>Ball</th><th>Birinchi topshirilgan</th></tr></thead>
            <tbody>
              {rows.map(({ s, sub }) => {
                const flags = similar.get(s.id) ?? [];
                return (
                  <Fragment key={s.id}>
                    <tr className={sub ? "click" : ""} onClick={() => sub && setOpenId(openId === s.id ? null : s.id)}>
                      <td><b>{s.name}</b><div className="small">{tgHandle(s)}</div></td>
                      <td>{s.group_ids.map((id) => data.groups.find((g) => g.id === id)?.name ?? "?").join(", ")}</td>
                      <td>
                        {!sub ? <span className="pill bad">topshirmagan</span> : sub.status === "graded" ? <span className="pill good">baholangan</span> : <span className="pill warn">baholanmagan ▾</span>}
                        {sub && isLate(a, sub) && <span className="pill bad" style={{ marginLeft: 4 }}>kech</span>}
                        {sub && sub.edits > 0 && <span className="pill" style={{ marginLeft: 4 }}>{sub.edits}× o'zgartirgan</span>}
                        {flags.length > 0 && <span className="pill bad" style={{ marginLeft: 4 }}>⚠️ o'xshash</span>}
                      </td>
                      <td>{sub?.score != null ? `${sub.score} / ${sub.max_score}` : "—"}</td>
                      <td>{fmtDate(sub?.first_submitted_at)}</td>
                    </tr>
                    {openId === s.id && sub && (
                      <tr>
                        <td colSpan={5}>
                          <Review a={a} sub={sub} flags={flags.map((f) => ({ name: nameOf(f.otherId), pct: Math.round(f.score * 100) }))} onSaved={() => { setOpenId(null); reload(); }} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>Hech narsa yo'q.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="small" style={{ marginTop: 8 }}>
          "⚠️ o'xshash" belgisi javoblar boshqa talabanikiga juda o'xshashligini bildiradi (3 so'zli bo'laklar bo'yicha taqqoslanadi). Bu faqat ogohlantirish, qaror o'zingizda.
        </p>
      </div>
    </div>
  );
}

function Review({ a, sub, flags, onSaved }: { a: A; sub: Sub; flags: { name: string; pct: number }[]; onSaved: () => void }) {
  const [score, setScore] = useState(sub.score != null ? String(sub.score) : "");
  const [fb, setFb] = useState(sub.feedback ?? "");
  const [err, setErr] = useState("");
  const qs = a.config.questions ?? [];
  const answers = sub.answer.answers ?? [];

  return (
    <div style={{ padding: "6px 0" }}>
      {flags.length > 0 && (
        <div className="msg err">
          ⚠️ Javob o'xshash: {flags.map((f) => `${f.name} (${f.pct}%)`).join(", ")}
        </div>
      )}
      {answers.map((ans, i) => (
        <div key={i} style={{ marginBottom: 12 }}>
          {qs[i] && <b>{i + 1}. {qs[i].q}</b>}
          <div className="panel" style={{ whiteSpace: "pre-wrap", background: "var(--panel2)", marginTop: 4 }}>{ans}</div>
          {qs[i]?.ref && <div className="small" style={{ marginTop: 4 }}>📌 Namuna (faqat sizga): {qs[i].ref}</div>}
        </div>
      ))}
      <p className="small">Birinchi: {fmtDate(sub.first_submitted_at)} · oxirgi tahrir: {fmtDate(sub.submitted_at)}</p>
      <div className="row" style={{ marginTop: 6, alignItems: "flex-end" }}>
        <div className="field" style={{ width: 130, margin: 0 }}><label>Ball (0–{sub.max_score})</label><input type="number" value={score} onChange={(e) => setScore(e.target.value)} /></div>
        <div className="field" style={{ flex: 1, minWidth: 220, margin: 0 }}><label>Izoh (talabaga ko'rinadi)</label><input value={fb} onChange={(e) => setFb(e.target.value)} /></div>
        <button className="btn pri" onClick={async () => {
          const r = await api(`/api/admin/submissions/${sub.id}`, { score, feedback: fb }, "PATCH");
          if (!r.ok) return setErr(r.data.error ?? "Xatolik");
          onSaved();
        }}>{sub.status === "graded" ? "Bahoni yangilash" : "Baholash"}</button>
        {sub.status === "graded" && (
          <button className="btn" title="Talaba javobini qayta tahrirlay olsin" onClick={async () => {
            const r = await api(`/api/admin/submissions/${sub.id}`, { action: "reopen" }, "PATCH");
            if (!r.ok) return setErr(r.data.error ?? "Xatolik");
            onSaved();
          }}>↩️ Qayta ochish</button>
        )}
      </div>
      {err && <div className="msg err">{err}</div>}
    </div>
  );
}
