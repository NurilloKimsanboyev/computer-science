"use client";
// Markazdagi ovoz: matnni o'qish (ustozning lablari shu ovozga mos qimirlaydi) va mikrofondan matn olish.
import { useCallback, useEffect, useRef, useState } from "react";
import { speak } from "@/lib/english/game";
import { stopEn } from "@/lib/english/voice";
import { asrSupported, inAppBrowser, Recognizer } from "@/lib/speaking/client/recognize";
import { Mic, micError } from "@/lib/speaking/client/audio";

export type Mouth = { sayStart(t: string): void; sayAt(ci: number): void; sayEnd(): void; setListening(on: boolean): void };
let mouth: Mouth | null = null;
export const setMouth = (m: Mouth | null) => { mouth = m; };

let seq = 0;
/** Ovoz chiqarib o'qiydi. Tugma bosilganda chaqiring. */
export function say(text: string, o: { rate?: number; onWord?: (ci: number) => void; onEnd?: () => void } = {}) {
  const id = ++seq;
  let done = false;
  const end = () => {
    if (done) return;
    done = true;
    clearTimeout(guard);
    if (id === seq) mouth?.sayEnd();
    o.onEnd?.();
  };
  // ba'zi brauzerlar tugaganini aytmaydi — taxminiy vaqtdan keyin o'zimiz yakunlaymiz
  const guard = setTimeout(end, 4000 + (text.length * 130) / (o.rate ?? 0.9));
  mouth?.sayStart(text);
  speak(text, { rate: o.rate ?? 0.9, onWord: (ci) => { if (id !== seq) return; mouth?.sayAt(ci); o.onWord?.(ci); }, onEnd: end });
}
export function hush() {
  seq++;
  mouth?.sayEnd();
  stopEn();
  try { speechSynthesis.cancel(); } catch { /* */ }
}

export type MicState = "idle" | "rec" | "busy";
/**
 * Mikrofon → matn. Oddiy brauzerda — brauzerning o'zi taniydi; Telegram ichida — qisqa yozuv serverga (Whisper) yuboriladi.
 * hint — kutilayotgan mavzu yoki gap (tanishni aniqlashtiradi).
 */
export function useMic(onText: (t: string) => void, hint = "") {
  const [st, setSt] = useState<MicState>("idle");
  const [err, setErr] = useState("");
  const rec = useRef<Recognizer | null>(null);
  const mic = useRef<Mic | null>(null);
  const cb = useRef(onText);
  cb.current = onText;
  const hintRef = useRef(hint);
  hintRef.current = hint;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  const stop = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    if (!rec.current && !mic.current?.recording) return;
    setSt("busy");
    mouth?.setListening(false);
    let text = "";
    try {
      if (rec.current) {
        const r = rec.current;
        rec.current = null;
        text = (await r.stop()).text;
      } else if (mic.current) {
        const a = await mic.current.stop();
        mic.current.release();
        if (a) {
          const r = await fetch(`/api/english/asr?hint=${encodeURIComponent(hintRef.current.slice(0, 300))}`, { method: "POST", headers: { "content-type": a.blob.type }, body: a.blob });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d?.error || "Ovozni matnga o'girib bo'lmadi.");
          text = String(d.text ?? "");
        }
      }
      if (!alive.current) return;
      if (text) cb.current(text);
      else setErr("Ovoz eshitilmadi. Mikrofonga yaqinroq gapirib ko'ring.");
    } catch (e) {
      if (alive.current) setErr((e as Error)?.message || "Xato yuz berdi.");
    } finally {
      if (alive.current) setSt("idle");
    }
  }, []);

  const start = useCallback(async () => {
    setErr("");
    hush();
    try {
      if (asrSupported() && !inAppBrowser()) {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true }); // ruxsatni so'rab, xatoni aniq ko'rsatish uchun
        s.getTracks().forEach((t) => t.stop());
        if (!alive.current) return;
        rec.current = new Recognizer();
        rec.current.start("en-US");
      } else {
        mic.current ??= new Mic();
        await mic.current.init();
        if (!alive.current) return mic.current.release();
        mic.current.start();
      }
      setSt("rec");
      mouth?.setListening(true);
      timer.current = setTimeout(() => void stop(), 40_000);
    } catch (e) {
      setErr(micError(e));
      setSt("idle");
    }
  }, [stop]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
      void rec.current?.stop();
      rec.current = null;
      mic.current?.release();
      mouth?.setListening(false);
    };
  }, []);
  return { st, err, toggle: () => (st === "rec" ? void stop() : st === "idle" ? void start() : undefined) };
}
