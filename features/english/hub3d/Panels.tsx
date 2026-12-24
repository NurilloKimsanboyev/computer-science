"use client";
// Markaz zonalarining mashqlari. Har panel 3D zalda yon oynada, oddiy ko'rinishda esa varaqda ochiladi.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Markdownish, { inline } from "@/features/ai/Markdownish";
import { BoardSection, GrammarSection, TestsSection, TodaySection, VocabSection, type En } from "../EnglishHub";
import { Combo, XpBar, useCombo } from "../Fx";
import { READINGS, TOPICS, WRITINGS, wordCount, type RText, type Topic, type WTask } from "@/lib/english/hub";
import { BOOKS, minutesOf, type Book } from "@/lib/english/library";
import { gain, sfx, XP } from "@/lib/english/game";
import { ALL_WORDS, VUNITS } from "@/lib/english/vocab";
import type { Level } from "@/lib/english/types";
import { bookPct, places, type Place } from "./Reader";
import MyShelf from "../book/MyShelf";
import { spoken, useEnglishChat, type CMsg } from "./chat";
import { hush, say, useMic } from "./voice";
import { TapText, WordPop, type Tap } from "./WordTap";

const LV: Level[] = ["A1", "A2", "B1", "B2"];
const TALK = "Let's talk in English!";
export type Cheer = () => void;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const myLevel = (en: En): Level => (LV.includes(en.p.level as Level) ? (en.p.level as Level) : "A1");

function Levels({ v, set, list = LV }: { v: string; set: (l: any) => void; list?: string[] }) {
  return <div className="eh-tabs" role="group" aria-label="Daraja">{list.map((l) => <button type="button" key={l} aria-pressed={v === l} className={v === l ? "on" : ""} onClick={() => set(l)}>{l}</button>)}</div>;
}
function MicBtn({ m, label }: { m: ReturnType<typeof useMic>; label?: string }) {
  return (
    <button type="button" className={`eh-mic ${m.st}`} onClick={m.toggle} disabled={m.st === "busy"} aria-label={m.st === "rec" ? "To'xtatish" : "Gapirish"}>
      <span aria-hidden>{m.st === "rec" ? "⏹" : m.st === "busy" ? "…" : "🎙️"}</span>{label !== undefined && (m.st === "rec" ? "Tugatdim" : m.st === "busy" ? "Tinglanmoqda…" : label)}
    </button>
  );
}

/* ═════════ AI ustoz ═════════ */
/** Javob: "> " qatorlar — inglizcha gap, bosilsa o'qiladi */
function Reply({ m }: { m: CMsg }) {
  if (m.err) return <>{m.content}</>;
  const parts: { en: boolean; t: string }[] = [];
  for (const l of m.content.split("\n")) {
    const en = /^\s*>\s?/.test(l), t = en ? l.replace(/^\s*>\s?/, "") : l, p = parts[parts.length - 1];
    if (!en && p && !p.en) p.t += `\n${t}`;
    else parts.push({ en, t });
  }
  return <>{parts.map((p, i) => p.en
    ? <button type="button" key={i} className="eh-say" data-no-translit onClick={() => say(p.t.replace(/[*_`]/g, ""))}><span aria-hidden>🔊</span><span>{inline(p.t, `s${i}`)}</span></button>
    : p.t.trim() ? <div key={i}><Markdownish text={p.t.trim()} /></div> : null)}</>;
}
function ChatBox({ extra, first, quick, placeholder, onReply }: { extra: Record<string, unknown>; first?: string; quick?: string[]; placeholder: string; onReply?: () => void }) {
  const [voice, setVoice] = useState(true);
  const vr = useRef(voice);
  vr.current = voice;
  const c = useEnglishChat(extra, (t) => { onReply?.(); const s = spoken(t).join(" "); if (vr.current && s) say(s); });
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const { reset, send } = c;
  useEffect(() => { if (first) reset(first); }, [first, reset]);
  useEffect(() => { if (c.msgs.length) box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [c.msgs]);
  const m = useMic((t) => void send(t), first ?? "");
  const go = (q: string) => { hush(); setText(""); void send(q); };
  const off = c.info && !c.info.enabled;
  return (
    <div className="eh-chat">
      <div className="eh-msgs" ref={box} aria-live="polite">
        {!c.msgs.length && quick && <div className="eh-msg assistant"><span>Salom! Men Emma, ingliz tili ustozingizman. Grammatika, so&apos;z, tarjima yoki talaffuz bo&apos;yicha xohlagan savolingizni bering.</span></div>}
        {!c.msgs.length && quick && <div className="eh-quick">{quick.map((q) => <button type="button" key={q} data-no-translit={q === TALK || undefined} onClick={() => go(q)} disabled={!!off}>{q}</button>)}</div>}
        {c.msgs.map((x, i) => <div key={i} className={`eh-msg ${x.role}${x.err ? " err" : ""}`} data-no-translit={x.role === "user" || undefined}>{x.role === "user" ? x.content : x.content ? <Reply m={x} /> : "…"}</div>)}
        {c.busy && c.msgs[c.msgs.length - 1]?.role === "user" && <div className="eh-msg assistant"><span className="eh-dots"><i /><i /><i /></span></div>}
      </div>
      {off && <p className="eh-off">{c.info?.reason ?? "AI ustoz hozircha ishlamayapti."} {/kiring/.test(c.info?.reason ?? "") && <Link href="/login?next=/english">Kirish →</Link>}</p>}
      {m.err && <p className="eh-off">{m.err}</p>}
      <form className="eh-in" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !c.busy) go(text); }}>
        <MicBtn m={m} />
        <textarea rows={1} value={text} maxLength={1500} disabled={!!off} placeholder={m.st === "rec" ? "Tinglayapman… tugagach ⏹ ni bosing" : placeholder} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim() && !c.busy) go(text); } }} />
        <button className="btn pri" disabled={!!off || c.busy || !text.trim()} aria-label="Yuborish">➤</button>
      </form>
      <div className="eh-chat-f">
        <label><input type="checkbox" checked={voice} onChange={(e) => { setVoice(e.target.checked); if (!e.target.checked) hush(); }} /> Ovozli javob</label>
        {c.info?.left != null && <span>Bugun {c.info.left} ta savol qoldi</span>}
      </div>
    </div>
  );
}
export function TeacherPanel({ en, book }: { en: En; book?: string }) {
  const b = BOOKS.find((x) => x.id === book);
  return <ChatBox extra={{ level: myLevel(en), book }} placeholder="Savolingizni yozing…" quick={b
    ? [`"${b.title}" nima haqida?`, "Shu kitobdan 5 ta foydali so'z o'rgat", "Kitob bo'yicha menga 3 ta savol ber"]
    : ["Present Simple va Present Continuous farqi nima?", "a, an va the qachon ishlatiladi?", "Kafeda ovqat buyurtma qilishni o'rgat", "Menga 5 ta foydali ibora o'rgat", TALK]} />;
}

/* ═════════ Kutubxona ═════════ */
export function Cover({ b }: { b: Book }) {
  return (
    <span className="eh-cov" style={{ background: b.color }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {b.cover ? <><img src={`/en-books/${b.id}/cover.webp`} alt="" loading="lazy" /><u style={{ background: b.color }} data-no-translit>{b.title}</u></> : <><i>{b.emoji}</i><b data-no-translit>{b.title}</b></>}
    </span>
  );
}
export function LibraryPanel({ onOpen, tick }: { onOpen: (id: string) => void; tick: number }) {
  const [lv, setLv] = useState("Hammasi");
  const [pl, setPl] = useState<Record<string, Place>>({});
  useEffect(() => setPl(places()), [tick]);
  const cont = BOOKS.filter((b) => pl[b.id]?.at && bookPct(b, pl[b.id]) < 100).sort((a, b) => pl[b.id].at - pl[a.id].at)[0];
  const list = BOOKS.filter((b) => lv === "Hammasi" || b.level === lv);
  return (
    <>
      <p className="eh-lead">Kitobni oching yoki o&apos;zingizning PDF kitobingizni yuklang. Notanish so&apos;zni bossangiz, o&apos;zbekcha tarjimasi chiqadi.</p>
      <MyShelf onOpen={onOpen} tick={tick} />
      {cont && <button type="button" className="eh-cont" onClick={() => onOpen(cont.id)}><Cover b={cont} /><span><small>Davom ettirish</small><b data-no-translit>{cont.title}</b><small>{Math.min(cont.ch.length, pl[cont.id].c + 1)}-bob, {cont.ch.length} tadan</small></span><em>→</em></button>}
      <Levels v={lv} set={setLv} list={["Hammasi", "A1", "A2", "B1", "B2", "C1"]} />
      <div className="eh-books">
        {list.map((b) => {
          const k = bookPct(b, pl[b.id]);
          return (
            <button type="button" key={b.id} className="eh-book" onClick={() => onOpen(b.id)}>
              <Cover b={b} />
              <b data-no-translit>{b.title}</b>
              <small data-no-translit>{b.author}</small>
              <small>{b.uz}</small>
              <span className="eh-meta"><i>{b.level}</i>{(() => { const m = minutesOf(b.words, b.level); return m < 90 ? `${m} daqiqa` : `${Math.round(m / 60)} soat`; })()}{b.ch.length > 1 && ` · ${b.ch.length} bob`}{k > 0 && <em>{k === 100 ? "✓ o'qildi" : `${k}%`}</em>}</span>
            </button>
          );
        })}
      </div>
      <p className="eh-src">Kitoblar ochiq litsenziyali: hikoyalar — <a href="https://www.africanstorybook.org" target="_blank" rel="noopener" data-no-translit>African Storybook</a> (CC BY 4.0), klassik asarlar — <a href="https://standardebooks.org" target="_blank" rel="noopener" data-no-translit>Standard Ebooks</a> (ochiq mulk).</p>
    </>
  );
}

/* ═════════ Gapirish ═════════ */
const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean);
/** Aytilgan gapni namuna bilan solishtirish: har so'z topildimi (tartib saqlanadi) */
export function compare(model: string, heard: string): boolean[] {
  const a = norm(model), b = norm(heard), n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const ok = new Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m; ) if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++;
  return ok;
}
function Repeat({ en, cheer }: { en: En; cheer: Cheer }) {
  const [lv, setLv] = useState<Level>(() => myLevel(en));
  const pool = useMemo(() => shuffle(ALL_WORDS.filter((w) => w.unit && lvOf(w.unit) === lv && norm(w.ex).length >= 3 && norm(w.ex).length <= 10)), [lv]);
  const [i, setI] = useState(0);
  const [heard, setHeard] = useState<string | null>(null);
  const w = pool[i % pool.length];
  const ok = heard === null ? null : compare(w.ex, heard);
  const pct = ok ? Math.round((ok.filter(Boolean).length / ok.length) * 100) : 0;
  const paid = useRef(new Set<string>());
  const m = useMic((t) => {
    setHeard(t);
    const r = compare(w.ex, t), k = r.filter(Boolean).length / r.length;
    sfx(k >= 0.8 ? "ok" : "no");
    if (k >= 0.8 && !paid.current.has(w.key)) { paid.current.add(w.key); en.update((x) => gain(x, XP.correct)); if (k === 1) cheer(); }
  }, w.ex);
  const go = () => { hush(); setHeard(null); setI((x) => x + 1); };
  let k = -1;
  return (
    <>
      <Levels v={lv} set={(l) => { setLv(l); setI(0); setHeard(null); }} />
      <div className="eh-card eh-rep">
        <p className="eh-big" data-no-translit>{w.ex.split(/(\s+)/).map((t, j) => { const n = norm(t).length; if (!n) return t; const from = k + 1; k += n; const good = ok && ok.slice(from, from + n).every(Boolean); return <span key={j} className={ok ? (good ? "ok" : "no") : ""}>{t}</span>; })}</p>
        <p className="muted small"><b data-no-translit>{w.w}</b> — {w.uz}</p>
        <div className="eh-row"><button type="button" className="btn" onClick={() => say(w.ex)}>🔊 Tinglash</button><button type="button" className="btn" onClick={() => say(w.ex, { rate: 0.6 })}>🐢 Sekin</button></div>
        <MicBtn m={m} label="Takrorlash" />
        {m.err && <p className="eh-off">{m.err}</p>}
        {ok && <div className={`eh-res ${pct >= 80 ? "ok" : "no"}`}><b>{pct}%</b> {pct === 100 ? "Ajoyib! Har bir so'z aniq." : pct >= 80 ? "Yaxshi! Qizil so'zlarni yana bir marta ayting." : "Avval sekin tinglang, keyin takrorlang."}<small>Eshitilgani: <span data-no-translit>{heard}</span></small></div>}
        <button type="button" className="eh-link" onClick={go}>Keyingi gap →</button>
      </div>
    </>
  );
}
const lvOf = (() => { let m: Map<string, Level> | null = null; return (unit: string) => { m ??= new Map(VUNITS.map((u) => [u.id, u.level])); return m.get(unit); }; })();
export function SpeakingPanel({ en, cheer }: { en: En; cheer: Cheer }) {
  const [tab, setTab] = useState<"rep" | "talk">("rep");
  const [t, setT] = useState<Topic | null>(null);
  return (
    <>
      <div className="eh-tabs two"><button type="button" className={tab === "rep" ? "on" : ""} onClick={() => { hush(); setTab("rep"); }}>Takrorlash</button><button type="button" className={tab === "talk" ? "on" : ""} onClick={() => { hush(); setTab("talk"); }}>Suhbat</button></div>
      {tab === "rep" ? <Repeat en={en} cheer={cheer} /> : t ? (
        <>
          <div className="eh-topic"><button type="button" className="eh-link" onClick={() => { hush(); setT(null); }}>← Mavzular</button><b>{t.icon} {t.uz}</b></div>
          <ChatBox key={t.id} extra={{ topic: t.id, level: t.level }} first={t.first} placeholder="Inglizcha javob bering…" />
        </>
      ) : (
        <>
          <p className="eh-lead">Vaziyatni tanlang. AI ustoz suhbatdosh bo&apos;ladi, siz mikrofon bilan yoki yozib javob berasiz.</p>
          <div className="eh-list">{TOPICS.map((x) => <button type="button" key={x.id} onClick={() => { setT(x); say(x.first); }}><i>{x.icon}</i><span><b>{x.uz}</b><small data-no-translit>{x.first}</small></span><em>{x.level}</em></button>)}</div>
        </>
      )}
      {!t && <Link className="eh-exam" href="/speaking"><i>🎤</i><span><b>Speaking imtihoni</b><small>Haqiqiy imtihon tartibida topshiring, AI baholaydi</small></span><em>→</em></Link>}
    </>
  );
}

/* ═════════ Tinglash ═════════ */
type LQ = { kind: "mean" | "build" | "dict"; w: (typeof ALL_WORDS)[number]; opts: string[] };
const KIND_UZ = { mean: "So'zni tinglab, ma'nosini tanlang", build: "Gapni tinglab, so'zlardan tuzing", dict: "Gapni tinglab, yozing" };
function makeRound(lv: Level): LQ[] {
  const pool = ALL_WORDS.filter((w) => lvOf(w.unit) === lv), good = shuffle(pool.filter((w) => { const n = norm(w.ex).length; return n >= 3 && n <= 8; }));
  const kinds: LQ["kind"][] = ["mean", "mean", "build", "mean", "build", "dict", "build", "dict"];
  return kinds.map((kind, i) => {
    const w = good[i];
    if (kind === "mean") { const o = new Set([w.uz]); for (const x of shuffle(pool)) { if (o.size >= 4) break; if (x.pos === w.pos && x.w !== w.w) o.add(x.uz); } return { kind, w, opts: shuffle([...o]) }; }
    return { kind, w, opts: kind === "build" ? shuffle(w.ex.replace(/[.!?]+$/, "").split(/\s+/)) : [] };
  });
}
export function ListeningPanel({ en, cheer, onBook }: { en: En; cheer: Cheer; onBook: () => void }) {
  const [lv, setLv] = useState<Level>(() => myLevel(en));
  const [round, setRound] = useState<LQ[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [ans, setAns] = useState<string | null>(null);
  const [pick, setPick] = useState<number[]>([]);
  const [txt, setTxt] = useState("");
  const { combo, hit } = useCombo(en.update);
  const q = round?.[i];
  const sound = (x: LQ, rate = 0.9) => say(x.kind === "mean" ? x.w.w : x.w.ex, { rate });
  const start = () => { const r = makeRound(lv); setRound(r); setI(0); setScore(0); setAns(null); setPick([]); setTxt(""); sound(r[0]); };
  const right = (a: string) => !!q && (q.kind === "mean" ? a === q.w.uz : norm(a).join(" ") === norm(q.w.ex).join(" "));
  const check = (a: string) => { if (!q || ans !== null || !a.trim()) return; const ok = right(a); setAns(a); hit(ok); if (ok) setScore((s) => s + 1); };
  const next = () => {
    if (!round) return;
    setAns(null); setPick([]); setTxt("");
    if (i + 1 < round.length) sound(round[i + 1]);
    else { sfx("win"); if (score >= 6) cheer(); }
    setI(i + 1);
  };
  if (!round || !q)
    return (
      <>
        {round ? <div className="eh-card eh-end"><b>{score} / {round.length}</b><p>{score === round.length ? "Zo'r! Hammasini to'g'ri eshitdingiz." : score >= 5 ? "Yaxshi natija. Yana bir tur mashq qiling." : "Quloq mashq bilan ochiladi. Yana bir marta urinib ko'ring."}</p></div>
          : <p className="eh-lead">8 ta topshiriq: so&apos;zni tanish, gap tuzish va eshitganini yozish. Quloqchin taqsangiz, yanada yaxshi.</p>}
        <Levels v={lv} set={setLv} />
        <button type="button" className="btn pri eh-wide" onClick={start}>{round ? "Yana mashq qilish" : "Boshlash"}</button>
        <button type="button" className="eh-exam" onClick={onBook}><i>📚</i><span><b>Audio hikoyalar</b><small>Kitobni oching va 🔊 ni bosing: matn bilan birga tinglaysiz</small></span><em>→</em></button>
      </>
    );
  const ok = ans !== null && right(ans);
  return (
    <div className="eh-card">
      <div className="eh-prog"><div className="en-bar"><i style={{ width: `${(i / round.length) * 100}%` }} /></div><span>{i + 1}/{round.length}</span><Combo n={combo} /></div>
      <p className="eh-q">{KIND_UZ[q.kind]}</p>
      <div className="eh-row"><button type="button" className="eh-play" onClick={() => sound(q)} aria-label="Tinglash">🔊</button><button type="button" className="btn" onClick={() => sound(q, 0.6)}>🐢 Sekin</button></div>
      {q.kind === "mean" && <div className="eh-opts">{q.opts.map((o) => <button type="button" key={o} disabled={ans !== null} className={ans === null ? "" : o === q.w.uz ? "ok" : o === ans ? "no" : ""} onClick={() => check(o)}>{o}</button>)}</div>}
      {q.kind === "build" && (
        <div data-no-translit>
          <div className="eh-build">{pick.length ? pick.map((n) => <button type="button" key={n} disabled={ans !== null} onClick={() => setPick(pick.filter((x) => x !== n))}>{q.opts[n]}</button>) : <span className="muted">…</span>}</div>
          <div className="eh-chips">{q.opts.map((o, n) => <button type="button" key={n} disabled={ans !== null || pick.includes(n)} onClick={() => setPick([...pick, n])}>{o}</button>)}</div>
        </div>
      )}
      {q.kind === "dict" && <input className="eh-inp" data-no-translit value={txt} disabled={ans !== null} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") check(txt); }} placeholder="Type what you hear…" autoCapitalize="off" autoCorrect="off" spellCheck={false} />}
      {ans === null ? q.kind !== "mean" && <button type="button" className="btn pri eh-wide" disabled={q.kind === "build" ? pick.length < q.opts.length : !txt.trim()} onClick={() => check(q.kind === "build" ? pick.map((n) => q.opts[n]).join(" ") : txt)}>Tekshirish</button> : (
        <>
          <div className={`eh-res ${ok ? "ok" : "no"}`}><b>{ok ? "To'g'ri!" : "Xato"}</b> <span data-no-translit>{q.kind === "mean" ? q.w.w : q.w.ex}</span><small><span data-no-translit>{q.w.w}</span> — {q.w.uz}</small></div>
          <button type="button" className="btn pri eh-wide" onClick={next}>{i + 1 < round.length ? "Keyingisi →" : "Natija"}</button>
        </>
      )}
    </div>
  );
}

/* ═════════ O'qish ═════════ */
const RKEY = "ub-en-read";
const rBest = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(RKEY) || "{}") || {}; } catch { return {}; } };
export function ReadingPanel({ en, cheer }: { en: En; cheer: Cheer }) {
  const [t, setT] = useState<RText | null>(null);
  const [ans, setAns] = useState<Record<number, number>>({});
  const [best, setBest] = useState<Record<string, number>>({});
  const [tap, setTap] = useState<Tap | null>(null);
  const [cur, setCur] = useState<{ i: number; ci: number } | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const { combo, hit } = useCombo(en.update);
  useEffect(() => setBest(rBest()), []);
  // javob o'rni har matnda aralashtiriladi, lekin matn ochiq turganda o'zgarmaydi
  const qs = useMemo(() => t?.qs.map((q) => ({ ...q, ord: shuffle(q.o.map((_, i) => i)) })) ?? [], [t]);
  const alive = useRef(0);
  const read = (i: number) => {
    if (!t || i >= t.p.length) return setCur(null);
    const id = i === 0 ? ++alive.current : alive.current;
    setCur({ i, ci: -1 });
    say(t.p[i], { rate: 0.85, onWord: (ci) => id === alive.current && setCur({ i, ci }), onEnd: () => { if (id === alive.current) read(i + 1); } });
  };
  const stop = () => { alive.current++; hush(); setCur(null); };
  useEffect(() => () => { alive.current++; hush(); }, []);
  if (!t)
    return (
      <>
        <p className="eh-lead">Qisqa matnni o&apos;qing, keyin 4 ta savolga javob bering. Matnlar osondan qiyinga qarab joylashgan.</p>
        <div className="eh-list">{READINGS.map((x) => <button type="button" key={x.id} onClick={() => { setT(x); setAns({}); top.current?.scrollIntoView(); }}><i>{x.icon}</i><span><b data-no-translit>{x.title}</b><small>{x.p.join(" ").split(/\s+/).length} so&apos;z{best[x.id] !== undefined && ` · natija ${best[x.id]}/4`}</small></span><em className={best[x.id] === 4 ? "ok" : ""}>{x.level}</em></button>)}</div>
      </>
    );
  const n = Object.keys(ans).length, ok = qs.filter((q, i) => ans[i] === q.a).length;
  const answer = (i: number, o: number) => {
    if (ans[i] !== undefined) return;
    const a = { ...ans, [i]: o };
    setAns(a);
    if (best[t.id] === 4) sfx(o === qs[i].a ? "ok" : "no"); // to'liq yechilgan matn uchun qayta XP berilmaydi
    else hit(o === qs[i].a);
    if (Object.keys(a).length === qs.length) {
      const s = qs.filter((q, k) => a[k] === q.a).length, b = { ...rBest(), [t.id]: Math.max(s, best[t.id] ?? 0) };
      setBest(b);
      try { localStorage.setItem(RKEY, JSON.stringify(b)); } catch { /* */ }
      if (s === qs.length) { sfx("win"); cheer(); }
    }
  };
  const back = () => { stop(); setT(null); };
  return (
    <div ref={top}>
      <div className="eh-topic"><button type="button" className="eh-link" onClick={back}>← Matnlar</button><button type="button" className="btn" onClick={() => (cur ? stop() : read(0))}>{cur ? "⏹ To'xtatish" : "🔊 Tinglash"}</button></div>
      <article className="eh-card eh-text" data-no-translit lang="en"><h3>{t.icon} {t.title}</h3>{t.p.map((p, i) => <p key={i} className={cur?.i === i ? "cur" : ""}><TapText text={p} hl={cur?.i === i ? cur.ci : -1} onTap={setTap} /></p>)}</article>
      <div className="eh-topic"><b>Savollar</b><Combo n={combo} /></div>
      {qs.map((q, i) => (
        <div key={i} className="eh-card">
          <p className="eh-q" data-no-translit>{i + 1}. {q.q}</p>
          <div className="eh-opts" data-no-translit>{q.ord.map((o) => <button type="button" key={o} disabled={ans[i] !== undefined} className={ans[i] === undefined ? "" : o === q.a ? "ok" : o === ans[i] ? "no" : ""} onClick={() => answer(i, o)}>{q.o[o]}</button>)}</div>
          {ans[i] !== undefined && <p className="eh-why">{q.why}</p>}
        </div>
      ))}
      {n === qs.length && <div className="eh-card eh-end"><b>{ok} / {qs.length}</b><p>{ok === qs.length ? "Ajoyib! Matnni to'liq tushundingiz." : "Xato javoblarni matndan qayta toping."}</p><div className="eh-row"><button type="button" className="btn" onClick={() => setAns({})}>Qayta yechish</button><button type="button" className="btn pri" onClick={back}>Boshqa matn</button></div></div>}
      {tap && <WordPop tap={tap} onClose={() => setTap(null)} />}
    </div>
  );
}

/* ═════════ Yozish ═════════ */
type WRes = { score: number; level: string; corrected: string; mistakes: { was: string; fix: string; why: string }[]; good: string; next: string };
const draft = (id: string) => `ub-en-draft-${id}`;
export function WritingPanel({ en, cheer }: { en: En; cheer: Cheer }) {
  const [t, setT] = useState<WTask | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<WRes | null>(null);
  const open = (x: WTask) => { setT(x); setRes(null); setErr(""); try { setText(localStorage.getItem(draft(x.id)) ?? ""); } catch { setText(""); } };
  const change = (v: string) => { setText(v); if (t) try { localStorage.setItem(draft(t.id), v); } catch { /* */ } };
  const n = wordCount(text);
  const paid = useRef(new Set<string>());
  const check = async () => {
    if (!t || busy) return;
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/english/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "writing", id: t.id, text }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error || "Tekshirib bo'lmadi.");
      setRes(d);
      if (d.score >= 50 && !paid.current.has(t.id)) { paid.current.add(t.id); en.update((x) => gain(x, 25)); }
      if (d.score >= 80) cheer();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  if (!t)
    return (
      <>
        <p className="eh-lead">Mavzuni tanlab, inglizcha yozing. AI xatolarni ko&apos;rsatadi va sababini o&apos;zbekcha tushuntiradi.</p>
        <div className="eh-list">{WRITINGS.map((x) => <button type="button" key={x.id} onClick={() => open(x)}><i>✍️</i><span><b>{x.uz}</b><small>taxminan {x.min} so&apos;z</small></span><em>{x.level}</em></button>)}</div>
      </>
    );
  return (
    <>
      <div className="eh-topic"><button type="button" className="eh-link" onClick={() => setT(null)}>← Mavzular</button><b>{t.level}</b></div>
      <div className="eh-card">
        <p className="eh-q" data-no-translit>{t.en}</p>
        <div className="eh-chips tips" data-no-translit>{t.tips.map((x) => <span key={x}>{x}</span>)}</div>
        <textarea className="eh-inp" rows={9} data-no-translit lang="en" value={text} maxLength={3000} onChange={(e) => change(e.target.value)} placeholder="Write here…" />
        <div className="eh-topic"><small className={n >= t.min ? "eh-okc" : "muted"}>{n} / {t.min} so&apos;z</small><button type="button" className="btn pri" disabled={busy || n < 8} onClick={check}>{busy ? "Tekshirilmoqda…" : res ? "Qayta tekshirish" : "Tekshirish"}</button></div>
        {err && <p className="eh-off">{err} {/kiring/.test(err) && <Link href="/login?next=/english">Kirish →</Link>}</p>}
      </div>
      {res && (
        <div className="eh-card eh-wres">
          <div className="eh-score"><b>{res.score}</b><span>100 dan<small>Matn darajasi: {res.level}</small></span></div>
          <p>👍 {res.good}</p>
          {res.mistakes.length > 0 && <ul>{res.mistakes.map((m, i) => <li key={i}><span data-no-translit><s>{m.was}</s> → <b>{m.fix}</b></span><small>{m.why}</small></li>)}</ul>}
          <details><summary>Tuzatilgan matn</summary><p data-no-translit className="eh-corr">{res.corrected}</p></details>
          <p>🎯 {res.next}</p>
        </div>
      )}
    </>
  );
}

/* ═════════ Darslar va reja ═════════ */
export function CoursePanel({ en, start }: { en: En; start?: "g" | "v" }) {
  const [tab, setTab] = useState<"g" | "v">(start ?? "g");
  return (
    <>
      <div className="eh-tabs two"><button type="button" className={tab === "g" ? "on" : ""} onClick={() => setTab("g")}>📘 Grammatika</button><button type="button" className={tab === "v" ? "on" : ""} onClick={() => setTab("v")}>🔤 Lug&apos;at</button></div>
      <div className="eh-sub">{tab === "g" ? <GrammarSection p={en.p} /> : <VocabSection p={en.p} />}</div>
    </>
  );
}
export function PlanPanel({ en }: { en: En }) {
  return <div className="eh-sub"><XpBar p={en.p} /><TodaySection en={en} /><TestsSection p={en.p} /><BoardSection p={en.p} /></div>;
}
