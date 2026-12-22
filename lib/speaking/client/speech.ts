// Ko'rsatma va savollarni ovozli o'qish (imtihondagi imtihonchi kabi).
// Chrome cheklovlari hisobga olingan:
//  1) ovoz faqat tugma bosilishidan boshlansa ruxsat etiladi → primeSpeech() bosish paytida chaqiriladi;
//  2) uzun matn ~15 soniyadan keyin o'zi to'xtab qoladi → matn jumlalarga bo'linadi va "keep-alive";
//  3) cancel() dan darhol keyin speak() ba'zan jim qoladi → kichik pauza.
let voice: SpeechSynthesisVoice | null = null;

const ok = () => typeof window !== "undefined" && !!window.speechSynthesis;

function pickVoice() {
  const vs = speechSynthesis.getVoices();
  voice =
    vs.find((v) => /en-GB/i.test(v.lang) && /google|natural|online|daniel|serena|libby|sonia|ryan/i.test(v.name)) ||
    vs.find((v) => /en-GB/i.test(v.lang)) ||
    vs.find((v) => /en-US/i.test(v.lang) && /google|natural|online/i.test(v.name)) ||
    vs.find((v) => /^en/i.test(v.lang)) ||
    null;
}

export function initSpeech() {
  if (!ok()) return;
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export const speechSupported = ok;
/** Qurilmada haqiqatan ovoz bormi (Android Telegram ichida speechSynthesis yo'q yoki ovozsiz bo'ladi) */
export const hasVoice = () => ok() && speechSynthesis.getVoices().length > 0;

/** Tugma bosilgan zahoti (await'dan OLDIN) chaqiring: brauzer ovozli o'qishga ruxsat beradi. */
export function primeSpeech() {
  if (!ok()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
    speechSynthesis.resume();
  } catch {
    /* */
  }
}

export const EXAMINER_HELLO = "Hello! This is your examiner. Can you hear me clearly?";
/** Ovozni tekshirish (sozlash ekranidagi tugma) */
export function testSpeech() {
  if (!ok()) return false;
  if (!voice) pickVoice();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(EXAMINER_HELLO);
  if (voice) u.voice = voice;
  u.lang = voice?.lang || "en-GB";
  u.rate = 0.95;
  speechSynthesis.speak(u);
  return true;
}

const chunks = (text: string) => (text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((s) => s.trim()).filter(Boolean);

/** O'qib bo'lgach tugaydi (yoki xavfsizlik taymeri bilan). `onAbort` — to'xtatish ilgagi. */
export function say(text: string, enabled: boolean, onAbort: (fn: () => void) => void): Promise<void> {
  if (!enabled || !ok()) return new Promise((r) => setTimeout(r, 1200));
  if (!voice) pickVoice();
  return new Promise((resolve, reject) => {
    let done = false;
    let stopped = false;
    const parts = chunks(text);
    const total = setTimeout(() => fin(), 3000 + text.length * 90);
    // Chrome'ning "15 soniyadan keyin jim qolish" xatosiga qarshi
    const keep = setInterval(() => {
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      }
    }, 9000);
    function fin() {
      if (done) return;
      done = true;
      clearTimeout(total);
      clearInterval(keep);
      resolve();
    }
    const next = (i: number) => {
      if (stopped || done) return;
      if (i >= parts.length) return fin();
      const u = new SpeechSynthesisUtterance(parts[i]);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || "en-GB";
      u.rate = 0.95;
      let moved = false;
      const go = () => {
        if (moved) return;
        moved = true;
        clearTimeout(guard);
        next(i + 1);
      };
      // bitta jumla uchun ham xavfsizlik taymeri (onend kelmay qolsa)
      const guard = setTimeout(go, 2500 + parts[i].length * 110);
      u.onend = go;
      u.onerror = go;
      speechSynthesis.speak(u);
      speechSynthesis.resume();
    };
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    setTimeout(() => next(0), 60);
    onAbort(() => {
      stopped = true;
      done = true;
      clearTimeout(total);
      clearInterval(keep);
      speechSynthesis.cancel();
      reject(new Error("abort"));
    });
  });
}
