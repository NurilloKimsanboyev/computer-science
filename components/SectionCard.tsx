"use client";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import TrackIcon from "./TrackIcon";
import { ICON_ACCENT, type IconKey } from "@/lib/trackIcons";

/**
 * Bo'lim kartasi: o'z rangi (--acc), ikon plitkasi, sichqonchaga ergashuvchi yengil 3D egilish va yorug'lik dog'i.
 * Hover animatsiyasi har bir ikonda alohida (TrackIcon). "Harakatni kamaytirish" yoqilsa egilish o'chadi.
 */
export default function SectionCard({ href, icon, title, text, meta, badge, compact }: { href: string; icon: IconKey; title: string; text?: string; meta?: ReactNode; badge?: ReactNode; compact?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };
  return (
    <Link ref={ref} href={href} className={`sc${compact ? " sc-compact" : ""}`} style={{ ["--acc" as string]: ICON_ACCENT[icon] }} onPointerMove={move} onPointerLeave={leave}>
      <span className="sc-thumb"><TrackIcon k={icon} size={compact ? 34 : 44} /></span>
      <span className="sc-body">
        <b className="sc-title">{title}</b>
        {text && <span className="sc-text">{text}</span>}
        {(meta || badge) && (
          <span className="sc-meta">
            {meta}
            {badge}
          </span>
        )}
      </span>
      <span className="sc-go" aria-hidden>→</span>
    </Link>
  );
}
