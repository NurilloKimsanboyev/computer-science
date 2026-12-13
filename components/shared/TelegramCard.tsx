import { BRAND } from "@/lib/utils/brand";

/** Telegram belgisi (oddiy SVG) */
export function TgMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5L18 6.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1.1-1 .2-1.5L20.5 2.8c.9-.3 1.7.2 1.4 1.5Z" />
    </svg>
  );
}

/** O'quvchilarni Telegram kanalga taklif qiluvchi karta: wide — bosh sahifa, slim — dars oxiri */
export default function TelegramCard({ variant = "wide" }: { variant?: "wide" | "slim" }) {
  if (variant === "slim") {
    return (
      <a className="tgc slim" href={BRAND.telegram} target="_blank" rel="noopener noreferrer">
        <span className="tgc-ic"><TgMark size={20} /></span>
        <span className="tgc-tx"><b>Qo&apos;shimcha materiallar Telegram kanalimizda</b><small>Qo&apos;llanmalar, mashqlar va yangi darslar haqida birinchi bo&apos;lib biling</small></span>
        <span className="tgc-go">Qo&apos;shilish →</span>
      </a>
    );
  }
  return (
    <section className="tgc wide">
      <span className="tgc-ic big"><TgMark size={34} /></span>
      <div className="tgc-tx">
        <h2>Telegram kanalimizga qo&apos;shiling</h2>
        <p>Darslarga qo&apos;shimcha materiallar, foydali qo&apos;llanmalar, mashqlar va yangi kurslar haqidagi xabarlar — hammasi bir joyda.</p>
      </div>
      <a className="btn tgc-btn big" href={BRAND.telegram} target="_blank" rel="noopener noreferrer"><TgMark /> Kanalga qo&apos;shilish</a>
    </section>
  );
}
