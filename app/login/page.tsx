"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, homeOf, setMe, useMe } from "@/lib/account";
import TelegramLogin from "@/components/auth/TelegramLogin";

export default function LoginPage() {
  const router = useRouter();
  const me = useMe();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // ?reg=1 havolasi ro'yxatdan o'tish oynasini ochadi
    const q = new URLSearchParams(window.location.search);
    if (q.get("reg") || q.get("code")) setTab("register");
  }, []);

  useEffect(() => {
    if (me) router.replace(homeOf(me));
  }, [me, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await api(tab === "login" ? "/api/auth/login" : "/api/auth/register", tab === "login" ? { phone, pin } : { name, phone, pin });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik yuz berdi.");
    setMe(r.data.student);
    router.replace(homeOf(r.data.student));
  };

  return (
    <div className="authbox">
      <h1>🔑 Kirish</h1>
      <p style={{ color: "var(--muted)" }}>Progressingizni saqlash va obuna kurslari uchun hisobingizga kiring.</p>
      <TelegramLogin
        onDone={(s) => {
          setMe(s as any);
          router.replace(homeOf(s as any));
        }}
      />
      <div className="tabs">
        <button className={`tab${tab === "login" ? " on" : ""}`} onClick={() => { setTab("login"); setErr(""); }}>Kirish</button>
        <button className={`tab${tab === "register" ? " on" : ""}`} onClick={() => { setTab("register"); setErr(""); }}>Ro'yxatdan o'tish</button>
      </div>
      <form className="panel" onSubmit={submit}>
        {tab === "register" && (
          <div className="field">
            <label>Ism va familiya</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Valiyev" autoComplete="name" required />
            <span className="hint">Ro'yxatdan o'tish bepul. Bepul darslarni ro'yxatdan o'tmasdan ham o'qish mumkin; hisob progressingizni saqlash va obuna uchun kerak.</span>
          </div>
        )}
        <div className="field">
          <label>Telefon raqam</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="90 123 45 67" inputMode="tel" autoComplete="tel" required />
        </div>
        <div className="field">
          <label>{tab === "register" ? "PIN o'ylab toping (6 ta raqam)" : "PIN"}</label>
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} type="password" inputMode="numeric" placeholder="••••••" autoComplete={tab === "login" ? "current-password" : "new-password"} required />
          {tab === "register" && <span className="hint">123456 yoki 111111 kabi oddiy PIN qabul qilinmaydi. PIN ni hech kimga bermang. Unutsangiz, administratorga yozing, yangisini beradi.</span>}
        </div>
        {err && <div className="msg err">{err}</div>}
        <button className="btn pri" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>
          {busy ? "Kuting…" : tab === "login" ? "Kirish" : "Ro'yxatdan o'tish"}
        </button>
      </form>
    </div>
  );
}
