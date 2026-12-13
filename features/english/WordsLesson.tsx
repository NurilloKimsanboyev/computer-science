"use client";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import Quiz from "./Quiz";
import AiPractice from "./AiPractice";
import { Combo, Sentence, XpBar, useCombo } from "./Fx";
import { Build, Listen, Match, Speed, iconOf, posColor } from "./Games";
import { useEn } from "@/lib/english/client";
import { addDays, today, wordsLeft } from "@/lib/english/progress";
import { POS_UZ, VUNITS, vunitById, wordKey } from "@/lib/english/vocab";
import { enToUz } from "@/lib/english/gen";
import { XP, gain, speak, confetti } from "@/lib/english/game";
import { BOX_DAYS, MAX_WORDS_PER_DAY, type Word } from "@/lib/english/types";

type Mode = "list" | "learn" | "match" | "build" | "listen" | "speed";
const MODES: { id: Mode; icon: string; name: string; desc: string }[] = [
  { id: "list", icon: "📖", name: "So'zlar", desc: "Rasm, ma'no va misol" },
  { id: "learn", icon: "🃏", name: "Kartochka", desc: "Yangi so'zlarni yodlash" },
  { id: "match", icon: "🧩", name: "Juftlash", desc: "Vaqtga qarshi" },
  { id: "build", icon: "🧱", name: "Gap tuzish", desc: "Misol gapni yig'ing" },
  { id: "listen", icon: "🎧", name: "Eshitib yozish", desc: "Diktant" },
  { id: "speed", icon: "⚡", name: "60 soniya", desc: "Tezkor raund" },
];

function Ring({ pct, size = 86, color = "#ea580c", children }: { pct: number; size?: number; color?: string; children: React.ReactNode }) {
  return (
    <div className="ei-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15.5" className="bg" /><circle cx="18" cy="18" r="15.5" className="fg" style={{ stroke: color }} strokeDasharray={`${Math.min(100, pct)} 100`} pathLength={100} /></svg>
      <div>{children}</div>
    </div>
  );
}

export default function WordsLesson({ id }: { id: string }) {
  const u = vunitById(id)!;
  const { p, update, who } = useEn();
  const { combo, hit } = useCombo(update);
  const [mode, setMode] = useState<Mode>("list");
  const [game, setGame] = useState(0); // o'yinni qayta boshlash uchun kalit
  const [filter, setFilter] = useState<string>("all");
  const [phase, setPhase] = useState<"cards" | "check" | "done">("cards");
  const [card, setCard] = useState(0);
  const [flip, setFlip] = useState(false);
  const [batch, setBatch] = useState<string[]>([]);
  const [res, setRes] = useState<{ ok: number; n: number } | null>(null);
  const keys = u.words.map(wordKey);
  const learned = keys.filter((k) => p.words[k]);
  const fresh = keys.filter((k) => !p.words[k]);
  const left = wordsLeft(p);
  const canLearn = Math.min(fresh.length, left.max);
  const idx = VUNITS.findIndex((x) => x.id === id);
  const next = VUNITS[idx + 1];
  const qs = useMemo(() => batch.map((k) => enToUz(k)), [batch]);
  // o'yinlar: o'rganilgan so'zlar yetarli bo'lsa o'shalar, aks holda butun unit
  const learnedSig = learned.join(",");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pool: Word[] = useMemo(() => (learned.length >= 6 ? u.words.filter((w) => learned.includes(wordKey(w))) : u.words), [learnedSig, u.words]);

  // infografika ma'lumoti
  const posCount = useMemo(() => Object.entries(u.words.reduce<Record<string, number>>((a, w) => ((a[w.pos] = (a[w.pos] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1]), [u.words]);
  const boxes = BOX_DAYS.map((_, b) => keys.filter((k) => p.words[k]?.b === b).length);
  const strong = keys.filter((k) => (p.words[k]?.b ?? -1) >= 3).length;
  const todayN = p.days[today()]?.words ?? 0;

  const begin = () => {
    const n = Math.min(fresh.length, left.goal > 0 ? Math.min(left.goal, left.max) : Math.min(10, left.max));
    setBatch(fresh.slice(0, Math.max(1, n)));
    setCard(0);
    setFlip(false);
    setPhase("cards");
    setMode("learn");
    setTimeout(() => document.querySelector(".ew-modes")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const w = batch.length ? u.words.find((x) => wordKey(x) === batch[card]) : null;

  const done = (_c: number, n: number, wrong: number[]) => {
    const d = today();
    update((x) => {
      batch.forEach((k, i) => {
        x.words[k] = { b: 0, due: wrong.includes(i) ? d : addDays(d, 1), ok: wrong.includes(i) ? 0 : 1, no: wrong.includes(i) ? 1 : 0 };
      });
      const log = x.days[d] ?? { words: 0, reviews: 0, grammar: 0 };
      x.days[d] = { ...log, words: log.words + batch.length };
      return gain(x, batch.length * XP.wordLearned + (wrong.length === 0 ? XP.perfect : 0));
    });
    if (wrong.length === 0) confetti();
    setRes({ ok: n - wrong.length, n });
    setPhase("done");
  };
  const speedEnd = useCallback((score: number) => update((x) => { x.best.speed = Math.max(x.best.speed, score); return gain(x, score >= 15 ? XP.perfect : 0); }), [update]);
  const shown = u.words.filter((x) => filter === "all" || (filter === "new" ? !p.words[wordKey(x)] : filter === "known" ? !!p.words[wordKey(x)] : x.pos === filter));
  const gp = { words: pool, hit, combo, onAgain: () => setGame((g) => g + 1) };

  return (
    <div className="el ew">
      <div className="crumbs"><Link href="/english">Ingliz tili</Link> / <Link href="/english#lugat">Lug&apos;at</Link> / {u.n}-unit</div>
      <XpBar p={p} compact />

      {/* ── infografika ── */}
      <section className="ei">
        <div className="ei-title">
          <span className="chip">{u.level} · {u.n}-unit</span>
          <h1>{u.title}</h1>
          <div className="ei-strip" aria-hidden>{u.words.slice(0, 12).map((x) => <span key={x.w}>{iconOf(x) ?? ""}</span>)}</div>
        </div>
        <div className="ei-cards">
          <div className="ei-card">
            <Ring pct={(learned.length / u.words.length) * 100} color="#16a34a"><b>{learned.length}</b><small>/{u.words.length}</small></Ring>
            <span>O&apos;rganilgan</span>
          </div>
          <div className="ei-card">
            <Ring pct={left.goal > 0 ? (todayN / (todayN + left.goal)) * 100 : 100} color="#ea580c"><b>{todayN}</b><small>bugun</small></Ring>
            <span>{left.goal > 0 ? `Maqsadgacha ${left.goal}` : "Maqsad bajarildi ✓"}</span>
          </div>
          <div className="ei-card wide">
            <span className="ei-lbl">So&apos;z turkumlari</span>
            <div className="ei-stack">{posCount.map(([k, n]) => <i key={k} style={{ flex: n, background: posColor(k) }} title={`${POS_UZ[k] ?? k}: ${n}`} />)}</div>
            <div className="ei-legend">{posCount.map(([k, n]) => <span key={k}><i style={{ background: posColor(k) }} />{POS_UZ[k] ?? k} {n}</span>)}</div>
          </div>
          <div className="ei-card wide">
            <span className="ei-lbl">Xotira qutilari <small>· {strong} ta so&apos;z mustahkam</small></span>
            <div className="ei-boxes">
              {boxes.map((n, b) => (
                <div key={b} title={`${b + 1}-quti: ${BOX_DAYS[b]} kunda takrorlanadi`}>
                  <div className="ei-col"><i style={{ height: `${learned.length ? (n / u.words.length) * 100 : 0}%`, opacity: 0.45 + b * 0.11 }} /></div>
                  <b>{n}</b><small>{BOX_DAYS[b]}k</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── rejimlar ── */}
      <nav className="ew-modes">
        {MODES.map((m) => (
          <button key={m.id} type="button" className={`ew-mode${mode === m.id ? " on" : ""}`} onClick={() => { if (m.id === "learn") { if (canLearn > 0) begin(); else setMode("learn"); } else { setMode(m.id); setGame((g) => g + 1); } }}>
            <span className="i">{m.icon}</span><b>{m.name}</b><small>{m.desc}</small>
          </button>
        ))}
      </nav>
      {mode !== "list" && mode !== "learn" && learned.length < 6 && <p className="small muted">Mashq butun unit so&apos;zlari bilan. So&apos;zlarni «Kartochka» orqali o&apos;rgansangiz, o&apos;yinlar faqat o&apos;rganganlaringizdan tuziladi.</p>}

      {mode === "list" && (
        <>
          <div className="ew-filter">
            {[["all", `Hammasi ${u.words.length}`], ["new", `Yangi ${fresh.length}`], ["known", `O'rganilgan ${learned.length}`], ...posCount.map(([k, n]) => [k, `${POS_UZ[k] ?? k} ${n}`])].map(([k, t]) => (
              <button key={k} type="button" className={`ew-chip${filter === k ? " on" : ""}`} style={posCount.some(([x]) => x === k) ? { ["--pc" as string]: posColor(k) } : undefined} onClick={() => setFilter(k)}>{t}</button>
            ))}
          </div>
          <div className="ew-grid">
            {shown.map((x) => {
              const s = p.words[wordKey(x)];
              return (
                <article key={wordKey(x)} className={`wc${s ? " known" : ""}`} style={{ ["--pc" as string]: posColor(x.pos) }}>
                  <div className="wc-ic" aria-hidden>{iconOf(x) ?? <span className="wc-init" data-no-translit>{x.w[0].toUpperCase()}</span>}</div>
                  <div className="wc-main">
                    <div className="wc-top">
                      <b data-no-translit>{x.w}</b>
                      <button type="button" className="en-play" onClick={() => speak(x.w)} title="So'zni tinglash" aria-label="So'zni tinglash">🔊</button>
                      <span className="wc-pos">{POS_UZ[x.pos] ?? x.pos}</span>
                      {s && <span className="wc-box" title={`${s.b + 1}-quti`}>{Array.from({ length: 6 }, (_, b) => <i key={b} className={b <= s.b ? "on" : ""} />)}</span>}
                    </div>
                    <div className="wc-uz">{x.uz}</div>
                    {x.def && <div className="wc-def" data-no-translit><span className="en-tag" title="English–English">EN</span>{x.def}</div>}
                    <Sentence text={x.ex} target={x.w} className="wc-ex" />
                  </div>
                </article>
              );
            })}
          </div>
          <div className="el-act ew-cta">
            {fresh.length === 0 ? (
              <p>✓ Bu unitning barcha so&apos;zlari o&apos;rganilgan. Ular takrorlash jadvali bo&apos;yicha qaytadi — yoki o&apos;yinlarda mustahkamlang.</p>
            ) : canLearn <= 0 ? (
              <div className="msg">Bugun {MAX_WORDS_PER_DAY} ta yangi so&apos;z o&apos;rgandingiz — bu kunlik chegara. Bugun takrorlang va o&apos;yin o&apos;ynang, ertaga davom eting.</div>
            ) : (
              <>
                <button className="btn pri big" onClick={begin}>🃏 Yangi so&apos;zlarni o&apos;rganish →</button>
                <span className="small muted">{left.goal > 0 ? `Bugungi maqsadgacha ${left.goal} ta so'z qoldi.` : `Bugungi maqsad bajarildi — xohlasangiz yana ${Math.min(10, left.max)} tagacha.`}</span>
              </>
            )}
          </div>
        </>
      )}

      {mode === "learn" && batch.length === 0 && (
        <div className="msg">{fresh.length === 0 ? "Bu unitda yangi so'z qolmadi — o'yinlarda mustahkamlang." : `Bugungi chegara (${MAX_WORDS_PER_DAY} ta) to'ldi. Ertaga davom etamiz.`}</div>
      )}

      {mode === "learn" && phase === "cards" && w && (
        <div className="ew-card-wrap" data-no-translit>
          <div className="ew-dots">{batch.map((_, j) => <i key={j} className={j < card ? "done" : j === card ? "on" : ""} />)}</div>
          <div className={`fc${flip ? " flip" : ""}`} style={{ ["--pc" as string]: posColor(w.pos) }} onClick={() => { setFlip((f) => !f); if (!flip) speak(w.ex, { rate: 0.85 }); }} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlip((f) => !f); } }}>
            <div className="fc-in">
              <div className="fc-face front">
                <div className="fc-ic">{iconOf(w) ?? w.w[0].toUpperCase()}</div>
                <b>{w.w}</b>
                <span className="wc-pos">{POS_UZ[w.pos] ?? w.pos}</span>
                <small>Ma&apos;nosini eslang → kartani bosing</small>
              </div>
              <div className="fc-face back">
                <div className="fc-ic sm">{iconOf(w) ?? ""}</div>
                <b className="fc-uz">{w.uz}</b>
                {w.def && <p className="fc-def"><span className="en-tag">EN</span>{w.def}</p>}
                <div onClick={(e) => e.stopPropagation()}><Sentence text={w.ex} target={w.w} /></div>
              </div>
            </div>
          </div>
          <div className="el-act">
            <button className="btn" onClick={() => speak(w.w)}>🔊 So&apos;z</button>
            {card > 0 && <button className="btn" onClick={() => { setCard(card - 1); setFlip(false); }}>←</button>}
            {card < batch.length - 1 ? (
              <button className="btn pri" onClick={() => { setCard(card + 1); setFlip(false); }}>Keyingi →</button>
            ) : (
              <button className="btn pri" onClick={() => setPhase("check")}>Tekshirib ko&apos;rish →</button>
            )}
          </div>
        </div>
      )}

      {mode === "learn" && phase === "check" && <Quiz qs={qs} title="Yangi so'zlarni tekshirish" onDone={done} onAnswer={(_i, ok) => hit(ok)} combo={combo} />}

      {mode === "learn" && phase === "done" && res && (
        <div className={`el-res ${res.ok / res.n >= 0.8 ? "ok" : "no"}`}>
          <div className="el-res-n">{res.ok}/{res.n}</div>
          <h2>{batch.length} ta so&apos;z lug&apos;atingizga qo&apos;shildi</h2>
          <div className="ei-flow" aria-label="Takrorlash oraliqlari">{BOX_DAYS.map((d, b) => <span key={b}>{d} kun</span>)}</div>
          <p>To&apos;g&apos;ri topilganlari ertaga, xato qilinganlari bugunoq takrorlashga chiqadi. Har to&apos;g&apos;ri javobda oraliq uzayadi.</p>
          <div className="el-act">
            <button className="btn" onClick={() => { setMode("match"); setGame((g) => g + 1); }}>🧩 Juftlash o&apos;yini</button>
            <Link className="btn" href="/english/review">Takrorlash</Link>
            {fresh.length > 0 ? <button className="btn pri" onClick={() => setMode("list")}>Unitga qaytish</button> : next && <Link className="btn pri" href={`/english/words/${next.id}`}>Keyingi unit: {next.title} →</Link>}
          </div>
        </div>
      )}

      {mode === "match" && <Match key={game} {...gp} />}
      {mode === "build" && <Build key={game} {...gp} />}
      {mode === "listen" && <Listen key={game} {...gp} />}
      {mode === "speed" && <Speed key={game} {...gp} onEnd={speedEnd} />}
      {mode !== "list" && mode !== "learn" && <div className="ew-best"><Combo n={combo} /> Rekordlar: kombo ×{p.best.combo} · tezkor raund {p.best.speed}</div>}

      {learned.length >= 3 && (
        <details className="ew-ai">
          <summary>🤖 Qo&apos;shimcha: AI bilan erkin mashq (gap tuzib, AI tekshiradi)</summary>
          <AiPractice kind="words" words={learned.slice(-6)} who={who} title="shu unit so'zlari" />
        </details>
      )}
    </div>
  );
}
