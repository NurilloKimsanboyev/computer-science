"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/progress/account";

type Student = Record<string, unknown>;
type State = "idle" | "start" | "wait" | "ok" | "expired" | "err";
const PENDING = "ub-tg-pending";

const TgIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
    <circle cx="12" cy="12" r="12" fill="currentColor" opacity=".18" />
    <path fill="currentColor" d="M5.4 11.6 17 7.1c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5c.2-.2 0-.3-.4-.1l-6.9 4.3-3-.9c-.6-.2-.6-.6.1-.9Z" />
  </svg>
);

/** «Telegram orqali kirish» — bir bosishda kirish (bot deep-link + poll) */
export default function TelegramLogin({ onDone, staff }: { onDone: (s: Student) => void; staff?: boolean }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [state, setState] = useState<State>("idle");
  const [link, setLink] = useState("");
  const [err, setErr] = useState("");
  const [left, setLeft] = useState(0);
  const tokenRef = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const until = useRef(0);

  useEffect(() => {
    api<{ enabled: boolean }>("/api/auth/telegram/start").then((r) => setEnabled(!!r.data.enabled));
    // Telefonda Telegram'ga o'tib qaytganda sahifa qayta yuklangan bo'lishi mumkin — kutilayotgan kirishni davom ettiramiz
    try {
      const p = JSON.parse(localStorage.getItem(PENDING) || "null");
      if (p && /^[a-f0-9]{32}$/.test(p.token) && p.until > Date.now() && !!p.staff === !!staff) {
        tokenRef.current = p.token;
        until.current = p.until;
        setLink(p.url || "");
        setLeft(Math.round((p.until - Date.now()) / 1000));
        setState("wait");
        timer.current = setTimeout(poll, 300);
      } else localStorage.removeItem(PENDING);
    } catch {}
    // boshqa ilovadan qaytganda darhol tekshirish
    const onVis = () => { if (!document.hidden && tokenRef.current && Date.now() < until.current) { if (timer.current) clearTimeout(timer.current); poll(); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { if (timer.current) clearTimeout(timer.current); document.removeEventListener("visibilitychange", onVis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state !== "wait") return;
    const i = setInterval(() => setLeft(Math.max(0, Math.round((until.current - Date.now()) / 1000))), 1000);
    return () => clearInterval(i);
  }, [state]);

  const poll = async () => {
    if (Date.now() > until.current) return setState("expired");
    const r = await api<{ status: string; student?: Student; staff?: Student }>(`/api/auth/telegram/poll?t=${tokenRef.current}`, {});
    const who = r.data.student ?? r.data.staff;
    if (r.ok && r.data.status === "ok" && who) {
      try { localStorage.removeItem(PENDING); } catch {}
      tokenRef.current = "";
      setState("ok");
      onDone(who);
      return;
    }
    if (r.ok && r.data.status === "expired") { try { localStorage.removeItem(PENDING); } catch {} tokenRef.current = ""; return setState("expired"); }
    if (!r.ok && r.status !== 429) {
      setErr(r.data.error ?? "Xatolik yuz berdi.");
      return setState("err");
    }
    // sahifa ko'rinmayotganda kamroq so'raymiz
    timer.current = setTimeout(poll, document.hidden ? 3500 : 1800);
  };

  const begin = async () => {
    setErr("");
    setState("start");
    // brauzer popup'ni to'smasligi uchun oyna bosish paytida ochiladi
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const w = isMobile ? null : window.open("", "_blank");
    const r = await api<{ token: string; url: string; ttl: number }>("/api/auth/telegram/start", staff ? { for: "staff" } : {});
    if (!r.ok) {
      w?.close();
      setErr(r.data.error ?? "Telegram bilan bog'lanib bo'lmadi.");
      return setState("err");
    }
    tokenRef.current = r.data.token;
    until.current = Date.now() + r.data.ttl;
    try { localStorage.setItem(PENDING, JSON.stringify({ token: r.data.token, until: until.current, url: r.data.url, staff: !!staff })); } catch {}
    setLeft(Math.round(r.data.ttl / 1000));
    setLink(r.data.url);
    if (w) w.location.href = r.data.url;
    else if (isMobile) window.location.href = r.data.url; // telefonda Telegram ilovasi ochiladi, qaytganda poll davom etadi
    setState("wait");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(poll, 1500);
  };

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    tokenRef.current = "";
    try { localStorage.removeItem(PENDING); } catch {}
    setState("idle");
  };

  if (enabled === false) return <div className="msg err">Telegram orqali kirish hozircha sozlanmagan (serverda bot ma&apos;lumotlari yo&apos;q). Administratorga xabar bering.</div>;

  return (
    <div className="tg-login">
      {state !== "wait" && state !== "ok" && (
        <button type="button" className="tg-btn" onClick={begin} disabled={state === "start" || enabled === null}>
          <TgIcon />
          <span>{state === "start" ? "Ochilmoqda…" : "Telegram orqali kirish"}</span>
        </button>
      )}
      {state === "idle" && <p className="tg-note">Parol ham, SMS ham kerak emas. Birinchi marta kirsangiz, hisob o&apos;zi ochiladi.</p>}

      {state === "wait" && (
        <div className="tg-wait" role="status" aria-live="polite">
          <div className="tg-pulse" aria-hidden><TgIcon /></div>
          <div className="tg-wait-txt">
            <b>Telegram&apos;da «Start» tugmasini bosing</b>
            <span>Bot tasdiqlagach shu sahifa o&apos;zi kiradi. Telefonda bo&apos;lsangiz, botdagi «Saytga kirish» tugmasini bosing. Qolgan vaqt: {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
          </div>
          <div className="tg-wait-act">
            <a className="btn pri" href={link} target="_blank" rel="noopener noreferrer">Telegram&apos;ni ochish</a>
            <button type="button" className="btn" onClick={cancel}>Bekor qilish</button>
          </div>
        </div>
      )}
      {state === "ok" && <div className="msg good">✅ Tasdiqlandi — kirilmoqda…</div>}
      {state === "expired" && <div className="msg err">⌛ Vaqt tugadi. Tugmani qaytadan bosing.</div>}
      {state === "err" && err && <div className="msg err">{err}</div>}
    </div>
  );
}
