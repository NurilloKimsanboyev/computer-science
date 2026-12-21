import type { Picture as Pic } from "@/lib/speaking/types";
import { photoFor } from "@/lib/speaking/photos";

const HUES = [200, 160, 28, 265, 340, 12, 190, 130];

/**
 * Speaking rasmi: real foto (public/speaking/img, erkin litsenziyali — Wikimedia Commons).
 * Izoh (caption) ataylab ko'rsatilmaydi: o'quvchi rasmdagi tafsilotlarni o'zi ko'rib tasvirlashi kerak.
 * Rasm topilmasa — rangli karta va emoji (zaxira).
 */
export default function PictureCard({ p, tag }: { p: Pic; tag?: string }) {
  const ph = p.img ? { src: p.img, credit: "" } : photoFor(p.caption);
  if (ph) {
    return (
      <figure className="photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ph.src} alt="" loading="eager" decoding="async" />
        {tag && <span className="tag">{tag}</span>}
        {ph.credit && <figcaption className="credit">{ph.credit}</figcaption>}
      </figure>
    );
  }
  let h = 0;
  for (const c of p.caption) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const hue = HUES[h % HUES.length];
  return (
    <div className="pic" style={{ background: `linear-gradient(140deg,hsl(${hue} 55% 42%),hsl(${(hue + 40) % 360} 50% 28%))` }}>
      {tag && <span className="tag">{tag}</span>}
      <div className="em">{p.emoji}</div>
      <span className="cap">{p.caption}</span>
    </div>
  );
}
