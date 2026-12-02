import { useId } from "react";

/**
 * BilimHub belgisi: "b" harfi — kitob/bilim, ichidagi oltin nuqta — g'oya (uchqun),
 * tepadagi tugun — "hub": bilim tarqaladigan markaz. 16px dan billboardgacha o'qiladi.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="BilimHub">
      <defs>
        <linearGradient id={`bh${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#bh${id})`} />
      <path d="M21 13v34" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <circle cx="33" cy="36" r="11" fill="none" stroke="#fff" strokeWidth="7" />
      <circle cx="33" cy="36" r="3.6" fill="#FFD166" />
      <path d="M43.6 25.4 47.2 19.6" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="48.6" cy="16.4" r="3.6" fill="#fff" />
    </svg>
  );
}

/** Belgi + so'z (wordmark) */
export function Logo({ size = 32, sub }: { size?: number; sub?: string }) {
  return (
    <span className="bh-logo">
      <LogoMark size={size} />
      <span className="bh-word">
        <span>Bilim<b>Hub</b></span>
        {sub ? <small>{sub}</small> : null}
      </span>
    </span>
  );
}
