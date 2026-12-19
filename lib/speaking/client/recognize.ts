// Nutqni matnga o'girish (Web Speech API, brauzerning o'zida).
// AI ustoz (Claude) audioni eshitmaydi — u shu matn, nutq tezligi va tanish ishonchi bo'yicha baholaydi.
// Chrome, Edge va Safari qo'llab-quvvatlaydi; Firefox'da matn bo'lmaydi (audio baribir saqlanadi).

type SR = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: any) => void) | null; onend: (() => void) | null; onerror: ((e: any) => void) | null;
};

const Ctor = (): (new () => SR) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export const asrSupported = () => !!Ctor();

/**
 * Ilovalar ichidagi brauzerlar (Telegram, Instagram, Facebook…): ularda nutqni matnga o'girish ishlamaydi,
 * hatto SpeechRecognition obyekti mavjud bo'lsa ham.
 */
export function inAppBrowser(): { app: string; android: boolean; ios: boolean } | null {
  if (typeof window === "undefined") return null;
  const ua = navigator.userAgent || "";
  const android = /Android/i.test(ua);
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const w = window as unknown as Record<string, unknown>;
  let app = "";
  if ("TelegramWebviewProxy" in w || "TelegramWebviewProxyProto" in w || /Telegram/i.test(ua)) app = "Telegram";
  else if (/Instagram/i.test(ua)) app = "Instagram";
  else if (/FBAN|FBAV|FB_IAB/i.test(ua)) app = "Facebook";
  else if (/Line\//i.test(ua)) app = "Line";
  else if (android && /; wv\)/.test(ua)) app = "ilova";
  else if (ios && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) app = "ilova";
  return app ? { app, android, ios } : null;
}

/**
 * Nutqni tanib olish haqiqatda ishlayaptimi — qisqa sinov (imtihon boshlanishidan oldin, urinish sarflanmasidan).
 * "ok" — ishga tushdi; "no" — brauzer rad etdi; "unknown" — aniq emas (davom etamiz).
 */
export function probeAsr(lang = "en-GB", ms = 1600): Promise<"ok" | "no" | "unknown"> {
  const C = Ctor();
  if (!C) return Promise.resolve("no");
  return new Promise((res) => {
    let done = false;
    const finish = (v: "ok" | "no" | "unknown") => {
      if (done) return;
      done = true;
      clearTimeout(t);
      try { sr.abort(); } catch { /* */ }
      res(v);
    };
    const sr = new C() as SR & { onstart?: (() => void) | null; onaudiostart?: (() => void) | null };
    sr.lang = lang;
    sr.continuous = true;
    sr.interimResults = true;
    let started = false;
    sr.onstart = () => { started = true; };
    sr.onaudiostart = () => { started = true; };
    sr.onerror = (e: any) => {
      const c = String(e?.error || "");
      // "no-speech" / "aborted" — xizmat ishlayapti, shunchaki gapirilmadi
      finish(c === "no-speech" || c === "aborted" ? "ok" : "no");
    };
    sr.onresult = () => finish("ok");
    sr.onend = () => finish(started ? "ok" : "no");
    const t = setTimeout(() => finish(started ? "ok" : "unknown"), ms);
    try { sr.start(); } catch { finish("no"); }
  });
}

export type AsrResult = { text: string; confidence: number; words: number };

export class Recognizer {
  private sr: SR | null = null;
  private active = false;
  private finals: { t: string; c: number }[] = [];
  private interim = "";
  private lastErr = "";

  start(lang = "en-GB") {
    const C = Ctor();
    if (!C) return;
    this.finals = [];
    this.interim = "";
    this.active = true;
    const make = () => {
      const sr = new C();
      sr.lang = lang;
      sr.continuous = true;
      sr.interimResults = true;
      sr.maxAlternatives = 1;
      sr.onresult = (e: any) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          const alt = r[0];
          if (r.isFinal) this.finals.push({ t: String(alt.transcript || "").trim(), c: typeof alt.confidence === "number" && alt.confidence > 0 ? alt.confidence : -1 });
          else interim += alt.transcript;
        }
        this.interim = interim.trim();
      };
      sr.onerror = (e: any) => { this.lastErr = String(e?.error || ""); };
      // Chrome jimlikdan keyin o'zi to'xtaydi — javob vaqti tugamaguncha qayta ishga tushiramiz
      sr.onend = () => {
        if (this.interim) { this.finals.push({ t: this.interim, c: -1 }); this.interim = ""; }
        if (this.active && this.lastErr !== "not-allowed" && this.lastErr !== "service-not-allowed") {
          try { make().start(); } catch { /* */ }
        }
      };
      this.sr = sr;
      return sr;
    };
    try { make().start(); } catch { this.active = false; }
  }

  /** To'xtatadi va yig'ilgan matnni qaytaradi (oxirgi bo'lak kelishi uchun qisqa kutadi) */
  async stop(): Promise<AsrResult> {
    this.active = false;
    const sr = this.sr;
    if (sr) {
      await new Promise<void>((res) => {
        const prev = sr.onend;
        const t = setTimeout(res, 900);
        sr.onend = () => { prev?.(); clearTimeout(t); res(); };
        try { sr.stop(); } catch { res(); }
      });
    }
    if (this.interim) { this.finals.push({ t: this.interim, c: -1 }); this.interim = ""; }
    const parts = this.finals.filter((f) => f.t);
    const text = parts.map((f) => f.t).join(" ").replace(/\s+/g, " ").trim();
    const words = text ? text.split(" ").length : 0;
    // ishonch faqat brauzer o'zi ma'lum qilgan bo'laklardan hisoblanadi (noma'lum bo'laklar o'rtachani tushirmaydi)
    const known = parts.filter((f) => f.c > 0);
    const kLen = known.reduce((n, f) => n + f.t.length, 0);
    const confidence = kLen ? known.reduce((n, f) => n + f.c * f.t.length, 0) / kLen : 0;
    this.sr = null;
    return { text, confidence: Math.round(confidence * 100) / 100, words };
  }
}
