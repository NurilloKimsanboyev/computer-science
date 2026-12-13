"use client";
import { LogoTile } from "@/components/layout/Logo";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { homeOf, LOGIN_NEXT_KEY, setMe, useMe } from "@/lib/progress/account";
import TelegramLogin from "@/features/auth/TelegramLogin";
import { BRAND } from "@/lib/utils/brand";

const PERKS = [
  { i: "📈", t: "Progress saqlanadi", d: "Telefonda boshlab, kompyuterda davom ettirasiz." },
  { i: "🏆", t: "Reyting va o'yinlar", d: "Typing o'yinlarida boshqalar bilan bellashasiz." },
  { i: "🤖", t: "AI ustoz", d: "Tushunmagan joyingizni istalgan vaqtda so'rang." },
  { i: "🎯", t: "Bilim tekshiruvi", d: "Har dars oxirida test va AI savol-javob — o'zlashtirish foizingiz ko'rinadi." },
];

export default function LoginPage() {
  const router = useRouter();
  const me = useMe();
  const [next, setNext] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const goHome = (s: any) => router.replace(next ?? homeOf(s));

  useEffect(() => {
    // ?next=/dars — kirgandan keyin o'sha sahifaga qaytish (faqat sayt ichidagi manzil)
    const q = new URLSearchParams(window.location.search);
    const n = q.get("next");
    const okN = n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : null;
    if (okN) setNext(okN);
    try { if (okN) localStorage.setItem(LOGIN_NEXT_KEY, okN); else localStorage.removeItem(LOGIN_NEXT_KEY); } catch {}
    setWhy(q.get("why"));
  }, []);

  useEffect(() => {
    if (me) goHome(me);
  }, [me, router, next]); // eslint-disable-line react-hooks/exhaustive-deps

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
        <h1>Xush kelibsiz 👋</h1>
        <p className="auth-sub">Kirish va ro&apos;yxatdan o&apos;tish — faqat Telegram orqali, bir bosishda.</p>
        {why === "guest" && (
          <div className="auth-gate" role="status">
            <b>🔐 Davom etish uchun tizimga kiring</b>
            <span>Davom etish va natijalaringizni saqlash uchun tizimga kiring — kirganingizdan keyin shu darsga qaytasiz.</span>
          </div>
        )}

        <TelegramLogin
          onDone={(s) => {
            setMe(s as any);
            goHome(s);
          }}
        />

        <ul className="auth-trust">
          <li>🔒 Parol yoki telefon raqam so&apos;ralmaydi — kirishni Telegram tasdiqlaydi.</li>
          <li>👤 Saqlanadigan ma&apos;lumot: faqat Telegram&apos;dagi ism-familiyangiz.</li>
          <li>📱 Hisobingiz yo&apos;q bo&apos;lsa, birinchi kirishda avtomatik ochiladi.</li>
        </ul>

        <p className="auth-foot">
          <Link href="/yonalish">Ochiq darslarni ko&apos;rish →</Link>
        </p>
      </section>
    </div>
  );
}
