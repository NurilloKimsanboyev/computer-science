"use client";
import { useState } from "react";
import { api } from "@/lib/account";
import { fmtDate } from "@/lib/format";
import { formatPhone, G, Overview } from "@/lib/dashboardTypes";
import { packageById, packages } from "@/lib/packages";

export default function GroupsTab({ data, reload }: { data: Overview; reload: () => void }) {
  const [name, setName] = useState("");
  const [pkg, setPkg] = useState(packages[0].id);
  const [hours, setHours] = useState<24 | 36>(24);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | null>(data.groups.length === 1 ? data.groups[0].id : null);
  const [copied, setCopied] = useState("");

  const link = () => `${window.location.origin}/login?reg=1`;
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
        <select value={pkg} onChange={(e) => setPkg(e.target.value)}>
          {packages.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.title}</option>)}
        </select>
        <select value={hours} onChange={(e) => setHours(Number(e.target.value) === 36 ? 36 : 24)}>
          <option value={24}>24 soat (16 dars)</option>
          <option value={36}>36 soat (24 dars)</option>
        </select>
        <button className="btn pri">＋ Guruh yaratish</button>
      </form>
      <p className="small" style={{ marginTop: 0 }}>
        Har bir guruh bitta paket bo'yicha o'qiydi (<a href="/courses" target="_blank">o'quv rejalar ↗</a>). Bitta talabani bir nechta guruhga qo'shsangiz, u barcha paketlarini ko'radi.
        Faqat siz ro'yxatga qo'shgan telefon raqamlar ro'yxatdan o'ta oladi. Talaba o'z raqami va o'zi o'ylagan 6 xonali PIN bilan kiradi,
        guruhi avtomatik aniqlanadi. Boshqa odam (raqami ro'yxatda bo'lmasa) kira olmaydi.
      </p>
      {err && <div className="msg err">{err}</div>}

      {data.groups.map((g) => {
        const list = data.roster.filter((r) => r.group_id === g.id);
        const joined = list.filter((r) => data.students.some((s) => s.phone === r.phone)).length;
        const msg = `📚 ${g.name}${packageById(g.package) ? ` — ${packageById(g.package)!.title} (${g.hours === 36 ? 36 : 24} soat)` : ""}\nKurs platformasi:\n${link()}\n\n"Ro'yxatdan o'tish" → telefon raqamingiz → o'zingiz o'ylagan 6 xonali PIN.\nPIN ni hech kimga bermang.`;
        return (
          <div className="panel" key={g.id} style={{ marginBottom: 14 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div style={{ cursor: "pointer" }} onClick={() => setOpen(open === g.id ? null : g.id)}>
                <b style={{ fontSize: "1.05rem" }}>{open === g.id ? "▾" : "▸"} {g.name}</b>
                <div className="small">
                  {packageById(g.package) ? `${packageById(g.package)!.emoji} ${packageById(g.package)!.title} · ${g.hours === 36 ? 36 : 24} soat` : "⚠️ paket tanlanmagan"} ·{" "}
                  ro'yxatda {list.length} ta raqam · {joined} tasi ro'yxatdan o'tgan · yaratilgan {fmtDate(g.created_at)}</div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <button className="btn" style={{ padding: "4px 10px" }} onClick={() => copy(msg, g.id)}>{copied === g.id ? "✓ Nusxalandi" : "✉️ Telegram matni"}</button>
                <button className="btn" style={{ padding: "4px 10px", color: "var(--d)" }} onClick={async () => {
                  if (!window.confirm(`"${g.name}" guruhi va uning raqamlar ro'yxati o'chirilsinmi?`)) return;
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
                  <select value={g.package ?? ""} onChange={async (e) => { await api("/api/admin/groups", { id: g.id, package: e.target.value || null }, "PATCH"); reload(); }}>
                    <option value="">— tanlanmagan (hamma bo'limlar) —</option>
                    {packages.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.title}</option>)}
                  </select>
                  <select value={g.hours === 36 ? 36 : 24} onChange={async (e) => { await api("/api/admin/groups", { id: g.id, hours: Number(e.target.value) }, "PATCH"); reload(); }}>
                    <option value={24}>24 soat</option>
                    <option value={36}>36 soat</option>
                  </select>
                </div>
                <Roster g={g} data={data} reload={reload} />
              </>
            )}
          </div>
        );
      })}
      {data.groups.length === 0 && <p className="small" style={{ textAlign: "center", padding: 30 }}>Avval guruh yarating, keyin unga talabalar raqamlarini qo'shing.</p>}
    </div>
  );
}

function Roster({ g, data, reload }: { g: G; data: Overview; reload: () => void }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const list = data.roster.filter((r) => r.group_id === g.id);

  const add = async () => {
    setBusy(true);
    setMsg(null);
    const r = await api<{ added: number; same: number; bad: string[] }>("/api/admin/roster", { group_id: g.id, text });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, t: r.data.error ?? "Xatolik" });
    const d = r.data;
    const parts = [`${d.added} ta qo'shildi`];
    if (d.same) parts.push(`${d.same} tasi allaqachon bor edi`);
    setMsg({ ok: d.bad.length === 0, t: parts.join(", ") + (d.bad.length ? `. Tushunilmagan qatorlar: ${d.bad.slice(0, 5).join(" | ")}` : "") });
    setText(d.bad.join("\n"));
    reload();
  };

  return (
    <div style={{ marginTop: 14 }}>
      <div className="field">
        <label>Raqamlar qo'shish (har qatorda bitta talaba)</label>
        <textarea value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: 110, fontFamily: "ui-monospace, monospace", fontSize: ".88rem" }} placeholder={"Ali Valiyev 90 123 45 67\nDilnoza Karimova +998 93 765 43 21\n998971112233"} />
        <span className="hint">Excel yoki Telegramdan to'g'ridan-to'g'ri nusxalab qo'yishingiz mumkin. Ism ixtiyoriy. Raqam boshqa guruhda ham bo'lsa, talaba ikkala guruhda o'qiydi.</span>
      </div>
      <button className="btn pri" disabled={busy || !text.trim()} onClick={add}>{busy ? "…" : "＋ Ro'yxatga qo'shish"}</button>
      {msg && <div className={`msg ${msg.ok ? "good" : "err"}`} style={{ marginTop: 10 }}>{msg.t}</div>}

      {list.length > 0 && (
        <div className="tblwrap" style={{ marginTop: 12 }}>
          <table className="tbl">
            <thead><tr><th>#</th><th>Ism</th><th>Telefon</th><th>Holat</th><th></th></tr></thead>
            <tbody>
              {list.map((r, i) => {
                const s = data.students.find((x) => x.phone === r.phone);
                return (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>{s?.name ?? (r.name || <span className="small">—</span>)}</td>
                    <td>{formatPhone(r.phone)}</td>
                    <td>{s ? <span className="pill good">ro'yxatdan o'tgan</span> : <span className="pill warn">hali kirmagan</span>}</td>
                    <td>
                      <button className="btn" style={{ padding: "2px 8px" }} title="Ro'yxatdan olib tashlash" onClick={async () => {
                        if (!window.confirm(`${formatPhone(r.phone)} ro'yxatdan olib tashlansinmi?${s ? " (Talaba bu guruhning darslari va topshiriqlarini ko'rmay qoladi, hisobi o'chmaydi.)" : ""}`)) return;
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
