"use client";
// SI ustoz ovozi: brauzerning Web Speech API'si.
// O'zbek ovozi deyarli hech qaysi brauzerda yo'q, shuning uchun:
//   1) o'zbekcha (uz) ovoz bo'lsa — o'sha;
//   2) bo'lmasa turkcha (tr) ovoz: yangi lotin alifbosi (Ş Ç Ö Ğ) turkchaga juda yaqin o'qiladi,
//      qolgan farqlar (x, q, j, raqamlar) quyida o'zbekcha talaffuzga moslanadi.
import { toNew } from "@/lib/i18n/translit";
import { uzSpeakable } from "./uzSpeech";
export { numWords } from "./uzSpeech";

let voice: SpeechSynthesisVoice | null = null;
let mode: "uz" | "tr" | "other" = "other";

export const speechOk = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function pickVoice() {
  if (!speechOk()) return;
  const vs = speechSynthesis.getVoices();
  const uz = vs.find((v) => /^uz/i.test(v.lang));
  const tr = vs.find((v) => /^tr/i.test(v.lang) && /google|natural|online|yelda|emel|ahmet/i.test(v.name)) || vs.find((v) => /^tr/i.test(v.lang));
  voice = uz || tr || null;
  mode = uz ? "uz" : tr ? "tr" : "other";
}

export function initVoice() {
  if (!speechOk()) return;
  pickVoice();
  speechSynthesis.addEventListener?.("voiceschanged", pickVoice);
}
export const voiceMode = () => mode;

/** Nutq uchun matnni tayyorlaydi */
export function speakable(text: string): string {
  let t = toNew(uzSpeakable(text));
  if (mode !== "uz") {
    t = t
      .replace(/ʼ|'|’/g, "")
      .replace(/x/g, "h")
      .replace(/X/g, "H")
      .replace(/q/g, "k")
      .replace(/Q/g, "K")
      .replace(/j/g, "c")
      .replace(/J/g, "C")
      .replace(/ğ/g, "g")
      .replace(/Ğ/g, "G");
  }
  return t;
}

/** Bitta gapni o'qiydi. onWord — har so'z chegarasida (lablar harakati uchun). */
export function speakOne(text: string, rate: number, onWord: () => void): { done: Promise<boolean>; stop: () => void } {
  let stopped = false;
  let finish: (ok: boolean) => void = () => {};
  const done = new Promise<boolean>((r) => (finish = r));
  if (!speechOk()) {
    setTimeout(() => finish(true), Math.max(1500, text.length * 55));
    return { done, stop: () => { stopped = true; finish(false); } };
  }
  if (!voice) pickVoice();
  const u = new SpeechSynthesisUtterance(speakable(text));
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "tr-TR";
  u.rate = rate;
  u.pitch = 1.05;
  u.onboundary = () => onWord();
  u.onend = () => finish(!stopped);
  u.onerror = () => finish(false);
  // Chrome xatosi: ba'zan onend kelmaydi — xavfsizlik taymeri
  const guard = setTimeout(() => finish(!stopped), 4000 + text.length * 120 / rate);
  done.then(() => clearTimeout(guard));
  speechSynthesis.speak(u);
  return {
    done,
    stop: () => {
      stopped = true;
      speechSynthesis.cancel();
      finish(false);
    },
  };
}

export function stopAll() {
  if (speechOk()) speechSynthesis.cancel();
}
