/**
 * UniBilim belgisi — «Bit zinapoyasi».
 * 4 ustun = saytdagi 4 daraja (Boshlang'ich, Kundalik ish, Kasbiy daraja, Maxsus kurslar),
 * har biri bitta pog'ona baland: 0 dan cho'qqigacha bosqichma-bosqich o'sish.
 * Bo'sh katak — 0, to'la katak — 1 (oxirgi ustun pastdan yuqoriga 0·1·0·1).
 * Tepadagi to'q sariq katak — maqsad, cho'qqi.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="UniBilim">
      <rect x="7.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="var(--logo-ink, #1E2A5A)" strokeWidth="3.2" />
      <rect x="21.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="var(--logo-ink, #1E2A5A)" strokeWidth="3.2" />
      <rect x="19.5" y="33.5" width="11" height="11" rx="3" fill="var(--logo-ink, #1E2A5A)" />
      <rect x="35.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="var(--logo-ink, #1E2A5A)" strokeWidth="3.2" />
      <rect x="33.5" y="33.5" width="11" height="11" rx="3" fill="var(--logo-ink, #1E2A5A)" />
      <rect x="35.1" y="21.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="var(--logo-ink, #1E2A5A)" strokeWidth="3.2" />
      <rect x="49.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="var(--logo-ink, #1E2A5A)" strokeWidth="3.2" />
      <rect x="47.5" y="33.5" width="11" height="11" rx="3" fill="var(--logo-ink, #1E2A5A)" />
      <rect x="49.1" y="21.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="var(--logo-ink, #1E2A5A)" strokeWidth="3.2" />
      <rect x="47.5" y="5.5" width="11" height="11" rx="3" fill="#F59E0B" />
    </svg>
  );
}

/** Kvadrat ikonka (ilova, favicon, avatar uchun) */
export function LogoTile({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="UniBilim">
      <rect width="64" height="64" rx="15" fill="#1E2A5A" />
      <rect x="12" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="23" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="23" y="33" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="1" />
      <rect x="34" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="34" y="33" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="1" />
      <rect x="34" y="22" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="45" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="45" y="33" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="1" />
      <rect x="45" y="22" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="45" y="11" width="8.5" height="8.5" rx="2.4" fill="#F59E0B" fillOpacity="1" />
    </svg>
  );
}

/**
 * Belgi + so'z. Shior (sub) nomdan kengroq bo'lmasligi uchun nomning 30% o'lchamida;
 * kichik joylarda (menyu) shiorsiz ishlatiladi.
 */
export function Logo({ size = 32, sub }: { size?: number; sub?: string }) {
  const fs = Math.round(size * 0.62);
  return (
    <span className="bh-logo" style={{ gap: Math.round(size * 0.3) }}>
      <LogoMark size={size} />
      <span className="bh-word" style={{ fontSize: fs }}>
        <span data-no-translit>Uni<b>Bilim</b></span>
        {sub ? <small>{sub}</small> : null}
      </span>
    </span>
  );
}
