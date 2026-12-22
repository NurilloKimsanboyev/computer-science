"use client";
// Telegram Mini App uchun Speaking ekranlari: tanlash → imtihon → pauza → saqlash.
// Bitta ekranda bitta ish, sokin ranglar, odamga gapirgandek qisqa matnlar. Mantiq ExamApp'da, bu yerda faqat ko'rinish.
import Link from "next/link";
import { useState, type ReactNode, type RefObject } from "react";
import { fmt, when } from "@/lib/speaking/client/util";
import { DEFAULT_TIMES, type Step, type Times } from "@/lib/speaking/client/steps";
import { MODE_NAMES, PART_NAMES, type ExamSummary, type Mode, type Part } from "@/lib/speaking/types";

const CHOICES: { mode: Mode; n: string; t: string; d: string }[] = [
  { mode: "p11", n: "1.1", t: "Tanishuv", d: "3 ta qisqa savol" },
  { mode: "p12", n: "1.2", t: "Ikki rasm", d: "Ko‘ring va solishtiring" },
  { mode: "p2", n: "2", t: "Bitta rasm", d: "3 savolga bitta javob" },
  { mode: "p3", n: "3", t: "Fikr va dalil", d: "Ikki tomonni yoriting" },
];
const INTRO: Record<Part, string> = {
  p11: "O‘zingiz haqingizda uchta qisqa savol. Har biriga 30 soniya gapirasiz.",
  p12: "Ikkita rasmni ko‘rib, uchta savolga javob berasiz.",
  p2: "Bitta rasm va uchta savol. Bir daqiqa o‘ylab olasiz, keyin ikki daqiqa gapirasiz.",
  p3: "Mavzuning ikki tomonini yoritib, o‘z fikringizni aytasiz. Bir daqiqa o‘ylab olasiz.",
};
const PHASE: Record<string, { t: string; d: string }> = {
  listen: { t: "Tinglang", d: "Savolni diqqat bilan tinglang yoki o‘qing" },
  prep: { t: "O‘ylab oling", d: "Fikringizni jamlang, hali yozilmayapti" },
  speak: { t: "Gapiring", d: "Shoshilmang, o‘zingizdek gapiring" },
  "": { t: "Bir lahza…", d: "Keyingi savol tayyorlanmoqda" },
};

/** Taxminiy davomiylik (daqiqa): tayyorlanish + javob + savolni o'qish */
export function minutesFor(mode: Mode, t: Times = DEFAULT_TIMES): number {
  const s: Record<Part, number> = {
    p11: 3 * (t.p11_prep + t.p11_speak + 8) + 12,
    p12: 3 * (t.p12_prep + 8) + t.p12_first + 2 * t.p12_speak + 12,
    p2: t.p2_prep + t.p2_speak + 25,
    p3: t.p3_prep + t.p3_speak + 20,
  };
  const sec = mode === "full" ? s.p11 + s.p12 + s.p2 + s.p3 : s[mode];
  return Math.max(1, Math.round(sec / 60));
}

const MicIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
  </svg>
);

export function MiniSetup(p: {
  name: string;
  used: number;
  limit: number;
  limitReached: boolean;
  tierLabel: string;
  mode: Mode;
  onMode: (m: Mode) => void;
  times: Times;
  canRead: boolean;
  tts: boolean;
  onTts: (v: boolean) => void;
  onSound: () => void;
  busy: boolean;
  onStart: () => void;
  onMicTest: () => void;
  micOn: boolean;
  micDenied: boolean;
  onMicGate: () => void;
  meterRef: RefObject<HTMLElement | null>;
  msg: { text: string; err?: boolean } | null;
  battery: number | null;
  offer: { done: number; total: number; mode: Mode } | null;
  onResume: () => void;
  onFinish: () => void;
  onDrop: () => void;
  past: ExamSummary[];
}) {
  const first = p.name.trim().split(/\s+/)[0];
  const [all, setAll] = useState(false);
  const past = all ? p.past : p.past.slice(0, 3);
  return (
    <div className="sx">
      <header className="sx-hi">
        <p>Salom{first ? `, ${first}` : ""}</p>
        <h1>Bugun gaplashamizmi?</h1>
        <span>Xato qilishdan cho‘chimang, bu mashq. Oxirida nimani yaxshi aytganingizni va nimani o‘stirish kerakligini ko‘rasiz.</span>
      </header>

      {p.offer && (
        <section className="sx-card sx-resume">
          <b>Boshlangan suhbatingiz bor</b>
          <span>{MODE_NAMES[p.offer.mode]} · {p.offer.done} / {p.offer.total} javob saqlangan</span>
          <div className="sx-two">
            {p.offer.done < p.offer.total && <button type="button" className="sx-btn on" onClick={p.onResume}>Davom ettirish</button>}
            {p.offer.done > 0 && <button type="button" className={`sx-btn${p.offer.done >= p.offer.total ? " on" : ""}`} onClick={p.onFinish}>Baholash</button>}
          </div>
          <button type="button" className="sx-text" onClick={p.onDrop}>Kerak emas</button>
        </section>
      )}

      <div className="sx-pick" role="radiogroup" aria-label="Nimani mashq qilasiz">
        <button type="button" role="radio" aria-checked={p.mode === "full"} className={`sx-full${p.mode === "full" ? " on" : ""}`} onClick={() => p.onMode("full")}>
          <span><b>To‘liq imtihon</b><small>Haqiqiy imtihondagi to‘rt bo‘lim, ketma-ket</small></span>
          <em>~{minutesFor("full", p.times)} daq</em>
        </button>
        <p className="sx-or">yoki bitta bo‘limni tanlang</p>
        <div className="sx-parts">
          {CHOICES.map((c) => (
            <button key={c.mode} type="button" role="radio" aria-checked={p.mode === c.mode} className={`sx-part${p.mode === c.mode ? " on" : ""}`} onClick={() => p.onMode(c.mode)}>
              <i>{c.n}<em>~{minutesFor(c.mode, p.times)} daq</em></i>
              <b>{c.t}</b>
              <small>{c.d}</small>
            </button>
          ))}
        </div>
      </div>

      <section className="sx-card sx-ready">
        <div className="sx-line">
          <span className={`sx-ic${p.micOn ? " ok" : p.micDenied ? " bad" : ""}`}><MicIcon /></span>
          <div>
            <b>{p.micDenied ? "Mikrofon o‘chirilgan" : p.micOn ? "Sizni eshityapman" : "Mikrofon"}</b>
            {p.micOn ? <div className="sx-meter"><i ref={p.meterRef} /></div> : <small>{p.micDenied ? "Yoqish uchun ruxsat bering" : "Boshlashdan oldin tekshirib oling"}</small>}
          </div>
          {!p.micOn && <button type="button" className="sx-mini" onClick={p.micDenied ? p.onMicGate : p.onMicTest}>{p.micDenied ? "Yoqish" : "Tekshirish"}</button>}
        </div>
        {p.canRead && (
          <label className="sx-line">
            <span className="sx-ic">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" /></svg>
            </span>
            <div><b>Savollarni ovozli o‘qish</b><button type="button" className="sx-hear" onClick={(e) => { e.preventDefault(); p.onSound(); }}>Eshitib ko‘rish</button></div>
            <input type="checkbox" className="sx-switch" checked={p.tts} onChange={(e) => p.onTts(e.target.checked)} />
          </label>
        )}
      </section>

      {p.battery != null && <p className="sx-hint warn">Quvvat {p.battery}% qolgan. Telefonni zaryadga ulab qo‘ying.</p>}
      {p.msg && <p className={`sx-hint${p.msg.err ? " err" : ""}`}>{p.msg.text}</p>}

      <div className="sx-go">
        <button type="button" className="sx-start" disabled={p.busy || p.limitReached} onClick={p.onStart}>{p.busy ? "Tayyorlanmoqda…" : "Boshlash"}</button>
        <small>
          {p.limitReached ? (
            <>Bugungi {p.limit} ta imtihon tugadi. {p.tierLabel === "Boshlash" ? <Link href="/subscribe">Ko‘proq topshirish →</Link> : "Ertaga yana kutamiz."}</>
          ) : p.limit > 0 ? (
            `Bugun ${p.used} / ${p.limit} ta topshirildi`
          ) : (
            "Sokin joy toping. Quloqchin bo‘lsa, yanada yaxshi."
          )}
        </small>
      </div>

      {p.past.length > 0 && (
        <section className="sx-past">
          <h2>Oldingi natijalar</h2>
          {past.map((r) => (
            <a key={r.id} href={`/speaking/r/${r.id}`}>
              <span><b>{MODE_NAMES[r.mode]}</b><small>{when(r.createdAt)}</small></span>
              <span className="sx-sc">{r.total != null ? `${r.total}/${r.max}` : "—"}</span>
              <em>{r.level || "—"}</em>
            </a>
          ))}
          {p.past.length > 3 && !all && <button type="button" className="sx-text" onClick={() => setAll(true)}>Hammasini ko‘rish ({p.past.length})</button>}
        </section>
      )}
    </div>
  );
}

export function MiniExam({ steps, i, frac, intro, phase, left, total, live, warn, orbRef, onStop, children }: {
  steps: Step[];
  i: number;
  frac: number;
  intro: Part | null;
  phase: string;
  left: number;
  total: number;
  live: boolean;
  warn: string | null;
  orbRef: RefObject<HTMLDivElement | null>;
  onStop: () => void;
  children: ReactNode;
}) {
  const step = steps[Math.min(i, steps.length - 1)];
  const same = steps.filter((x) => x.part === step?.part);
  const ph = PHASE[phase] ?? PHASE[""];
  const R = 54, C = 2 * Math.PI * R;
  return (
    <section id="exam" className="sx-exam">
      <header className="sx-top">
        <div>
          <b>{step ? PART_NAMES[step.part] : ""}</b>
          {!intro && same.length > 1 && <span>{step.n} / {same.length}</span>}
        </div>
        <button type="button" onClick={onStop}>To‘xtatish</button>
      </header>
      <div className="sx-prog" aria-hidden>
        {steps.map((_, k) => <span key={k}><i style={{ width: k < i ? "100%" : k === i ? `${Math.min(1, frac) * 100}%` : 0 }} /></span>)}
      </div>
      {warn && <p className="sx-hint warn">{warn}</p>}
      <div className={`sx-stage${intro ? " mid" : ""}`} key={intro ? `in-${intro}` : i}>
        {intro ? <><h2>{PART_NAMES[intro]}</h2><p>{INTRO[intro]}</p></> : <div data-no-translit>{children}</div>}
      </div>
      <footer className={`sx-dock ${phase || "idle"}${live ? " sx-on" : ""}`}>
        <div className="sx-orb" ref={orbRef}>
          <span className="halo" aria-hidden />
          <svg viewBox="0 0 120 120" aria-hidden><circle cx="60" cy="60" r={R} className="tr" /><circle cx="60" cy="60" r={R} className="br" strokeDasharray={C} strokeDashoffset={total ? C * (1 - left / total) : 0} /></svg>
          <b>{total ? fmt(left) : <i className="dots" aria-hidden><s /><s /><s /></i>}</b>
        </div>
        <div className="sx-say" aria-live="polite"><b>{ph.t}</b><small>{ph.d}</small></div>
      </footer>
    </section>
  );
}

export function MiniPaused({ reason, done, total, err, low, onResume, onFinish }: { reason: string; done: number; total: number; err?: string; low: number | null; onResume: () => void; onFinish: () => void }) {
  return (
    <div className="sx sx-center">
      <div className="sx-still" aria-hidden><i /><i /></div>
      <h1>Biroz dam oling</h1>
      <p>{reason}</p>
      <p className="sx-soft">{done > 0 ? `${done} ta javobingiz saqlangan (jami ${total}).` : "Hali javob saqlanmagan."} Davom ettirsangiz, shu savol boshidan beriladi, yangi urinish sarflanmaydi.</p>
      {low != null && <p className="sx-hint warn">Quvvat {low}% qolgan. Avval telefonni zaryadga ulang.</p>}
      {err && <p className="sx-hint err">{err}</p>}
      <button type="button" className="sx-start" onClick={onResume}>Davom ettirish</button>
      <button type="button" className="sx-text" disabled={!done} onClick={onFinish}>Shu yerda tugatib, natijani ko‘rish</button>
      <small className="sx-soft">Hozir chiqib ketsangiz ham bo‘ladi: 12 soat ichida qaytib davom ettirasiz.</small>
    </div>
  );
}

export function MiniSaving({ done, total, error, onRetry }: { done: number; total: number; error?: string; onRetry: () => void }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="sx sx-center">
      <div className={`sx-wait${error ? " off" : ""}`} aria-hidden><i /><i /><i /></div>
      <h1>{error ? "Aloqa uzildi" : "Barakalla, gapirib bo‘ldingiz!"}</h1>
      <p>{error ? "Yozuvlaringiz shu telefonda turibdi, hech narsa yo‘qolmadi. Internetni tekshirib, qayta urining." : "Javoblaringizni saqlayapmiz. Bir necha soniya, sahifani yopmang."}</p>
      <div className="sx-bar"><i style={{ width: `${pct}%` }} /></div>
      <small className="sx-soft">{done} / {total}</small>
      {error && <><p className="sx-hint err">{error}</p><button type="button" className="sx-start" onClick={onRetry}>Qayta urinish</button></>}
    </div>
  );
}
