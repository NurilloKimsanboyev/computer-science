"use client";
// Kitob o'qish oynasi: kutubxona kitoblari va foydalanuvchining PDF'lari uchun bitta.
// Ko'rinishlar: Kitob (varaqlanadi), Lenta (pastga suriladi), Matn (PDF matni ekranga moslab teriladi). Audio o'qish — hammasida.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { WordPop, type Tap } from "../hub3d/WordTap";
import { hush } from "../hub3d/voice";
import { BookStage } from "./stage";
import { ScrollStage } from "./scroll";
import { Narrator, type NState } from "./narrator";
import { CLIP_VOICE, HQ_MB, LITE_MB, voicesFor, type Voice } from "./voices";
import { PAPERS, type Box, type Doc, type Paper, type Source, type Unit, type Word } from "./types";
import { endsSentence, type Lang } from "./sentences";

export type Mode = "book" | "scroll" | "text";
export type Start = { c: number; f: number };
type Pref = { size: number; zoom: number; paper: Paper; sound: boolean; scroll: boolean; rate: number; voice: Partial<Record<Lang, string>> };
const KEY = "ub-en-reader2";
const DEF: Pref = { size: 1, zoom: 1, paper: "krem", sound: true, scroll: false, rate: 1, voice: {} };
const RATES = [0.75, 0.9, 1, 1.15, 1.3, 1.5];
const load = (): Pref => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return DEF; } };

export default function BookView({ src, text, start, lang, base = 1, hasText = true, clips = false, note, onPlace, onClose, onAsk, onFinish, finishLabel, done }: {
  src: Source;
  /** PDF uchun ikkinchi ko'rinish: terilgan matn va unga o'tish/qaytish hisobi */
  text?: { src: Source; to: (s: Start) => Start; from: (s: Start) => Start };
  start: Start; lang: Lang; base?: number; hasText?: boolean; clips?: boolean; note?: string;
  onPlace: (s: Start, last: boolean, text: boolean) => void; onClose: () => void; onAsk?: () => void; onFinish?: (c: number) => void; finishLabel?: (c: number) => string; done?: number[];
}) {
  const [pref, setPref] = useState<Pref>(load);
  const [reflow, setReflow] = useState(false);
  const [part, setPart] = useState(start.c);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [err, setErr] = useState(false);
  const [page, setPage] = useState(0);
  const [last, setLast] = useState(false);
  const [open, setOpen] = useState<"" | "toc" | "look" | "voice">("");
  const [tap, setTap] = useState<(Tap & { p: number; i: number }) | null>(null);
  const [nst, setNst] = useState<NState>("idle");
  const [info, setInfo] = useState("");
  const [msg, setMsg] = useState("");
  const [hint, setHint] = useState("");
  const [voices, setVoices] = useState<Voice[] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<BookStage | ScrollStage | null>(null);
  const nar = useRef<Narrator | null>(null);
  const want = useRef(start.f); // qism ochilganda qaysi joydan (0..1); 1 — oxiridan
  const from = useRef<{ p: number; i?: number } | null>(null); // ovoz tanlangach shu so'zdan boshlanadi
  const swap = useRef<{ was: Start; mark: string } | null>(null); // ko'rinish almashtirilganda aniq joyga qaytish uchun
  const goOn = useRef(false); // keyingi qism ochilganda ovoz davom etsin
  const cur = text && reflow ? text.src : src;
  const box = useRef<Box | null>(null);
  const [tick, setTick] = useState(0);
  const save = useCallback((p: Partial<Pref>) => setPref((o) => { const n = { ...o, ...p }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* */ } return n; }), []);
  const c = Math.min(part, cur.parts.length - 1);

  /* ───── sahifani tayyorlash ───── */
  const measure = useCallback((): Box => {
    const e = host.current!, w = e.clientWidth, h = e.clientHeight, two = w >= 760 && w / h > 1.12, small = w < 700;
    const H = h - (small ? 0 : 12), W = two ? Math.min(560, (w - 32) / 2) : small ? w : Math.min(640, w - 32);
    return { w: Math.floor(W), h: Math.floor(small ? H : Math.min(H, W * 1.55)), font: Math.round((small ? 18 : 18.5) * base * pref.size), paper: pref.paper };
  }, [pref.size, pref.paper, base]);
  useEffect(() => {
    let on = true;
    if (!host.current) return;
    box.current = measure();
    setErr(false);
    setDoc(null);
    cur.load(c, box.current).then((d) => { if (on) setDoc(d); }, () => { if (on) setErr(true); });
    return () => { on = false; };
    // qog'oz rangi matnni qayta termaydi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, c, tick, cur.reflow ? pref.size : 0]);
  useEffect(() => {
    if (!cur.reflow || !host.current) return;
    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { const a = box.current, b = measure(), on = nar.current && nar.current.state !== "idle"; /* audio paneli balandlikni kamaytiradi — buning uchun matn qayta terilmaydi */ if (a && !(on && Math.abs(a.w - b.w) <= 3) && (Math.abs(a.w - b.w) > 3 || Math.abs(a.h - b.h) > 3)) setTick((x) => x + 1); }, 220); });
    ro.observe(host.current);
    return () => { clearTimeout(t); ro.disconnect(); };
  }, [cur.reflow, measure]);

  const cb = useRef({ onPlace, onClose });
  cb.current = { onPlace, onClose };
  const goPart = useCallback((n: number, f = 0) => { nar.current?.stop(); setTap(null); setOpen(""); want.current = f; setPart(n); }, []);
  const word = useCallback((d: Doc) => async (w: Word, near: Word[], r: DOMRect) => {
    if (nar.current?.state === "play") nar.current.pause();
    const st = stage.current;
    if (!st) return;
    let p = -1, i = -1;
    for (const q of st.pagesOpen) { i = (await d.words(q)).findIndex((x) => x === w || (x.t === w.t && Math.abs(x.x - w.x) < 1e-6 && Math.abs(x.y - w.y) < 1e-6)); if (i >= 0) { p = q; break; } }
    const k = near.findIndex((x) => x.t === w.t && x.x === w.x && x.y === w.y);
    let a = k, b = k;
    while (a > 0 && !endsSentence(near[a - 1].t, near[a].t)) a--;
    while (b < near.length - 1 && !endsSentence(near[b].t, near[b + 1].t)) b++;
    const t = w.t.match(/[\p{L}]+(?:['’ʻʼ‘-][\p{L}]+)*/u)?.[0];
    if (!t) return;
    const below = r.top < 250;
    setTap({ word: t, ctx: near.slice(a, b + 1).map((x) => x.t).join(" "), x: r.left + r.width / 2, y: below ? r.bottom + 8 : r.top - 8, below, p, i });
  }, []);

  /* ───── sahna: kitob yoki lenta ───── */
  const paper = useRef(pref.paper);
  paper.current = pref.paper;
  const zoom = useRef(pref.zoom);
  zoom.current = pref.zoom;
  useEffect(() => {
    if (!doc || !host.current) return;
    const at = Math.min(doc.count - 1, Math.floor(want.current * doc.count + 1e-6));
    const ev = {
      onPage: (p: number, l: boolean) => { setPage(p); setLast(l); setTap(null); want.current = p / doc.count; if (swap.current && !swap.current.mark) swap.current.mark = `${c}:${p}`; else cb.current.onPlace({ c, f: p / doc.count }, l, reflow); },
      onEdge: (d: 1 | -1) => { if (d < 0 && c > 0) goPart(c - 1, 1); },
      onWord: word(doc),
    };
    const s = pref.scroll ? new ScrollStage(host.current, doc, paper.current, ev, at, zoom.current) : new BookStage(host.current, doc, paper.current, ev, at);
    s.sound = pref.sound;
    stage.current = s;
    if (goOn.current) { goOn.current = false; void nar.current?.play(doc, 0); }
    return () => { stage.current = null; s.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, pref.scroll]);
  useEffect(() => { if (stage.current) stage.current.sound = pref.sound; }, [pref.sound]);
  useEffect(() => { stage.current?.setPaper(pref.paper); }, [pref.paper]);
  useEffect(() => { if (stage.current instanceof ScrollStage) stage.current.zoom(pref.zoom); }, [pref.zoom]);

  /* ───── ovoz ───── */
  const nx = useRef(() => {});
  nx.current = () => { if (c + 1 < cur.parts.length) { goOn.current = true; want.current = 0; setPart(c + 1); } };
  useEffect(() => {
    let unit: Unit | null = null;
    const n = new Narrator({
      onState: (s, i) => { setNst(s); setInfo(i ?? ""); },
      onUnit: (u) => { unit = u; const s = stage.current; if (!s) return; if (u && !s.pagesOpen.includes(u.w[0].p)) s.goTo(u.w[0].p); s.mark(u?.w ?? [], null); },
      onWord: (u, r) => { const s = stage.current; if (!s || u !== unit) return; if (!s.pagesOpen.includes(r.p) && r.p > s.page) s.goTo(r.p); s.mark(u.w, r); },
      onEnd: () => nx.current(),
      onHint: setHint,
      onError: (m) => { setMsg(m); setOpen("voice"); },
    });
    n.rate = load().rate;
    nar.current = n;
    return () => { nar.current = null; n.dispose(); hush(); };
  }, []);
  useEffect(() => { if (nst !== "idle" && !doc) nar.current?.stop(); }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps
  const getVoices = useCallback(async () => {
    if (voices) return voices;
    const v = [...(clips ? [CLIP_VOICE] : []), ...(await voicesFor(lang))];
    setVoices(v);
    return v;
  }, [voices, clips, lang]);
  useEffect(() => { void getVoices(); }, [getVoices]);
  const chosen = useMemo(() => voices?.find((v) => v.id === pref.voice[lang] && (!clips || v.kind !== "clip" || clips)) ?? voices?.[0] ?? null, [voices, pref.voice, lang, clips]);
  const canRead = hasText && !!doc;
  /** Birinchi marta neyron ovoz yuklanishidan oldin hajmini aytib, tanlash oynasi ochiladi */
  const playFrom = useCallback((p?: number, i?: number) => {
    if (!doc || !nar.current) return;
    setMsg(""); setTap(null); hush();
    if (!chosen) { setMsg(noVoice(lang)); setOpen("voice"); return; }
    if ((chosen.kind === "lite" || chosen.kind === "hq") && !pref.voice[lang]) { from.current = p === undefined ? null : { p, i }; setOpen("voice"); return; }
    setOpen("");
    nar.current.setVoice(chosen);
    void nar.current.play(doc, p ?? stage.current?.pagesOpen[0] ?? page, i);
  }, [doc, chosen, lang, page, pref.voice]);
  const pickVoice = (v: Voice) => {
    setHint("");
    save({ voice: { ...pref.voice, [lang]: v.id } });
    setMsg("");
    const n = nar.current;
    if (!n || !doc) return;
    n.setVoice(v);
    if (n.state === "idle" || (n.state === "pause" && msg)) { const f = from.current; from.current = null; void n.play(doc, f?.p ?? stage.current?.pagesOpen[0] ?? page, f?.i); }
  };
  const toggle = () => { const n = nar.current; if (!n) return; if (n.state === "play" || n.state === "load") n.pause(); else if (n.state === "pause") { hush(); n.resume(); } else playFrom(); };
  const setRate = (r: number) => { save({ rate: r }); nar.current?.setRate(r); };
  useEffect(() => {
    if (!("mediaSession" in navigator) || nst === "idle") return;
    const ms = navigator.mediaSession;
    try {
      ms.metadata = new MediaMetadata({ title: src.title, artist: src.sub || "UniBilim", album: "UniBilim kutubxonasi" });
      ms.setActionHandler("play", () => nar.current?.resume()); ms.setActionHandler("pause", () => nar.current?.pause());
      ms.setActionHandler("nexttrack", () => void nar.current?.skip(1)); ms.setActionHandler("previoustrack", () => void nar.current?.skip(-1));
    } catch { /* */ }
  }, [nst, src]);

  /* ───── klaviatura, orqa fon ───── */
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if ((e.target as HTMLElement)?.closest?.("input,textarea,select")) return;
    if (e.key === "Escape") { if (open) setOpen(""); else onClose(); }
    else if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); stage.current?.turn(1); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); stage.current?.turn(-1); }
    else if (e.key === " " && !(e.target as HTMLElement)?.closest?.("button")) { e.preventDefault(); if (canRead) toggle(); }
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => keys.current(e), o = document.body.style.overflow;
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    root.current?.focus();
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, []);
  const mode: Mode = reflow ? "text" : pref.scroll ? "scroll" : "book";
  const setMode = (m: Mode) => {
    nar.current?.stop();
    setTap(null);
    const r = m === "text";
    if (text && r !== reflow) { const s = { c, f: want.current }, k = swap.current, n = k && k.mark === `${c}:${page}` ? k.was : r ? text.to(s) : text.from(s); swap.current = { was: s, mark: "" }; want.current = n.f; setPart(n.c); setReflow(r); }
    save({ scroll: m === "scroll" ? true : m === "book" ? false : pref.scroll });
  };
  const n = doc?.count ?? 0, shown = stage.current?.pagesOpen ?? [page], col = PAPERS[pref.paper];
  const active = nst !== "idle";
  const big = cur.reflow;
  const visible = last && (c + 1 < cur.parts.length || onFinish);

  return createPortal(
    <div ref={root} tabIndex={-1} className={`en bk p-${pref.paper}`} role="dialog" aria-modal aria-label={src.title} style={{ "--ink": col.ink, "--pg": col.bg } as React.CSSProperties}>
      <header className="bk-h">
        <button type="button" className="bk-b" onClick={onClose} aria-label="Kutubxonaga qaytish">←</button>
        <button type="button" className="bk-t" onClick={() => cur.parts.length > 1 && setOpen(open === "toc" ? "" : "toc")} aria-expanded={open === "toc"} data-no-translit><b>{src.title}</b><small>{cur.parts.length > 1 ? cur.parts[c] : src.sub}</small></button>
        <div className="bk-seg" role="group" aria-label="Ko'rinish">
          {(["book", "scroll", ...(text && hasText ? ["text"] : [])] as Mode[]).map((m) => <button type="button" key={m} aria-pressed={mode === m} className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{{ book: "Kitob", scroll: "Lenta", text: "Matn" }[m]}</button>)}
        </div>
        <button type="button" className={`bk-b${open === "look" ? " on" : ""}`} onClick={() => setOpen(open === "look" ? "" : "look")} aria-label="Ko'rinish sozlamalari" aria-expanded={open === "look"}>Aa</button>
        {onAsk && <button type="button" className="bk-b" onClick={onAsk} aria-label="AI ustozdan so'rash" title="AI ustozdan so'rash">👩‍🏫</button>}
      </header>

      <div className="bk-st" ref={host}>
        {err ? <p className="bk-msg">Sahifa ochilmadi. Internetni tekshirib, qayta oching.</p> : !doc && <p className="bk-msg">{text && reflow ? "Matn tayyorlanmoqda…" : "Yuklanmoqda…"}</p>}
      </div>
      <SrText doc={doc} pages={shown} />

      {active && (
        <div className="bk-au" role="group" aria-label="Audio o'qish">
          <button type="button" className="bk-b" onClick={() => void nar.current?.skip(-1)} aria-label="Oldingi gap">⏮</button>
          <button type="button" className="bk-play" onClick={toggle} aria-label={nst === "pause" ? "Davom ettirish" : "To'xtatib turish"}>{nst === "load" ? <span className="bk-spin" /> : nst === "play" ? "❚❚" : "▶"}</button>
          <button type="button" className="bk-b" onClick={() => void nar.current?.skip(1)} aria-label="Keyingi gap">⏭</button>
          <button type="button" className="bk-chip" onClick={() => setRate(RATES[(RATES.indexOf(pref.rate) + 1) % RATES.length] ?? 1)} aria-label="O'qish tezligi">{pref.rate}×</button>
          <button type="button" className="bk-chip" onClick={() => setOpen(open === "voice" ? "" : "voice")} aria-expanded={open === "voice"}><span data-no-translit>{chosen?.name}</span> ▾</button>
          <button type="button" className="bk-b" onClick={() => nar.current?.stop()} aria-label="Audio o'qishni yopish">✕</button>
          {(info || hint) && <small>{info || hint}</small>}
        </div>
      )}
      <footer className="bk-f">
        {!active && <button type="button" className="bk-listen" onClick={toggle} disabled={!canRead} title={hasText ? "" : "Bu PDF skaner rasm: ichida o'qiladigan matn yo'q"}>🎧 <span>Tinglash</span></button>}
        <input type="range" min={0} max={Math.max(0, n - 1)} value={Math.min(page, Math.max(0, n - 1))} disabled={n < 2} onChange={(e) => stage.current?.goTo(Number(e.target.value))} aria-label="Bet" style={{ "--k": `${n > 1 ? (page / (n - 1)) * 100 : 100}%` } as React.CSSProperties} />
        <span className="bk-n">{n ? `${shown.map((p) => p + 1).join("–")} / ${n}` : "…"}</span>
        {visible && doc && <button type="button" className="btn pri" onClick={() => { const k = c; if (k + 1 < cur.parts.length) goPart(k + 1); else nar.current?.stop(); onFinish?.(k); }}>{finishLabel?.(c) ?? "Keyingi qism →"}</button>}
      </footer>

      {open && open !== "voice" && <div className="bk-veil" onClick={() => setOpen("")} />}
      {open === "toc" && <nav className="bk-pop toc" aria-label="Mundarija" data-no-translit={!text || undefined}>{cur.parts.map((t, i) => <button type="button" key={i} className={i === c ? "on" : ""} onClick={() => goPart(i)}><span>{i + 1}</span>{t}{!reflow && done?.includes(i) && <em>✓</em>}</button>)}</nav>}
      {open === "look" && (
        <div className="bk-pop look">
          <div className="bk-row"><span>{big ? "Harf o'lchami" : "Kattalik"}</span>
            {big ? <><button type="button" className="bk-chip" onClick={() => save({ size: Math.max(0.8, +(pref.size - 0.1).toFixed(2)) })} aria-label="Kichraytirish">A−</button><b>{Math.round(pref.size * 100)}%</b><button type="button" className="bk-chip" onClick={() => save({ size: Math.min(1.8, +(pref.size + 0.1).toFixed(2)) })} aria-label="Kattalashtirish">A+</button></>
              : pref.scroll ? <><button type="button" className="bk-chip" onClick={() => save({ zoom: Math.max(0.5, +(pref.zoom - 0.15).toFixed(2)) })} aria-label="Kichraytirish">−</button><b>{Math.round(pref.zoom * 100)}%</b><button type="button" className="bk-chip" onClick={() => save({ zoom: Math.min(2.6, +(pref.zoom + 0.15).toFixed(2)) })} aria-label="Kattalashtirish">+</button></>
                : <small>Harf mayda ko&apos;rinsa, «Matn» yoki «Lenta» ko&apos;rinishini tanlang</small>}</div>
          <div className="bk-row"><span>Qog&apos;oz</span>{(["oq", "krem", "tun"] as Paper[]).map((p) => <button type="button" key={p} className={`bk-sw${pref.paper === p ? " on" : ""}`} style={{ background: PAPERS[p].bg, color: PAPERS[p].ink }} onClick={() => save({ paper: p })} aria-pressed={pref.paper === p}>{{ oq: "Oq", krem: "Krem", tun: "Tun" }[p]}</button>)}</div>
          <label className="bk-row"><span>Varaqlash ovozi</span><input type="checkbox" checked={pref.sound} onChange={(e) => save({ sound: e.target.checked })} /></label>
          {note && <small className="bk-note">{note}</small>}
        </div>
      )}
      {open === "voice" && (
        <div className="bk-pop voice">
          <div className="bk-row"><b>Ovozni tanlang</b><button type="button" className="bk-b" onClick={() => setOpen("")} aria-label="Yopish">✕</button></div>
          {msg && <p className="bk-warn">{msg}</p>}
          {!voices ? <p>Yuklanmoqda…</p> : !voices.length ? !msg && <p className="bk-warn">{noVoice(lang)}</p> : groups(voices).map(([h, d, vs]) => (
            <section key={h}><h4>{h}</h4><small>{d}</small>
              <div>{vs.map((v) => <button type="button" key={v.id} className={active && chosen?.id === v.id ? "on" : ""} onClick={() => pickVoice(v)}><b data-no-translit>{v.name}</b><small>{v.note}</small></button>)}</div></section>
          ))}
          {!!voices?.length && <div className="bk-row rates"><span>Tezlik</span>{RATES.map((r) => <button type="button" key={r} className={`bk-chip${pref.rate === r ? " on" : ""}`} onClick={() => setRate(r)}>{r}×</button>)}</div>}
        </div>
      )}
      {tap && <WordPop tap={tap} dict={lang === "en"} onClose={() => setTap(null)} extra={canRead ? <button type="button" className="eh-link" onClick={() => playFrom(tap.p, tap.i)}>🎧 Shu yerdan o&apos;qib berish</button> : null} />}
    </div>,
    document.body,
  );
}

const noVoice = (l: Lang) => l === "uz" ? "Bu qurilmada o'zbekcha ovoz yo'q. O'zbekcha audio uchun sayt sozlamasida bulut ovozi yoqilishi kerak." : "Bu qurilmada mos ovoz topilmadi.";
function groups(vs: Voice[]): [string, string, Voice[]][] {
  const g = (k: Voice["kind"]) => vs.filter((v) => v.kind === k);
  return ([
    ["Tayyor ovoz", "Oldindan yozilgan, darhol boshlanadi", g("clip")],
    ["Tabiiy ovoz, yuqori sifat", `Birinchi marta ${HQ_MB} MB yuklanadi. Kuchli kompyuter uchun`, g("hq")],
    ["Tabiiy ovoz, yengil", `Birinchi marta ${LITE_MB} MB yuklanadi, keyin internetsiz ishlaydi`, g("lite")],
    ["Bulut ovozi", "Internet kerak, kunlik chegarasi bor", g("cloud")],
    ["Qurilma ovozlari", "Yuklash kerak emas", g("device")],
  ] as [string, string, Voice[]][]).filter((x) => x[2].length).sort((a, b) => vs.indexOf(a[2][0]) - vs.indexOf(b[2][0]));
}
/** Ekran o'qish dasturlari uchun ochiq betlarning matni */
function SrText({ doc, pages }: { doc: Doc | null; pages: number[] }) {
  const [t, setT] = useState("");
  const k = pages.join();
  useEffect(() => { let on = true; if (!doc) return setT(""); Promise.all(k.split(",").map((p) => doc.words(Number(p)))).then((a) => on && setT(a.flat().map((w) => w.t).join(" ")), () => {}); return () => { on = false; }; }, [doc, k]);
  return <p className="eh-sr" data-no-translit aria-live="polite">{t}</p>;
}
