// Speaking rasmlari: izoh (caption) → public/speaking/img dagi real foto.
// Manbalar: Wikimedia Commons (CC0 / Public domain / CC BY / CC BY-SA), Unsplash va Pexels (bepul litsenziyalar).
// Har rasmning muallifi, litsenziyasi va asl sahifasi photos.json da; muallif va litsenziya rasm burchagida ko'rsatiladi.
// Admin bankka yangi rasm-savol qo'shsa va bu yerda rasm bo'lmasa — emoji karta ko'rsatiladi.
import data from "./photos.json";

type Entry = { f: string; author: string; license: string; url: string };
const MAP = data as Record<string, Entry>;
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const BY_KEY = new Map(Object.entries(MAP).map(([cap, e]) => [key(cap), e]));

export function photoFor(caption: string): { src: string; credit: string } | null {
  const e = BY_KEY.get(key(caption));
  if (!e) return null;
  const who = e.author ? e.author.slice(0, 40) : "Wikimedia Commons";
  // Unsplash/Pexels: "Foto: Ism · Unsplash"; Commons: "Foto: Ism · CC BY-SA 4.0"
  return { src: `/speaking/img/${e.f}`, credit: `Foto: ${who} · ${e.license}` };
}
