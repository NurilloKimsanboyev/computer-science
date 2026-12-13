"use client";
// SI ustoz — gapiruvchi avatar: darsni ovoz chiqarib tushuntiradi, gapirilayotgan blokni chapda yoritadi
// va matnda yo'q qo'shimcha faktlarni ham aytadi. Ovoz bo'lmasa — subtitr rejimi.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Seg } from "@/lib/si/narration";
import { initVoice, speakOne, speechOk, stopAll, voiceMode } from "@/lib/si/voice";
import { segKey } from "@/lib/si/uzSpeech";
import { loadManifest, playClip, prefetch, stopClip } from "./clip";

export type TutorFocus = { block: number | null; item?: number } | null;

export function SiFace({ talking, mouth, thinking }: { talking: boolean; mouth: number; thinking?: boolean }) {
  const open = talking ? 2 + mouth * 12 : 1.5;
  return (
    <svg viewBox="0 0 160 160" className={`si-face${talking ? " talk" : ""}${thinking ? " think" : ""}`} aria-hidden>
      <defs>
        <linearGradient id="sfHead" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#818cf8" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="sfGlow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#a5f3fc" stopOpacity=".9" />
          <stop offset="1" stopColor="#a5f3fc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="84" r="74" fill="url(#sfGlow)" className="si-face-aura" />
      {/* antenna */}
      <line x1="80" y1="22" x2="80" y2="36" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="18" r="7" className="si-face-ant" />
      {/* quloqlar */}
      <rect x="14" y="70" width="14" height="34" rx="7" fill="#6366f1" />
      <rect x="132" y="70" width="14" height="34" rx="7" fill="#0891b2" />
      {/* bosh */}
      <rect x="24" y="36" width="112" height="104" rx="38" fill="url(#sfHead)" />
      <rect x="36" y="54" width="88" height="66" rx="28" fill="#0f172a" opacity=".92" />
      {/* ko'zlar */}
      <g className="si-face-eyes">
        <ellipse cx="62" cy="80" rx="9" ry="11" fill="#67e8f9" />
        <ellipse cx="98" cy="80" rx="9" ry="11" fill="#67e8f9" />
        <circle cx="65" cy="76" r="3" fill="#fff" />
        <circle cx="101" cy="76" r="3" fill="#fff" />
      </g>
      {/* yonoqlar */}
      <circle cx="48" cy="100" r="5" fill="#f472b6" opacity=".55" />
      <circle cx="112" cy="100" r="5" fill="#f472b6" opacity=".55" />
      {/* og'iz */}
      <rect x={80 - 13} y={103 - open / 2} width="26" height={open} rx={Math.min(open / 2, 8)} fill="#67e8f9" style={{ transition: "all .09s" }} />
    </svg>
  );
}

const RATES = [0.85, 1, 1.15];

export default function SiTutor({ segs, onFocus, label }: { segs: Seg[]; onFocus: (f: TutorFocus) => void; label: string }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mouth, setMouth] = useState(0);
  const [rate, setRate] = useState(1);
  const [mute, setMute] = useState(false);
  const [min, setMin] = useState(false);
  const [vm, setVm] = useState<string>("");
  const [clips, setClips] = useState<Set<string>>(() => new Set());
  const [usingClip, setUsingClip] = useState(false);
  const cur = useRef<{ stop: () => void } | null>(null);
  const run = useRef(0);
  const talkTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastWord = useRef(0);
  const idx = useRef(0);
  idx.current = i;

  useEffect(() => {
    initVoice();
    loadManifest().then(setClips);
    const t = setTimeout(() => setVm(speechOk() ? voiceMode() : "none"), 600);
    return () => {
      clearTimeout(t);
      run.current++;
      cur.current?.stop();
      stopAll();
      stopClip();
    };
  }, []);

  // ssenariy o'zgarsa (boshqa bosqich) — boshidan
  useEffect(() => {
    run.current++;
    cur.current?.stop();
    setPlaying(false);
    setI(0);
  }, [segs]);

  const stopMouth = () => {
    if (talkTimer.current) clearInterval(talkTimer.current);
    talkTimer.current = null;
    setMouth(0);
  };

  const playFrom = useCallback(
    async (start: number) => {
      const my = ++run.current;
      cur.current?.stop();
      setPlaying(true);
      for (let k = start; k < segs.length; k++) {
        if (run.current !== my) return;
        setI(k);
        idx.current = k;
        onFocus({ block: segs[k].block, item: segs[k].item });
        const text = segs[k].text;
        const key = segKey(text);
        const recorded = !mute && clips.has(key);
        setUsingClip(recorded);
        stopMouth();
        let h: { done: Promise<boolean>; stop: () => void };
        if (recorded) {
          const nx = segs[k + 1] && segKey(segs[k + 1].text);
          if (nx && clips.has(nx)) prefetch(nx);
          h = playClip(key, rate, (v) => setMouth(v));
        } else {
          // lablar: so'z chegarasi hodisalari bo'lmasa — taymer bilan
          talkTimer.current = setInterval(() => {
            if (Date.now() - lastWord.current > 260) setMouth(0.2 + Math.random() * 0.8);
          }, 130);
          h = mute || !speechOk() ? silent(text, rate) : speakOne(text, rate, () => {
            lastWord.current = Date.now();
            setMouth(0.4 + Math.random() * 0.6);
          });
        }
        cur.current = h;
        const ok = await h.done;
        stopMouth();
        if (!ok || run.current !== my) return;
        await new Promise((r) => setTimeout(r, 280));
      }
      if (run.current === my) {
        setPlaying(false);
        onFocus(null);
      }
    },
    [segs, onFocus, rate, mute, clips],
  );

  const pause = () => {
    run.current++;
    cur.current?.stop();
    stopMouth();
    setPlaying(false);
  };
  const toggle = () => (playing ? pause() : playFrom(i >= segs.length - 1 ? 0 : i));
  const jump = (d: number) => {
    const n = Math.max(0, Math.min(segs.length - 1, idx.current + d));
    idx.current = n;
    if (playing) playFrom(n);
    else {
      setI(n);
      onFocus({ block: segs[n].block, item: segs[n].item });
    }
  };
  // tezlik/ovoz o'zgarsa — joriy gapdan davom
  useEffect(() => {
    if (playing) playFrom(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate, mute]);

  const seg = segs[i];
  return (
    <aside className={`si-tutor${min ? " min" : ""}${playing ? " is-talking" : ""}`} aria-label="SI ustoz">
      <div className="si-tutor-top">
        <button className="si-tutor-face" onClick={toggle} aria-label={playing ? "To'xtatish" : "Tushuntirib berish"}>
          <SiFace talking={playing} mouth={mouth} />
          {!playing && <span className="si-tutor-play">▶</span>}
        </button>
        <div className="si-tutor-id">
          <b>SI ustoz</b>
          <small>{playing ? "🔊 Tushuntiryapti…" : i > 0 ? "⏸ To'xtatildi" : label}</small>
        </div>
        <button className="si-tutor-min" onClick={() => setMin((m) => !m)} aria-label={min ? "Kattalashtirish" : "Kichraytirish"}>{min ? "▴" : "▾"}</button>
      </div>
      {!min && (
        <>
          <div className={`si-bubble${seg?.extra ? " extra" : ""}`} aria-live="polite">
            {seg?.extra && <span className="si-extra-tag">✨ Qo'shimcha ma'lumot</span>}
            {seg ? (seg.extra ? seg.text.replace(/^Qo'shimcha ma'lumot:\s*/, "") : seg.text) : "…"}
          </div>
          <div className="si-tutor-prog"><i style={{ width: `${((i + (playing ? 1 : 0)) / Math.max(1, segs.length)) * 100}%` }} /></div>
          <div className="si-tutor-ctl">
            <button className="btn" onClick={() => jump(-1)} aria-label="Oldingi gap">⏮</button>
            <button className="btn primary" onClick={toggle}>{playing ? "⏸ Pauza" : i > 0 ? "▶ Davom" : "▶ Tushuntir"}</button>
            <button className="btn" onClick={() => jump(1)} aria-label="Keyingi gap">⏭</button>
            <button className="btn" onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])} title="Tezlik">{rate}×</button>
            <button className="btn" onClick={() => setMute((m) => !m)} title={mute ? "Ovozni yoqish" : "Faqat subtitr"}>{mute ? "🔇" : "🔊"}</button>
          </div>
          {clips.size > 0 && !mute && <p className="si-mute small">{usingClip || !playing ? "🎙️ O'zbekcha ovoz" : "🔈 Bu gap hali yozilmagan — brauzer ovozi"}</p>}
          {vm === "none" && clips.size === 0 && <p className="si-mute small">Brauzeringiz ovozli o'qishni qo'llamaydi — subtitr rejimi ishlaydi.</p>}
          {vm === "other" && !mute && clips.size === 0 && <p className="si-mute small">Kompyuterda o'zbek/turk ovozi topilmadi, talaffuz notabiiy bo'lishi mumkin. Subtitrni o'qib boring.</p>}
        </>
      )}
    </aside>
  );
}

/** Ovozsiz rejim: o'qish tezligida subtitrni ko'rsatadi */
function silent(text: string, rate: number) {
  let t: ReturnType<typeof setTimeout>;
  let fin: (ok: boolean) => void = () => {};
  const done = new Promise<boolean>((r) => (fin = r));
  t = setTimeout(() => fin(true), Math.max(1800, (text.length * 60) / rate));
  return { done, stop: () => { clearTimeout(t); fin(false); } };
}
