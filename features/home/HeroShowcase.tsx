"use client";
import { useMiniApp } from "@/lib/telegram/miniapp";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ArenaPreview, { type PreviewId } from "@/features/typing/games/arena/Preview";

export type Special = { title: string; count: number; summary: string; href?: string } | null;

type Widget =
  | { kind: "typing"; text: string; foot: string }
  | { kind: "excel"; rows: [string, string][]; formula: string; result: string }
  | { kind: "code"; lines: string[]; out: string }
  | { kind: "list"; items: string[]; foot: string }
  | { kind: "games"; items: { id: PreviewId; name: string; d: string }[] };
type Scene = { key: string; href: string; label: string; color: string; pill: string; time: string; title: string; sub: string; media: string; progress: number; widget: Widget; ai: string };

const scenes = (sp: Special): Scene[] => [
  {
    key: "games", href: "/typing/games", label: "🎮 O'yinlar", color: "#EF4444",
    pill: "🎮 Typing o'yinlari", time: "reyting",
    title: "Harflarga qaramasdan tez yozishni o'rganing",
    sub: "O'ynab o'rganing: harfni bosing — qahramon sakraydi, bolg'a uradi, nishon otadi",
    media: "Jonli o'yin", progress: 72,
    widget: { kind: "games", items: [
      { id: "jump", name: "Super Mario", d: "to'siqdan sakrash" },
      { id: "mole", name: "Whack-A-Mole", d: "60 soniya, bolg'a" },
      { id: "strike", name: "Counter Strike", d: "raundlar, 4 xarita" },
    ] },
    ai: "Har kuni 10 daqiqa o'ynang — bir oyda yozish tezligingiz ikki barobar oshadi. Kunlik reytingda o'zingizni sinang!",
  },
  {
    key: "start", href: "/yonalish#bosqich-1", label: "Boshlang'ich", color: "#F59E0B",
    pill: "Boshlang'ich · 1-dars", time: "8 daqiqa",
    title: "Kompyuter qanday ishlaydi?",
    sub: "Protsessor, xotira va disk — oshxona misolida",
    media: "Video va interaktiv sxema", progress: 18,
    widget: { kind: "typing", text: "salom, dunyo", foot: "Klaviaturaga qaramay yozishni o'rganamiz" },
    ai: "Protsessorni oshpaz deb tasavvur qiling: retseptni o'qiydi va ovqatni tayyorlaydi. Xotira esa uning ish stoli.",
  },
  {
    key: "daily", href: "/yonalish#bosqich-2", label: "Kundalik ish", color: "#10B981",
    pill: "Kundalik ish · Excel", time: "12 daqiqa",
    title: "Oylik xarajatni Excel'da hisoblaymiz",
    sub: "Jadval, formula va diagramma — o'z pulingiz misolida",
    media: "Jonli jadval bilan mashq", progress: 46,
    widget: { kind: "excel", rows: [["Ijara", "1 500 000"], ["Oziq-ovqat", "900 000"], ["Yo'l kira", "300 000"]], formula: "=SUM(B2:B4)", result: "2 700 000" },
    ai: "Har birini qo'lda qo'shib o'tirmang. =SUM deb yozing, kataklarni belgilang — qolganini Excel o'zi qiladi.",
  },
  {
    key: "si", href: "/si", label: "SI kursi", color: "#6366F1",
    pill: "🤖 Sun'iy intellekt · 0 dan", time: "18 dars",
    title: "Sun'iy intellektni noldan o'rganing",
    sub: "Maktab o'quvchilari uchun: infografika, tajribalar va gapiruvchi SI ustoz",
    media: "Kurs sizning sur'atingizga moslashadi", progress: 38,
    widget: { kind: "list", items: ["Gapiruvchi SI ustoz", "Test va qayta o'rganish", "XP va reytinglar"], foot: "Har dars oxirida — bilim tekshiruvi" },
    ai: "Sun'iy intellekt sehr emas — u misollardan o'rganadi. Birinchi darsda buni o'zingiz sinab ko'rasiz!",
  },
  {
    key: "pro", href: "/yonalish#bosqich-3", label: "Kasbiy daraja", color: "#2563EB",
    pill: "Kasbiy daraja · Python", time: "15 daqiqa",
    title: "Birinchi dasturingizni yozing",
    sub: "O'zgaruvchi, print va sikl — brauzerning o'zida",
    media: "Kod shu yerning o'zida ishlaydi", progress: 64,
    widget: { kind: "code", lines: ['ism = "Nurillo"', 'print("Salom,", ism)'], out: "Salom, Nurillo" },
    ai: "Xato chiqdimi? Qo'rqmang, hamma shundan boshlagan. Qaysi qatorda ekanini ko'rsating, birga topamiz.",
  },
  {
    key: "special", href: sp?.href ?? "/yonalish", label: "Chuqur kurslar", color: "#8B5CF6",
    pill: "📚 Chuqurlashtirilgan kurs", time: sp ? `${sp.count} dars` : "chuqur kurs",
    title: sp?.title ?? "Chuqurlashtirilgan kurslar",
    sub: sp?.summary || "Asosiy darslardan keyin — chuqurroq va ko'proq amaliyot bilan",
    media: "Ko'proq mashq va misollar", progress: 82,
    widget: { kind: "list", items: ["Chuqurroq mavzular", "Ko'proq amaliy mashq", "Har dars oxirida test va AI savol-javob"], foot: "Asosiy darslardan keyingi qadam" },
    ai: "Bu kurslarda nazariyadan ko'ra amaliyot ko'proq. Mashqda qiynalsangiz, menga yozing — birga hal qilamiz.",
  },
];
/** O'yinlar sahnasida har bir o'yin necha "tik" ko'rsatiladi (1 tik ≈ 32 ms) */
const GAME_TICKS = 130;

/** ak ta belgi "yozilganda" ko'rinadigan so'zlar (so'z chala chiqmaydi — butunligicha ohista paydo bo'ladi) */
const words = (txt: string, ak: number) => {
  const out: string[] = [];
  let n = 0;
  for (const w of txt.split(" ")) {
    if (n + w.length > ak) break;
    out.push(w);
    n += w.length + 1;
  }
  return out;
};

const len = (w: Widget) =>
  w.kind === "typing" ? w.text.length : w.kind === "excel" ? w.formula.length : w.kind === "code" ? w.lines.join("\n").length : w.kind === "games" ? GAME_TICKS * 3 - 140 : w.items.join("").length / 3;

/** Hero o'ng tomoni: 4 daraja navbat bilan almashadi, matnlar «yozilayotgandek» chiqadi */
export default function HeroShowcase({ special }: { special: Special }) {
  const mini = useMiniApp(); // Mini App'da Typing o'yinlari slaydi yo'q
  const list = scenes(special).filter((sc) => !(mini && sc.key === "games"));
  const router = useRouter();
  const [i, setI] = useState(0);
  const [k, setK] = useState(0); // yozilgan belgilar soni (vaqt o'lchovi)
  const hold = useRef(false);
  // o'tish: avval joriy namuna ohista so'nadi (blur + fade), keyin yangisi paydo bo'ladi
  const [out, setOut] = useState(false);
  const swapT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const goScene = (n: number) => {
    if (swapT.current) clearTimeout(swapT.current);
    if (reduced.current) { setI(n); setK(10_000); return; }
    setOut(true);
    swapT.current = setTimeout(() => {
      setI(n);
      setK(0);
      setOut(false);
    }, 520);
  };
  useEffect(() => () => { if (swapT.current) clearTimeout(swapT.current); }, []);
  const reduced = useRef(false);

  const s = list[i];
  const T1 = s.title.length;
  const T2 = T1 + Math.ceil(len(s.widget));
  const T3 = T2 + 14; // AI "yozmoqda…" pauzasi
  const T4 = T3 + s.ai.length;
  const END = T4 + 90; // o'qish uchun vaqt

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) setK(10_000);
  }, []);
  useEffect(() => {
    if (reduced.current) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setK((x) => x + 1);
    }, 32);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    // sichqoncha ustida bo'lsa — yozish tugaydi, lekin keyingi darajaga o'tmaydi
    if (!reduced.current && !out && k >= END && !hold.current) goScene((i + 1) % list.length);
  }, [k, END, list.length, out, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (n: number) => { if (n !== i) goScene(n); };

  // faol daraja tugmasi har doim ko'rinib tursin: qator o'zi shu tugmaga suriladi (sahifa emas — faqat qator)
  const tabsRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const measure = () => {
    const el = tabsRef.current;
    if (el) setEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  useEffect(() => {
    const el = tabsRef.current;
    const tab = el?.children[i] as HTMLElement | undefined;
    if (el && tab) el.scrollTo({ left: Math.max(0, tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2), behavior: reduced.current ? "auto" : "smooth" });
    const t = setTimeout(measure, 400);
    return () => clearTimeout(t);
  }, [i]);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const title = s.title.slice(0, k);
  const wk = Math.max(0, k - T1); // vidjet uchun
  const ak = Math.max(0, k - T3);
  const thinking = k >= T2 && k < T3;
  const caret = (on: boolean) => (on ? <span className="hs-caret" aria-hidden /> : null);
  const frac = Math.min(1, k / END);

  return (
    <div
      className={"uh-hero-r hsx" + (out ? " is-out" : "") + (s.widget.kind === "games" ? " is-games" : "")}
      style={{ ["--hc" as string]: s.color }}
      onClick={(e) => {
        // daraja tugmalari va ichki havolalardan tashqari istalgan joy bosilsa — o'sha bo'limga o'tadi
        const t = e.target as HTMLElement;
        if (t.closest(".hs-tabs, a, button")) return;
        router.push(s.href);
      }}
      onMouseEnter={() => (hold.current = true)}
      onMouseLeave={() => (hold.current = false)}
    >
      <div ref={tabsRef} onScroll={measure} className={"hs-tabs" + (edge.l ? " fade-l" : "") + (edge.r ? " fade-r" : "")} role="tablist" aria-label="Darajalar namunasi">
        {list.map((x, n) => (
          <button key={x.key} type="button" role="tab" aria-selected={n === i} className={"hs-tab" + (n === i ? " on" : "")} style={{ ["--tc" as string]: x.color }} onClick={() => pick(n)}>
            {x.label}
            {n === i && <i className="hs-fill" style={{ transform: `scaleX(${frac})` }} aria-hidden />}
          </button>
        ))}
      </div>

      <div className="uh-lesson" aria-live="polite">
        <a href={s.href} className="hs-go" onClick={(e) => { e.preventDefault(); router.push(s.href); }}>Bo&apos;limga o&apos;tish →</a>
        <div className="uh-lesson-top"><span className="uh-pill hs-pill">{s.pill}</span><span>{s.time}</span></div>
        <b className="hs-title">{title}{caret(k < T1)}<span className="hs-ghost" aria-hidden>{s.title.slice(title.length)}</span></b>
        <span className="uh-mut hs-fade" style={{ opacity: k >= T1 ? 1 : 0 }}>{s.sub}</span>
        {s.widget.kind === "games" ? (() => {
          const gi = Math.min(2, Math.floor(k / GAME_TICKS) % 3);
          const g = s.widget.items[gi];
          return (
            <div className="uh-video hs-video hs-game">
              <ArenaPreview key={g.id} id={g.id} hot={false} />
              <span className="hs-game-tabs">
                {s.widget.items.map((x, n) => (
                  <a key={x.id} href={`/typing/games/${x.id}`} className={n === gi ? "on" : ""}>{x.name}</a>
                ))}
              </span>
              <small className="hs-game-n">● JONLI · {g.d}</small>
            </div>
          );
        })() : (
        <div className="uh-video hs-video">
          <span className="uh-play"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 7.5v9l7.5-4.5z" /></svg></span>
          <span className="uh-screen"><i /><i /><i /></span>
          <small>▶ {s.media}</small>
        </div>
        )}
        <span className="uh-mut">Kurs bo&apos;yicha progress</span>
        <span className="uh-bar hs-bar"><i style={{ width: `${s.progress}%` }} /></span>
      </div>

      <div className={"uh-code hs-w hs-" + s.widget.kind} key={s.key}>
        <span className="uh-dots"><i /><i /><i /></span>
        {s.widget.kind === "typing" && (
          <>
            <span className="hs-target">{[...s.widget.text].map((ch, n) => <span key={n} className={n < wk ? "ok" : n === wk ? "cur" : ""}>{ch}</span>)}</span>
            <span className="hs-keys" aria-hidden>{"qwertyuiop".split("").map((c) => <i key={c} className={s.widget.kind === "typing" && s.widget.text[wk - 1] === c ? "hit" : ""}>{c}</i>)}</span>
            <code className="uh-out">{wk >= s.widget.text.length ? "› Barakalla! Xatosiz yozdingiz" : `› ${s.widget.foot}`}</code>
          </>
        )}
        {s.widget.kind === "excel" && (
          <>
            {s.widget.rows.map(([a, b], n) => <span key={a} className="hs-row"><i>{n + 2}</i><span>{a}</span><b>{b}</b></span>)}
            <span className="hs-row hs-sum"><i>5</i><span>Jami</span><b>{wk >= s.widget.formula.length ? s.widget.result : <>{s.widget.formula.slice(0, wk)}{caret(true)}</>}</b></span>
          </>
        )}
        {s.widget.kind === "code" && (() => {
          const all = s.widget.lines.join("\n");
          const shown = all.slice(0, wk).split("\n");
          return (
            <>
              {s.widget.lines.map((_, n) => <code key={n}>{shown[n] ?? " "}{n === shown.length - 1 && wk < all.length ? caret(true) : null}</code>)}
              <code className="uh-out" style={{ opacity: wk >= all.length ? 1 : 0 }}>› {s.widget.out}</code>
            </>
          );
        })()}
        {s.widget.kind === "games" && (() => {
          const gi = Math.min(2, Math.floor(k / GAME_TICKS) % 3);
          return (
            <>
              {s.widget.items.map((g, n) => (
                <a key={g.id} href={`/typing/games/${g.id}`} className={"hs-gi" + (n === gi ? " on" : "")}>
                  <b>{n === gi ? "▶" : "○"}</b><span>{g.name}</span><small>{g.d}</small>
                </a>
              ))}
              <code className="uh-out">› Barcha o&apos;yinlar: Typing → O&apos;yinlar</code>
            </>
          );
        })()}
        {s.widget.kind === "list" && (
          <>
            {s.widget.items.map((t, n) => <code key={t} className="hs-li" style={{ opacity: wk > n * 8 ? 1 : 0.15 }}>{wk > n * 8 ? "✓" : "○"} {t}</code>)}
            <code className="uh-out">› {s.widget.foot}</code>
          </>
        )}
      </div>

      <div className="uh-ai">
        <span className="uh-ai-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></svg></span>
        <span>
          <b>AI ustoz</b>
          {thinking || ak === 0 ? (
            <span className="hs-dots" aria-label="yozmoqda"><i /><i /><i /></span>
          ) : (
            <span className="hs-ai-txt" key={s.key}>
              «{words(s.ai, ak).map((w, n) => <span key={n} className="hs-word">{w} </span>)}{ak >= s.ai.length ? "»" : null}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
