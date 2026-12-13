import Link from "next/link";
import type { ReactNode } from "react";
import TrackIcon from "./TrackIcon";
import { ICON_ACCENT, type IconKey } from "@/lib/content/catalog/trackIcons";

/** Bo'lim kartasi: ikon, nom, qisqa izoh va dars soni. Oddiy, tinch ko'rinish — ortiqcha effektlarsiz. */
export default function SectionCard({ href, icon, title, text, meta, badge, compact }: { href: string; icon: IconKey; title: string; text?: string; meta?: ReactNode; badge?: ReactNode; compact?: boolean }) {
  return (
    <Link href={href} className={`sc${compact ? " sc-compact" : ""}`} style={{ ["--acc" as string]: ICON_ACCENT[icon] }}>
      <span className="sc-thumb"><TrackIcon k={icon} size={compact ? 28 : 32} /></span>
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
    </Link>
  );
}
