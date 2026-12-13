"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";
import { unlockSections as staticSections } from "@/lib/content/catalog/unlockCatalog";
import type { G, Overview } from "@/lib/dashboard/types";
import { packageById, planOf } from "@/lib/content/lessons/packages";
import { SelectField } from "@/components/ui/select-field";

const ALL = "__all__";

export default function LessonsTab({ data, reload }: { data: Overview; reload: () => void }) {
  const [sel, setSel] = useState<string>(data.groups[0]?.id ?? "");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [allTopics, setAllTopics] = useState(false);
  // Tez javob uchun: serverdan yangilanguncha o'zgarishni darhol ko'rsatamiz
  const [local, setLocal] = useState<G[]>(data.groups);
  useEffect(() => setLocal(data.groups), [data.groups]);

  if (data.groups.length === 0) return <p className="small">Avval "Guruhlar" bo'limida guruh yarating.</p>;

  const targets = sel === ALL ? local : local.filter((g) => g.id === sel);
  const openIn = (k: string) => targets.filter((g) => g.unlocks && k in g.unlocks);
  const isOpen = (k: string) => targets.length > 0 && openIn(k).length === targets.length;

  const set = async (keys: string[], open: boolean, label: string) => {
    setErr("");
    setBusy(label);
    const r = await api<{ groups: G[] }>("/api/admin/unlocks", { group_ids: targets.map((g) => g.id), keys, open });
    setBusy("");
    if (!r.ok) return setErr(r.data.error ?? "Saqlab bo'lmadi");
    const upd = new Map(r.data.groups.map((g) => [g.id, g]));
    setLocal((cur) => cur.map((g) => upd.get(g.id) ?? g));
    reload();
  };

  // Kodda yozilgan bo'limlar + dashboardda yaratilgan (guruhlarga ochiladigan) yo'nalishlar
  const unlockSections = [...staticSections, ...(data.track_sections ?? [])];
  const one = sel !== ALL ? targets[0] : undefined;
  const pkg = packageById(one?.package);
  const plan = one ? planOf(one.package, one.hours) : [];
  const inPkg = new Set(plan.flatMap((s) => s.lessons));
  const title = (k: string) => unlockSections.flatMap((s) => s.lessons).find((l) => l.href === k)?.title ?? k;
  // Dashboardda yaratilgan yo'nalishlar paketga bog'liq emas — doim ko'rinadi
  const customIds = new Set((data.track_sections ?? []).map((t) => t.id));
  const sections =
    pkg && !allTopics
      ? unlockSections.map((s) => (customIds.has(s.id) ? s : { ...s, lessons: s.lessons.filter((l) => inPkg.has(l.href)) })).filter((s) => s.lessons.length)
      : unlockSections;
  const total = sections.reduce((n, s) => n + s.lessons.length, 0);
  const openCount = sections.flatMap((s) => s.lessons).filter((l) => isOpen(l.href)).length;

  return (
    <div>
      <div className="tbar">
        <SelectField value={sel} onChange={(e) => setSel(e.target.value)}>
          {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          <option value={ALL}>Hamma guruhlar birdaniga</option>
        </SelectField>
        <span className="small">{sel === ALL ? "Hamma guruhlarda ochiq" : "Ochiq"}: <b>{openCount}</b> / {total} dars</span>
      </div>
      <p className="small" style={{ margin: "0 0 14px" }}>
        Darsni o'tib bo'lgach shu yerda <b>🔓 Ochish</b> ni bosing: talabalar uni darhol menyuda ko'radi va mustahkamlay oladi.
        Adashib ochib yuborsangiz <b>🔒 Yopish</b> ni bosing — dars yana yopiladi. Yopiq dars sahifasi serverdan umuman yuborilmaydi.
        Siz (ustoz) hamma darslarni ochiq ko'rasiz.
      </p>
      {err && <div className="msg err">{err}</div>}

      {pkg && one && (
        <div style={{ marginBottom: 22 }}>
          <h3 style={{ marginBottom: 4 }}>📅 {pkg.emoji} {pkg.title} — {one.hours === 36 ? 36 : 24} soat, {plan.length} ta mashg'ulot</h3>
          <p className="small" style={{ marginTop: 0 }}>Darsni o'tgach shu mashg'ulotni oching — unga bog'langan barcha mavzular talabalarga ochiladi. Adashib ochsangiz "Yopish".</p>
          {plan.map((ses, i) => {
            const n = ses.lessons.filter(isOpen).length;
            const all = ses.lessons.length > 0 && n === ses.lessons.length;
            const id = `ses-${i}`;
            return (
              <div className="lk-row" key={i} style={{ alignItems: "flex-start" }}>
                <span className="t">
                  <b>{all ? "🔓" : n ? "◐" : "🔒"} {i + 1}-dars.</b> {ses.title}
                  <div className="small">
                    {ses.lessons.length ? ses.lessons.map(title).join(" · ") : "Saytda mavzu yo'q (himoya / nazorat)"}
                    {ses.note ? ` — ${ses.note}` : ""}
                  </div>
                </span>
                {ses.lessons.length > 0 && (
                  <button className={`btn lk-btn${all ? " open" : ""}`} disabled={!!busy} onClick={() => {
                    if (all) {
                      // Boshqa ochiq mashg'ulotlarda ham ishlatiladigan mavzular yopilmaydi
                      const keep = new Set(plan.filter((x, j) => j !== i && x.lessons.length && x.lessons.every(isOpen)).flatMap((x) => x.lessons));
                      const keys = ses.lessons.filter((k) => !keep.has(k));
                      if (keys.length) set(keys, false, id);
                    } else set(ses.lessons, true, id);
                  }}>
                    {busy === id ? "…" : all ? "🔒 Yopish" : "🔓 Ochish"}
                  </button>
                )}
              </div>
            );
          })}
          <label className="row" style={{ gap: 6, cursor: "pointer", marginTop: 14 }}>
            <input type="checkbox" checked={allTopics} onChange={(e) => setAllTopics(e.target.checked)} /> Paketdan tashqari mavzularni ham ko'rsatish
          </label>
          <h3 style={{ marginBottom: 6 }}>Mavzular bo'yicha</h3>
        </div>
      )}

      {sections.map((s) => {
        const keys = s.lessons.map((l) => l.href);
        const n = keys.filter(isOpen).length;
        const many = s.lessons.length > 1;
        const expanded = shown[s.id] ?? (s.lessons.length <= 12);
        return (
          <div className="lk-sec" key={s.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b style={{ cursor: many ? "pointer" : undefined }} onClick={() => many && setShown((x) => ({ ...x, [s.id]: !expanded }))}>
                {s.emoji} {s.label} <span className="small">({n} / {s.lessons.length} ochiq){many ? (expanded ? " ▾" : " ▸") : ""}</span>
              </b>
              {many && (
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn lk-btn" disabled={!!busy || n === keys.length} onClick={() => set(keys, true, s.id)}>🔓 Hammasini ochish</button>
                  <button className="btn lk-btn" disabled={!!busy || n === 0 && keys.every((k) => openIn(k).length === 0)} onClick={() => {
                    if (window.confirm(`"${s.label}" bo'limidagi barcha darslar yopilsinmi?`)) set(keys, false, s.id);
                  }}>🔒 Hammasini yopish</button>
                </div>
              )}
            </div>
            {expanded && (
              <div style={{ marginTop: 8 }}>
                {s.lessons.map((l) => {
                  const o = isOpen(l.href);
                  const partial = !o && openIn(l.href).length > 0;
                  const when = sel !== ALL ? targets[0]?.unlocks?.[l.href] : undefined;
                  return (
                    <div className="lk-row" key={l.href}>
                      <span className="t">
                        {o ? "🔓" : "🔒"} {l.title}
                        {when && <span className="small"> · ochilgan: {fmtDate(when)}</span>}
                        {partial && <span className="small"> · {openIn(l.href).length}/{targets.length} guruhda ochiq</span>}
                      </span>
                      <a className="small" href={l.href} target="_blank" rel="noreferrer">ko'rish ↗</a>
                      <button className={`btn lk-btn${o ? " open" : ""}`} disabled={!!busy} onClick={() => set([l.href], !o, l.href)}>
                        {busy === l.href ? "…" : o ? "🔒 Yopish" : "🔓 Ochish"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
