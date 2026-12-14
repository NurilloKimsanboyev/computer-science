"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Check, Download, FileDown, FileUp, Pencil, Plus, RotateCcw, Save, Search, Trash2, X,
} from "lucide-react";
import { BANK_MIN, BANK_PARTS, bankToText, itemError, itemKey, PART_LABEL, type ParseIssue } from "@/lib/speaking/bank";
import type { Bank, Part, Picture } from "@/lib/speaking/types";

type Item = any;
type Props = { initial: Bank; custom: boolean; updatedAt: string | null; by: string | null; canEdit: boolean };
type Imported = { name: string; bank: Record<Part, Item[]>; issues: ParseIssue[] };

const PART_HINT: Record<Part, string> = {
  p11: "Shaxsiy savollar — imtihonda tasodifiy 3 tasi beriladi",
  p12: "Ikki rasm va 3 ta savol — imtihonda bitta to'plam",
  p2: "Bitta rasm va 3 ta savol — imtihonda bitta to'plam",
  p3: "Munozarali fikr: «for» va «against» dalillari",
};
const UNIT: Record<Part, string> = { p11: "savol", p12: "to'plam", p2: "to'plam", p3: "mavzu" };

const blank = (p: Part): Item =>
  p === "p11" ? "" : p === "p12" ? { a: { caption: "" }, b: { caption: "" }, questions: ["", "", ""] } : p === "p2" ? { caption: "", questions: ["", "", ""] } : { topic: "", for: ["", "", ""], against: ["", "", ""] };

/** Saqlashdan oldin bo'sh qatorlarni olib tashlash */
function tidy(p: Part, x: Item): Item {
  const t = (s: string) => (s ?? "").replace(/\s+/g, " ").trim();
  const pic = (v: Picture) => ({ ...v, caption: t(v?.caption), ...(t(v?.emoji ?? "") ? { emoji: t(v.emoji!) } : { emoji: undefined }) });
  if (p === "p11") return t(x);
  if (p === "p12") return { a: pic(x.a), b: pic(x.b), questions: x.questions.map(t).filter(Boolean) };
  if (p === "p2") return { ...pic(x), questions: x.questions.map(t).filter(Boolean) };
  return { topic: t(x.topic), for: x.for.map(t).filter(Boolean), against: x.against.map(t).filter(Boolean) };
}

const textOf = (p: Part, x: Item): string =>
  p === "p11" ? x : p === "p12" ? [x.a?.caption, x.b?.caption, ...x.questions].join(" ") : p === "p2" ? [x.caption, ...x.questions].join(" ") : [x.topic, ...x.for, ...x.against].join(" ");

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function BankEditor({ initial, custom, updatedAt, by, canEdit }: Props) {
  const [bank, setBank] = useState<Bank>(initial);
  const [saved, setSaved] = useState<Bank>(initial);
  const [meta, setMeta] = useState({ custom, updatedAt, by });
  const [part, setPart] = useState<Part>("p11");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<{ i: number; draft: Item } | null>(null); // i = -1 — yangi
  const [confirmDel, setConfirmDel] = useState<number | null>(null);
  const [busy, setBusy] = useState<"" | "save" | "import">("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [imp, setImp] = useState<Imported | null>(null);
  const [sureReplace, setSureReplace] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = useMemo(() => JSON.stringify(bank) !== JSON.stringify(saved), [bank, saved]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const list = bank[part] as Item[];
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.map((x, i) => ({ x, i })).filter(({ x }) => !s || textOf(part, x).toLowerCase().includes(s));
  }, [list, q, part]);

  const setPartList = (p: Part, next: Item[]) => setBank((b) => ({ ...b, [p]: next }));
  const switchPart = (p: Part) => { setPart(p); setEdit(null); setConfirmDel(null); setQ(""); };

  const commit = () => {
    if (!edit) return;
    const v = tidy(part, edit.draft);
    const err = itemError(part, v);
    if (err) return setMsg({ ok: false, text: err });
    const dup = list.findIndex((x, i) => i !== edit.i && itemKey(part, x) === itemKey(part, v));
    if (dup >= 0) return setMsg({ ok: false, text: `Bu ${UNIT[part]} bankda allaqachon bor (${dup + 1}-raqam).` });
    const next = list.slice();
    if (edit.i < 0) next.unshift(v);
    else next[edit.i] = v;
    setPartList(part, next);
    setEdit(null);
    setMsg(null);
  };

  const remove = (i: number) => {
    if (list.length <= BANK_MIN[part]) return setMsg({ ok: false, text: `${PART_LABEL[part]} bo'limida kamida ${BANK_MIN[part]} ta ${UNIT[part]} qolishi kerak.` });
    setPartList(part, list.filter((_, k) => k !== i));
    setConfirmDel(null);
  };

  async function save() {
    setBusy("save");
    setMsg(null);
    try {
      const r = await fetch("/api/speaking/bank", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bank }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Xato (${r.status})`);
      setBank(j.bank);
      setSaved(j.bank);
      setMeta({ custom: true, updatedAt: new Date().toISOString(), by: "siz" });
      setMsg({ ok: true, text: "Saqlandi. Yangi imtihonlar shu savollardan tuziladi." });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy("");
    }
  }

  async function upload(f: File) {
    setBusy("import");
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", f);
      const r = await fetch("/api/speaking/bank/import", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Xato (${r.status})`);
      setImp(j);
      setSureReplace(false);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy("");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  /** Import: yangilarini qo'shish (takrorlar o'tkazib yuboriladi) */
  const impStats = useMemo(() => {
    if (!imp) return null;
    return BANK_PARTS.map((p) => {
      const have = new Set((bank[p] as Item[]).map((x) => itemKey(p, x)));
      const seen = new Set<string>();
      const fresh = imp.bank[p].filter((x) => { const k = itemKey(p, x); if (have.has(k) || seen.has(k)) return false; seen.add(k); return true; });
      return { p, total: imp.bank[p].length, fresh };
    });
  }, [imp, bank]);

  const applyImport = (mode: "add" | "replace") => {
    if (!imp || !impStats) return;
    const next = { ...bank } as Record<Part, Item[]>;
    for (const s of impStats) {
      if (!s.total) continue;
      if (mode === "replace") {
        if (imp.bank[s.p].length >= BANK_MIN[s.p]) next[s.p] = imp.bank[s.p];
      } else next[s.p] = [...(bank[s.p] as Item[]), ...s.fresh];
    }
    setBank(next as unknown as Bank);
    const first = impStats.find((s) => s.total);
    if (first) switchPart(first.p);
    setImp(null);
    setMsg({ ok: true, text: "Savollar qo'shildi. Tekshirib, «Saqlash» tugmasini bosing." });
  };

  const fmtDate = (s: string) => new Date(s).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="bk">
      <header className="bk-head">
        <div className="brand">
          <h1>Savollar banki</h1>
          <span>
            Multilevel Speaking simulyatori shu savollardan imtihon tuzadi.{" "}
            {meta.custom && meta.updatedAt ? `Oxirgi o'zgarish: ${fmtDate(meta.updatedAt)}${meta.by ? ` · ${meta.by}` : ""}.` : "Hozir standart bank ishlatilmoqda."}
          </span>
        </div>
        <div className="bk-actions">
          <a className="btn" href="/speaking/savollar-namuna.docx" download>
            <FileDown size={16} aria-hidden /> Namuna fayl
          </a>
          <button type="button" onClick={() => download("speaking-savollar.txt", bankToText(bank))}>
            <Download size={16} aria-hidden /> Yuklab olish
          </button>
          {canEdit && (
            <>
              <button type="button" onClick={() => fileRef.current?.click()} disabled={!!busy}>
                <FileUp size={16} aria-hidden /> {busy === "import" ? "O'qilmoqda…" : "Word / PDF dan qo'shish"}
              </button>
              <input ref={fileRef} type="file" hidden accept=".docx,.pdf,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </>
          )}
        </div>
      </header>

      {!canEdit && <p className="bk-ro">Siz bankni ko'rishingiz mumkin. O'zgartirish faqat administratorga ruxsat etilgan.</p>}

      {imp && impStats && (
        <section className="card bk-imp" aria-label="Fayldan o'qilgan savollar">
          <div className="bk-imp-head">
            <div>
              <h2>«{imp.name}» faylidan o'qildi</h2>
              <p className="note">Bazaga hali yozilmadi. Qanday qo'shishni tanlang, keyin «Saqlash» ni bosing.</p>
            </div>
            <button type="button" className="bk-icon" aria-label="Yopish" onClick={() => setImp(null)}><X size={18} /></button>
          </div>
          <div className="bk-imp-grid">
            {impStats.map((s) => (
              <div key={s.p} className={`bk-imp-cell${s.total ? "" : " empty"}`}>
                <span className="label">{PART_LABEL[s.p]}</span>
                <b className="num">{s.total}</b>
                <span className="note">{s.total ? (s.fresh.length === s.total ? "hammasi yangi" : `${s.fresh.length} ta yangi · ${s.total - s.fresh.length} ta bor`) : "yo'q"}</span>
              </div>
            ))}
          </div>
          {imp.issues.length > 0 && (
            <div className="bk-issues">
              <p><AlertTriangle size={16} aria-hidden /> {imp.issues.length} ta qator o'qilmadi — ular qo'shilmaydi. Faylni tuzatib, qayta yuklashingiz mumkin:</p>
              <ul>
                {imp.issues.slice(0, 40).map((x, k) => (
                  <li key={k}><span className="num">{x.line}-qator</span><span className="bk-issue-text" data-no-translit>{x.text || "—"}</span><span className="err">{x.error}</span></li>
                ))}
              </ul>
            </div>
          )}
          <div className="row">
            <button type="button" className="primary" onClick={() => applyImport("add")} disabled={!impStats.some((s) => s.fresh.length)}>
              <Plus size={16} aria-hidden /> Yangilarini qo'shish ({impStats.reduce((n, s) => n + s.fresh.length, 0)})
            </button>
            {sureReplace ? (
              <span className="bk-sure">
                <span>
                  {impStats.filter((s) => s.total >= BANK_MIN[s.p]).map((s) => `${PART_LABEL[s.p]}: ${(bank[s.p] as Item[]).length} → ${s.total}`).join(" · ")}. Hozirgi savollar o'chadi.
                </span>
                <button type="button" className="bk-del-yes" onClick={() => applyImport("replace")}>Ha, almashtirish</button>
                <button type="button" onClick={() => setSureReplace(false)}>Yo'q</button>
              </span>
            ) : (
              <button type="button" onClick={() => setSureReplace(true)} disabled={!impStats.some((s) => s.total >= BANK_MIN[s.p])}>
                <RotateCcw size={16} aria-hidden /> Fayldagi bo'limlarni almashtirish
              </button>
            )}
          </div>
        </section>
      )}

      <div className="bk-tabs" role="tablist">
        {BANK_PARTS.map((p) => (
          <button key={p} type="button" role="tab" aria-selected={part === p} className={part === p ? "on" : ""} onClick={() => switchPart(p)}>
            <span>{PART_LABEL[p]}</span>
            <b className="num">{(bank[p] as Item[]).length}</b>
          </button>
        ))}
      </div>

      <section className="card bk-panel">
        <div className="bk-bar">
          <div>
            <h2>{PART_LABEL[part]}</h2>
            <p className="note">{PART_HINT[part]}</p>
          </div>
          <div className="bk-bar-r">
            <label className="bk-search">
              <Search size={16} aria-hidden />
              <input type="search" placeholder="Qidirish…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            {canEdit && (
              <button type="button" className="primary" onClick={() => { setEdit({ i: -1, draft: blank(part) }); setMsg(null); }} disabled={!!edit}>
                <Plus size={16} aria-hidden /> Qo'shish
              </button>
            )}
          </div>
        </div>

        {msg && <p className={`bk-msg ${msg.ok ? "ok" : "bad"}`} role="status">{msg.ok ? <Check size={16} aria-hidden /> : <AlertTriangle size={16} aria-hidden />}{msg.text}</p>}

        <ol className="bk-list">
          {edit?.i === -1 && (
            <li className="bk-item editing">
              <span className="bk-n">Yangi</span>
              <Editor part={part} draft={edit.draft} onChange={(d) => setEdit({ i: -1, draft: d })} onSave={commit} onCancel={() => setEdit(null)} />
            </li>
          )}
          {shown.map(({ x, i }) => {
            const isEdit = edit?.i === i;
            const err = itemError(part, x);
            return (
              <li key={i} className={`bk-item${isEdit ? " editing" : ""}${err ? " invalid" : ""}`}>
                <span className="bk-n num">{i + 1}</span>
                {isEdit ? (
                  <Editor part={part} draft={edit.draft} onChange={(d) => setEdit({ i, draft: d })} onSave={commit} onCancel={() => setEdit(null)} />
                ) : (
                  <>
                    <View part={part} x={x} />
                    {canEdit && (
                      <div className="bk-tools">
                        {confirmDel === i ? (
                          <>
                            <button type="button" className="bk-del-yes" onClick={() => remove(i)}>O'chirish</button>
                            <button type="button" className="bk-icon" aria-label="Bekor qilish" onClick={() => setConfirmDel(null)}><X size={16} /></button>
                          </>
                        ) : (
                          <>
                            <button type="button" className="bk-icon" aria-label="Tahrirlash" title="Tahrirlash" onClick={() => { setEdit({ i, draft: structuredClone(x) }); setConfirmDel(null); setMsg(null); }} disabled={!!edit}><Pencil size={16} /></button>
                            <button type="button" className="bk-icon danger" aria-label="O'chirish" title="O'chirish" onClick={() => setConfirmDel(i)} disabled={!!edit}><Trash2 size={16} /></button>
                          </>
                        )}
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>
        {shown.length === 0 && edit?.i !== -1 && <p className="note bk-empty">{q ? "Hech narsa topilmadi." : "Bu bo'limda hali savol yo'q."}</p>}
      </section>

      {canEdit && dirty && (
        <div className="bk-savebar" role="region" aria-label="Saqlanmagan o'zgarishlar">
          <span><i aria-hidden /> Saqlanmagan o'zgarishlar bor</span>
          <div className="row">
            <button type="button" onClick={() => { setBank(saved); setEdit(null); setMsg(null); }} disabled={!!busy}>Bekor qilish</button>
            <button type="button" className="primary" onClick={save} disabled={!!busy || !!edit}>
              <Save size={16} aria-hidden /> {busy === "save" ? "Saqlanmoqda…" : "Saqlash"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PicTag({ p, n }: { p: Picture; n?: string }) {
  return (
    <span className="bk-pic">
      <span className="bk-pic-em" aria-hidden>{p.emoji || "🖼️"}</span>
      <span>{n && <em>{n}</em>}<span data-no-translit>{p.caption}</span></span>
    </span>
  );
}

function View({ part, x }: { part: Part; x: Item }) {
  if (part === "p11") return <p className="bk-q" data-no-translit>{x}</p>;
  if (part === "p3")
    return (
      <div className="bk-body">
        <p className="bk-q strong" data-no-translit>{x.topic}</p>
        <div className="bk-sides">
          <div><span className="label">For</span><ul data-no-translit>{x.for.map((s: string, k: number) => <li key={k}>{s}</li>)}</ul></div>
          <div><span className="label">Against</span><ul data-no-translit>{x.against.map((s: string, k: number) => <li key={k}>{s}</li>)}</ul></div>
        </div>
      </div>
    );
  return (
    <div className="bk-body">
      <div className="bk-pics">
        {part === "p12" ? (<><PicTag p={x.a} n="1-rasm" /><PicTag p={x.b} n="2-rasm" /></>) : <PicTag p={x} n="Rasm" />}
      </div>
      <ol className="bk-qs" data-no-translit>{x.questions.map((s: string, k: number) => <li key={k}>{s}</li>)}</ol>
    </div>
  );
}

function Editor({ part, draft, onChange, onSave, onCancel }: { part: Part; draft: Item; onChange: (d: Item) => void; onSave: () => void; onCancel: () => void }) {
  const upd = (patch: (d: any) => void) => { const d = structuredClone(draft); patch(d); onChange(d); };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onCancel();
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSave();
  };
  const field = (label: string, value: string, set: (v: string) => void, opts: { area?: boolean; ph?: string; small?: boolean } = {}) => (
    <label className={`bk-f${opts.small ? " small" : ""}`}>
      <span>{label}</span>
      {opts.area ? (
        <textarea rows={2} value={value} placeholder={opts.ph} onChange={(e) => set(e.target.value)} autoFocus />
      ) : (
        <input type="text" value={value ?? ""} placeholder={opts.ph} onChange={(e) => set(e.target.value)} />
      )}
    </label>
  );
  const picRow = (label: string, get: (d: any) => Picture) => (
    <div className="bk-picrow">
      {field(`${label} — izoh`, get(draft)?.caption ?? "", (v) => upd((d) => { get(d).caption = v; }), { ph: "Masalan: Life in a big city" })}
      {field("Emoji", get(draft)?.emoji ?? "", (v) => upd((d) => { get(d).emoji = v; }), { ph: "🏙️", small: true })}
    </div>
  );
  const qList = (label: string, arr: string[], key: string, min: number, max: number) => (
    <div className="bk-qedit">
      {arr.map((s, k) => (
        <div key={k} className="bk-qline">
          {field(label ? `${label} ${k + 1}` : `${k + 1}`, s, (v) => upd((d) => { d[key][k] = v; }))}
          {arr.length > min && <button type="button" className="bk-icon" aria-label="Qatorni o'chirish" onClick={() => upd((d) => { d[key].splice(k, 1); })}><X size={16} /></button>}
        </div>
      ))}
      {arr.length < max && <button type="button" className="bk-add" onClick={() => upd((d) => { d[key].push(""); })}><Plus size={14} aria-hidden /> Qator qo'shish</button>}
    </div>
  );
  return (
    <div className="bk-editor" onKeyDown={keys}>
      {part === "p11" && field("Savol", draft, (v) => onChange(v), { area: true, ph: "Masalan: What do you usually do at the weekend?" })}
      {part === "p12" && (<>{picRow("1-rasm", (d) => d.a)}{picRow("2-rasm", (d) => d.b)}{qList("Savol", draft.questions, "questions", 3, 3)}</>)}
      {part === "p2" && (<>{picRow("Rasm", (d) => d)}{qList("Savol", draft.questions, "questions", 3, 3)}</>)}
      {part === "p3" && (
        <>
          {field("Mavzu (munozarali fikr)", draft.topic, (v) => upd((d) => { d.topic = v; }), { area: true, ph: "Masalan: Social media does more harm than good." })}
          <div className="bk-sides edit">
            <div><span className="label">For</span>{qList("", draft.for, "for", 2, 5)}</div>
            <div><span className="label">Against</span>{qList("", draft.against, "against", 2, 5)}</div>
          </div>
        </>
      )}
      <div className="row bk-editor-act">
        <button type="button" className="primary" onClick={onSave}><Check size={16} aria-hidden /> Tayyor</button>
        <button type="button" onClick={onCancel}>Bekor qilish</button>
        <span className="note">Ctrl + Enter — tayyor, Esc — bekor</span>
      </div>
    </div>
  );
}
