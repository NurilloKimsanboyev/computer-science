"use client";
import { LogoTile } from "@/components/Logo";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, homeOf, setMe, useMe } from "@/lib/account";
import TelegramLogin from "@/components/auth/TelegramLogin";
import { BRAND } from "@/lib/brand";

const PERKS = [
  { i: "📈", t: "Progress saqlanadi", d: "Telefonda boshlab, kompyuterda davom ettirasiz." },
  { i: "🏆", t: "Reyting va o'yinlar", d: "Typing o'yinlarida boshqalar bilan bellashasiz." },
  { i: "🤖", t: "AI ustoz", d: "Tushunmagan joyingizni istalgan vaqtda so'rang." },
  { i: "⭐", t: "Maxsus kurslar", d: "Chuqurroq o'rganmoqchi bo'lsangiz, obuna bilan ochiladi." },
];

export default function LoginPage() {
  const router = useRouter();
  const me = useMe();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  // ?next=/dars — kirgandan keyin o'sha sahifaga qaytish (faqat sayt ichidagi manzil)
  const [next, setNext] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const goHome = (s: any) => router.replace(next ?? homeOf(s));

  useEffect(() => {
    // ?reg=1 havolasi ro'yxatdan o'tish oynasini ochadi
    const q = new URLSearchParams(window.location.search);
    if (q.get("reg") || q.get("code")) setTab("register");
    const n = q.get("next");
    if (n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\")) setNext(n);
    setWhy(q.get("why"));
  }, []);

  useEffect(() => {
    if (me) goHome(me);
  }, [me, router, next]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await api(tab === "login" ? "/api/auth/login" : "/api/auth/register", tab === "login" ? { phone, pin } : { name, phone, pin });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik yuz berdi.");
    setMe(r.data.student);
    goHome(r.data.student);
  };
  const sw = (t: "login" | "register") => { setTab(t); setErr(""); };

  return (
    <div className="auth2">
      <aside className="auth-hero" aria-hidden={false}>
        <div className="auth-hero-in">
          <Link href="/" className="auth-brand"><LogoTile size={36} /> {BRAND.name}</Link>
          <h2>To&apos;xtagan joyingizdan <span>davom eting.</span></h2>
          <p>Hisobingiz bo&apos;lsa, har bir dars, test va o&apos;yindagi natijangiz saqlanib boradi.</p>
          <ul className="auth-perks">
            {PERKS.map((p) => (
              <li key={p.t}>
                <span className="auth-perk-i">{p.i}</span>
                <span><b>{p.t}</b><small>{p.d}</small></span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="auth-card">
        <h1>{tab === "login" ? "Xush kelibsiz 👋" : "Hisob yaratish ✨"}</h1>
        <p className="auth-sub">{tab === "login" ? "Kiring, darslaringiz sizni kutyapti." : "Bepul, bir daqiqalik ish."}</p>
        {why === "guest" && (
          <div className="auth-gate" role="status">
            <b>🔐 Davom etish uchun tizimga kiring</b>
            <span>Har bir kursning dastlabki darslari ochiq. Keyingi darslar, mashqlar va natijalaringizni saqlash uchun hisob kerak — ro&apos;yxatdan o&apos;tish bepul. Kirganingizdan keyin shu darsga qaytasiz.</span>
          </div>
        )}

        <TelegramLogin
          onDone={(s) => {
            setMe(s as any);
            goHome(s);
          }}
        />

        <div className="auth-seg" role="tablist" aria-label="Kirish usuli">
          <span className="auth-seg-ind" style={{ transform: tab === "login" ? "translateX(0)" : "translateX(100%)" }} aria-hidden />
          <button type="button" role="tab" aria-selected={tab === "login"} className={tab === "login" ? "on" : ""} onClick={() => sw("login")}>Kirish</button>
          <button type="button" role="tab" aria-selected={tab === "register"} className={tab === "register" ? "on" : ""} onClick={() => sw("register")}>Ro&apos;yxatdan o&apos;tish</button>
        </div>

        <form className="auth-form" onSubmit={submit} key={tab}>
          {tab === "register" && (
            <label className="af">
              <span className="af-l">Ism va familiya</span>
              <span className="af-box">
                <span className="af-i" aria-hidden>👤</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Valiyev" autoComplete="name" required />
              </span>
            </label>
          )}
          <label className="af">
            <span className="af-l">Telefon raqam</span>
            <span className="af-box">
              <span className="af-pre">+998</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="90 123 45 67" inputMode="tel" autoComplete="tel" required />
            </span>
          </label>
          <label className="af">
            <span className="af-l">{tab === "register" ? "PIN o'ylab toping (6 ta raqam)" : "PIN kod"}</span>
            <span className="af-box">
              <span className="af-i" aria-hidden>🔒</span>
              <input className="af-pin" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} type={show ? "text" : "password"} inputMode="numeric" placeholder="••••••" autoComplete={tab === "login" ? "current-password" : "new-password"} required />
              <button type="button" className="af-eye" onClick={() => setShow((x) => !x)} aria-label={show ? "PIN ni yashirish" : "PIN ni ko'rsatish"}>{show ? "🙈" : "👁️"}</button>
            </span>
            <span className="af-dots" aria-hidden>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < pin.length ? "on" : ""} />)}</span>
            {tab === "register" && <span className="af-hint">123456 yoki 111111 kabi oddiy PIN qabul qilinmaydi. PIN ni hech kimga bermang — unutsangiz, administrator yangisini beradi.</span>}
          </label>
          {err && <div className="msg err">{err}</div>}
          <button className="auth-submit" disabled={busy}>
            {busy ? <span className="auth-spin" aria-hidden /> : null}
            {busy ? "Kuting…" : tab === "login" ? "Kirish" : "Ro'yxatdan o'tish"} {!busy && <span aria-hidden>→</span>}
          </button>
        </form>

        <p className="auth-foot">
          {tab === "login" ? <>Hisobingiz yo&apos;qmi? <button type="button" onClick={() => sw("register")}>Ro&apos;yxatdan o&apos;ting</button></> : <>Hisobingiz bormi? <button type="button" onClick={() => sw("login")}>Kirish</button></>}
          <br />
          <Link href="/yonalish">Ochiq darslarni ko&apos;rish →</Link>
        </p>
      </section>
    </div>
  );
}
