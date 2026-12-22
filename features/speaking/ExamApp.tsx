"use client";
// Setup → full-screen exam (question + timer, stage map on top, microphone bar below) → MP3 + upload → result page.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { api, fmt, store, when, withRetry } from "@/lib/speaking/client/util";
import { isPermissionError, Mic, micError, micPermission } from "@/lib/speaking/client/audio";
import MicGate from "./MicGate";
import { toMp3 } from "@/lib/speaking/client/mp3";
import { EXAMINER_HELLO, hasVoice, initSpeech, primeSpeech, say, testSpeech } from "@/lib/speaking/client/speech";
import { loadEnVoice, playEn, playExam, preloadExam, stopEn } from "@/lib/english/voice";
import { asrSupported, inAppBrowser, probeAsr, Recognizer, type AsrResult } from "@/lib/speaking/client/recognize";
import { buildSteps, DEFAULT_TIMES, INSTRUCTIONS, type Step, type Times } from "@/lib/speaking/client/steps";
import { POINTS, TOTAL_MAX } from "@/lib/speaking/rubric";
import { MODE_NAMES, PART_NAMES, type Bank, type ExamSummary, type Mode, type Part } from "@/lib/speaking/types";
import { DEFAULT_BANK } from "@/lib/speaking/bank";
import PictureCard from "./Picture";
import TelegramConnect from "./TelegramConnect";
import { getTg, haptic, isMiniApp, openExternal } from "@/lib/telegram/miniapp";
import { MiniExam, MiniPaused, MiniSaving, MiniSetup } from "./MiniViews";
import { SelectField } from "@/components/ui/select-field";

interface Props {
  viewer: { name: string; admin: boolean };
  today: { used: number; limit: number; tierLabel: string };
  pastExams: ExamSummary[];
  /** Savollar banki (admin tahrirlagan bo'lsa — bazadan) */
  bank?: Bank;
  /** Serverda nutqni tanish (Whisper) sozlangan — Telegram Mini App'da imtihon shu yerning o'zida topshiriladi */
  whisper?: boolean;
}

/** Bitta javobni serverga yuklash (UniBilim: Supabase Storage yoki lokal .data) */
type Uploaded = { url: string; transcript?: string; asr?: "server" };
async function uploadAnswer(examId: string, file: Blob, name: string, hint?: string): Promise<Uploaded> {
  const type = (file.type || "audio/webm").split(";")[0];
  const r = await fetch(`/api/speaking/exams/${examId}/audio?name=${encodeURIComponent(name)}${hint ? `&hint=${encodeURIComponent(hint.slice(0, 550))}` : ""}`, { method: "PUT", headers: { "Content-Type": type }, body: file });
  const j = (await r.json().catch(() => ({}))) as { url?: string; transcript?: string; asr?: "server"; error?: string };
  if (!r.ok || !j.url) throw Object.assign(new Error(j.error || `Yuklash xatosi (${r.status})`), { status: r.status });
  return { url: j.url, transcript: j.transcript, asr: j.asr };
}

type Ring = { cls: string; label: string; left: number; total: number };
type Rec = { blob: Blob; seconds: number; asr?: AsrResult } | null;
/** Serverga yuklangan javob (sahifa yopilsa ham localStorage'da saqlanadi) */
type Row = { url: string | null; type?: string; size?: number; seconds?: number; transcript?: string; confidence?: number; words?: number; asr?: "server" };
type Sess = { examId: string; mode: Mode; steps: Step[]; rows: (Row | null)[]; blobs: Map<number, Rec>; chain: Promise<void>; next: number };
type Stored = { v: 1; examId: string; mode: Mode; steps: Step[]; rows: (Row | null)[]; next: number; at: number };
type Saving = { done: number; total: number; error?: string };
type Battery = { level: number; charging: boolean };

const RESUME_KEY = "mls_resume";
const RESUME_TTL = 12 * 3600_000;
const firstGap = (rows: (Row | null)[], n: number) => {
  for (let i = 0; i < n; i++) if (!rows[i]) return i;
  return n;
};

const CIRC = 326.73;
const LVL_N = 40;
const TIME_ROWS: { label: string; prep: keyof Times | null; speak: keyof Times; pts: string }[] = [
  { label: "Part 1.1 · 3 savol", prep: "p11_prep", speak: "p11_speak", pts: POINTS.p11.join(" + ") },
  { label: "Part 1.2 · 1-savol", prep: "p12_prep", speak: "p12_first", pts: String(POINTS.p12[0]) },
  { label: "Part 1.2 · 2–3-savol", prep: null, speak: "p12_speak", pts: POINTS.p12.slice(1).join(" + ") },
  { label: "Part 2", prep: "p2_prep", speak: "p2_speak", pts: String(POINTS.p2[0]) },
  { label: "Part 3", prep: "p3_prep", speak: "p3_speak", pts: String(POINTS.p3[0]) },
];

function StepContent({ step }: { step: Step }) {
  const v = step.view;
  if (v.kind === "part2") {
    return (
      <>
        <div className="pics one">
          <PictureCard p={v.picture} />
        </div>
        <ol className="qlist">
          {v.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </>
    );
  }
  if (v.kind === "part3") {
    return (
      <>
        <p className="topic">{v.topic}</p>
        <div className="debate">
          <div className="side for">
            <h4>FOR</h4>
            <ul>{v.for.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="side against">
            <h4>AGAINST</h4>
            <ul>{v.against.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      {v.pictures && (
        <div className="pics">
          <PictureCard p={v.pictures[0]} tag="A" />
          <PictureCard p={v.pictures[1]} tag="B" />
        </div>
      )}
      <p className="question">{v.text}</p>
    </>
  );
}

export default function ExamApp({ viewer, today, pastExams, bank = DEFAULT_BANK, whisper = false }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<"setup" | "exam" | "paused" | "saving">("setup");
  const [paused, setPaused] = useState<{ reason: string; done: number; total: number; err?: string } | null>(null);
  const [offer, setOffer] = useState<{ examId: string; done: number; total: number; mode: Mode } | null>(null);
  const [batt, setBatt] = useState<Battery | null>(null);
  const [touch, setTouch] = useState(false);
  // mikrofon ruxsati: oyna (keyin nima qilish kerak) va avvaldan rad etilganligi
  const [gate, setGate] = useState<"start" | "test" | "resume" | null>(null);
  const [micDenied, setMicDenied] = useState(false);
  const [candidate, setCandidate] = useState(viewer.admin ? "" : viewer.name);
  const [mode, setMode] = useState<Mode>("full");
  const [tts, setTts] = useState(true);
  const [times, setTimes] = useState<Times>(DEFAULT_TIMES);
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [meterOn, setMeterOn] = useState(false);
  const [busy, setBusy] = useState(false);

  // exam view
  const [steps, setSteps] = useState<Step[]>([]);
  const [cur, setCur] = useState<{ i: number; intro: Part | null }>({ i: 0, intro: null });
  const [progress, setProgress] = useState({ i: 0, frac: 0 });
  const [ring, setRing] = useState<Ring>({ cls: "", label: "Kuting", left: 0, total: 0 });
  const [live, setLive] = useState(false);
  const [saving, setSaving] = useState<Saving | null>(null);

  // Telegram Mini App: alohida ko'rinish; Whisper sozlangan bo'lsa nutq serverda matnga o'giriladi (brauzer tanishi kerak emas)
  const [mini, setMini] = useState(false);
  const [canRead, setCanRead] = useState(false);
  const server = mini && whisper;
  const orbRef = useRef<HTMLDivElement>(null);
  const mic = useRef(new Mic());
  const asr = useRef(new Recognizer());
  const [asrOk, setAsrOk] = useState(true);
  const [inApp, setInApp] = useState<ReturnType<typeof inAppBrowser>>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const abort = useRef<{ aborted: boolean; hooks: (() => void)[] }>({ aborted: false, hooks: [] });
  const inExam = useRef(false);
  const lvlRef = useRef<HTMLDivElement>(null);
  const setupMeterRef = useRef<HTMLElement>(null);
  const recClockRef = useRef<HTMLElement>(null);
  const recTotal = useRef(0);
  const raf = useRef(0);
  const sess = useRef<Sess | null>(null);
  const interrupted = useRef<string | null>(null);

  const limitReached = !viewer.admin && today.limit > 0 && today.used >= today.limit;

  /* ---------- settings from this device ---------- */
  /* ---------- tugallanmagan imtihon (qo'ng'iroq, zaryad tugashi, sahifa yopilishi) ---------- */
  useEffect(() => {
    setTouch(window.matchMedia?.("(pointer: coarse)").matches ?? false);
    const st = store.get<Stored | null>(RESUME_KEY, null);
    if (!st || st.v !== 1 || Date.now() - st.at > RESUME_TTL || !Array.isArray(st.steps)) {
      if (st) store.del(RESUME_KEY);
      return;
    }
    api<{ status: string }>(`/api/speaking/exams/${st.examId}`)
      .then((e) => {
        if (e.status !== "recording") return store.del(RESUME_KEY);
        setOffer({ examId: st.examId, done: firstGap(st.rows, st.steps.length), total: st.steps.length, mode: st.mode });
      })
      .catch(() => undefined);
  }, []);

  /* ---------- mikrofon ruxsati avvaldan rad etilganmi ---------- */
  useEffect(() => {
    let st: PermissionStatus | null = null;
    const upd = () => setMicDenied(st?.state === "denied");
    micPermission().then((v) => setMicDenied(v === "denied"));
    navigator.permissions?.query({ name: "microphone" as PermissionName }).then((x) => {
      st = x;
      x.addEventListener("change", upd);
    }).catch(() => undefined);
    return () => st?.removeEventListener("change", upd);
  }, []);

  /** Ruxsat oynasidan oqim keldi — to'xtagan amalni davom ettiramiz */
  async function onGateStream(stream: MediaStream) {
    const then = gate;
    setGate(null);
    setMicDenied(false);
    try {
      await mic.current.init(stream);
    } catch (e) {
      setMsg({ text: micError(e), err: true });
      return;
    }
    if (then === "start") void start();
    else if (then === "test") void micTest();
    else if (then === "resume") void resume();
  }

  /* ---------- batareya (Android Chrome'da mavjud) ---------- */
  useEffect(() => {
    type BM = { level: number; charging: boolean; addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void };
    const nav = navigator as Navigator & { getBattery?: () => Promise<BM> };
    let b: BM | null = null;
    const upd = () => b && setBatt({ level: b.level, charging: b.charging });
    nav.getBattery?.().then((x) => {
      b = x;
      upd();
      x.addEventListener("levelchange", upd);
      x.addEventListener("chargingchange", upd);
    }).catch(() => undefined);
    return () => {
      b?.removeEventListener("levelchange", upd);
      b?.removeEventListener("chargingchange", upd);
    };
  }, []);

  useEffect(() => {
    initSpeech();
    setAsrOk(asrSupported());
    setInApp(inAppBrowser());
    setMini(isMiniApp());
    let clips = false;
    const voices = () => setCanRead(clips || hasVoice());
    if (isMiniApp()) void loadEnVoice().then((k) => { clips = k.size > 0; voices(); });
    voices();
    const vt = [600, 2000].map((ms) => setTimeout(voices, ms)); // ovozlar ro'yxati kechikib keladi
    setTimes({ ...DEFAULT_TIMES, ...store.get<Partial<Times>>("mls_times", {}) });
    setMode(store.get<Mode>("mls_mode", "full"));
    if (viewer.admin) setCandidate(store.get("mls_cand", ""));
    return () => vt.forEach(clearTimeout);
  }, [viewer.admin]);

  const setTime = (k: keyof Times, v: string) => {
    const n = Math.max(0, parseInt(v) || 0);
    const t = { ...times, [k]: n };
    setTimes(t);
    store.set("mls_times", t);
  };

  /* ---------- level meter (drawn straight into the DOM, 60 fps) ---------- */
  const startMeter = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const buf = new Uint8Array(new ArrayBuffer(1024));
    const hist = new Array(LVL_N).fill(0);
    let frame = 0;
    const loop = () => {
      const lv = mic.current.level(buf);
      orbRef.current?.style.setProperty("--lv", lv.toFixed(3));
      if (setupMeterRef.current) setupMeterRef.current.style.width = `${lv * 100}%`;
      const bars = lvlRef.current?.children;
      if (bars && ++frame % 3 === 0) {
        hist.push(lv);
        hist.shift();
        for (let i = 0; i < bars.length; i++) (bars[i] as HTMLElement).style.height = `${Math.max(10, hist[i] * 100)}%`;
      }
      if (recClockRef.current) recClockRef.current.textContent = fmt(recTotal.current + mic.current.elapsed);
      raf.current = requestAnimationFrame(loop);
    };
    loop();
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* ---------- exam engine ---------- */
  const hook = (fn: () => void) => abort.current.hooks.push(fn);
  const wait = (ms: number) =>
    new Promise<void>((res, rej) => {
      if (abort.current.aborted) return rej(new Error("abort"));
      const t = setTimeout(res, ms);
      hook(() => {
        clearTimeout(t);
        rej(new Error("abort"));
      });
    });
  const countdown = (sec: number, cls: string, label: string, onTick: (el: number) => void) =>
    new Promise<void>((res, rej) => {
      if (sec <= 0) return res();
      const t0 = performance.now();
      const tick = () => {
        const el = (performance.now() - t0) / 1000;
        const left = Math.max(0, sec - el);
        setRing({ cls, label, left: Math.ceil(left), total: sec });
        onTick(Math.min(el, sec));
        if (left <= 0) {
          clearInterval(id);
          res();
        }
      };
      const id = setInterval(tick, 100);
      tick();
      hook(() => {
        clearInterval(id);
        rej(new Error("abort"));
      });
    });

  async function start() {
    setMsg(null);
    if (limitReached) return;
    if (inApp && !viewer.admin && !server) {
      setMsg({ text: `${inApp.app} ichidagi brauzerda AI baholash ishlamaydi. Imtihonni Chrome yoki Safari’da oching.`, err: true });
      return;
    }
    stopEn();
    if (tts) primeSpeech(); // bosish paytida — brauzer ovozli o'qishga ruxsat beradi
    mic.current.ensureCtx();
    document.documentElement.requestFullscreen?.().catch(() => {});
    try {
      await mic.current.init();
    } catch (e) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (isPermissionError(e)) return setGate("start");
      setMsg({ text: micError(e), err: true });
      return;
    }
    let examId: string;
    setBusy(true);
    // nutqni matnga o'girish ishlamasa — imtihonni boshlamaymiz (urinish sarflanmaydi, AI baholay olmaydi)
    if (!server) {
      const pr = await probeAsr();
      if (pr === "no") {
        setBusy(false);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        setAsrOk(false);
        setMsg({ text: "Bu brauzer nutqingizni matnga o‘gira olmayapti — AI baholay olmaydi. Imtihonni Chrome yoki Safari’da oching (pastdagi ko‘rsatma).", err: true });
        return;
      }
    }
    try {
      examId = (await api<{ id: string }>("/api/speaking/exams", { json: { mode, candidate, ...(server ? { client: "mini" } : {}) } })).id;
    } catch (e) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setMsg({ text: (e as Error).message, err: true });
      setBusy(false);
      return;
    }
    setBusy(false);
    store.set("mls_mode", mode);
    if (viewer.admin) store.set("mls_cand", candidate);
    const S = buildSteps(bank, mode, times);
    sess.current = { examId, mode, steps: S, rows: S.map(() => null), blobs: new Map(), chain: Promise.resolve(), next: 0 };
    setOffer(null);
    persist();
    preload(S);
    void run(0);
  }

  /** Holatni qurilmada saqlash: sahifa yopilsa yoki telefon o'chsa ham davom ettirish mumkin */
  function persist() {
    const x = sess.current;
    if (!x) return;
    const st: Stored = { v: 1, examId: x.examId, mode: x.mode, steps: x.steps, rows: x.rows, next: x.next, at: Date.now() };
    store.set(RESUME_KEY, st);
  }

  /** Javobni darhol (imtihon davom etayotganda) MP3 ga o'girib serverga yuklash — navbat bilan */
  function queueUpload(i: number, rec: Rec) {
    const x = sess.current;
    if (!x) return;
    x.blobs.set(i, rec);
    x.chain = x.chain.then(() => uploadOne(i)).catch((e) => console.warn("[speaking] yuklash keyinroq qayta urinadi:", e));
  }
  async function uploadOne(i: number) {
    const x = sess.current;
    if (!x || !x.blobs.has(i)) return;
    const rec = x.blobs.get(i) ?? null;
    let row: Row;
    if (!rec) row = { url: null };
    else {
      const f = (await toMp3(rec.blob, mic.current.ensureCtx())) ?? rec.blob;
      const ext = f.type === "audio/mpeg" ? "mp3" : f.type === "audio/mp4" ? "m4a" : f.type.includes("ogg") ? "ogg" : "webm";
      const name = `${String(i + 1).padStart(2, "0")}-${x.steps[i].part}-${x.steps[i].n}.${ext}`;
      const m = x.steps[i].meta;
      const hint = server ? [m.question, ...(m.pictures ?? []), ...(m.for ?? []), ...(m.against ?? [])].join(". ") : undefined;
      const up = await withRetry(() => uploadAnswer(x.examId, f, name, hint));
      row = { url: up.url, type: f.type, size: f.size, seconds: rec.seconds, transcript: up.transcript ?? rec.asr?.text, confidence: rec.asr?.confidence, words: rec.asr?.words, asr: up.asr };
    }
    x.rows[i] = row;
    x.blobs.delete(i);
    persist();
  }

  function cleanupExam() {
    inExam.current = false;
    cancelAnimationFrame(raf.current);
    window.speechSynthesis?.cancel();
    document.body.classList.remove("in-exam");
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  /** Savolni o'qish. Mini App'da ovoz bo'lmasa — ekrandan o'qib olishga vaqt beriladi */
  const read = async (text: string, ms: number, clips: string[] = [text]) => {
    if (!mini) return say(text, tts, hook);
    if (!tts) return wait(ms);
    if (await playExam(mic.current.ensureCtx(), clips, hook)) return; // yozib olingan imtihonchi ovozi
    return hasVoice() ? say(text, true, hook) : wait(ms);
  };
  /** Shu imtihonga kerakli ovozlarni oldindan yuklab qo'yadi — sekin internetda savol kechikmaydi */
  const preload = (S: Step[]) => {
    if (mini && tts) preloadExam(mic.current.ensureCtx(), [...new Set(S.flatMap((s) => [INSTRUCTIONS[s.part], ...(s.clips ?? [s.say])]))]);
  };

  async function run(from: number) {
    const x = sess.current;
    if (!x) return;
    const S = x.steps;
    abort.current = { aborted: false, hooks: [] };
    interrupted.current = null;
    recTotal.current = 0;
    setSteps(S);
    setProgress({ i: from, frac: 0 });
    setCur({ i: from, intro: null });
    setLive(false);
    setPaused(null);
    setPhase("exam");
    document.body.classList.add("in-exam");
    inExam.current = true;
    window.history.pushState({ exam: 1 }, "");
    let wake: WakeLockSentinel | null = null;
    try {
      wake = (await navigator.wakeLock?.request("screen")) ?? null;
    } catch {
      /* not supported */
    }
    startMeter();
    // qo'ng'iroq / mikrofon uzilishi / boshqa ilovaga o'tish — imtihon pauzaga tushadi
    const stopWatch = mic.current.onLost(() => interrupt("Mikrofon uzildi (qo‘ng‘iroq yoki quloqchin chiqarildi)."));
    try {
      for (let i = from; i < S.length; i++) {
        const s = S[i];
        const tot = s.prep + s.speak || 1;
        setProgress({ i, frac: 0 });
        // davom ettirilganda Part ko'rsatmasi qayta o'qiladi, agar shu Partning birinchi savoli bo'lsa
        if (s.intro || (i === from && from > 0 && S[i - 1]?.part !== s.part)) {
          setCur({ i, intro: s.part });
          setRing({ cls: "listen", label: "Tinglang", left: 0, total: 0 });
          await read(INSTRUCTIONS[s.part], 4500);
        }
        setCur({ i, intro: null });
        setRing({ cls: "listen", label: "Tinglang", left: 0, total: 0 });
        await read(s.say, Math.min(9000, 1500 + s.say.split(" ").length * 260), s.clips);
        await countdown(s.prep, "prep", "Tayyorlaning", (el) => setProgress({ i, frac: el / tot }));
        mic.current.beep(880, 0.3);
        mic.current.start();
        if (!server) asr.current.start("en-GB"); // nutq → matn (AI baholashi uchun)
        setLive(true);
        if (mini) haptic("light");
        try {
          await countdown(s.speak, "speak", "Gapiring", (el) => setProgress({ i, frac: (s.prep + el) / tot }));
        } finally {
          recTotal.current += mic.current.elapsed;
          const [rec, text] = await Promise.all([mic.current.stop(), server ? undefined : asr.current.stop()]);
          setLive(false);
          // uzilgan savol hisobga olinmaydi — davom ettirilganda qaytadan beriladi
          if (!interrupted.current) {
            queueUpload(i, rec ? { ...rec, asr: text } : null);
            x.next = i + 1;
            persist();
          }
        }
        mic.current.beep(520, 0.35);
        setProgress({ i: i + 1, frac: 0 });
        await wait(700);
      }
    } catch (e) {
      if ((e as Error).message !== "abort") console.error(e);
    }
    stopWatch();
    try {
      await wake?.release();
    } catch {
      /* ignore */
    }
    cleanupExam();
    if (interrupted.current) {
      setPaused({ reason: interrupted.current, done: x.next, total: S.length });
      setPhase("paused");
      return;
    }
    void finalize();
  }

  function interrupt(reason: string) {
    if (!inExam.current || interrupted.current) return;
    interrupted.current = reason;
    abort.current.aborted = true;
    const h = abort.current.hooks;
    abort.current.hooks = [];
    h.forEach((f) => f());
  }

  /** Pauzadan yoki saqlangan holatdan davom ettirish (foydalanuvchi bosishi kerak: mikrofon va ovozga ruxsat) */
  async function resume() {
    const x = sess.current;
    if (!x) return;
    if (tts) primeSpeech();
    mic.current.ensureCtx();
    try {
      if (!mic.current.stream?.getAudioTracks().some((t) => t.readyState === "live")) {
        mic.current.release();
        await mic.current.init();
      }
    } catch (e) {
      if (isPermissionError(e)) return setGate("resume");
      setPaused((p) => (p ? { ...p, err: micError(e) } : p));
      setMsg({ text: micError(e), err: true });
      return;
    }
    document.documentElement.requestFullscreen?.().catch(() => {});
    preload(x.steps.slice(x.next));
    void run(x.next);
  }

  function loadStored(): boolean {
    const st = store.get<Stored | null>(RESUME_KEY, null);
    if (!st || st.examId !== offer?.examId) return false;
    const next = firstGap(st.rows, st.steps.length);
    sess.current = { examId: st.examId, mode: st.mode, steps: st.steps, rows: st.rows.map((r, i) => (i < next ? r : null)), blobs: new Map(), chain: Promise.resolve(), next };
    return true;
  }

  /** Yuklanmagan javoblarni yuklab, testni yakunlaydi va natija sahifasiga o'tadi. Qayta urinsa bo'ladi. */
  async function finalize() {
    const x = sess.current;
    if (!x) return;
    setPhase("saving");
    const n = x.next;
    const count = () => x.rows.slice(0, n).filter(Boolean).length;
    setSaving({ done: count(), total: n });
    try {
      await x.chain;
      for (const i of [...x.blobs.keys()].sort((a, b) => a - b)) {
        if (i >= n) continue;
        await uploadOne(i);
        setSaving({ done: count(), total: n });
      }
      const done = x.rows.slice(0, n);
      if (!done.some((r) => r && (r.url || r.transcript))) {
        store.del(RESUME_KEY);
        sess.current = null;
        setPhase("setup");
        setMsg({ text: "Test javobsiz to‘xtatildi.", err: true });
        return;
      }
      if (done.some((r) => !r)) throw new Error("Ba’zi javoblar yuklanmadi");
      setSaving({ done: n, total: n });
      const items = x.steps.slice(0, n).map((s, i) => ({
        part: s.part,
        n: s.n,
        ...s.meta,
        prep: s.prep,
        speak: s.speak,
        audioUrl: done[i]?.url ?? null,
        audioType: done[i]?.type,
        audioBytes: done[i]?.size,
        durationSec: done[i]?.seconds,
        transcript: done[i]?.transcript,
        asrConfidence: done[i]?.confidence,
        words: done[i]?.words,
        asr: done[i]?.asr,
      }));
      await withRetry(() => api(`/api/speaking/exams/${x.examId}/finish`, { json: { items } }));
      store.del(RESUME_KEY);
      sess.current = null;
      router.push(`/speaking/r/${x.examId}`);
    } catch (e) {
      setSaving({ done: count(), total: n, error: (e as Error).message || "Saqlab bo‘lmadi" });
    }
  }

  /* ---------- imtihon paytida: sahifadan chiqish (qo'ng'iroq, boshqa ilova) = pauza ---------- */
  useEffect(() => {
    if (phase !== "exam") return;
    const vis = () => {
      if (document.visibilityState === "hidden") interrupt("Boshqa ilovaga o‘tildi yoki qo‘ng‘iroq keldi.");
    };
    const ctx = mic.current.ctx;
    const st = () => {
      const s = ctx?.state as string | undefined;
      if (s === "interrupted" || s === "suspended") interrupt("Ovoz tizimi to‘xtatildi (qo‘ng‘iroq yoki boshqa ilova).");
    };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("pagehide", vis);
    ctx?.addEventListener("statechange", st);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("pagehide", vis);
      ctx?.removeEventListener("statechange", st);
    };
  }, [phase]);

  /* ---------- Mini App: imtihonda tasodifan yopilib qolmasin ---------- */
  useEffect(() => {
    const tg = mini && phase === "exam" ? getTg() : null;
    if (!tg) return;
    try { tg.enableClosingConfirmation?.(); tg.BackButton?.hide(); } catch {}
    return () => { try { tg.disableClosingConfirmation?.(); tg.BackButton?.show(); } catch {} };
  }, [mini, phase]);

  /* ---------- exam-time guards: no going back, Esc twice = emergency stop ---------- */
  useEffect(() => {
    let lastEsc = 0;
    const key = (e: KeyboardEvent) => {
      if (!inExam.current || e.key !== "Escape") return;
      const now = Date.now();
      if (now - lastEsc < 1500) {
        abort.current.aborted = true;
        const h = abort.current.hooks;
        abort.current.hooks = [];
        h.forEach((f) => f());
      }
      lastEsc = now;
    };
    const pop = () => inExam.current && window.history.pushState({ exam: 1 }, "");
    const unload = (e: BeforeUnloadEvent) => {
      if (inExam.current || sess.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    document.addEventListener("keydown", key);
    window.addEventListener("popstate", pop);
    window.addEventListener("beforeunload", unload);
    return () => {
      document.removeEventListener("keydown", key);
      window.removeEventListener("popstate", pop);
      window.removeEventListener("beforeunload", unload);
    };
  }, []);

  async function micTest() {
    try {
      await mic.current.init();
      setMeterOn(true);
      startMeter();
      mic.current.beep(880, 0.25);
      setMsg({ text: "Mikrofon ulandi. Biror narsa gapiring — yashil chiziq harakatlanishi kerak." });
    } catch (e) {
      if (isPermissionError(e)) return setGate("test");
      setMsg({ text: micError(e), err: true });
    }
  }

  /* ================================================================ render */
  if (phase === "exam") {
    const groups: { p: Part; idx: number[] }[] = [];
    steps.forEach((s, i) => {
      const g = groups.find((x) => x.p === s.part);
      if (g) g.idx.push(i);
      else groups.push({ p: s.part, idx: [i] });
    });
    const step = steps[cur.i];
    if (mini)
      return (
        <MiniExam
          steps={steps} i={cur.i} frac={progress.i > cur.i ? 1 : progress.frac} intro={cur.intro} phase={ring.cls} left={ring.left} total={ring.total} live={live} orbRef={orbRef}
          warn={batt && !batt.charging && batt.level <= 0.1 ? `Quvvat ${Math.round(batt.level * 100)}% qolgan. O‘chib qolsa ham javoblaringiz saqlangan.` : null}
          onStop={() => interrupt("Imtihonni o‘zingiz to‘xtatdingiz.")}
        >
          {step && <StepContent step={step} />}
        </MiniExam>
      );
    return (
      <section id="exam">
        {batt && !batt.charging && batt.level <= 0.1 && (
          <div className="exam-warn">🔋 Zaryad {Math.round(batt.level * 100)}% — quvvatga ulang. O‘chib qolsa ham javoblaringiz saqlangan, keyin davom ettirasiz.</div>
        )}
        <div className="exam-top">
          <div className="map">
            {groups.map((g) => {
              const done = g.idx.every((k) => k < progress.i);
              const isCur = g.idx.includes(progress.i);
              return (
                <div key={g.p} className={`mgrp${done ? " done" : ""}${isCur ? " cur" : ""}`}>
                  <span className="ml">
                    {PART_NAMES[g.p]}
                    {isCur && g.idx.length > 1 ? ` · ${g.idx.indexOf(progress.i) + 1}/${g.idx.length}` : ""}
                    {done ? " ✓" : ""}
                  </span>
                  <div className="segs">
                    {g.idx.map((k) => (
                      <div key={k} className={`seg${k < progress.i ? " done" : ""}`}>
                        <i style={{ width: k < progress.i ? "100%" : k === progress.i ? `${Math.min(1, progress.frac) * 100}%` : "0" }} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="exam-main">
          <div className="exam-stage" data-no-translit>
            {cur.intro ? (
              <p className="exam-part">{PART_NAMES[cur.intro]}</p>
            ) : step ? (
              <>
                <div className="qnum">{PART_NAMES[step.part]}</div>
                <StepContent step={step} />
              </>
            ) : null}
          </div>
          <div className="exam-timer">
            <div className={`ring ${ring.cls}`}>
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle className="track" cx="60" cy="60" r="52" strokeWidth="8" />
                <circle className="bar" cx="60" cy="60" r="52" strokeWidth="8" strokeDasharray={CIRC} strokeDashoffset={ring.total ? CIRC * (1 - ring.left / ring.total) : 0} />
              </svg>
              <div className="t">
                <b>{fmt(ring.left)}</b>
                <span className="phase">{ring.label}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="exam-bottom">
          <div className={`mic${live ? " is-rec" : ""}`}>
            <svg className="mic-ic" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="dot" />
            <span id="micTxt">{live ? "Yozib olinmoqda" : "Mikrofon ulangan · yozuv javob vaqtida boshlanadi"}</span>
            <div className="lvl" ref={lvlRef}>
              {Array.from({ length: LVL_N }, (_, i) => (
                <b key={i} />
              ))}
            </div>
            <code ref={recClockRef}>0:00</code>
          </div>
        </div>
      </section>
    );
  }

  if (phase === "paused" && paused) {
    const low = batt && !batt.charging && batt.level < 0.15;
    if (mini)
      return (
        <div className="wrap">
          {gate && <MicGate reason="Davom etish uchun mikrofon kerak." onStream={(st) => void onGateStream(st)} onClose={() => setGate(null)} />}
          <MiniPaused {...paused} low={low ? Math.round(batt!.level * 100) : null} onResume={() => void resume()} onFinish={() => void finalize()} />
        </div>
      );
    return (
      <div className="wrap">
        {gate && <MicGate reason={gate === "resume" ? "Davom etish uchun mikrofon kerak — u o‘chib qolgan." : undefined} onStream={(st) => void onGateStream(st)} onClose={() => setGate(null)} />}
        <section className="card proc stack pause-card">
          <div className="pause-ic" aria-hidden>⏸</div>
          <h2>Imtihon to‘xtatildi</h2>
          <p className="muted">{paused.reason}</p>
          <div className="pause-stat">
            <b className="num">{paused.done} / {paused.total}</b>
            <span>javob saqlangan</span>
          </div>
          <p className="note">Javob berayotgan savolingiz hisobga olinmadi — davom ettirsangiz, u boshidan (tayyorlanish vaqti bilan) qayta beriladi. Yangi urinish sarflanmaydi.</p>
          {low && <div className="banner">🔋 Zaryad {Math.round(batt!.level * 100)}% — davom etishdan oldin telefonni quvvatga ulang.</div>}
          {paused.err && <p className="err">{paused.err}</p>}
          <div className="pause-actions">
            <button className="primary" onClick={() => void resume()}>▶ Davom ettirish</button>
            <button onClick={() => void finalize()} disabled={paused.done === 0}>Shu yerda yakunlash va baholash</button>
          </div>
          <p className="note">Hozir chiqib ketsangiz ham bo‘ladi: shu sahifaga qaytganingizda (12 soat ichida) davom ettirish taklif qilinadi.</p>
        </section>
      </div>
    );
  }

  if (phase === "saving") {
    const st = saving;
    const pct = st && st.total ? (st.done / st.total) * 100 : 0;
    if (mini) return <div className="wrap"><MiniSaving done={st?.done ?? 0} total={st?.total ?? 0} error={st?.error} onRetry={() => void finalize()} /></div>;
    return (
      <div className="wrap">
        <section className="card proc stack">
          <h2>Javoblar saqlanmoqda</h2>
          <p className="muted">Sahifani yopmang. Ko‘p javoblar imtihon davomida allaqachon yuklangan.</p>
          <div className="steps">
            <div className={`pstep${st && st.done >= st.total ? " done" : " cur"}`}>
              <span className="mk" />
              <span>Javoblar serverga yuklanmoqda</span>
              <span className="num">{st ? `${st.done} / ${st.total}` : ""}</span>
            </div>
            <div className={`pstep${st && st.done >= st.total && !st.error ? " cur" : ""}`}>
              <span className="mk" />
              <span>Test yakunlanmoqda</span>
              <span className="num" />
            </div>
          </div>
          <div className="prog">
            <i style={{ width: `${pct}%` }} />
          </div>
          {st?.error && (
            <div className="stack" style={{ gap: 10 }}>
              <p className="err">{st.error}. Internet aloqasini tekshirib, qayta urinib ko‘ring — yozuvlaringiz shu qurilmada saqlanib turibdi.</p>
              <div className="row" style={{ justifyContent: "center" }}>
                <button className="primary" onClick={() => void finalize()}>
                  Qayta urinish
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (server)
    return (
      <div className="wrap">
        {gate && <MicGate onStream={(st) => void onGateStream(st)} onClose={() => setGate(null)} />}
        <MiniSetup
          name={viewer.name} used={today.used} limit={today.limit} limitReached={limitReached} tierLabel={today.tierLabel}
          mode={mode} onMode={(m) => { haptic("select"); setMode(m); }} times={times} canRead={canRead} tts={tts} onTts={setTts}
          onSound={() => { haptic("light"); playEn(EXAMINER_HELLO, { exam: true }, () => void testSpeech()); }}
          busy={busy} onStart={() => { haptic("light"); void start(); }} onMicTest={() => void micTest()} micOn={meterOn} micDenied={micDenied} onMicGate={() => setGate("test")}
          meterRef={setupMeterRef} msg={meterOn && !msg?.err ? null : msg} battery={batt && !batt.charging && batt.level < 0.2 ? Math.round(batt.level * 100) : null}
          offer={offer} onResume={() => loadStored() && void resume()} onFinish={() => loadStored() && void finalize()} onDrop={() => { store.del(RESUME_KEY); setOffer(null); }}
          past={pastExams}
        />
      </div>
    );

  return (
    <div className={`wrap sp-web${whisper ? " sp-hold" : ""}`}>
      {gate && <MicGate reason={gate === "resume" ? "Davom etish uchun mikrofon kerak — u o‘chib qolgan." : undefined} onStream={(st) => void onGateStream(st)} onClose={() => setGate(null)} />}
      <header className="top">
        <div className="brand">
          <h1>Multilevel Speaking imtihoni</h1>
          <span className="sp-sub">CEFR Multilevel (O‘zbekiston) · rasmiy formatdagi sinov imtihoni · AI baholash va namunaviy javoblar</span>
        </div>
        <div className="row">
          <span className="chip">{viewer.name}{viewer.admin ? " · ustoz" : ` · ${today.tierLabel}`}</span>
          {viewer.admin && (
            <Link className="btn" href="/speaking/admin">
              Barcha natijalar
            </Link>
          )}
        </div>
      </header>

      <section className="stack">
        {(inApp || !asrOk) && (
          <div className="card inapp-card">
            <b>{inApp ? `Siz ${inApp.app} ichidagi brauzerdasiz` : "Bu brauzer nutqni matnga o‘gira olmaydi"}</b>
            <p className="note">
              Imtihon ovozingizni yozadi, lekin AI baholashi uchun nutq matnga o‘girilishi kerak — bu faqat <b>Google Chrome</b>, <b>Microsoft Edge</b> yoki <b>Safari</b>’da ishlaydi.
              {inApp ? " Ilova ichidagi brauzer buni qo‘llab-quvvatlamaydi." : ""}
            </p>
            {inApp?.app === "Telegram" && getTg()?.openLink ? (
              <button className="btn primary" onClick={() => openExternal(window.location.origin + window.location.pathname)}>
                Brauzerda ochish →
              </button>
            ) : inApp?.android ? (
              <a
                className="btn primary"
                href={`intent://${typeof window !== "undefined" ? window.location.host + window.location.pathname : "unibilim.uz/speaking/multilevel"}#Intent;scheme=https;package=com.android.chrome;end`}
              >
                Chrome’da ochish →
              </a>
            ) : inApp?.ios ? (
              <ol className="inapp-steps">
                <li>Ekranning yuqori o‘ng burchagidagi <b>⋯</b> (yoki pastdagi 🧭) belgisini bosing.</li>
                <li><b>«Safari’da ochish»</b> (Open in Safari) ni tanlang.</li>
              </ol>
            ) : null}
            <div className="pause-actions" style={{ justifyContent: "flex-start" }}>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href).then(() => setCopiedLink(true)).catch(() => undefined);
                }}
              >
                {copiedLink ? "✓ Havola nusxalandi" : "Havolani nusxalash"}
              </button>
            </div>
            <p className="note">Tizimga kirish saqlanmaydi — brauzerda Telegram orqali qayta kirasiz.</p>
          </div>
        )}
        {offer && (
          <div className="card resume-card">
            <div>
              <b>Tugallanmagan imtihon bor</b>
              <p className="note">
                {MODE_NAMES[offer.mode]} · {offer.done} / {offer.total} javob saqlangan. Qolgan savollardan davom ettirishingiz mumkin — yangi urinish sarflanmaydi.
              </p>
            </div>
            <div className="pause-actions">
              {offer.done < offer.total && <button className="primary" onClick={() => loadStored() && void resume()}>▶ Davom ettirish</button>}
              {offer.done > 0 && <button className={offer.done >= offer.total ? "primary" : ""} onClick={() => loadStored() && void finalize()}>Yakunlash va baholash</button>}
              <button
                className="ghost"
                onClick={() => {
                  store.del(RESUME_KEY);
                  setOffer(null);
                }}
              >
                Bekor qilish
              </button>
            </div>
          </div>
        )}
        <div className="card stack">
          <div>
            <h2>Imtihonga tayyorgarlik</h2>
            <p className="muted sp-long">
              Sozlamalarni tekshirib, “Imtihonni boshlash”ni bosing. Test to‘xtovsiz davom etadi: savollar o‘z vaqti bilan almashadi, orqaga qaytib bo‘lmaydi.
              Tugagach AI har bir javobni baholaydi: ball, daraja, xatolar va yuqori ball oladigan namunaviy javob. Natija Telegram’ga ham yuboriladi.
            </p>
          </div>
          <ul className="prep-tips">
            {touch && <li>📵 Telefonni <b>«Bezovta qilmang»</b> rejimiga qo‘ying — qo‘ng‘iroq kelsa imtihon pauzaga tushadi, lekin bu vaqt yo‘qotadi.</li>}
            <li className={batt && !batt.charging && batt.level < 0.2 ? "warn" : ""}>
              🔋 {batt ? `Zaryad: ${Math.round(batt.level * 100)}%${batt.charging ? " (quvvatlanmoqda)" : ""}. ` : ""}To‘liq test ~15 daqiqa davom etadi{batt && !batt.charging && batt.level < 0.2 ? " — quvvatga ulang." : "."}
            </li>
            <li>💾 Har bir javob darhol saqlanadi: aloqa uzilsa yoki telefon o‘chsa, qaytib kelib davom ettirasiz.</li>
            {touch && <li>🎧 Quloqchin bilan gapirsangiz, nutq aniqroq taniladi.</li>}
          </ul>
          <div className="row sp-form">
            <label htmlFor="cand" className="label">
              Ism
            </label>
            <input type="text" id="cand" value={candidate} onChange={(e) => setCandidate(e.target.value)} placeholder="Nomzod ismi familiyasi" autoComplete="name" />
            <label htmlFor="mode" className="label">
              Rejim
            </label>
            <SelectField id="mode" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="full">To‘liq test (1.1 → 1.2 → 2 → 3)</option>
              <option value="p11">Faqat Part 1.1</option>
              <option value="p12">Faqat Part 1.2</option>
              <option value="p2">Faqat Part 2</option>
              <option value="p3">Faqat Part 3</option>
            </SelectField>
          </div>
          <label className="check">
            <input type="checkbox" id="tts" checked={tts} onChange={(e) => setTts(e.target.checked)} /> Ko‘rsatma va savollarni ovozli o‘qish (imtihondagidek)
          </label>
          <div className="row sp-actions">
            <button id="mictest" onClick={() => void micTest()}>
              Mikrofonni tekshirish
            </button>
            <button
              onClick={() =>
                setMsg(
                  testSpeech()
                    ? { text: "Inglizcha jumla eshitildimi? Eshitilmasa: kompyuter ovozini va brauzer tabidagi ovoz o‘chirilmaganini tekshiring." }
                    : { text: "Bu brauzer ovozli o‘qishni qo‘llab-quvvatlamaydi — savollarni ekrandan o‘qing.", err: true },
                )
              }
            >
              🔊 Ovozni tekshirish
            </button>
            <button id="start" className="primary" disabled={busy || limitReached || (!!inApp && !viewer.admin)} onClick={() => void start()}>
              {busy ? "Boshlanmoqda…" : "Imtihonni boshlash"}
            </button>
          </div>
          <div className="meter" hidden={!meterOn}>
            <i ref={setupMeterRef} />
          </div>
          {msg && <div className={msg.err ? "note err" : "note"}>{msg.text}</div>}
          
          {micDenied && !gate && (
            <div className="banner mic-off">
              🎤 Mikrofon bu sayt uchun o‘chirilgan.{" "}
              <button className="primary" onClick={() => setGate("test")}>Mikrofonni yoqish</button>
            </div>
          )}
          <div className="note" id="limitMsg">
            {viewer.admin ? (
              "Admin rejimi: limit yo‘q."
            ) : limitReached ? (
              <span className="err">
                Bugungi limit tugadi ({today.tierLabel} rejimida kuniga {today.limit} ta test).{" "}
                {today.tierLabel === "Boshlash" ? <Link href="/subscribe">Samarali yoki Maxsus rejada ko‘proq topshirasiz →</Link> : "Ertaga qayta kiring."}
              </span>
            ) : (
              `Bugun topshirilgan testlar: ${today.used} / ${today.limit} (${today.tierLabel} rejimi)`
            )}
          </div>
        </div>

        <div className="card">
          <TelegramConnect />
        </div>

        <details className="card times-card">
          <summary>Vaqt jadvali va ballar</summary>
          <div className="stack" style={{ marginTop: 12 }}>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Bo‘lim</th>
                  <th>Tayyorlanish</th>
                  <th>Javob</th>
                  <th>Maks. ball</th>
                </tr>
              </thead>
              <tbody>
                {TIME_ROWS.map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    <td>
                      {r.prep ? (
                        <input type="number" min={0} aria-label={`${r.label} tayyorlanish`} value={times[r.prep]} onChange={(e) => setTime(r.prep!, e.target.value)} />
                      ) : (
                        <span className="muted">yuqoridagidek</span>
                      )}
                    </td>
                    <td>
                      <input type="number" min={5} aria-label={`${r.label} javob`} value={times[r.speak]} onChange={(e) => setTime(r.speak, e.target.value)} />
                    </td>
                    <td className="num">{r.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="times-foot">
            <div className="times-sum">
              <span className="ts-total">
                Jami <b className="num">{TOTAL_MAX}</b> ball
              </span>
              <span className="ts-lv"><i>B1</i><span className="num">38–50</span></span>
              <span className="ts-lv"><i>B2</i><span className="num">51–64</span></span>
              <span className="ts-lv"><i>C1</i><span className="num">65–75</span></span>
            </div>
            <button
              type="button"
              className="times-reset"
              onClick={() => {
                setTimes(DEFAULT_TIMES);
                store.set("mls_times", DEFAULT_TIMES);
              }}
            >
              <RotateCcw size={15} strokeWidth={2.25} aria-hidden />
              Standart vaqtlarni tiklash
            </button>
          </div>
        </div>
        </details>

        {pastExams.length > 0 && (
          <div className="card stack">
            <h2>Oldingi testlar</h2>
            <div className="history">
              {pastExams.map((r) => (
                <a key={r.id} href={`/speaking/r/${r.id}`}>
                  <span>
                    <b>{r.candidate || r.userName}</b>{" "}
                    <span className="note">
                      · {when(r.createdAt)} · {MODE_NAMES[r.mode]} · {r.answers} ta javob
                    </span>
                  </span>
                  <span className="num">{r.total != null ? `${r.total} / ${r.max}` : "—"}</span>
                  <span className="lvl-tag">{r.level || (r.telegram === "done" ? "Telegram ✓" : "—")}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
