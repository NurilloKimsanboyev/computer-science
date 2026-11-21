"use client";
import { useState } from "react";
import { api } from "@/lib/account";

export default function AdminLogin({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="authbox">
      <h1>🛠️ Ustoz paneli</h1>
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const r = await api("/api/admin/login", { password: pw });
          setBusy(false);
          if (!r.ok) return setErr(r.data.error ?? "Xatolik");
          onDone();
        }}
      >
        <div className="field">
          <label>Parol</label>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus required />
        </div>
        {err && <div className="msg err">{err}</div>}
        <button className="btn pri" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>{busy ? "Kuting…" : "Kirish"}</button>
      </form>
    </div>
  );
}
