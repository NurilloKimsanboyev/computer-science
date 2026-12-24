"use client";
// Ovozlar: (1) tabiiy — neyron model shu qurilmaning o'zida ishlaydi, matn internetga chiqmaydi;
//          (2) bulut — serverda AZURE_SPEECH_KEY bo'lsa (o'zbekcha ovoz faqat shu yerda bor);
//          (3) qurilma — brauzer/telefonning o'z ovozlari.
import type { Lang } from "./sentences";

export type Voice = { id: string; name: string; note: string; kind: "hq" | "lite" | "cloud" | "device" | "clip"; lang: string; key: string };
export type Clip = { url: string; dur: number };

const HQ_URL = process.env.NEXT_PUBLIC_VOICE_MODEL_URL || "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model_quantized.onnx";
export const HQ_MB = 92, LITE_MB = 24;
const N = (id: string, name: string, note: string, kind: "hq" | "lite", key: string, lang = "en-US"): Voice => ({ id, name, note, kind, key, lang });
const HQ = [
  N("hq-heart", "Emma", "ayol, iliq", "hq", "af_heart"), N("hq-bella", "Bella", "ayol, jonli", "hq", "af_bella"),
  N("hq-michael", "Michael", "erkak, sokin", "hq", "am_michael"), N("hq-fenrir", "Adam", "erkak, yo'g'on", "hq", "am_fenrir"),
  N("hq-emma", "Charlotte", "ayol, Britaniya", "hq", "bf_emma", "en-GB"), N("hq-george", "George", "erkak, Britaniya", "hq", "bm_george", "en-GB"),
];
const LITE = [N("lite-5", "Luna", "ayol", "lite", "lite5"), N("lite-7", "Kiki", "ayol, yorqin", "lite", "lite7"), N("lite-4", "Leo", "erkak", "lite", "lite4")];

/** Oson hikoyalarning oldindan yozilgan ovozi: hamma qurilmada darhol eshitiladi */
export const CLIP_VOICE: Voice = { id: "clip", name: "Emma", note: "tayyor ovoz", kind: "clip", lang: "en-US", key: "clip" };
/** Yuqori sifatli model og'ir: kuchli kompyuterdagina real vaqtda ulguradi */
export const strong = () => {
  const n = navigator as Navigator & { deviceMemory?: number };
  return (n.hardwareConcurrency || 2) >= 8 && (n.deviceMemory ?? 8) >= 8 && !window.matchMedia("(pointer: coarse)").matches;
};

let cloud: Promise<Voice[]> | null = null;
export const cloudVoices = () =>
  (cloud ??= fetch("/api/english/tts").then((r) => (r.ok ? r.json() : { voices: [] })).then((d) => ((Array.isArray(d.voices) ? d.voices : []) as Voice[]).map((v) => ({ ...v, kind: "cloud" as const, id: `cloud-${v.key}` }))).catch(() => []));

function deviceList(): Promise<SpeechSynthesisVoice[]> {
  if (typeof speechSynthesis === "undefined") return Promise.resolve([]);
  const now = speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((ok) => {
    const done = () => ok(speechSynthesis.getVoices());
    speechSynthesis.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 1200);
  });
}
const GOOD = /natural|neural|premium|enhanced|siri|online|yaxshilangan/i, OK = /google|samantha|daniel|karen|moira|aria|jenny|guy|libby|milena|yuri|irina|pavel/i;
/** Hazil ovozlar (macOS: Bubbles, Zarvox…) ro'yxatga kirmaydi */
const JOKE = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
export async function voicesFor(lang: Lang): Promise<Voice[]> {
  const [cl, dv] = await Promise.all([cloudVoices(), deviceList()]);
  const pre = lang === "other" ? "" : lang;
  const rank = (v: SpeechSynthesisVoice) => (GOOD.test(v.name) ? 0 : OK.test(v.name) ? 1 : 2);
  const dev = (p: string, note = "") => dv.filter((v) => v.lang.toLowerCase().startsWith(p) && !JOKE.test(v.name)).sort((a, b) => rank(a) - rank(b)).slice(0, 6)
    .map((v): Voice => ({ id: `dev-${v.voiceURI}`, name: v.name.replace(/^Microsoft |^Google /, "").replace(/\s*(Online \(Natural\)|\(.*?\)).*$/, "").trim() || v.name, note: note || (rank(v) === 0 ? "tabiiy" : v.lang), kind: "device", lang: v.lang, key: v.voiceURI }));
  const C = cl.filter((v) => !pre || v.lang.toLowerCase().startsWith(pre));
  if (lang === "en") return [...(strong() ? HQ : []), ...LITE, ...(strong() || window.matchMedia("(pointer: coarse)").matches ? [] : HQ), ...C, ...dev("en")];
  if (lang === "uz") return [...C, ...dev("uz"), ...dev("tr", "turkcha talaffuz")];
  return [...C, ...dev(pre || navigator.language.slice(0, 2).toLowerCase())];
}

/* ───────── neyron model: bir necha ishchi parallel hisoblaydi (brauzer bitta oqimda ulgurmaydi) ───────── */
type Job = { ok: (c: Clip) => void; no: (e: Error) => void };
export class Neural {
  private ws: Worker[] = [];
  private jobs = new Map<number, Job & { w: number }>();
  private load: number[] = [];
  private seq = 0;
  private up: Promise<void>;
  private gone = false;
  private slow: number[] = [];
  onLoad?: (p: number) => void;
  /** Qurilma ovozni o'qishdan sekinroq tayyorlayapti */
  onSlow?: () => void;
  constructor(readonly kind: "hq" | "lite") { this.up = this.boot(); this.up.catch(() => {}); }
  private spawn(i: number) {
    return new Promise<void>((ok, no) => {
      const w = new Worker("/tts/worker.js");
      w.onmessage = (e) => {
        const m = e.data;
        if (m.k === "load") { if (i === 0) this.onLoad?.(m.p); }
        else if (m.k === "ready") { if (this.gone) { w.terminate(); return no(new Error("drop")); } this.ws[i] = w; this.load[i] = 0; ok(); }
        else if (m.k === "fail") { w.terminate(); no(new Error(m.e)); }
        else {
          const j = this.jobs.get(m.id);
          this.jobs.delete(m.id);
          if (j) this.load[j.w]--;
          if (m.k === "clip") {
            this.grow();
            if (m.dur > 1) this.slow.push(m.ms / 1000 / m.dur);
            if (this.slow.length === 6 && this.slow.slice(2).reduce((a, b) => a + b, 0) / 4 / this.width > 1.1) this.onSlow?.();
          }
          if (m.k === "clip") j?.ok({ url: URL.createObjectURL(new Blob([m.buf], { type: "audio/wav" })), dur: m.dur });
          else j?.no(new Error(m.e));
        }
      };
      w.onerror = (e) => { w.terminate(); no(new Error(e.message || "worker")); };
      w.postMessage({ k: "init", kind: this.kind, base: `${location.origin}/tts/`, model: this.kind === "hq" ? HQ_URL : "/tts/lite.onnx", size: (this.kind === "hq" ? HQ_MB : LITE_MB) * 1e6 });
    });
  }
  private async boot() {
    await this.spawn(0);
  }
  /** Qolgan ishchilar birinchi gap tayyor bo'lgach qo'shiladi: ovoz tezroq boshlansin (model endi brauzer xotirasida) */
  private grown = false;
  private grow() {
    if (this.grown || this.gone) return;
    this.grown = true;
    const cores = navigator.hardwareConcurrency || 2, n = this.kind === "hq" ? Math.min(4, Math.max(1, Math.floor(cores / 2.5))) : cores >= 6 ? 2 : 1;
    void (async () => { for (let i = 1; i < n; i++) { if (this.gone) return; try { await this.spawn(i); } catch { break; } } })();
  }
  get width() { return Math.max(1, this.ws.length); }
  ready() { return this.up; }
  async say(text: string, voice: string): Promise<Clip> {
    await this.up;
    const id = ++this.seq;
    let w = 0;
    this.load.forEach((l, i) => { if (l < this.load[w]) w = i; });
    this.load[w]++;
    return new Promise((ok, no) => { this.jobs.set(id, { ok, no, w }); this.ws[w].postMessage({ k: "say", id, text, voice, speed: this.kind === "lite" ? 1.2 : 1 }); });
  }
  /** Navbatdagi keraksiz gaplarni bekor qilish (boshqa joyga o'tilganda) */
  drop() {
    const by = new Map<number, number[]>();
    for (const [id, j] of this.jobs) { by.set(j.w, [...(by.get(j.w) ?? []), id]); j.no(new Error("drop")); this.load[j.w]--; }
    this.jobs.clear();
    by.forEach((ids, w) => this.ws[w].postMessage({ k: "drop", ids }));
  }
  dispose() { this.gone = true; this.jobs.forEach((j) => j.no(new Error("drop"))); this.jobs.clear(); this.ws.forEach((w) => w.terminate()); this.ws = []; }
}
export async function cloudSay(text: string, v: Voice): Promise<Clip> {
  const r = await fetch("/api/english/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, voice: v.key }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({})))?.error || "Ovoz tayyorlanmadi.");
  return { url: URL.createObjectURL(await r.blob()), dur: 0 };
}
