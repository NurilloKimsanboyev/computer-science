"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, homeOf, setMe, useMe } from "@/lib/account";

export default function LoginPage() {
  const router = useRouter();
  const me = useMe();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [kind, setKind] = useState<"self" | "group">("group");
  const [selfOn, setSelfOn] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Ustoz yuborgan havola (?reg=1) ro.yxatdan o.tish oynasini ochadi
    const q = new URLSearchParams(window.location.search);
    if (q.get("reg") || q.get("code")) setTab("register");
    api<{ self_enabled?: boolean }>("/api/settings").then((r) => setSelfOn(r.ok && r.data.self_enabled === true));
  }, []);

  useEffect(() => {
    if (me) router.replace(homeOf(me));
  }, [me, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await api(tab === "login" ? "/api/auth/login" : "/api/auth/register", tab === "login" ? { phone, pin } : kind === "self" && selfOn ? { plan: "self", name, phone, pin } : { name, phone, pin });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik yuz berdi.");
    setMe(r.data.student);
    router.replace(homeOf(r.data.student));
  };

  return (
    <div className="authbox">
      <h1>🔑 Kirish</h1>
      <p style={{ color: "var(--muted)" }}>Mustaqil o'qish yoki guruh darslari uchun tizimga kiring.</p>
      <div className="tabs">
        <button className={`tab${tab === "login" ? " on" : ""}`} onClick={() => { setTab("login"); setErr(""); }}>Kirish</button>
        <button className={`tab${tab === "register" ? " on" : ""}`} onClick={() => { setTab("register"); setErr(""); }}>Ro'yxatdan o'tish</button>
      </div>
      <form className="panel" onSubmit={submit}>
        {tab === "register" && selfOn && (
          <>
            <div className="field">
              <label>Qanday o'qiysiz?</label>
              <div className="row" style={{ gap: 8 }}>
                <button type="button" className={`btn${kind === "self" ? " pri" : ""}`} onClick={() => setKind("self")}>🎓 Mustaqil o'qish</button>
                <button type="button" className={`btn${kind === "group" ? " pri" : ""}`} onClick={() => setKind("group")}>👥 Guruh talabasiman</button>
              </div>
              <span className="hint">
                {kind === "self"
                  ? "Darslarni o'zingiz, AI ustoz yordamida o'rganasiz. Har bo'limning 1-darsi bepul, qolganlari obuna bilan ochiladi."
                  : "Ustozingiz bergan guruh kodi bilan kiring. Darslarni ustoz o'tgan sari ochib boradi."}
              </span>
            </div>
          </>
        )}
        {tab === "register" && (kind === "group" || !selfOn) && (
          <div className="msg" style={{ marginTop: 0 }}>Ro'yxatdan faqat ustoz ro'yxatga qo'shgan telefon raqam bilan o'tish mumkin.</div>
        )}
        {tab === "register" && (
          <>
            <div className="field">
              <label>Ism va familiya{kind === "group" || !selfOn ? " (ixtiyoriy)" : ""}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Valiyev" autoComplete="name" required={kind === "self" && selfOn} />
              <span className="hint">{kind === "self" && selfOn ? "Haqiqiy ismingizni yozing." : "Ustoz ro'yxatida ismingiz bo'lsa, o'sha ism ishlatiladi."}</span>
            </div>
          </>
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
