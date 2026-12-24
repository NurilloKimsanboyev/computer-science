"use client";
// Audio o'qish: gap-gap o'qiydi, keyingi gaplarni oldindan tayyorlaydi, qaysi so'z o'qilayotganini aytib turadi.
import { enKey } from "@/lib/english/voiceKey";
import type { Doc, Ref, Unit } from "./types";
import { cloudSay, Neural, type Clip, type Voice } from "./voices";

export type NState = "idle" | "load" | "play" | "pause";
export type NEvents = {
  onState: (s: NState, info?: string) => void;
  onUnit: (u: Unit | null) => void;
  onWord: (u: Unit, r: Ref) => void;
  /** qism tugadi */
  onEnd: () => void;
  onError: (msg: string) => void;
  onHint: (msg: string) => void;
};
/** Ovozsiz qisqa yozuv: bosish paytida ijro etilsa, iPhone keyingi (kechikib keladigan) ovozlarga ham ruxsat beradi */
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

export class Narrator {
  private a = new Audio();
  private doc: Doc | null = null;
  private p = 0;
  private i = 0;
  private us: Unit[] = [];
  private clips = new Map<string, Promise<Clip>>();
  private run = 0;
  private raf = 0;
  private st: NState = "idle";
  private neural: Neural | null = null;
  private voice: Voice | null = null;
  private keep: ReturnType<typeof setInterval> | null = null;
  rate = 1;
  constructor(private ev: NEvents) { this.a.preload = "auto"; }
  get state() { return this.st; }
  private set(s: NState, info?: string) { this.st = s; this.ev.onState(s, info); if ("mediaSession" in navigator) navigator.mediaSession.playbackState = s === "play" ? "playing" : s === "idle" ? "none" : "paused"; }

  setVoice(v: Voice) {
    if (this.voice?.id === v.id) return;
    this.voice = v;
    this.flush();
    const k = v.kind === "hq" || v.kind === "lite" ? v.kind : null;
    if (this.neural && this.neural.kind !== k) { this.neural.dispose(); this.neural = null; }
    // ovoz turi o'zgarsa gaplar boshqacha bo'linadi — shu so'zdan qayta boshlaymiz
    const r = this.us[this.i]?.w[0], on = this.st === "play" || this.st === "load";
    if (!this.doc || !r) return;
    if (on) void this.play(this.doc, r.p, r.i);
    else { const d = this.doc, id = ++this.run; void this.units(d, r.p).then((us) => { if (id !== this.run) return; this.us = us; this.p = r.p; this.i = Math.max(0, us.findIndex((u) => u.w.some((x) => x.p === r.p && x.i === r.i))); }); }
  }
  setRate(r: number) {
    this.rate = r;
    this.a.playbackRate = r;
    if (this.st === "play" && this.speaking) void this.go(); // brauzer ovozi tezlikni faqat yangi gapda o'zgartiradi
  }
  private speaking = false;

  /** Bosish paytida chaqiring. from — so'z (yo'q bo'lsa bet boshidan) */
  async play(doc: Doc, p: number, word?: number) {
    this.unlock();
    this.doc = doc;
    this.flushSoft();
    const id = ++this.run;
    this.set("load");
    this.us = await this.units(doc, p);
    if (id !== this.run) return;
    this.p = p;
    this.i = 0;
    if (word !== undefined) {
      const k = this.us.findIndex((u) => u.w.some((r) => r.p === p && r.i === word));
      if (k >= 0) this.i = k;
      else if (p > 0) { // gap oldingi betda boshlangan
        const b = await this.units(doc, p - 1), q = b.findIndex((u) => u.w.some((r) => r.p === p && r.i === word));
        if (id !== this.run) return;
        if (q >= 0) { this.us = b; this.p = p - 1; this.i = q; }
      }
    }
    void this.go();
  }
  /** Betdagi gaplar tanlangan ovozga moslab: tayyor ovoz — butun xatboshi, boshqalar — gap-gap */
  private async units(doc: Doc, p: number) {
    const us = await doc.units(p), clip = this.voice?.kind === "clip";
    return us.flatMap((u) => (clip ? (u.clip ? [u] : []) : u.clip ? u.parts! : [u]));
  }
  private unlock() { if (!this.a.src) { this.a.src = SILENT; this.a.play().catch(() => {}); } }
  pause() {
    if (this.st !== "play" && this.st !== "load") return;
    this.halt();
    this.set("pause");
  }
  resume() { if (this.st === "pause" && this.doc) { this.unlock(); if (this.a.dataset.u === String(this.uid) && this.a.src.startsWith("blob") && this.a.currentTime > 0 && !this.a.ended) this.playClip(++this.run, this.us[this.i], true); else void this.go(); } }
  private uid = 0;
  stop() { this.halt(); this.flushSoft(); this.doc = null; this.ev.onUnit(null); this.set("idle"); }
  async skip(d: 1 | -1) {
    if (!this.doc) return;
    this.i += d;
    if (this.i < 0) {
      let q = this.p - 1;
      const id = ++this.run;
      while (q >= 0) { const u = await this.units(this.doc, q); if (id !== this.run) return; if (u.length) { this.us = u; this.p = q; this.i = u.length - 1; break; } q--; }
      if (q < 0) this.i = 0;
    }
    void this.go();
  }
  private halt() {
    this.run++;
    cancelAnimationFrame(this.raf);
    this.a.pause();
    this.speaking = false;
    if (this.keep) clearInterval(this.keep);
    this.keep = null;
    try { speechSynthesis.cancel(); } catch { /* */ }
  }

  /** Joriy gapni o'qish, tugagach keyingisiga o'tish */
  private async go() {
    this.halt();
    const id = this.run, doc = this.doc, v = this.voice;
    if (!doc || !v) return;
    while (this.i >= this.us.length) {
      if (this.p + 1 >= doc.count) { this.ev.onUnit(null); this.set("idle"); this.ev.onEnd(); return; }
      const u = await this.units(doc, this.p + 1);
      if (id !== this.run) return;
      this.p++; this.us = u; this.i = 0;
    }
    const u = this.us[this.i];
    this.ev.onUnit(u);
    if (v.kind === "device") return this.speakDevice(id, u, v);
    void this.ahead(id, doc);
    let c: Clip;
    try {
      const t = setTimeout(() => id === this.run && this.set("load"), 120);
      try { c = await this.clip(u, v); } finally { clearTimeout(t); }
    } catch (e) {
      if (id !== this.run || (e as Error).message === "drop") return;
      this.halt();
      this.set("pause");
      this.ev.onError(v.kind === "cloud" ? (e as Error).message : "Tabiiy ovoz yuklanmadi. Internetni tekshiring yoki boshqa ovozni tanlang.");
      return;
    }
    if (id !== this.run) return;
    this.uid++;
    this.a.dataset.u = String(this.uid);
    this.a.src = c.url;
    this.playClip(id, u, false);
  }
  private next = (id: number) => { if (id !== this.run) return; this.i++; void this.go(); };
  private playClip(id: number, u: Unit, cont: boolean) {
    const a = this.a;
    a.playbackRate = a.defaultPlaybackRate = this.rate;
    a.onended = () => { const g = /[.!?…]["'”’)]*$/.test(u.text) ? 170 : 60; setTimeout(() => this.next(id), g / this.rate); };
    a.onerror = () => { if (id !== this.run) return; this.clips.delete(u.text); this.halt(); this.set("pause"); this.ev.onError("Ovoz fayli ochilmadi. Internetni tekshiring yoki boshqa ovozni tanlang."); };
    this.set("play");
    if (cont) this.ev.onUnit(u);
    a.play().then(() => {
      // so'z o'rni: vaqt ulushi harf ulushiga teng, tinish belgilaridagi to'xtash ham hisobga olinadi
      const cost = weights(u);
      let last = -1;
      const tick = () => {
        if (id !== this.run) return;
        const d = a.duration;
        if (d > 0 && isFinite(d)) {
          const k = Math.min(1, Math.max(0, (a.currentTime - 0.04) / Math.max(0.2, d - 0.14)));
          let j = 0;
          while (j + 1 < cost.length && cost[j + 1] <= k) j++;
          if (j !== last) { last = j; this.ev.onWord(u, u.w[j]); }
        }
        this.raf = requestAnimationFrame(tick);
      };
      tick();
    }, (e: Error) => {
      if (id !== this.run || e.name === "AbortError" || e.name === "NotSupportedError") return;
      this.halt();
      this.set("pause");
      this.ev.onError("Ovozni boshlash uchun ▶ tugmasini yana bir marta bosing.");
    });
  }
  private speakDevice(id: number, u: Unit, v: Voice) {
    let first = true;
    try {
      const s = new SpeechSynthesisUtterance(u.text), sv = speechSynthesis.getVoices().find((x) => x.voiceURI === v.key);
      if (sv) s.voice = sv;
      s.lang = v.lang;
      s.rate = this.rate * 0.95;
      s.onstart = () => { if (id === this.run && first) { first = false; this.set("play"); this.ev.onWord(u, u.w[0]); } };
      s.onboundary = (e) => { if (id !== this.run) return; let j = 0; while (j + 1 < u.w.length && u.w[j + 1].at <= e.charIndex) j++; this.ev.onWord(u, u.w[j]); };
      s.onend = () => this.next(id);
      s.onerror = (e) => { if (id !== this.run || e.error === "canceled" || e.error === "interrupted") return; this.halt(); this.set("pause"); this.ev.onError("Bu qurilmada tanlangan ovoz ishlamadi. Boshqa ovozni tanlang."); };
      this.speaking = true;
      this.set("play");
      speechSynthesis.speak(s);
      // tovush umuman boshlanmasa (ba'zi Android'larda) foydalanuvchi kutib qolmasin
      setTimeout(() => { if (id === this.run && first && !speechSynthesis.speaking && !speechSynthesis.pending) s.onerror?.({ error: "synthesis-failed" } as SpeechSynthesisErrorEvent); }, 4000);
    } catch { this.set("pause"); this.ev.onError("Bu brauzerda ovozli o'qish yo'q. Tabiiy ovozni tanlang."); }
  }

  /* ───────── tayyorlash ───────── */
  private clip(u: Unit, v: Voice): Promise<Clip> {
    let c = this.clips.get(u.text);
    if (!c) {
      c = v.kind === "clip" ? Promise.resolve({ url: `/en-audio/${enKey(u.text)}.mp3`, dur: 0 }) : v.kind === "cloud" ? cloudSay(u.text, v) : this.engine(v).say(tidy(u.text), v.key);
      this.clips.set(u.text, c);
      c.catch(() => this.clips.delete(u.text));
      if (this.clips.size > 24) { const k = this.clips.keys().next().value!; this.free(k); }
    }
    return c;
  }
  private engine(v: Voice) {
    if (!this.neural) { this.neural = new Neural(v.kind as "hq" | "lite"); this.neural.onLoad = (p) => { if (this.st === "load") this.ev.onState("load", p < 1 ? `Ovoz yuklanmoqda: ${Math.round(p * 100)}%` : "Ovoz tayyorlanmoqda…"); }; this.neural.onSlow = () => this.ev.onHint(v.kind === "hq" ? "Qurilma bu ovozga zo'rg'a ulguryapti. Uzilsa, «yengil» ovozni tanlang." : "Qurilma sekin: gaplar orasida biroz kutish bo'lishi mumkin."); const n = this.neural; n.ready().catch(() => { if (this.neural === n) { n.dispose(); this.neural = null; } }); }
    return this.neural;
  }
  /** Keyingi gaplar oldindan tayyorlanadi: tinglashda uzilish bo'lmasin */
  private async ahead(id: number, doc: Doc) {
    const v = this.voice!;
    if (v.kind === "device") return;
    let left = v.kind === "cloud" ? 2 : 2 + (this.neural?.width ?? 1), p = this.p, i = this.i + 1, us = this.us;
    // joriy gap birinchi navbatda
    void this.clip(this.us[this.i], v).catch(() => {});
    while (left > 0) {
      if (i >= us.length) { if (++p >= doc.count) return; us = await this.units(doc, p); i = 0; if (id !== this.run) return; if (!us.length) continue; }
      void this.clip(us[i++], v).catch(() => {});
      left--;
    }
  }
  private free(k: string) { const c = this.clips.get(k); this.clips.delete(k); c?.then((x) => x.url.startsWith("blob") && x.url !== this.a.src && URL.revokeObjectURL(x.url), () => {}); }
  private flushSoft() { this.neural?.drop(); for (const k of [...this.clips.keys()]) this.free(k); }
  private flush() { this.flushSoft(); this.a.dataset.u = ""; }
  dispose() { this.halt(); this.flushSoft(); this.neural?.dispose(); this.neural = null; this.a.removeAttribute("src"); }
}
const tidy = (t: string) => { const s = t.replace(/[•▪■●*_#|]+/g, " ").replace(/\s+/g, " ").trim(); return /[.!?…,;:]["'”’)]*$/.test(s) ? s : `${s}.`; };
/** Har so'z boshlanishining umumiy vaqtdagi ulushi */
export function weights(u: Unit): number[] {
  const w = u.w.map((r, k) => { const t = u.text.slice(r.at, u.w[k + 1]?.at ?? u.text.length).trim(); return t.length + 1.6 + (/[.!?…:;]["'”’)]*$/.test(t) ? 7 : /,$/.test(t) ? 4 : 0) + (t.match(/\d/g)?.length ?? 0) * 3; });
  if (w.length) w[w.length - 1] -= /[.!?]/.test(u.text.slice(-2)) ? 6 : 0;
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  let s = 0;
  return w.map((x) => { const v = s / sum; s += x; return v; });
}
