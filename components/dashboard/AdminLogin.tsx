"use client";
import { useState } from "react";
import { api } from "@/lib/account";

export default function AdminLogin({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"teacher" | "owner">("teacher");
  const [phone, setPhone] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="authbox">
      <h1>🛠️ Ustoz paneli</h1>
      <div className="tabs">
        <button className={`tab${mode === "teacher" ? " on" : ""}`} onClick={() => { setMode("teacher"); setErr(""); }}>👩‍🏫 O'qituvchi</button>
        <button className={`tab${mode === "owner" ? " on" : ""}`} onClick={() => { setMode("owner"); setErr(""); }}>🔑 Administrator</button>
      </div>
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const r = await api("/api/admin/login", mode === "teacher" ? { phone, password: pw } : { password: pw });
          setBusy(false);
          if (!r.ok) return setErr(r.data.error ?? "Xatolik");
          onDone();
        }}
      >
        {mode === "teacher" && (
          <div className="field">
            <label>Telefon raqam</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="90 123 45 67" inputMode="tel" autoFocus required />
          </div>
        )}
        <div className="field">
          <label>Parol</label>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus={mode === "owner"} required />
          {mode === "teacher" && <span className="hint">Parolni administrator beradi.</span>}
        </div>
        {err && <div className="msg err">{err}</div>}
        <button className="btn pri" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>{busy ? "Kuting…" : "Kirish"}</button>
      </form>
    </div>
  );
}
