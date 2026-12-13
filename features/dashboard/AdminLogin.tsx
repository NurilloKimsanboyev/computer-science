"use client";
import { useState } from "react";
import { api } from "@/lib/progress/account";
import TelegramLogin from "@/features/auth/TelegramLogin";

export default function AdminLogin({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"teacher" | "owner">("teacher");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="authbox">
      <h1>🛠️ Ustoz paneli</h1>
      <div className="tabs">
        <button className={`tab${mode === "teacher" ? " on" : ""}`} onClick={() => { setMode("teacher"); setErr(""); }}>👩‍🏫 O&apos;qituvchi</button>
        <button className={`tab${mode === "owner" ? " on" : ""}`} onClick={() => { setMode("owner"); setErr(""); }}>🔑 Administrator</button>
      </div>
      {mode === "teacher" ? (
        <div className="panel">
          <p className="small" style={{ marginTop: 0 }}>O&apos;qituvchilar faqat Telegram orqali kiradi. Birinchi marta kirishdan oldin administrator bergan bog&apos;lash havolasini oching.</p>
          <TelegramLogin staff onDone={() => onDone()} />
        </div>
      ) : (
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setErr("");
            const r = await api("/api/admin/login", { password: pw });
            setBusy(false);
            setPw("");
            if (!r.ok) return setErr(r.data.error ?? "Xatolik");
            onDone();
          }}
        >
          <div className="field">
            <label>Administrator paroli</label>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" required />
          </div>
          {err && <div className="msg err">{err}</div>}
          <button className="btn pri" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>{busy ? "Kuting…" : "Kirish"}</button>
        </form>
      )}
    </div>
  );
}
