/** Yozma javoblar o'rtasida ko'chirib yozishni aniqlash (brauzerda, ustoz panelida ishlaydi). */

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const shingles = (words: string[], n = 3): Set<string> => {
  const out = new Set<string>();
  if (words.length < n) {
    if (words.length) out.add(words.join(" "));
    return out;
  }
  for (let i = 0; i <= words.length - n; i++) out.add(words.slice(i, i + n).join(" "));
  return out;
};

export function similarity(a: string, b: string): number {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  const wa = na.split(" ");
  const wb = nb.split(" ");
  const sa = shingles(wa);
  const sb = shingles(wb);
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  const union = sa.size + sb.size - inter;
  return union ? inter / union : 0;
}

export type Flag = { otherId: string; score: number };

/**
 * Har bir talaba uchun eng o'xshash boshqa talabalarni topadi.
 * Juda qisqa javoblar (masalan "ha", "CPU") hisobga olinmaydi, ular tabiiy ravishda bir xil bo'ladi.
 */
export function findSimilar(items: { id: string; text: string }[], threshold = 0.6, minWords = 6): Map<string, Flag[]> {
  const out = new Map<string, Flag[]>();
  const long = items.filter((x) => norm(x.text).split(" ").length >= minWords);
  for (let i = 0; i < long.length; i++) {
    for (let j = i + 1; j < long.length; j++) {
      const s = similarity(long[i].text, long[j].text);
      if (s >= threshold) {
        (out.get(long[i].id) ?? out.set(long[i].id, []).get(long[i].id)!).push({ otherId: long[j].id, score: s });
        (out.get(long[j].id) ?? out.set(long[j].id, []).get(long[j].id)!).push({ otherId: long[i].id, score: s });
      }
    }
  }
  for (const v of out.values()) v.sort((a, b) => b.score - a.score);
  return out;
}
