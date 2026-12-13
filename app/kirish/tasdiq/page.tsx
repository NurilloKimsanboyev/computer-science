"use client";
// Botdagi «Saytga kirish» havolasi shu sahifani ochadi: kirish POST bilan yakunlanadi va foydalanuvchi joyiga qaytadi.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, homeOf, LOGIN_NEXT_KEY as NEXT_KEY, setMe, useMe } from "@/lib/progress/account";

export default function Page() {
  const me = useMe();
  const [state, setState] = useState<"wait" | "used" | "expired" | "err">("wait");
  const [err, setErr] = useState("");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const q = new URLSearchParams(window.location.search);
    const t = q.get("t") ?? "", c = q.get("c") ?? "";
    // havola tarixda qolmasin
    window.history.replaceState(null, "", "/kirish/tasdiq");
    const go = (href: string) => window.location.replace(href);
    let next: string | null = null;
    try { next = localStorage.getItem(NEXT_KEY); localStorage.removeItem(NEXT_KEY); localStorage.removeItem("ub-tg-pending"); } catch {}
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
    (async () => {
      const r = await api<{ status: string; student?: any; staff?: any; kind?: string }>("/api/auth/telegram/finish", { t, c });
      if (r.ok && r.data.status === "ok") {
        if (r.data.staff) return go("/dashboard");
        setMe(r.data.student);
        return go(safeNext ?? homeOf(r.data.student));
      }
      if (r.ok && r.data.status === "used") {
        // shu brauzerda allaqachon kirilgan bo'lishi mumkin (sayt sahifasi o'zi kirgan)
        const who = await api<{ student: any }>("/api/me");
        if (who.ok && who.data.student) { setMe(who.data.student); return go(safeNext ?? homeOf(who.data.student)); }
        if (r.data.kind === "staff") return go("/dashboard");
        return setState("used");
      }
      if (r.ok) return setState("expired");
      setErr(r.data.error ?? "Xatolik yuz berdi.");
      setState("err");
    })();
  }, []);

  return (
    <div className="wrap" style={{ maxWidth: 520, margin: "40px auto", textAlign: "center" }}>
      <div className="card" style={{ padding: 28 }}>
        {state === "wait" && <><div className="auth-spin" aria-hidden style={{ margin: "0 auto 12px" }} /><h1 style={{ fontSize: "1.3rem" }}>Kirilmoqda…</h1><p className="muted">Telegram tasdig&apos;i tekshirilmoqda.</p></>}
        {state === "used" && <><h1 style={{ fontSize: "1.3rem" }}>Bu havola allaqachon ishlatilgan</h1><p className="muted">Kirish boshqa oynada yakunlangan bo&apos;lishi mumkin. Agar tizimga kirmagan bo&apos;lsangiz, qaytadan kiring.</p><Link className="btn pri" href={me ? homeOf(me) : "/login"}>{me ? "Davom etish →" : "Qaytadan kirish"}</Link></>}
        {state === "expired" && <><h1 style={{ fontSize: "1.3rem" }}>⌛ Havola eskirgan</h1><p className="muted">Kirish havolasi 10 daqiqa amal qiladi. Saytda «Telegram orqali kirish» tugmasini qaytadan bosing.</p><Link className="btn pri" href="/login">Qaytadan kirish</Link></>}
        {state === "err" && <><h1 style={{ fontSize: "1.3rem" }}>Kirib bo&apos;lmadi</h1><p className="msg err">{err}</p><Link className="btn pri" href="/login">Qaytadan urinish</Link></>}
      </div>
    </div>
  );
}
