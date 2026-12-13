"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";
import { CATEGORIES, LEVELS, slugify } from "@/lib/content/catalog/trackKeys";
import { blocksText, type Block } from "@/lib/content/lessons/blocks";
import { termIssues } from "@/lib/content/lessons/glossary";
import type { Overview } from "@/lib/dashboard/types";
import BlockEditor, { stripKeys, withKeys } from "./BlockEditor";
import { SelectField } from "@/components/ui/select-field";

type L = { id: string; slug: string; title: string; module: string; sort: number; status: "draft" | "review" | "published"; published: boolean; review_note: string; author_id: string; author_name: string; reviewed_by: string; reviewed_at: string | null; version: number; blocks_count: number; updated_at: string | null; created_at: string };
type T = { id: string; slug: string; kind: "builtin" | "custom"; title: string; emoji: string; summary: string; category: string; level: string; access: "open" | "group" | "paid"; price?: number; status: "draft" | "published"; author_id: string; author_name: string; sort: number; lessons: L[]; builtin_lessons?: { href: string; title: string }[] };

const ST: Record<L["status"], [string, string]> = { draft: ["qoralama", ""], review: ["tekshiruvda", "warn"], published: ["e'lon qilingan", "good"] };

export default function TracksTab({ data }: { data: Overview }) {
  const me = data.staff!;
  const [items, setItems] = useState<T[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [lesson, setLesson] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const r = await api<{ items: T[] }>("/api/admin/tracks");
    if (r.ok) setItems(r.data.items);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const queue = items.flatMap((t) => t.lessons.filter((l) => l.status === "review").map((l) => ({ t, l })));
  const t = items.find((x) => x.id === sel);

  if (lesson && t) return <LessonEditor id={lesson} track={t} me={me} onBack={() => { setLesson(null); load(); }} />;

  return (
    <div>
      <p className="small" style={{ marginTop: 0 }}>
        Yo&apos;nalish → dars → bloklar (matn, video, rasm, test, kod, prompt). Dars <b>qoralama → tekshiruvda → e&apos;lon qilingan</b> bosqichlaridan o&apos;tadi:
        muallifdan boshqa o&apos;qituvchi yoki administrator tasdiqlagandan keyingina talabalarga ko&apos;rinadi. Talabaga &quot;by [muallif] · Tekshirgan: [F.I.Sh.]&quot; yoziladi.
      </p>
      {queue.length > 0 && (
        <div className="panel" style={{ marginBottom: 16, borderColor: "var(--c)" }}>
          <b>🕵️ Tekshiruv navbati ({queue.length})</b>
          {queue.map(({ t, l }) => (
            <div key={l.id} className="row" style={{ justifyContent: "space-between", marginTop: 8 }}>
              <span>{t.emoji} {t.title} → <b>{l.title}</b> <span className="small">by {l.author_name}</span></span>
              <button className="btn" style={{ padding: "4px 10px" }} onClick={() => { setSel(t.id); setLesson(l.id); }}>Ko&apos;rib chiqish</button>
            </div>
          ))}
        </div>
      )}
      {me.role === "owner" && <SeedPanel onLoaded={load} />}
      <div className="tbar">
        <button className="btn pri" onClick={() => setCreating(true)}>＋ Yangi yo&apos;nalish</button>
        <a className="small" href="/yonalish" target="_blank" rel="noreferrer">Katalogni ochish ↗</a>
      </div>
      {creating && <TrackForm owner={me.role === "owner"} onClose={() => setCreating(false)} onSaved={(id) => { setCreating(false); setSel(id); load(); }} />}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(260px, 320px) 1fr", gap: 20, alignItems: "start" }}>
        <div>
          {[...new Set(items.map((x) => x.category || "Boshqa"))].map((c) => (
            <div key={c} style={{ marginBottom: 12 }}>
              <div className="small" style={{ fontWeight: 700, margin: "6px 0" }}>{c}</div>
              {items.filter((x) => (x.category || "Boshqa") === c).map((x) => (
                <button key={x.id} className={`navhead${sel === x.id ? " on" : ""}`} style={{ width: "100%", background: "none", border: 0, cursor: "pointer", color: "inherit", font: "inherit", textAlign: "left" }} onClick={() => setSel(x.id)}>
                  <span>{x.emoji}</span> {x.title}{x.access === "paid" && " ⭐"}
                  <span className="small" style={{ marginLeft: "auto" }}>{x.kind === "builtin" ? "kod" : x.status === "published" ? `${x.lessons.filter((l) => l.published).length}/${x.lessons.length}` : "qoralama"}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <div>{t ? <TrackPanel key={t.id} t={t} me={me} reload={load} openLesson={setLesson} /> : <p className="small">Chapdan yo&apos;nalishni tanlang yoki yangisini yarating.</p>}</div>
      </div>
    </div>
  );
}

function TrackForm({ t, owner, onClose, onSaved }: { t?: T; owner: boolean; onClose: () => void; onSaved: (id: string) => void }) {
  const [title, setTitle] = useState(t?.title ?? "");
  const [slug, setSlug] = useState(t?.slug ?? "");
  const [emoji, setEmoji] = useState(t?.emoji ?? "📘");
  const [summary, setSummary] = useState(t?.summary ?? "");
  const [category, setCategory] = useState(t?.category || CATEGORIES[0]);
  const [level, setLevel] = useState(t?.level || LEVELS[0]);
  const [access, setAccess] = useState<"open" | "paid">(t?.access === "paid" ? "paid" : "open");
  const [price, setPrice] = useState(String(t?.price ?? 0));
  const [err, setErr] = useState("");
  const builtin = t?.kind === "builtin";
  const save = async () => {
    setErr("");
    const body = { title, emoji, summary, category, level, ...(owner ? { access, price: Number(price.replace(/\s/g, "")) || 0 } : {}), ...(t ? {} : { slug: slug || slugify(title) }) };
    const r = t ? await api(`/api/admin/tracks/${t.id}`, body, "PATCH") : await api("/api/admin/tracks", body);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    onSaved(r.data.track.id);
  };
  return (
    <div className="panel" style={{ marginBottom: 16 }}>
      <h3 style={{ marginTop: 0 }}>{t ? "Yo'nalishni tahrirlash" : "Yangi yo'nalish"}</h3>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ width: 90 }}><label>Emoji</label><input value={emoji} onChange={(e) => setEmoji(e.target.value)} /></div>
        <div className="field" style={{ flex: 1, minWidth: 240 }}><label>Nomi</label><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Masalan: Python asoslari" /></div>
        {!t && <div className="field" style={{ flex: 1, minWidth: 200 }}><label>Manzil (slug)</label><input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder={slugify(title) || "python-asoslari"} /><span className="hint">/yonalish/{slug || slugify(title) || "…"}</span></div>}
      </div>
      <div className="field"><label>Qisqa tavsif</label><textarea value={summary} onChange={(e) => setSummary(e.target.value)} style={{ minHeight: 60 }} placeholder="Kim uchun va nimani o'rgatadi (1–2 jumla)" /></div>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field"><label>Toifa</label><SelectField value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</SelectField></div>
        <div className="field"><label>Daraja</label><SelectField value={level} onChange={(e) => setLevel(e.target.value)}>{LEVELS.map((c) => <option key={c}>{c}</option>)}</SelectField></div>
        {owner && (
          <div className="field"><label>Kirish</label>
            <SelectField value={access} onChange={(e) => setAccess(e.target.value as "open" | "paid")}>
              <option value="open">✅ Bepul — hammaga ochiq</option>
              <option value="paid">⭐ Maxsus kurs — obuna yoki xarid bilan</option>
            </SelectField>
          </div>
        )}
        {owner && access === "paid" && (
          <div className="field" style={{ width: 200 }}><label>Alohida narxi (so&apos;m)</label>
            <input value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d\s]/g, ""))} inputMode="numeric" placeholder="0" />
            <span className="hint">0 — faqat oylik obuna orqali ochiladi</span>
          </div>
        )}
      </div>
      {err && <div className="msg err">{err}</div>}
      <div className="row"><button className="btn pri" onClick={save}>Saqlash</button><button className="btn" onClick={onClose}>Bekor qilish</button></div>
    </div>
  );
}

function TrackPanel({ t, me, reload, openLesson }: { t: T; me: NonNullable<Overview["staff"]>; reload: () => void; openLesson: (id: string) => void }) {
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState("");
  const [module, setModule] = useState("");
  const [err, setErr] = useState("");
  const mods = [...new Set(t.lessons.map((l) => l.module).filter(Boolean))];

  if (edit) return <TrackForm owner={me.role === "owner"} t={t} onClose={() => setEdit(false)} onSaved={() => { setEdit(false); reload(); }} />;

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ margin: 0 }}>{t.emoji} {t.title}</h2>
          <p className="small" style={{ margin: "4px 0" }}>
            {t.category} · {t.level} · {t.kind === "builtin" ? "kodda yozilgan interaktiv bo'lim" : "dashboardda yaratilgan"} · {t.access === "paid" ? `⭐ obuna bilan${t.price ? ` · ${t.price.toLocaleString("ru-RU")} so'm` : ""}` : "✅ bepul"}
            {t.author_name ? ` · by ${t.author_name}` : ""}
          </p>
          {t.summary && <p style={{ margin: "4px 0" }}>{t.summary}</p>}
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button className="btn" onClick={() => setEdit(true)}>✏️ Tahrirlash</button>
          {t.kind === "custom" && (
            <button className={`btn${t.status === "published" ? "" : " pri"}`} onClick={async () => { await api(`/api/admin/tracks/${t.id}`, { status: t.status === "published" ? "draft" : "published" }, "PATCH"); reload(); }}>
              {t.status === "published" ? "🙈 Katalogdan olish" : "📢 Katalogga chiqarish"}
            </button>
          )}
          {t.kind === "custom" && me.role === "owner" && (
            <button className="btn" style={{ color: "var(--d)" }} onClick={async () => { if (window.confirm(`"${t.title}" va uning barcha darslari o'chirilsinmi?`)) { await api(`/api/admin/tracks/${t.id}`, undefined, "DELETE"); reload(); } }}>🗑️</button>
          )}
        </div>
      </div>
      {t.kind === "builtin" ? (
        <>
          <p className="small">Bu bo&apos;lim darslari dastur kodida (simulyator, lenta, trenajyor bilan) — ularni bu yerdan tahrirlab bo&apos;lmaydi. Video yoki izoh qo&apos;shish uchun <b>🎬 Materiallar</b> bo&apos;limidan foydalaning.</p>
          <ol>{t.builtin_lessons?.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.title}</a></li>)}</ol>
        </>
      ) : (
        <>
          {t.status !== "published" && <div className="msg">Yo&apos;nalish hali katalogda ko&apos;rinmaydi. Darslar tasdiqlangach &quot;Katalogga chiqarish&quot;ni bosing.</div>}
          <h3>Darslar ({t.lessons.length})</h3>
          {t.lessons.map((l, i) => (
            <div key={l.id} className="trk-l" style={{ justifyContent: "space-between" }}>
              <span>
                <b>{i + 1}.</b> {l.module ? <span className="small">[{l.module}] </span> : null}{l.title}
                <span className={`pill ${ST[l.status][1]}`} style={{ marginLeft: 8 }}>{ST[l.status][0]}</span>
                {l.published && l.status !== "published" && <span className="pill good" style={{ marginLeft: 4 }}>eski versiya e&apos;lon qilingan</span>}
                <span className="small"> · {l.blocks_count} blok · by {l.author_name}</span>
              </span>
              <span className="row" style={{ gap: 4 }}>
                <button className="btn" style={{ padding: "2px 8px" }} title="Yuqoriga" disabled={i === 0} onClick={async () => { const p = t.lessons[i - 1]; await api(`/api/admin/lessons/${l.id}`, { sort: p.sort }, "PATCH"); await api(`/api/admin/lessons/${p.id}`, { sort: l.sort }, "PATCH"); reload(); }}>↑</button>
                <button className="btn" style={{ padding: "2px 10px" }} onClick={() => openLesson(l.id)}>✏️ Ochish</button>
              </span>
            </div>
          ))}
          <div className="panel" style={{ marginTop: 12 }}>
            <b>＋ Yangi dars</b>
            <div className="row" style={{ marginTop: 8, alignItems: "flex-start" }}>
              <input style={{ flex: 2, minWidth: 220 }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dars nomi" />
              <input style={{ flex: 1, minWidth: 160 }} value={module} onChange={(e) => setModule(e.target.value)} placeholder="Modul (ixtiyoriy)" list={`mods-${t.id}`} />
              <datalist id={`mods-${t.id}`}>{mods.map((m) => <option key={m} value={m} />)}</datalist>
              <button className="btn pri" onClick={async () => {
                setErr("");
                const r = await api("/api/admin/lessons", { track_id: t.id, title, module });
                if (!r.ok) return setErr(r.data.error ?? "Xatolik");
                setTitle("");
                reload();
                openLesson(r.data.lesson.id);
              }}>Yaratish</button>
            </div>
            {err && <div className="msg err">{err}</div>}
          </div>
        </>
      )}
    </div>
  );
}

type Full = L & { blocks: Block[]; pub: unknown; track_id: string };
type V = { id: string; version: number; title: string; saved_by: string; created_at: string; blocks_count: number };

function LessonEditor({ id, track, me, onBack }: { id: string; track: T; me: NonNullable<Overview["staff"]>; onBack: () => void }) {
  const [l, setL] = useState<Full | null>(null);
  const [versions, setVersions] = useState<V[]>([]);
  const [title, setTitle] = useState("");
  const [module, setModule] = useState("");
  const [blocks, setBlocks] = useState<ReturnType<typeof withKeys>>([]);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await api<{ lesson: Full; versions: V[] }>(`/api/admin/lessons/${id}`);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setL(r.data.lesson);
    setVersions(r.data.versions);
    setTitle(r.data.lesson.title);
    setModule(r.data.lesson.module ?? "");
    setBlocks(withKeys(r.data.lesson.blocks ?? []));
    setDirty(false);
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  if (!l) return <p className="small">{msg?.t ?? "Yuklanmoqda…"}</p>;
  const mine = me.role === "owner" || l.author_id === me.id;
  const canReview = me.role === "owner" || l.author_id !== me.id;

  const act = async (body: Record<string, unknown>, okText: string) => {
    setBusy(true);
    setMsg(null);
    const r = await api(`/api/admin/lessons/${id}`, body, "PATCH");
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setMsg({ ok: true, t: okText });
    load();
  };
  const save = () => act({ title, module, blocks: stripKeys(blocks) }, "Saqlandi ✓");

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <button className="btn" onClick={() => { if (!dirty || window.confirm("Saqlanmagan o'zgarishlar yo'qoladi. Chiqasizmi?")) onBack(); }}>← {track.emoji} {track.title}</button>
        <div className="row" style={{ gap: 6 }}>
          <a className="btn" href={`/yonalish/${track.slug}/${l.slug}?preview=1`} target="_blank" rel="noreferrer">👁️ Oldindan ko&apos;rish</a>
          {mine && <button className="btn pri" disabled={busy || !dirty} onClick={save}>{dirty ? "💾 Saqlash" : "Saqlangan"}</button>}
        </div>
      </div>
      <p className="small">
        Holat: <span className={`pill ${ST[l.status][1]}`}>{ST[l.status][0]}</span> · versiya {l.version} · by {l.author_name}
        {l.reviewed_by ? ` · oxirgi tasdiqlagan: ${l.reviewed_by} (${fmtDate(l.reviewed_at)})` : ""}
        {l.pub && l.status !== "published" ? " · talabalar eski e'lon qilingan versiyani ko'rib turibdi" : ""}
      </p>
      {l.review_note && l.status === "draft" && <div className="msg err">Tekshiruvchi izohi: {l.review_note}</div>}
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`}>{msg.t}</div>}

      <div className="row" style={{ gap: 8, margin: "10px 0 16px" }}>
        {mine && l.status === "draft" && <button className="btn" disabled={busy || dirty} title={dirty ? "Avval saqlang" : ""} onClick={() => act({ action: "submit" }, "Tekshiruvga yuborildi")}>📤 Tekshiruvga yuborish</button>}
        {l.status === "review" && canReview && <button className="btn pri" disabled={busy || dirty} onClick={() => act({ action: "approve" }, "Tasdiqlandi va e'lon qilindi ✓")}>✓ Tasdiqlash va e&apos;lon qilish</button>}
        {l.status === "review" && canReview && <button className="btn" disabled={busy} onClick={() => { const n = window.prompt("Muallifga izoh (nima tuzatilsin):"); if (n !== null) act({ action: "reject", note: n }, "Muallifga qaytarildi"); }}>↩️ Qaytarish</button>}
        {l.status === "review" && !canReview && <span className="small">Boshqa o&apos;qituvchi yoki administrator tekshirishini kuting.</span>}
        {mine && l.pub ? <button className="btn" disabled={busy} onClick={() => { if (window.confirm("Dars talabalardan yashirilsinmi?")) act({ action: "unpublish" }, "Talabalardan yashirildi"); }}>🙈 E&apos;londan olish</button> : null}
        {(me.role === "owner" || (l.author_id === me.id && !l.pub)) && <button className="btn" style={{ color: "var(--d)" }} onClick={async () => { if (window.confirm("Dars butunlay o'chirilsinmi?")) { await api(`/api/admin/lessons/${id}`, undefined, "DELETE"); onBack(); } }}>🗑️</button>}
      </div>

      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="field" style={{ flex: 2, minWidth: 260 }}><label>Dars nomi</label><input value={title} disabled={!mine} onChange={(e) => { setTitle(e.target.value); setDirty(true); }} /></div>
        <div className="field" style={{ flex: 1, minWidth: 180 }}><label>Modul</label><input value={module} disabled={!mine} onChange={(e) => { setModule(e.target.value); setDirty(true); }} /></div>
      </div>
      {mine ? (
        <>
          <TermHints text={`${title}\n${module}\n${blocksText(stripKeys(blocks))}`} />
          <BlockEditor blocks={blocks} onChange={(b) => { setBlocks(b); setDirty(true); }} />
        </>
      ) : (
        <p className="small">Bu dars {l.author_name} niki — siz faqat ko&apos;rib chiqasiz (tasdiqlash yoki qaytarish). Mazmunini &quot;Oldindan ko&apos;rish&quot;da o&apos;qing.</p>
      )}
      {mine && dirty && <div style={{ position: "sticky", bottom: 10, textAlign: "right" }}><button className="btn pri" disabled={busy} onClick={save}>💾 Saqlash</button></div>}

      {versions.length > 0 && (
        <details style={{ marginTop: 24 }}>
          <summary><b>🕘 Versiyalar tarixi ({versions.length})</b></summary>
          {versions.map((v) => (
            <div key={v.id} className="row" style={{ justifyContent: "space-between", marginTop: 6 }}>
              <span className="small">v{v.version} · {v.title} · {v.blocks_count} blok · {v.saved_by} · {fmtDate(v.created_at)}</span>
              {mine && <button className="btn" style={{ padding: "2px 10px" }} onClick={() => { if (window.confirm(`v${v.version} tiklansinmi? Hozirgi holat ham versiyaga yoziladi.`)) act({ action: "restore", version: v.version }, `v${v.version} tiklandi`); }}>↺ Tiklash</button>}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}

/** AKT izohli lug'atiga mos kelmaydigan atamalarni ko'rsatadi (saqlashni to'smaydi) */
function TermHints({ text }: { text: string }) {
  const issues = termIssues(text);
  if (!issues.length) return null;
  return (
    <div className="msg" style={{ margin: "0 0 12px", fontSize: ".85rem" }}>
      📖 <b>Atamalar:</b>{" "}
      {issues.map((x, i) => (
        <span key={x.found}>{i ? "; " : ""}&quot;{x.found}&quot; o&apos;rniga <b>&quot;{x.use}&quot;</b></span>
      ))}
      . Manba: AKT izohli lug&apos;ati — <a href="/lugat" target="_blank" rel="noreferrer">AKT atamalari</a>. Inglizcha nomni qavs ichida qoldirish mumkin: &quot;Jild (papka)&quot;.
    </div>
  );
}

type Pack = { id: string; title: string; emoji: string; summary: string; lessons: number; loaded: boolean; missing?: string[]; changed?: string[] };
function SeedPanel({ onLoaded }: { onLoaded: () => void }) {
  const [packs, setPacks] = useState<Pack[]>([]);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const load = useCallback(async () => {
    const r = await api<{ items: Pack[] }>("/api/admin/seed");
    if (r.ok) setPacks(r.data.items);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const upd = (p: Pack) => (p.missing?.length ?? 0) + (p.changed?.length ?? 0);
  if (!packs.some((p) => !p.loaded || upd(p) > 0)) return null;
  return (
    <div className="panel" style={{ marginBottom: 16 }}>
      <b>📦 Tayyor kontent to&apos;plamlari</b>
      <p className="small" style={{ margin: "4px 0 10px" }}>
        AI yordamida tayyorlangan darslar. Yuklangach yo&apos;nalish qoralama, darslar esa <b>tekshiruvda</b> bo&apos;ladi: har birini o&apos;qib chiqib,
        tuzatib, tasdiqlaganingizdan keyingina talabalarga ko&apos;rinadi.
      </p>
      {packs.map((p) => (
        <div key={p.id} className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
          <span>{p.emoji} <b>{p.title}</b> <span className="small">· {p.lessons} ta dars · {p.summary}</span></span>
          {p.loaded && upd(p) > 0 ? (
            <button className="btn pri" title={[...(p.missing ?? []).map((x) => "🆕 " + x), ...(p.changed ?? []).map((x) => "✏️ " + x)].join("\n")} disabled={!!busy} onClick={async () => {
              setBusy(p.id);
              setMsg(null);
              const r = await api("/api/admin/seed", { id: p.id }, "PUT");
              setBusy("");
              if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
              setMsg({ ok: true, t: `${p.title}: ${r.data.added} ta yangi dars qo'shildi, ${r.data.updated ?? 0} ta dars yangilandi (${(r.data.titles ?? []).join(", ")}) — "Tekshiruv navbati"da. Tasdiqlamaguningizcha talabalar eski nusxani ko'radi.` });
              load();
              onLoaded();
            }}>{busy === p.id ? "Yangilanmoqda…" : `🔄 Yangilash: ${p.missing?.length ? `${p.missing.length} ta yangi` : ""}${p.missing?.length && p.changed?.length ? ", " : ""}${p.changed?.length ? `${p.changed.length} ta yangilangan dars` : ""}`}</button>
          ) : p.loaded ? (
            <span className="pill good">yuklangan</span>
          ) : (
            <button className="btn" disabled={!!busy} onClick={async () => {
              setBusy(p.id);
              setMsg(null);
              const r = await api("/api/admin/seed", { id: p.id });
              setBusy("");
              if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
              setMsg({ ok: true, t: `${p.title}: ${r.data.lessons} ta dars yuklandi — "Tekshiruv navbati"da.` });
              load();
              onLoaded();
            }}>{busy === p.id ? "Yuklanmoqda…" : "📥 Yuklash"}</button>
          )}
        </div>
      ))}
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`}>{msg.t}</div>}
    </div>
  );
}
