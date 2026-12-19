"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/** "Xizmatlar" menyusi: yuqori menyuda ochiladigan ro'yxat, telefon menyusida — oddiy havolalar */
export const SERVICES = [
  { href: "/subscribe", icon: "💎", t: "Obuna va tariflar", d: "Boshlash, Samarali va Maxsus rejalar" },
  { href: "/subscribe#maxsus", icon: "🎯", t: "Maxsus chuqurlashtirilgan", d: "Shaxsiy reja va ustoz nazorati" },
  { href: "/english", icon: "🇬🇧", t: "Ingliz tili 0 dan", d: "Grammatika, lug'at, o'yinlar va takrorlash" },
  { href: "/speaking", icon: "🎤", t: "Speaking imtihoni", d: "CEFR Multilevel, AI baholash" },
  { href: "/sat", icon: "🎓", t: "SAT®ga tayyorlov", d: "Math va Reading & Writing, 0 dan" },
  { href: "/si", icon: "🤖", t: "Sun'iy intellekt kursi", d: "Maktab o'quvchilari uchun, 0 dan" },
  // Fayl studiyasi pauzada: tayyor bo'lganda shu qator qaytariladi (DOC_WORKER_SECRET ham qo'shilsin)
  // { href: "/studiya", icon: "📄", t: "Fayl studiyasi", d: "Fayllaringizdan tayyor Word va PDF hujjat" },
  { href: "/tanlov", icon: "🏆", t: "Haftalik tanlov", d: "Tez yozish va ingliz tili — hafta g'oliblari" },
  { href: "/learn", icon: "📊", t: "Mening sahifam", d: "Natijalar, faollik va reytinglar" },
];

export const servicesActive = (path: string) => path.startsWith("/subscribe") || path === "/learn";

const MotionLink = motion.create(Link);

export default function ServicesMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "";
  useEffect(() => setOpen(false), [path]);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" className={`svc-btn group${servicesActive(path) ? " on" : ""}`}>
          Xizmatlar
          <ChevronDown className="nav-chevron" size={16} strokeWidth={2.25} aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="tw:w-[310px]">
        {SERVICES.map((s, i) => (
          <DropdownMenuItem key={s.href} asChild className="tw:items-start">
            <MotionLink href={s.href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.025, duration: 0.22 }}>
              <span className="tw:grid tw:size-9 tw:shrink-0 tw:place-items-center tw:rounded-[10px] tw:bg-brand-soft tw:text-[1.05rem]">{s.icon}</span>
              <span className="tw:flex tw:min-w-0 tw:flex-col">
                <b className="tw:text-[0.92rem] tw:font-semibold tw:leading-snug">{s.t}</b>
                <small className="tw:text-xs tw:text-muted-foreground">{s.d}</small>
              </span>
            </MotionLink>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
