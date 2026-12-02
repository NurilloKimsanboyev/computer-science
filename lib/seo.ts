import { BRAND } from "./brand";

/** Saytning asosiy manzili (domen olinganda Vercel'da NEXT_PUBLIC_SITE_URL ni o'zgartirish kifoya) */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://computer-science-mu.vercel.app").replace(/\/+$/, "");

/** Odamlar Google/Yandex'da aynan shunday yozib qidiradi (lotin, kirill, rus) */
export const KEYWORDS = [
  "kompyuter savodxonligi", "kompyuter kurslari", "IT kurslar", "bepul online kurslar", "o'zbek tilida darslar",
  "dasturlash o'rganish", "dasturlash 0 dan", "python o'zbek tilida", "excel darslari", "word darslari", "powerpoint",
  "tez yozish", "typing", "klaviatura trenajyor", "shortkeylar", "kompyuter qismlari", "kompyuter yig'ish",
  "tarmoqlar", "kiberxavfsizlik", "sun'iy intellekt", "prompt", "AKT", "informatika",
  "компьютер курслари", "компьютерная грамотность", "IT курсы Узбекистан", BRAND.name,
];

/** Har bir bo'lim uchun qidiruvga mos qisqa tavsif */
export function desc(text: string) {
  return text.length > 158 ? text.slice(0, 155).replace(/\s+\S*$/, "") + "…" : text;
}
