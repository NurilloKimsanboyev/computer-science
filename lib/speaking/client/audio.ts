// Microphone: level meter + one MediaRecorder per answer.
export const MIC_CONSTRAINTS: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
export class Mic {
  ctx: AudioContext | null = null;
  stream: MediaStream | null = null;
  analyser: AnalyserNode | null = null;
  dest: MediaStreamAudioDestinationNode | null = null;
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private started = 0;
  mime = "";

  ensureCtx() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx ??= new AC();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** given — brauzerning <usermedia> elementi bergan tayyor oqim (ruxsat qayta berilganda) */
  async init(given?: MediaStream) {
    if (this.stream && !given) return;
    if (given) this.release();
    if (!given && !navigator.mediaDevices?.getUserMedia) throw new Error("Brauzer mikrofonni qo‘llab-quvvatlamaydi. Chrome, Edge yoki Safari’dan foydalaning.");
    if (typeof MediaRecorder === "undefined") throw new Error("Bu brauzer audio yozishni qo‘llab-quvvatlamaydi.");
    this.stream = given ?? (await navigator.mediaDevices.getUserMedia({ audio: MIC_CONSTRAINTS }));
    const ctx = this.ensureCtx();
    const src = ctx.createMediaStreamSource(this.stream);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    src.connect(this.analyser);
    this.dest = ctx.createMediaStreamDestination();
    src.connect(this.dest);
    this.mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
  }

  /** Mikrofonni to'liq bo'shatadi (qo'ng'iroqdan keyin qayta ulash uchun) */
  release() {
    try {
      if (this.rec && this.rec.state !== "inactive") this.rec.stop();
    } catch {
      /* e'tiborsiz */
    }
    this.rec = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.analyser = null;
    this.dest = null;
  }

  /** Mikrofon uzilsa (qo'ng'iroq, quloqchin chiqarildi) chaqiriladi; obunani bekor qilish funksiyasini qaytaradi */
  onLost(fn: () => void): () => void {
    const tracks = this.stream?.getAudioTracks() ?? [];
    tracks.forEach((t) => {
      t.addEventListener("ended", fn);
      t.addEventListener("mute", fn);
    });
    return () => tracks.forEach((t) => {
      t.removeEventListener("ended", fn);
      t.removeEventListener("mute", fn);
    });
  }

  /** 0..1 */
  level(buf: Uint8Array<ArrayBuffer>): number {
    if (!this.analyser) return 0;
    this.analyser.getByteTimeDomainData(buf);
    let m = 0;
    for (const x of buf) m = Math.max(m, Math.abs(x - 128));
    return Math.min(1, (m / 128) * 2.6);
  }

  get recording() {
    return this.rec?.state === "recording";
  }
  get elapsed() {
    return this.recording ? (performance.now() - this.started) / 1000 : 0;
  }

  start() {
    if (!this.dest) return;
    this.chunks = [];
    this.rec = new MediaRecorder(this.dest.stream, this.mime ? { mimeType: this.mime, audioBitsPerSecond: 64000 } : undefined);
    this.rec.ondataavailable = (e) => {
      if (e.data?.size) this.chunks.push(e.data);
    };
    this.rec.start(1000);
    this.started = performance.now();
  }

  stop(): Promise<{ blob: Blob; seconds: number } | null> {
    const r = this.rec;
    if (!r || r.state === "inactive") return Promise.resolve(null);
    const seconds = (performance.now() - this.started) / 1000;
    return new Promise((res) => {
      r.onstop = () => {
        const type = (this.mime || r.mimeType || "audio/webm").split(";")[0];
        res(this.chunks.length ? { blob: new Blob(this.chunks, { type }), seconds } : null);
      };
      r.stop();
    });
  }

  beep(freq = 880, dur = 0.3) {
    const ctx = this.ensureCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur + 0.02);
  }
}

/** Mikrofon ruxsati holati: "granted" | "denied" | "prompt" | "unknown" */
export async function micPermission(): Promise<string> {
  try {
    const st = await navigator.permissions?.query({ name: "microphone" as PermissionName });
    return st?.state ?? "unknown";
  } catch {
    return "unknown";
  }
}

/** Ruxsat rad etilganmi (brauzer yoki tizim darajasida) */
export const isPermissionError = (e: unknown) => ["NotAllowedError", "SecurityError", "PermissionDeniedError"].includes((e as { name?: string })?.name ?? "");

export function micError(e: unknown): string {
  const n = (e as { name?: string })?.name;
  if (n === "NotAllowedError") return "Mikrofonga ruxsat berilmadi. Manzil satridagi belgini bosib, mikrofonga ruxsat bering.";
  if (n === "NotFoundError") return "Mikrofon topilmadi. Mikrofon yoki quloqchinni ulang.";
  return (e as Error)?.message || "Mikrofonni ulab bo‘lmadi.";
}
