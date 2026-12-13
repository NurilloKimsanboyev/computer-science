import { nav } from "./nav";

/** Material qo'shish mumkin bo'lgan joylar: har bir bo'lim (umumiy sahifa) va undagi darslar. */
export type Target = { key: string; label: string; section: string };

export const contentTargets: Target[] = nav.flatMap((s) => [
  { key: s.href, label: `${s.emoji} ${s.label} — bo'lim sahifasi`, section: s.label },
  ...s.children.map((c) => ({ key: c.href, label: `${c.emoji ?? "•"} ${c.label}`, section: s.label })),
]);
export const contentKeys = new Set(contentTargets.map((t) => t.key));
