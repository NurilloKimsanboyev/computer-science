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
          if (r.isFinal) this.finals.push({ t: String(alt.transcript || "").trim(), c: typeof alt.confidence === "number" && alt.confidence > 0 ? alt.confidence : 0.8 });
          else interim += alt.transcript;
        }
        this.interim = interim.trim();
      };
      sr.onerror = (e: any) => { this.lastErr = String(e?.error || ""); };
      // Chrome jimlikdan keyin o'zi to'xtaydi — javob vaqti tugamaguncha qayta ishga tushiramiz
      sr.onend = () => {
        if (this.interim) { this.finals.push({ t: this.interim, c: 0.6 }); this.interim = ""; }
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
    if (this.interim) { this.finals.push({ t: this.interim, c: 0.6 }); this.interim = ""; }
    const parts = this.finals.filter((f) => f.t);
    const text = parts.map((f) => f.t).join(" ").replace(/\s+/g, " ").trim();
    const words = text ? text.split(" ").length : 0;
    const confidence = parts.length ? parts.reduce((n, f) => n + f.c * f.t.length, 0) / Math.max(1, parts.reduce((n, f) => n + f.t.length, 0)) : 0;
    this.sr = null;
    return { text, confidence: Math.round(confidence * 100) / 100, words };
  }
}
