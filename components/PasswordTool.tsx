"use client";
import { useState } from "react";

const COMMON = ["123456", "12345678", "123456789", "password", "qwerty", "qwerty123", "111111", "000000", "admin", "parol", "parol123", "iloveyou", "uzbekistan", "abc123", "1q2w3e4r"];

function fmt(sec: number): string {
  if (sec < 1) return "bir zumda";
  if (sec < 60) return `${Math.round(sec)} soniyada`;
  if (sec < 3600) return `${Math.round(sec / 60)} daqiqada`;
  if (sec < 86400) return `${Math.round(sec / 3600)} soatda`;
  if (sec < 86400 * 365) return `${Math.round(sec / 86400)} kunda`;
  const y = sec / (86400 * 365);
  if (y < 1e3) return `${Math.round(y)} yilda`;
  if (y < 1e6) return `${Math.round(y / 1e3)} ming yilda`;
  if (y < 1e9) return `${Math.round(y / 1e6)} million yilda`;
  if (y < 1e12) return `${Math.round(y / 1e9)} milliard yilda`;
  return "koinot yoshidan ham uzoq vaqtda";
}

export default function PasswordTool() {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(true);

  const checks = [
    { ok: pw.length >= 12, t: "Kamida 12 belgi" },
    { ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw), t: "Katta va kichik harflar" },
    { ok: /\d/.test(pw), t: "Raqamlar" },
    { ok: /[^A-Za-z0-9]/.test(pw), t: "Maxsus belgilar (!@#$…)" },
  ];

  const pool = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 33 : 0);
  const common = COMMON.includes(pw.toLowerCase());
  const entropy = pw ? pw.length * Math.log2(Math.max(pool, 2)) : 0;
  const seconds = common ? 0 : Math.pow(2, entropy) / 2 / 1e10;
  const level = !pw ? 0 : common || entropy < 40 ? 1 : entropy < 60 ? 2 : entropy < 80 ? 3 : 4;
  const names = ["", "Juda zaif", "Zaif", "O'rtacha", "Kuchli"];
  const colors = ["var(--line)", "var(--d)", "var(--c)", "var(--b)", "var(--a)"];

  return (
    <div className="panel" style={{ marginTop: 16 }}>
      <h3>🧪 Parol kuchini tekshirish (faqat namuna uchun)</h3>
      <div className="row" style={{ marginBottom: 12 }}>
        <input className="input" style={{ flex: 1 }} type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Namuna parol yozing…" autoComplete="off" />
        <button className="btn" onClick={() => setShow((s) => !s)}>{show ? "🙈 Yashirish" : "👁 Ko'rsatish"}</button>
      </div>
      <div className="meter">
        {[1, 2, 3, 4].map((n) => (
          <i key={n} style={{ background: n <= level ? colors[level] : undefined }} />
        ))}
      </div>
      <p style={{ marginTop: 8 }}>
        <b style={{ color: colors[level] }}>{names[level] || "Parol kiriting"}</b>
        {pw && (
          <span style={{ color: "var(--muted)" }}>
            {" "}
            · taxminan {common ? "bir zumda (juda mashhur parol)" : fmt(seconds)} topiladi
          </span>
        )}
      </p>
      <div className="specs">
        {checks.map((c) => (
          <div className="spec" key={c.t} style={{ opacity: c.ok ? 1 : 0.6 }}>
            {c.ok ? "✅" : "⬜"} {c.t}
          </div>
        ))}
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".82rem", marginTop: 10 }}>
        Hisob-kitob taxminiy (soniyasiga 10 milliard urinish). Matn brauzeringizdan tashqariga chiqmaydi.
      </p>
    </div>
  );
}
