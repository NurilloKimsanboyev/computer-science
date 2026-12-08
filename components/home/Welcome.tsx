"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMe } from "@/lib/account";
import { WELCOME_KEY, type GoalCard } from "@/lib/goals";
import GoalIcon from "./GoalIcon";
import { readGoal, saveGoal } from "./GoalPicker";

/**
 * Birinchi marta kirgan mehmonga: sayt nima, qanday o'qiladi va "nimani o'rganmoqchisiz?".
 * Bir marta ko'rsatiladi (keyin ✕, Esc yoki tanlov bilan yopiladi va boshqa chiqmaydi).
 * Tizimga kirgan yoki avval maqsad tanlagan foydalanuvchiga ko'rsatilmaydi.
 */
export default function Welcome({ goals }: { goals: GoalCard[] }) {
  const me = useMe();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (me === undefined || me) return;
    let seen = true;
    try {
      seen = !!localStorage.getItem(WELCOME_KEY) || !!readGoal();
    } catch {
      /* xotira yopiq — ko'rsatmaymiz */
    }
    if (seen) return;
    const t = setTimeout(() => setShow(true), 900);
    return () => clearTimeout(t);
  }, [me]);

  const close = () => {
    try {
      localStorage.setItem(WELCOME_KEY, "1");
    } catch {
      /* e'tiborsiz */
    }
    setShow(false);
  };

  useEffect(() => {
    if (!show) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", esc);
    box.current?.focus();
    return () => document.removeEventListener("keydown", esc);
  }, [show]);

  if (!show) return null;
  const pick = (g: GoalCard) => {
    saveGoal(g.id);
    close();
    router.push(g.href);
  };

  return (
    <div className="wl-overlay" onMouseDown={close}>
      <div className="wl" role="dialog" aria-modal="true" aria-labelledby="wl-t" tabIndex={-1} ref={box} onMouseDown={(e) => e.stopPropagation()}>
        <button type="button" className="wl-x" onClick={close} aria-label="Yopish">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <h2 id="wl-t">UniBilim&apos;ga xush kelibsiz!</h2>
        <p className="wl-lead">Bu — o&apos;zbek tilidagi onlayn o&apos;quv platformasi. Qisqa darslar, amaliy mashqlar va AI ustoz yordamida yangi bilim va kasb o&apos;rganasiz. Har bir bo&apos;limda 2 ta dars bepul.</p>

        <ol className="wl-steps">
          <li><span>1</span><b>Maqsad tanlaysiz</b><small>Nimani o&apos;rganmoqchi ekaningizni</small></li>
          <li><span>2</span><b>O&apos;qib, mashq qilasiz</b><small>Dars, mashq va test — brauzerning o&apos;zida</small></li>
          <li><span>3</span><b>Natija saqlanadi</b><small>Hisob ochsangiz, istalgan qurilmada davom etasiz</small></li>
        </ol>

        <h3>Nimani o&apos;rganmoqchisiz?</h3>
        <div className="wl-goals">
          {goals.map((g) => (
            <button key={g.id} type="button" className="wl-goal" style={{ ["--gc" as string]: g.color }} onClick={() => pick(g)}>
              <span className="gp-ic"><GoalIcon k={g.icon} size={18} /></span>
              <span><b>{g.title}</b><small>{g.sub}</small></span>
            </button>
          ))}
        </div>

        <div className="wl-foot">
          <Link href="/yonalish/tanlash" className="btn" onClick={close}>Bilmayman — maslahat kerak</Link>
          <button type="button" className="btn ghost wl-later" onClick={close}>Keyinroq, avval ko&apos;rib chiqaman</button>
        </div>
      </div>
    </div>
  );
}
