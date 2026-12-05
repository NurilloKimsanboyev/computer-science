import { Lang, wordsEn, wordsUz, wordsHome, sentencesEn, sentencesUz, codeSnippets, proParagraphs } from "./typingText";

/* ============ keyboard & fingers ============ */
export const FINGERS = [
  { id: "lp", name: "Chap jimjiloq", color: "#f472b6" },
  { id: "lr", name: "Chap nomsiz", color: "#fb923c" },
  { id: "lm", name: "Chap o'rta", color: "#facc15" },
  { id: "li", name: "Chap ko'rsatkich", color: "#34d399" },
  { id: "ri", name: "O'ng ko'rsatkich", color: "#22d3ee" },
  { id: "rm", name: "O'ng o'rta", color: "#60a5fa" },
  { id: "rr", name: "O'ng nomsiz", color: "#a78bfa" },
  { id: "rp", name: "O'ng jimjiloq", color: "#e879f9" },
  { id: "th", name: "Bosh barmoq", color: "#94a3b8" },
] as const;

const fingerKeys: Record<string, string> = {
  lp: "`1qaz", lr: "2wsx", lm: "3edc", li: "45rtfgvb", ri: "67yuhjnm", rm: "8ik,", rr: "9ol.", rp: "0p;/-=[]'\\", th: " ",
};
export const fingerOf = (k: string): (typeof FINGERS)[number] | undefined => {
  const f = Object.entries(fingerKeys).find(([, ks]) => ks.includes(k));
  return FINGERS.find((x) => x.id === f?.[0]);
};

export const rows: { k: string; label?: string; w?: number }[][] = [
  [..."`1234567890-=".split("").map((k) => ({ k })), { k: "Backspace", label: "⌫", w: 2 }],
  [{ k: "Tab", label: "Tab", w: 1.5 }, ..."qwertyuiop[]".split("").map((k) => ({ k })), { k: "\\", w: 1.5 }],
  [{ k: "Caps", label: "Caps", w: 1.8 }, ..."asdfghjkl;'".split("").map((k) => ({ k })), { k: "Enter", label: "Enter", w: 2.2 }],
  [{ k: "ShiftL", label: "Shift", w: 2.3 }, ..."zxcvbnm,./".split("").map((k) => ({ k })), { k: "ShiftR", label: "Shift", w: 2.7 }],
  [{ k: " ", label: "Space", w: 7 }],
];

const shiftMap: Record<string, string> = {};
(() => {
  const a = "~!@#$%^&*()_+";
  const aTo = "`1234567890-=";
  for (let i = 0; i < a.length; i++) shiftMap[a[i]] = aTo[i];
  Object.assign(shiftMap, { "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" });
})();

/** Yangi alifbo harfi qaysi tugmalar bilan yoziladi (alohida tugma bo'lmagan klaviaturalar uchun) */
export const NEW_COMBO: Record<string, string[]> = {
  "ş": ["sh"], "Ş": ["Sh", "SH"], "ç": ["ch"], "Ç": ["Ch", "CH"],
  "ö": ["o'", "o`", "o’", "o‘", "oʻ"], "Ö": ["O'", "O`", "O’", "O‘", "Oʻ"],
  "ğ": ["g'", "g`", "g’", "g‘", "gʻ"], "Ğ": ["G'", "G`", "G’", "G‘", "Gʻ"],
  "ʼ": ["'", "`", "’", "‘", "ʻ"],
};

/**
 * Bitta tugma bosilishini baholaydi (yangi alifbo harflari ikki tugma bilan ham yoziladi).
 * pend — oldingi bosilgan birinchi tugma (masalan "s" → keyingi "h" bilan "ş").
 * Natija: "ok" (to'g'ri), "bad" (xato), "wait" (ikki tugmali harfning birinchi qismi qabul qilindi).
 */
export function judgeKey(expected: string, pend: string, key: string): "ok" | "bad" | "wait" {
  if (key === expected) return "ok";
  const combos = NEW_COMBO[expected];
  if (!combos) return "bad";
  if (pend) return combos.includes(pend + key) ? "ok" : "bad";
  if (combos.some((c) => c.length > 1 && c[0] === key)) return "wait";
  return combos.includes(key) ? "ok" : "bad";
}

export function keyFor(ch: string): { key: string; shift: "L" | "R" | null } {
  if (!ch) return { key: "", shift: null };
  if (NEW_COMBO[ch]) ch = NEW_COMBO[ch][0][0]; // ko'rsatma: birinchi tugma
  let key = ch;
  let shift = false;
  if (ch >= "A" && ch <= "Z") {
    key = ch.toLowerCase();
    shift = true;
  } else if (shiftMap[ch]) {
    key = shiftMap[ch];
    shift = true;
  }
  if (!shift) return { key, shift: null };
  const f = fingerOf(key)?.id ?? "li";
  // shift is pressed by the opposite hand
  return { key, shift: f.startsWith("l") ? "R" : "L" };
}

/* ============ lessons ============ */
export type LessonKind = "letters" | "words" | "caps" | "punct" | "apos" | "nums" | "symbols" | "sentences" | "code" | "pro";
export type TypingLesson = {
  id: string;
  level: "Boshlang'ich" | "O'rta" | "Ilg'or" | "Pro";
  title: string;
  desc: string;
  keys: string;
  allowed: string;
  kind: LessonKind;
  goal: number;
  len: number;
  tips: string[];
};

export const typingLessons: TypingLesson[] = [
  { id: "home1", level: "Boshlang'ich", title: "Bosh qator: A S D F  J K L ;", desc: "Barmoqlar doim shu tugmalarda 'dam oladi'. F va J tugmasidagi chiziqchani sezing.", keys: "asdfjkl;", allowed: "asdfjkl;", kind: "letters", goal: 8, len: 110, tips: ["Ko'rsatkich barmoqlar F va J ustida.", "Klaviaturaga qaramang.", "Har bosishdan keyin barmoqni bosh qatorga qaytaring."] },
  { id: "home2", level: "Boshlang'ich", title: "G va H", desc: "Ko'rsatkich barmoqlar ichkariga cho'ziladi: chap — G, o'ng — H.", keys: "gh", allowed: "asdfjkl;gh", kind: "letters", goal: 10, len: 110, tips: ["Cho'zilgach barmoqni F yoki J ga qaytaring."] },
  { id: "top1", level: "Boshlang'ich", title: "Yuqori qator: E I R U", desc: "Barmoqlar bir qator yuqoriga cho'ziladi va qaytadi.", keys: "eiru", allowed: "asdfjkl;ghieru", kind: "letters", goal: 12, len: 120, tips: ["Qo'l kafti joyida turadi, faqat barmoq harakatlanadi."] },
  { id: "top2", level: "Boshlang'ich", title: "Yuqori qator: T Y O P W Q", desc: "Yuqori qatorning qolgan harflari.", keys: "tyopwq", allowed: "asdfjkl;ghierutyopwq", kind: "letters", goal: 14, len: 130, tips: ["Jimjiloq barmoq Q va P ni bosadi."] },
  { id: "bottom", level: "Boshlang'ich", title: "Pastki qator: Z X C V B N M , .", desc: "Pastki qator va vergul, nuqta.", keys: "zxcvbnm,.", allowed: "abcdefghijklmnopqrstuvwxyz;,.", kind: "letters", goal: 16, len: 140, tips: ["Barmoqlarni pastga bukib bosing, bilakni ko'tarmang."] },
  { id: "words1", level: "O'rta", title: "Barcha harflar: so'zlar", desc: "Endi haqiqiy so'zlar. Bo'sh joyni bosh barmoq bilan bosing.", keys: "", allowed: "abcdefghijklmnopqrstuvwxyz", kind: "words", goal: 20, len: 170, tips: ["Bo'sh joy — bosh barmoq (qaysi bo'lsa ham).", "Ritmni bir xil ushlang."] },
  { id: "caps", level: "O'rta", title: "Katta harflar (Shift)", desc: "Shift'ni bosh qatorga qarama-qarshi qo'l bilan bosing: chap harf — o'ng Shift.", keys: "Shift", allowed: "", kind: "caps", goal: 20, len: 160, tips: ["Chap qo'l harfi uchun o'ng Shift, o'ng qo'l harfi uchun chap Shift."] },
  { id: "punct", level: "O'rta", title: "Tinish belgilari", desc: "Nuqta, vergul, ikki nuqta, savol va undov belgilari.", keys: ". , : ! ?", allowed: "", kind: "punct", goal: 22, len: 190, tips: ["Jimjiloq barmoq ; ' / tugmalarini boshqaradi."] },
  { id: "apos", level: "O'rta", title: "Yangi harflar: Ö Ğ Ş Ç", desc: "Yangi o'zbek alifbosi harflari. Klaviaturada alohida tugma bo'lmasa: ş = s+h, ç = c+h, ö = o+', ğ = g+', tutuq ʼ = '.", keys: "ş ç ö ğ ʼ", allowed: "", kind: "apos", goal: 22, len: 160, tips: ["Ş uchun avval S, keyin H bosing; Ö uchun O, keyin apostrof (').", "Klaviaturangizda yangi harflar bo'lsa (o'zbek tartibi), ularni to'g'ridan-to'g'ri bosishingiz ham mumkin."] },
  { id: "nums1", level: "Ilg'or", title: "Raqamlar 1 2 3 4 5", desc: "Yuqori qator raqamlari — chap qo'l.", keys: "12345", allowed: "12345", kind: "nums", goal: 15, len: 100, tips: ["Har barmoq o'z ustunini bosadi: jimjiloq 1, nomsiz 2, o'rta 3, ko'rsatkich 4 va 5."] },
  { id: "nums2", level: "Ilg'or", title: "Raqamlar 6 7 8 9 0", desc: "O'ng qo'l raqamlari.", keys: "67890", allowed: "1234567890", kind: "nums", goal: 15, len: 110, tips: ["6 va 7 — o'ng ko'rsatkich."] },
  { id: "symbols", level: "Ilg'or", title: "Belgilar: @ # $ % & * ( ) - _ = +", desc: "Dasturlash va pochta manzillari uchun zarur belgilar.", keys: "@#$%&*()-_=+", allowed: "", kind: "symbols", goal: 15, len: 110, tips: ["Belgilar Shift bilan yoziladi, keyboard ko'rsatadi."] },
  { id: "sentences", level: "Ilg'or", title: "Jumlalar", desc: "Katta harf, tinish belgilari va so'zlar bir joyda.", keys: "", allowed: "", kind: "sentences", goal: 28, len: 260, tips: ["Jumla oxirini oldindan o'qing: ko'zingiz barmog'ingizdan oldinda bo'lsin."] },
  { id: "speed", level: "Pro", title: "Tezlik mashqi (40 WPM)", desc: "Mashhur so'zlar uzun matnda. Maqsad — 40 so'z/daqiqa.", keys: "", allowed: "", kind: "words", goal: 40, len: 330, tips: ["Tezlikka erishish uchun avval ritm, keyin tezlik."] },
  { id: "code", level: "Pro", title: "Kod yozish", desc: "Qavslar, tirnoqlar va operatorlar: dasturchilar uchun.", keys: "{}[]<>=;\"", allowed: "", kind: "code", goal: 35, len: 240, tips: ["Qavslarni juft tuting: ochilganini darhol yoping."] },
  { id: "master", level: "Pro", title: "Ustoz: aralash matn", desc: "Raqamlar, belgilar, katta harflar — hammasi bitta paragrafda. Maqsad — 60 WPM.", keys: "", allowed: "", kind: "pro", goal: 60, len: 380, tips: ["Nafas oling, yelkalarni bo'shating, xatodan keyin to'xtamang."] },
];

export const lessonById = (id: string) => typingLessons.find((l) => l.id === id);

/* ============ generators ============ */
const rnd = Math.random;
const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)];
const wordList = (lang: Lang) => (lang === "uz" ? wordsUz : wordsEn);

function fill(len: number, gen: () => string): string {
  const out: string[] = [];
  let n = 0;
  while (n < len) {
    const t = gen();
    out.push(t);
    n += t.length + 1;
  }
  return out.join(" ").trim();
}

function pseudoWord(allowed: string, keys: string): string {
  const n = 2 + Math.floor(rnd() * 4);
  let s = "";
  for (let i = 0; i < n; i++) {
    const pool = keys && rnd() < 0.65 ? keys : allowed;
    s += pool[Math.floor(rnd() * pool.length)];
  }
  return s;
}

const SYMBOL_TPL = [
  () => `user${Math.floor(rnd() * 90 + 10)}@mail.uz`,
  () => `#${pick(["tez", "kod", "type", "pro", "mashq"])}`,
  () => `${Math.floor(rnd() * 90 + 10)}%`,
  () => `$${Math.floor(rnd() * 900 + 100)}`,
  () => `(${pick(["a", "x", "n"])}+${pick(["b", "y", "m"])})*2`,
  () => `${pick(["a", "b", "c"])}&${pick(["d", "e", "f"])}`,
  () => `my_name-${Math.floor(rnd() * 9 + 1)}`,
  () => `${Math.floor(rnd() * 9 + 1)}+${Math.floor(rnd() * 9 + 1)}=${Math.floor(rnd() * 9 + 10)}`,
];

export function makeText(l: TypingLesson, lang: Lang = "uz"): string {
  switch (l.kind) {
    case "letters": {
      const allowedSet = new Set(l.allowed.split(""));
      const real = [...wordsHome, ...wordsEn, ...wordsUz].filter((w) => w.length >= 2 && w.split("").every((c) => allowedSet.has(c)));
      return fill(l.len, () => (real.length > 6 && rnd() < 0.45 ? pick(real) : pseudoWord(l.allowed, l.keys)));
    }
    case "words":
      return fill(l.len, () => pick(wordList(lang)));
    case "caps":
      return fill(l.len, () => {
        const w = pick(wordList(lang));
        return rnd() < 0.15 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1);
      });
    case "punct": {
      const s = lang === "uz" ? sentencesUz : sentencesEn;
      return fill(l.len, () => pick(s));
    }
    case "apos": {
      const w = wordsUz.filter((x) => /[şçöğʼ]/i.test(x));
      return fill(l.len, () => pick(w));
    }
    case "nums":
      return fill(l.len, () => {
        const n = 2 + Math.floor(rnd() * 4);
        let s = "";
        for (let i = 0; i < n; i++) s += l.allowed[Math.floor(rnd() * l.allowed.length)];
        return s;
      });
    case "symbols":
      return fill(l.len, () => pick(SYMBOL_TPL)());
    case "sentences":
      return fill(l.len, () => pick(lang === "uz" ? sentencesUz : sentencesEn));
    case "code":
      return fill(l.len, () => pick(codeSnippets));
    case "pro":
      return fill(l.len, () => pick(proParagraphs[lang]));
  }
}

export type TestMode = "words" | "sentences" | "mixed";
export function makeTestText(lang: Lang, mode: TestMode, words = 220): string {
  if (mode === "sentences") return fill(words * 6, () => pick(lang === "uz" ? sentencesUz : sentencesEn));
  if (mode === "mixed") {
    return fill(words * 5.5, () => {
      const w = pick(wordList(lang));
      const r = rnd();
      if (r < 0.15) return w[0].toUpperCase() + w.slice(1) + pick([",", ".", "!", "?"]);
      if (r < 0.25) return String(Math.floor(rnd() * 900 + 10));
      return w;
    });
  }
  return fill(words * 5.5, () => pick(wordList(lang)));
}

export function gameWords(lang: Lang): string[] {
  // o'yinlarda faqat oddiy lotin harflaridan iborat so'zlar (yangi harflarsiz — har qanday klaviaturada yoziladi)
  return wordList(lang).filter((w) => /^[a-z]+$/.test(w) && w.length >= 3 && w.length <= 9);
}

/* ============ scoring ============ */
export const calcWpm = (okChars: number, ms: number) => (ms > 0 ? Math.round((okChars / 5 / (ms / 60000)) * 10) / 10 : 0);
export const calcAcc = (ok: number, bad: number) => (ok + bad === 0 ? 100 : Math.round((ok / (ok + bad)) * 1000) / 10);

export function starsFor(l: TypingLesson, wpm: number, acc: number): number {
  if (acc < 90 || wpm < l.goal * 0.7) return 0;
  if (acc >= 98 && wpm >= l.goal * 1.25) return 3;
  if (acc >= 95 && wpm >= l.goal) return 2;
  return 1;
}

export const ranks = [
  { min: 0, name: "Yangi boshlovchi", emoji: "🐣", note: "Klaviatura bilan endigina tanishyapsiz" },
  { min: 15, name: "O'rganuvchi", emoji: "🐥", note: "Bosh qator va asosiy harflar" },
  { min: 25, name: "O'rta", emoji: "🚶", note: "Ko'pchilik oddiy foydalanuvchi darajasi" },
  { min: 40, name: "Yaxshi", emoji: "🏃", note: "Ish uchun yetarli, kasbiy daraja" },
  { min: 55, name: "Tez", emoji: "🚴", note: "Ofis xodimlaridan tezroq" },
  { min: 70, name: "Pro", emoji: "🏎️", note: "Professional daraja" },
  { min: 90, name: "Ustoz", emoji: "🚀", note: "Ustoz darajasi" },
];
export const rankFor = (wpm: number) => [...ranks].reverse().find((r) => wpm >= r.min) ?? ranks[0];
