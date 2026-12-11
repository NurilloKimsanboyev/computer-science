"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** "Xizmatlar" menyusi: yuqori menyuda ochiladigan ro'yxat, telefon menyusida — oddiy havolalar */
export const SERVICES = [
  { href: "/subscribe", icon: "💎", t: "Obuna va tariflar", d: "Bepul, Samarali va Maxsus rejalar" },
  { href: "/subscribe#maxsus", icon: "🎯", t: "Maxsus chuqurlashtirilgan", d: "Shaxsiy reja va ustoz nazorati" },
  { href: "/english", icon: "🇬🇧", t: "Ingliz tili 0 dan", d: "Grammatika, lug'at, o'yinlar va takrorlash" },
  { href: "/speaking", icon: "🎤", t: "Speaking imtihoni", d: "CEFR Multilevel, AI baholash" },
  { href: "/sat", icon: "🎓", t: "SAT®ga tayyorlov", d: "Math va Reading & Writing, 0 dan" },
  { href: "/si", icon: "🤖", t: "Sun'iy intellekt kursi", d: "Maktab o'quvchilari uchun, 0 dan" },
  { href: "/tanlov", icon: "🏆", t: "Haftalik tanlov", d: "Tez yozish va ingliz tili — hafta g'oliblari" },
  { href: "/learn", icon: "📊", t: "Mening sahifam", d: "Natijalar, faollik va reytinglar" },
];

export const servicesActive = (path: string) => path.startsWith("/subscribe") || path === "/learn";

export default function ServicesMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "";
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div className="svc" ref={box}>
      <button type="button" className={`svc-btn${servicesActive(path) ? " on" : ""}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Xizmatlar <svg className="svc-car" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="svc-pop" role="menu">
          {SERVICES.map((s) => (
            <Link key={s.href} href={s.href} role="menuitem" className="svc-it" onClick={() => setOpen(false)}>
              <span className="svc-ic">{s.icon}</span>
              <span><b>{s.t}</b><small>{s.d}</small></span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
