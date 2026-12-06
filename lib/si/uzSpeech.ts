// O'zbekcha nutq uchun matnni tayyorlash (brauzer ham, ovoz yozish skripti ham ishlatadi).

/* ───────── raqamlarni o'zbekcha so'zga ───────── */
const ONES = ["nol", "bir", "ikki", "uch", "to'rt", "besh", "olti", "yetti", "sakkiz", "to'qqiz"];
const TENS = ["", "o'n", "yigirma", "o'ttiz", "qirq", "ellik", "oltmish", "yetmish", "sakson", "to'qson"];
function under1000(n: number): string {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  return [h ? (h > 1 ? ONES[h] + " " : "") + "yuz" : "", t ? TENS[t] : "", o ? ONES[o] : ""].filter(Boolean).join(" ");
}
export function numWords(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n === 0) return "nol";
  if (n < 0) return "minus " + numWords(-n);
  const parts: string[] = [];
  const units: [number, string][] = [[1e9, "milliard"], [1e6, "million"], [1e3, "ming"]];
  let r = n;
  for (const [v, w] of units) {
    const k = Math.floor(r / v);
    if (k) parts.push(under1000(k) + " " + w);
    r %= v;
  }
  if (r) parts.push(under1000(r));
  return parts.join(" ");
}
const ordinal = (w: string) => (/[aeiou]$/i.test(w) ? w + "nchi" : w + "inchi");

/**
 * "SI" / "AI" qisqartmalarini to'liq "sun'iy intellekt" ga aylantiradi (qo'shimchalari bilan):
 * "SI'ni" → "sun'iy intellektni", gap boshida — bosh harf bilan. Ovoz ham, subtitr ham shuni ishlatadi.
 */
export function expandSI(text: string): string {
  return text
    .replace(/\s*\((?:SI|AI)\)/g, "")
    .replace(/qisqacha AI\b/g, "qisqacha «ey-ay»")
    .replace(/tilida SI deb yozamiz/g, "tilida qisqartirib, «es» va «i» harflari bilan yozamiz")
    .replace(/Men SI ustozman/g, "Men sun'iy intellekt ustozingizman")
    .replace(/\bAGI\b/g, "umumiy SI")
    .replace(/Super-SI/g, "super SI")
    .replace(/\b(?:SI|AI)\b(?:['’ʼ]([a-zA-Zʻ'’]+))?/g, (m, suf: string | undefined, off: number, all: string) => {
      const before = all.slice(0, off);
      const start = !before.trim() || /[.!?:«»"]\s*$/.test(before) || /\n\s*$/.test(before);
      return (start ? "Sun'iy intellekt" : "sun'iy intellekt") + (suf ?? "");
    });
}

/** Inglizcha so'z va nomlarni o'zbekcha o'qilishi bo'yicha yozish (faqat ovoz uchun) */
const EN_DROP = [
  "John McCarthy", "data", "dataset", "label", "training", "reinforcement", "supervised", "unsupervised", "loss", "decision tree",
  "weight", "deep learning", "gradient descent", "watermark", "accuracy", "data scientist", "Explainable AI", "Machine Learning, ML",
  "Large Language Model, LLM", "data scientist", "x", "w", "b", "overfitting", "RVKFM", "Garbage in, garbage out",
];
const EN_SAY: [RegExp, string][] = [
  [/Artificial Intelligence/g, "Artifishl Intellijens"],
  [/Machine Learning/g, "Mashin Lyorning"],
  [/Garbage in, garbage out/g, "Garbij in, garbij aut"],
  [/Teachable Machine(?:['’]da)?/g, "Tichebl Mashin"],
  [/ChatGPT/g, "Chat Ji Pi Ti"],
  [/Claude/g, "Klod"],
  [/Gemini/g, "Jemini"],
  [/YouTube/g, "Yutub"],
  [/TikTok/g, "Tik-tok"],
  [/Google/g, "Gugl"],
  [/Deep Blue/g, "Dip Blu"],
  [/AlphaGo/g, "Alfa Go"],
  [/AlexNet/g, "Aleksnet"],
  [/ImageNet/g, "Imijnet"],
  [/\bIBM\b/g, "Ay Bi Em"],
  [/\bELIZA\b/g, "Eliza"],
  [/Python/g, "Payton"],
  [/Explainable/g, "Eksplenebl"],
  [/\bMRT\b/g, "em-er-te"],
  [/\bSVET\b/g, "Svet"],
  [/\bBEPUL\b/g, "bepul"],
  [/Excel/g, "Eksel"],
  [/ReLU/g, "Relu"],
  [/\bCD\b/g, "si-di"],
  [/Present Simple(?:['’]ni)?/g, "Prezent Simpl"],
  [/[Dd]eepfake/g, "dipfeyk"],
  [/[Oo]verfitting/g, "overfiting"],
  [/[Uu]nderfitting/g, "anderfiting"],
  [/\blabel\b/g, "leybl"],
  [/\bLLM\b/g, "katta til modeli"],
  [/\bML\b/g, "mashinaviy o'qitish"],
  [/\bGPU\b/g, "videokarta"],
  [/\bk-NN\b/g, "k eng yaqin qo'shni"],
  [/UniBilim['’]/g, "UniBilim"],
  [/\(\+\)/g, "(plyus)"],
  [/\(−\)/g, "(minus)"],
  [/~/g, "taxminan "],
];
export function englishForSpeech(text: string): string {
  let t = text;
  for (const w of EN_DROP) t = t.split(`(${w})`).join("");
  for (const [re, to] of EN_SAY) t = t.replace(re, to);
  return t;
}

/** Raqam, belgi va qisqartmalarni o'qiladigan so'zlarga aylantiradi (standart lotin yozuvida) */
export function uzSpeakable(text: string): string {
  return expandSI(englishForSpeech(text))
    .replace(/(\d)\s*\+\s*(?=\d)/g, "$1 qo'shuv ")
    .replace(/(\d)\s*=\s*(?=\d)/g, "$1 teng ")
    .replace(/(\d+)\s*%/g, (_, n) => `${n} foiz`)
    .replace(/°\s*C/g, " daraja")
    .replace(/°/g, " daraja")
    .replace(/(\d+)[.,](\d+)/g, (_, a, b) => `${numWords(+a)} butun ${numWords(+b)}`)
    .replace(/(\d[\d ]*\d|\d)(?=-(?:yil|dars|modul|sinf|o'rin|daraja|qadam|bosqich|kun|savol|band))/g, (m) => ordinal(numWords(+m.replace(/ /g, ""))))
    .replace(/(\d[\d ]{3,}\d)/g, (m) => numWords(+m.replace(/ /g, "")))
    .replace(/\d+/g, (m) => numWords(+m))
    .replace(/[−–]\s?(?=[a-z])/gi, "minus ")
    .replace(/\s×\s|×/g, " karra ")
    .replace(/\s=\s/g, " teng ")
    .replace(/\s\+\s/g, " qo'shuv ")
    .replace(/→|➜/g, ", ")
    .replace(/\s—\s/g, ", ")
    .replace(/[«»"“”]/g, "")
    .replace(/\bRGB\b/g, "ar-ji-bi")
    .replace(/(\w)-(?=yil|dars|modul|sinf|inchi|nchi|da\b|ga\b|ni\b)/g, "$1 ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Azure (uz-UZ) uchun: oʻ / gʻ va tutuq belgisi standart Unicode'da */
export function uzForTts(text: string): string {
  return uzSpeakable(text)
    .replace(/([OoGg])['’‘ʻ`]/g, "$1ʻ")
    .replace(/(\w)['’`](?=\w)/g, "$1ʼ");
}

/** Ovoz fayli kaliti: matn + ovoz versiyasi bo'yicha qisqa xesh (cyrb53) */
export const VOICE_VER = "v2";
export function segKey(text: string): string {
  const str = VOICE_VER + "|" + text.trim();
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
