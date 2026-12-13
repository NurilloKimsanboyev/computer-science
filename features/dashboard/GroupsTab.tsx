"use client";
import { useState } from "react";
import { api } from "@/lib/progress/account";
import { fmtDate } from "@/lib/utils/format";
import { tgHandle, G, Overview } from "@/lib/dashboard/types";
import { packageById, packages } from "@/lib/content/lessons/packages";
import { SelectField } from "@/components/ui/select-field";

export default function GroupsTab({ data, reload }: { data: Overview; reload: () => void }) {
  const [name, setName] = useState("");
  const [pkg, setPkg] = useState(packages[0].id);
  const [hours, setHours] = useState<24 | 36>(24);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | null>(data.groups.length === 1 ? data.groups[0].id : null);
  const [copied, setCopied] = useState("");

  const link = () => `${window.location.origin}/login`;
  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  };

  return (
    <div>
      <form
        className="tbar"
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          const r = await api("/api/admin/groups", { name, package: pkg, hours });
          if (!r.ok) return setErr(r.data.error ?? "Xatolik");
          setName("");
          setOpen(r.data.group?.id ?? null);
          reload();
        }}
      >
        <input placeholder="Yangi guruh nomi (masalan: Savodxonlik-1, 19:00)" value={name} onChange={(e) => setName(e.target.value)} style={{ minWidth: 260 }} required />
        <SelectField value={pkg} onChange={(e) => setPkg(e.target.value)}>
          {packages.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.title}</option>)}
        </SelectField>
        <SelectField value={hours} onChange={(e) => setHours(Number(e.target.value) === 36 ? 36 : 24)}>
          <option value={24}>24 soat (16 dars)</option>
          <option value={36}>36 soat (24 dars)</option>
        </SelectField>
        <button className="btn pri">＋ Guruh yaratish</button>
      </form>
      <p className="small" style={{ marginTop: 0 }}>
        Har bir guruh bitta paket bo'yicha o'qiydi (<a href="/courses" target="_blank">o'quv rejalar ↗</a>). Bitta talabani bir nechta guruhga qo'shsangiz, u barcha paketlarini ko'radi.
        O'quvchi avval saytga Telegram orqali kiradi (telefon raqami so'ralmaydi va saqlanmaydi), keyin siz uni guruh ichida ism bo'yicha topib qo'shasiz.
      </p>
      {err && <div className="msg err">{err}</div>}

      {data.groups.map((g) => {
        const list = data.roster.filter((r) => r.group_id === g.id);
        const msg = `📚 ${g.name}${packageById(g.package) ? ` — ${packageById(g.package)!.title} (${g.hours === 36 ? 36 : 24} soat)` : ""}\nKurs platformasi:\n${link()}\n\n«Telegram orqali kirish» tugmasini bosing — bir bosishda kirasiz. Kirganingizdan keyin ustozingizga xabar bering, u sizni guruhga qo'shadi.`;
        return (
          <div className="panel" key={g.id} style={{ marginBottom: 14 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div style={{ cursor: "pointer" }} onClick={() => setOpen(open === g.id ? null : g.id)}>
                <b style={{ fontSize: "1.05rem" }}>{open === g.id ? "▾" : "▸"} {g.name}</b>
                <div className="small">
                  {packageById(g.package) ? `${packageById(g.package)!.emoji} ${packageById(g.package)!.title} · ${g.hours === 36 ? 36 : 24} soat` : "⚠️ paket tanlanmagan"} ·{" "}
                  guruhda {list.length} ta o'quvchi · yaratilgan {fmtDate(g.created_at)}</div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <button className="btn" style={{ padding: "4px 10px" }} onClick={() => copy(msg, g.id)}>{copied === g.id ? "✓ Nusxalandi" : "✉️ Telegram matni"}</button>
                <button className="btn" style={{ padding: "4px 10px", color: "var(--d)" }} onClick={async () => {
                  if (!window.confirm(`"${g.name}" guruhi o'chirilsinmi?`)) return;
                  const r = await api(`/api/admin/groups?id=${g.id}`, undefined, "DELETE");
                  if (!r.ok) setErr(r.data.error ?? "Xatolik");
                  else reload();
                }}>🗑️</button>
              </div>
            </div>
            {open === g.id && (
              <>
                <div className="row" style={{ gap: 8, marginTop: 12 }}>
                  <span className="small">Paket:</span>
                  <SelectField value={g.package ?? ""} onChange={async (e) => { await api("/api/admin/groups", { id: g.id, package: e.target.value || null }, "PATCH"); reload(); }}>
                    <option value="">— tanlanmagan (hamma bo'limlar) —</option>
                    {packages.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.title}</option>)}
                  </SelectField>
                  <SelectField value={g.hours === 36 ? 36 : 24} onChange={async (e) => { await api("/api/admin/groups", { id: g.id, hours: Number(e.target.value) }, "PATCH"); reload(); }}>
                    <option value={24}>24 soat</option>
                    <option value={36}>36 soat</option>
                  </SelectField>
                </div>
                <Roster g={g} data={data} reload={reload} />
              </>
            )}
          </div>
        );
      })}
      {data.groups.length === 0 && <p className="small" style={{ textAlign: "center", padding: 30 }}>Avval guruh yarating, keyin unga o'quvchilarni qo'shing.</p>}
    </div>
  );
}

function Roster({ g, data, reload }: { g: G; data: Overview; reload: () => void }) {
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState("");
  const list = data.roster.filter((r) => r.group_id === g.id);
  const inGroup = new Set(list.map((r) => r.student_id));
  // Qidiruv: Telegram orqali kirgan, hali shu guruhda bo'lmagan o'quvchilar (ism yoki @username bo'yicha)
  const needle = q.trim().toLowerCase().replace(/^@/, "");
  const found = needle.length < 2 ? [] : data.students
    .filter((s) => s.telegram && !inGroup.has(s.id))
    .filter((s) => s.name.toLowerCase().includes(needle) || (s.tg_username ?? "").toLowerCase().includes(needle))
    .slice(0, 8);

  const add = async (id: string, name: string) => {
    setBusy(id);
    setMsg(null);
    const r = await api<{ added: number; same: number }>("/api/admin/roster", { group_id: g.id, student_ids: [id] });
    setBusy("");
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    setMsg({ ok: true, t: r.data.added ? `${name} guruhga qo'shildi.` : `${name} allaqachon shu guruhda.` });
    setQ("");
    reload();
  };

  return (
    <div style={{ marginTop: 14 }}>
      <div className="field">
        <label>O&apos;quvchi qo&apos;shish</label>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism yoki @telegram bo'yicha qidiring…" />
        <span className="hint">Ro&apos;yxatda faqat saytga Telegram orqali kirgan o&apos;quvchilar chiqadi. Topilmasa — o&apos;quvchidan avval saytga kirishini so&apos;rang.</span>
      </div>
      {needle.length >= 2 && (
        <div className="tblwrap">
          <table className="tbl">
            <tbody>
              {found.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.name}</b><div className="small">{tgHandle(s)} · ro&apos;yxatdan o&apos;tgan: {fmtDate(s.created_at)}</div></td>
                  <td style={{ textAlign: "right" }}><button className="btn pri" disabled={!!busy} onClick={() => add(s.id, s.name)}>{busy === s.id ? "…" : "＋ Qo'shish"}</button></td>
                </tr>
              ))}
              {found.length === 0 && <tr><td className="small">Mos o&apos;quvchi topilmadi.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`} style={{ marginTop: 10 }}>{msg.t}</div>}

      {list.length > 0 && (
        <div className="tblwrap" style={{ marginTop: 12 }}>
          <table className="tbl">
            <thead><tr><th>#</th><th>Ism</th><th>Telegram</th><th></th></tr></thead>
            <tbody>
              {list.map((r, i) => {
                const s = data.students.find((x) => x.id === r.student_id);
                return (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>{s?.name ?? (r.name || <span className="small">—</span>)}</td>
                    <td>{s ? tgHandle(s) : "—"}</td>
                    <td>
                      <button className="btn" style={{ padding: "2px 8px" }} title="Guruhdan olib tashlash" onClick={async () => {
                        if (!window.confirm(`${s?.name ?? r.name} guruhdan olib tashlansinmi? (Bu guruhning darslari va topshiriqlarini ko'rmay qoladi, hisobi o'chmaydi.)`)) return;
                        await api(`/api/admin/roster?id=${r.id}`, undefined, "DELETE");
                        reload();
                      }}>✕</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
