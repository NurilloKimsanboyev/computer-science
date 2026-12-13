"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";
import { contentTargets } from "@/lib/content/catalog/contentTargets";
import { parseVideo } from "@/lib/content/hardware/media";
import Markdownish from "@/features/ai/Markdownish";
import type { Overview } from "@/lib/dashboard/types";
import { SelectField } from "@/components/ui/select-field";

type Item = { id: string; key: string; kind: "video" | "note" | "link"; title: string; body: string; url: string; embed: string | null; author_name: string; author_id: string; published: boolean; sort: number; created_at: string; updated_at: string | null };
type Kind = Item["kind"];

const KIND: Record<Kind, string> = { video: "🎬 Video", note: "📝 Matn / izoh", link: "🔗 Havola" };
const sections = [...new Set(contentTargets.map((t) => t.section))];

export default function MaterialsTab({ data }: { data: Overview }) {
  const me = data.staff!;
  const [section, setSection] = useState(sections[0]);
  const [key, setKey] = useState(contentTargets[0].key);
  const [items, setItems] = useState<Item[]>([]);
  const [all, setAll] = useState<Item[]>([]);
  const [edit, setEdit] = useState<Item | null>(null);

  const load = useCallback(async () => {
    const r = await api<{ items: Item[] }>("/api/admin/content");
    if (r.ok) setAll(r.data.items);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => setItems(all.filter((i) => i.key === key)), [all, key]);

  const count = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of all) m.set(i.key, (m.get(i.key) ?? 0) + 1);
    return m;
  }, [all]);
  const targets = contentTargets.filter((t) => t.section === section);
  const canEdit = (i: Item) => me.role === "owner" || i.author_id === me.id;

  return (
    <div>
      <p className="small" style={{ marginTop: 0 }}>
        Istalgan bo'lim yoki darsga video, matnli izoh yoki foydali havola qo'shing. Talabalar uni dars sahifasining pastida ko'radi,
        muallif sifatida <b>by {me.name}</b> yoziladi. Video serverga yuklanmaydi — YouTube (yoki Vimeo, Google Drive) havolasi yetarli.
      </p>
      <div className="tbar">
        <SelectField value={section} onChange={(e) => { setSection(e.target.value); setKey(contentTargets.find((t) => t.section === e.target.value)!.key); setEdit(null); }}>
          {sections.map((s) => {
            const n = contentTargets.filter((t) => t.section === s).reduce((a, t) => a + (count.get(t.key) ?? 0), 0);
            return <option key={s} value={s}>{s}{n ? ` (${n})` : ""}</option>;
          })}
        </SelectField>
        <SelectField value={key} onChange={(e) => { setKey(e.target.value); setEdit(null); }} style={{ minWidth: 300 }}>
          {targets.map((t) => <option key={t.key} value={t.key}>{t.label}{count.get(t.key) ? ` (${count.get(t.key)})` : ""}</option>)}
        </SelectField>
        <a className="small" href={key} target="_blank" rel="noreferrer">sahifani ochish ↗</a>
      </div>

      <Editor key={(edit?.id ?? "new") + key} target={key} item={edit} onDone={() => { setEdit(null); load(); }} onCancel={() => setEdit(null)} />

      <h3 style={{ marginTop: 26 }}>Bu sahifadagi materiallar ({items.length})</h3>
      {items.length === 0 && <p className="small">Hali material yo'q.</p>}
      {items.map((i) => (
        <div key={i.id} className="panel" style={{ marginBottom: 12, opacity: i.published ? 1 : 0.6 }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <b>{KIND[i.kind]} · {i.title || "—"}</b>
              <div className="small">by {i.author_name} · {fmtDate(i.created_at)}{i.updated_at ? ` (tahrirlangan ${fmtDate(i.updated_at)})` : ""}{i.published ? "" : " · yashirin"}</div>
            </div>
            {canEdit(i) && (
              <div className="row" style={{ gap: 6 }}>
                <button className="btn" style={{ padding: "4px 10px" }} onClick={async () => { await api(`/api/admin/content/${i.id}`, { published: !i.published }, "PATCH"); load(); }}>{i.published ? "🙈 Yashirish" : "👁️ Ko'rsatish"}</button>
                <button className="btn" style={{ padding: "4px 10px" }} onClick={() => { setEdit(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}>✏️</button>
                <button className="btn" style={{ padding: "4px 10px", color: "var(--d)" }} onClick={async () => { if (window.confirm("Material o'chirilsinmi?")) { await api(`/api/admin/content/${i.id}`, undefined, "DELETE"); load(); } }}>🗑️</button>
              </div>
            )}
          </div>
          {i.kind === "video" && i.embed && <div className="vid" style={{ maxWidth: 520, marginTop: 10 }}><iframe src={i.embed} title={i.title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>}
          {i.kind === "link" && <p className="small" style={{ marginTop: 8 }}><a href={i.url} target="_blank" rel="noreferrer noopener">{i.url}</a></p>}
          {i.body && <div style={{ marginTop: 8 }}><Markdownish text={i.body} /></div>}
        </div>
      ))}
    </div>
  );
}

function Editor({ target, item, onDone, onCancel }: { target: string; item: Item | null; onDone: () => void; onCancel: () => void }) {
  const [kind, setKind] = useState<Kind>(item?.kind ?? "video");
  const [title, setTitle] = useState(item?.title ?? "");
  const [url, setUrl] = useState(item?.url ?? "");
  const [body, setBody] = useState(item?.body ?? "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const preview = kind === "video" ? parseVideo(url) : null;

  const save = async () => {
    setErr("");
    setBusy(true);
    const payload = { key: target, kind, title, url, body };
    const r = item ? await api(`/api/admin/content/${item.id}`, payload, "PATCH") : await api("/api/admin/content", payload);
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Saqlab bo'lmadi");
    onDone();
  };

  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>{item ? "Materialni tahrirlash" : "＋ Yangi material"}</h3>
      <div className="tabs" style={{ marginTop: 0 }}>
        {(["video", "note", "link"] as Kind[]).map((k) => <button key={k} className={`tab${kind === k ? " on" : ""}`} onClick={() => setKind(k)}>{KIND[k]}</button>)}
      </div>
      <div className="field"><label>Sarlavha</label><input value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "video" ? "Masalan: Protsessor qanday ishlaydi (video)" : kind === "link" ? "Masalan: Excel formulalari bo'yicha qo'llanma" : "Masalan: Darsdan keyingi eslatma"} /></div>
      {kind !== "note" && (
        <div className="field">
          <label>{kind === "video" ? "Video havolasi" : "Havola"}</label>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={kind === "video" ? "https://youtu.be/… yoki YouTube embed (iframe) kodi" : "https://…"} />
          {kind === "video" && <span className="hint">YouTube, YouTube Shorts, Vimeo yoki Google Drive. iframe kodini ham qo'yish mumkin — havola o'zi ajratib olinadi. Drive videosi "Havolaga ega hamma ko'ra oladi" qilingan bo'lishi kerak.</span>}
          {kind === "video" && url && !preview && <div className="msg err">Havola tushunilmadi.</div>}
        </div>
      )}
      {preview && <div className="vid" style={{ maxWidth: 420, marginBottom: 12 }}><iframe src={preview.embed} title="Oldindan ko'rish" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>}
      <div className="field">
        <label>{kind === "note" ? "Matn" : "Izoh (ixtiyoriy)"}</label>
        <textarea value={body} maxLength={8000} onChange={(e) => setBody(e.target.value)} style={{ minHeight: kind === "note" ? 160 : 70 }} placeholder={"Oddiy matn. **qalin**, `kod`, - ro'yxat va ``` kod bloki ishlaydi."} />
      </div>
      {err && <div className="msg err">{err}</div>}
      <div className="row">
        <button className="btn pri" disabled={busy} onClick={save}>{busy ? "Saqlanmoqda…" : item ? "Saqlash" : "Qo'shish"}</button>
        {item && <button className="btn" onClick={onCancel}>Bekor qilish</button>}
      </div>
    </div>
  );
}
