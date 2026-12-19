"use client";
import { useId, type ReactNode } from "react";

/**
 * Bo'lim/yo'nalish ikonlari: ikki tonli SVG (gradient + oq detallar).
 * Har bir ikonning o'z hover animatsiyasi bor — karta (.sc) ustiga kelganda ishga tushadi (CSS: .ti-*).
 */
import { ICON_ACCENT, type IconKey } from "@/lib/content/catalog/trackIcons";

const W = "#ffffff";

function shape(k: IconKey, g: string): ReactNode {
  const f = `url(#${g})`;
  switch (k) {
    case "chip":
      return (
        <>
          <g className="ti-pins" stroke={f} strokeWidth="3" strokeLinecap="round">
            {[22, 32, 42].map((x) => <path key={"t" + x} d={`M${x} 8v6M${x} 50v6`} />)}
            {[22, 32, 42].map((y) => <path key={"s" + y} d={`M8 ${y}h6M50 ${y}h6`} />)}
          </g>
          <rect x="14" y="14" width="36" height="36" rx="8" fill={f} />
          <rect className="ti-core" x="23" y="23" width="18" height="18" rx="4" fill={W} opacity=".9" />
          <path d="M28 32h8M32 28v8" stroke={f} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case "window":
      return (
        <>
          <rect x="6" y="10" width="52" height="40" rx="7" fill={f} />
          <rect className="ti-key ti-d0" x="14" y="18" width="16" height="11" rx="2" fill={W} />
          <rect className="ti-key ti-d1" x="34" y="18" width="16" height="11" rx="2" fill={W} opacity=".9" />
          <rect className="ti-key ti-d2" x="14" y="32" width="16" height="11" rx="2" fill={W} opacity=".9" />
          <rect className="ti-key ti-d3" x="34" y="32" width="16" height="11" rx="2" fill={W} opacity=".8" />
          <rect x="22" y="53" width="20" height="4" rx="2" fill={f} />
        </>
      );
    case "keyboard":
      return (
        <>
          <rect x="6" y="16" width="52" height="32" rx="7" fill={f} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={`ti-key ti-d${i}`} x={12 + i * 9} y="22" width="6" height="6" rx="1.5" fill={W} />)}
          {[0, 1, 2, 3].map((i) => <rect key={"b" + i} className={`ti-key ti-d${i + 2}`} x={16 + i * 9} y="31" width="6" height="6" rx="1.5" fill={W} opacity=".85" />)}
          <rect className="ti-key ti-d6" x="20" y="40" width="24" height="4" rx="2" fill={W} opacity=".9" />
        </>
      );
    case "office":
      return (
        <>
          <rect x="10" y="6" width="44" height="52" rx="8" fill={f} />
          <rect className="ti-bar ti-d0" x="18" y="34" width="7" height="16" rx="2" fill={W} />
          <rect className="ti-bar ti-d1" x="29" y="26" width="7" height="24" rx="2" fill={W} />
          <rect className="ti-bar ti-d2" x="40" y="18" width="7" height="32" rx="2" fill={W} />
          <path d="M18 14h14" stroke={W} strokeWidth="3" strokeLinecap="round" opacity=".7" />
        </>
      );
    case "disc":
      return (
        <g className="ti-spin">
          <circle cx="32" cy="32" r="25" fill={f} />
          <path d="M32 7a25 25 0 0 1 21.6 12.5" stroke={W} strokeWidth="3" strokeLinecap="round" opacity=".55" fill="none" />
          <path d="M32 16a16 16 0 0 1 13.9 8" stroke={W} strokeWidth="2.5" strokeLinecap="round" opacity=".4" fill="none" />
          <circle cx="32" cy="32" r="8" fill={W} />
          <circle cx="32" cy="32" r="3" fill={f} />
        </g>
      );
    case "globe":
      return (
        <>
          <circle cx="32" cy="32" r="25" fill={f} />
          <g stroke={W} strokeWidth="2.5" fill="none" opacity=".9">
            <path d="M7 32h50M32 7c-8 7-8 43 0 50M32 7c8 7 8 43 0 50" className="ti-merid" />
            <path d="M11 20h42M11 44h42" opacity=".7" />
          </g>
          <circle className="ti-ping" cx="46" cy="18" r="4" fill={W} />
        </>
      );
    case "lock":
      return (
        <>
          <path className="ti-shackle" d="M20 30V21a12 12 0 0 1 24 0v9" stroke={f} strokeWidth="6" strokeLinecap="round" fill="none" />
          <rect x="12" y="28" width="40" height="30" rx="8" fill={f} />
          <circle cx="32" cy="41" r="4.5" fill={W} />
          <path d="M32 44v6" stroke={W} strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "folder":
      return (
        <>
          <path d="M6 18a6 6 0 0 1 6-6h12l6 6h22a6 6 0 0 1 6 6v4H6z" fill={f} opacity=".75" />
          <g className="ti-paper">
            <rect x="16" y="14" width="32" height="26" rx="3" fill={W} />
            <path d="M21 21h18M21 27h22M21 33h12" stroke={f} strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <path className="ti-lid" d="M6 28h52v22a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" fill={f} />
        </>
      );
    case "network":
      return (
        <>
          <g stroke={f} strokeWidth="3" strokeLinecap="round">
            <path d="M32 18v12M32 30L16 46M32 30l16 16M16 46h32" opacity=".55" />
          </g>
          <circle className="ti-pulse ti-d0" cx="32" cy="14" r="8" fill={f} />
          <circle className="ti-pulse ti-d1" cx="14" cy="48" r="8" fill={f} />
          <circle className="ti-pulse ti-d2" cx="50" cy="48" r="8" fill={f} />
          <circle cx="32" cy="30" r="5" fill={f} />
          <circle cx="32" cy="14" r="3" fill={W} />
          <circle cx="14" cy="48" r="3" fill={W} />
          <circle cx="50" cy="48" r="3" fill={W} />
        </>
      );
    case "rocket":
      return (
        <g className="ti-lift">
          <path className="ti-flame" d="M26 46c0 6 6 12 6 12s6-6 6-12z" fill="#f59e0b" />
          <path d="M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z" fill={f} />
          <path d="M20 30l-8 10 9 2zM44 30l8 10-9 2z" fill={f} opacity=".7" />
          <circle cx="32" cy="22" r="5.5" fill={W} />
          <rect x="22" y="38" width="20" height="6" rx="2" fill={f} />
        </g>
      );
    case "code":
      return (
        <>
          <rect x="6" y="10" width="52" height="44" rx="8" fill={f} />
          <circle cx="13" cy="17" r="2" fill={W} opacity=".7" />
          <circle cx="19" cy="17" r="2" fill={W} opacity=".7" />
          <path className="ti-br-l" d="M25 28l-7 7 7 7" stroke={W} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path className="ti-br-r" d="M39 28l7 7-7 7" stroke={W} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M34 26l-4 18" stroke={W} strokeWidth="3" strokeLinecap="round" opacity=".8" />
        </>
      );
    case "terminal":
      return (
        <>
          <rect x="6" y="10" width="52" height="44" rx="8" fill={f} />
          <path className="ti-prompt" d="M16 26l8 6-8 6" stroke={W} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect className="ti-caret" x="28" y="36" width="14" height="3.5" rx="1.5" fill={W} />
        </>
      );
    case "ai":
      return (
        <>
          <rect x="10" y="14" width="44" height="38" rx="12" fill={f} />
          <path d="M32 6v8" stroke={f} strokeWidth="3" strokeLinecap="round" />
          <circle className="ti-ant" cx="32" cy="6" r="3.5" fill={f} />
          <rect className="ti-eye" x="20" y="28" width="7" height="8" rx="3.5" fill={W} />
          <rect className="ti-eye" x="37" y="28" width="7" height="8" rx="3.5" fill={W} />
          <path d="M25 43h14" stroke={W} strokeWidth="3" strokeLinecap="round" opacity=".8" />
          <path className="ti-spark" d="M54 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f59e0b" />
        </>
      );
    case "target":
      return (
        <>
          <circle cx="30" cy="34" r="24" fill={f} opacity=".35" />
          <circle cx="30" cy="34" r="16" fill={f} opacity=".7" />
          <circle cx="30" cy="34" r="8" fill={f} />
          <circle cx="30" cy="34" r="3" fill={W} />
          <g className="ti-arrow">
            <path d="M31 33L56 8" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 6l8-2-2 8z" fill="#0f172a" />
          </g>
        </>
      );
    case "gear":
      return (
        <>
          <g className="ti-spin">
            <path d="M28 6h8l1.5 6.5 5 2.1 5.8-3.5 5.6 5.6-3.5 5.8 2.1 5 6.5 1.5v8l-6.5 1.5-2.1 5 3.5 5.8-5.6 5.6-5.8-3.5-5 2.1L36 58h-8l-1.5-6.5-5-2.1-5.8 3.5-5.6-5.6 3.5-5.8-2.1-5L6 36v-8l6.5-1.5 2.1-5-3.5-5.8 5.6-5.6 5.8 3.5 5-2.1z" fill={f} />
            <circle cx="32" cy="32" r="9" fill={W} />
          </g>
        </>
      );
    case "shield":
      return (
        <>
          <path className="ti-glow" d="M32 4l22 8v16c0 14-9 25-22 32C19 53 10 42 10 28V12z" fill={f} />
          <path className="ti-check" d="M22 32l7 7 13-14" stroke={W} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "table":
      return (
        <>
          <rect x="6" y="10" width="52" height="44" rx="7" fill={f} />
          <path d="M6 22h52M6 33h52M6 44h52M22 10v44M40 10v44" stroke={W} strokeWidth="2" opacity=".5" />
          <rect className="ti-cell ti-d0" x="24" y="24" width="14" height="7" rx="1.5" fill={W} />
          <rect className="ti-cell ti-d1" x="42" y="35" width="14" height="7" rx="1.5" fill={W} />
          <rect className="ti-cell ti-d2" x="8" y="46" width="12" height="6" rx="1.5" fill={W} />
        </>
      );
    case "chart":
      return (
        <>
          <rect x="6" y="8" width="52" height="48" rx="8" fill={f} />
          <path className="ti-line" d="M14 44l11-11 8 7 17-19" stroke={W} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M44 20h7v7" stroke={W} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "megaphone":
      return (
        <>
          <path d="M10 26h10l22-12v36L20 38H10a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z" fill={f} />
          <path d="M18 38l4 14h7l-3-14" fill={f} opacity=".7" />
          <path className="ti-wave ti-d0" d="M49 26c3 3 3 9 0 12" stroke={f} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path className="ti-wave ti-d1" d="M54 20c6 6 6 18 0 24" stroke={f} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      );
    case "phone":
      return (
        <>
          <rect x="16" y="4" width="32" height="56" rx="8" fill={f} />
          <rect x="20" y="12" width="24" height="38" rx="3" fill={W} opacity=".9" />
          <rect className="ti-notif" x="22" y="16" width="20" height="9" rx="3" fill={f} opacity=".85" />
          <path d="M28 55h8" stroke={W} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "briefcase":
      return (
        <>
          <path className="ti-handle" d="M24 18v-4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4" stroke={f} strokeWidth="4" fill="none" />
          <rect x="6" y="18" width="52" height="36" rx="8" fill={f} />
          <path d="M6 32h52" stroke={W} strokeWidth="2.5" opacity=".6" />
          <rect x="27" y="28" width="10" height="8" rx="2" fill={W} />
        </>
      );
    default:
      return (
        <>
          <path d="M8 12c8-3 16-3 24 2v42c-8-5-16-5-24-2z" fill={f} />
          <path className="ti-page" d="M56 12c-8-3-16-3-24 2v42c8-5 16-5 24-2z" fill={f} opacity=".75" />
          <path d="M14 22h12M14 29h12M14 36h9" stroke={W} strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
        </>
      );
  }
}

export default function TrackIcon({ k, size = 40 }: { k: IconKey; size?: number }) {
  const g = useId().replace(/:/g, "");
  const c = ICON_ACCENT[k];
  return (
    <svg className={`ti ti-${k}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c} stopOpacity=".75" />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      {shape(k, g)}
    </svg>
  );
}
