// So'zlar ketma-ketligini gaplarga bo'lish va matn tilini aniqlash.
import type { Ref, Unit, Word } from "./types";

const ABBR = /^(mr|mrs|ms|dr|prof|st|sr|jr|vs|etc|e\.g|i\.e|no|vol|fig|pp?|ch|mt|capt|gen|col|rev|hon|т|г|др|стр|рис|см|акад|проф|yan|ya'ni|v\.b|h\.k|b)\.$/i;
export const endsSentence = (t: string, next?: string) =>
  /[.!?…։。]["'”’»)\]]*$/.test(t) && !ABBR.test(t.replace(/^["'“‘«(]+/, "")) && !/^["'“(]*[A-ZА-Я]\.$/.test(t) && (!next || !/^[a-zа-яўқғҳ,;]/.test(next));

type W = { t: string; p: number; i: number; brk?: boolean; line: number };
const MAX = 240;

/** Gaplar: xatboshi va tinish belgisi bo'yicha; juda uzuni vergul yoki bo'sh joydan bo'linadi (ovoz tez boshlansin) */
export function toUnits(ws: W[]): Unit[] {
  const out: Unit[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) out.push(...cut(cur)); cur = []; };
  ws.forEach((w, k) => {
    if (w.brk && cur.length) flush();
    cur.push(w);
    if (endsSentence(w.t, ws[k + 1]?.t)) flush();
  });
  flush();
  return out.filter((u) => /[\p{L}\p{N}]/u.test(u.text));
}
function cut(ws: W[]): Unit[] {
  let text = "";
  const w: Ref[] = [];
  let hy = false;
  ws.forEach((x, k) => {
    // qatorda ko'chirilgan so'z: "exam-" + "ple" → "example"
    if (text && !hy) text += " ";
    w.push({ p: x.p, i: x.i, at: text.length });
    const nx = ws[k + 1];
    hy = !!nx && nx.line !== x.line && /\p{L}[-\u00ad\u2010]$/u.test(x.t) && /^\p{Ll}/u.test(nx.t);
    text += hy ? x.t.replace(/[-\u00ad\u2010]$/, "") : x.t.replace(/\u00ad/g, "");
  });
  if (text.length <= MAX) return [{ text, w }];
  const mid = ws.length / 2;
  let best = -1, score = Infinity;
  ws.forEach((x, k) => {
    if (k < 3 || k > ws.length - 4) return;
    const s = Math.abs(k - mid) + (/[;:—]$/.test(x.t) ? 0 : /,$/.test(x.t) ? 3 : ws.length);
    if (s < score) { score = s; best = k; }
  });
  return best < 0 ? [{ text, w }] : [...cut(ws.slice(0, best + 1)), ...cut(ws.slice(best + 1))];
}

export type Lang = "en" | "uz" | "ru" | "other";
export function langOf(text: string): Lang {
  const s = text.toLowerCase().replace(/[ʻʼ‘’`]/g, "'");
  const cyr = (s.match(/[а-яё]/g) ?? []).length, lat = (s.match(/[a-z]/g) ?? []).length;
  if (cyr > lat) return /[ўқғҳ]/.test(s) ? "uz" : "ru";
  if (lat < 20) return "other";
  const n = s.split(/\s+/).length || 1;
  const c = (re: RegExp) => (s.match(re) ?? []).length / n;
  const uz = c(/(?<![a-z'])(va|bilan|uchun|bu|bir|ham|edi|esa|yoki|lekin|deb|kerak|bo'l\w*|qil\w*|men|sen|biz)(?![a-z'])/g) + c(/[og]'/g), en = c(/(?<![a-z'])(the|and|of|to|a|in|is|was|that|it|he|she|you|for)(?![a-z'])/g);
  return uz > en ? (uz > 0.03 ? "uz" : "other") : en > 0.06 ? "en" : "other";
}
