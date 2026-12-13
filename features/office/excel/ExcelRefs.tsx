"use client";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/* =====================================================================
   Excel: nisbiy va absolyut manzillar — interaktiv vidjetlar
   1) FillDemo   — "GIF-video": formula yoziladi va to'ldirish markeri bilan tortiladi
   2) RefLab     — F4 laboratoriyasi: $ ni tanlab, formulani istalgan katakka nusxalash
   3) MultTable  — o'yin: ko'paytirish jadvali uchun $ larni to'g'ri qo'yish
   ===================================================================== */

const COLS = "ABCDEFGHIJ";
const colName = (c: number) => COLS[c - 1] ?? "?";
const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/ /g, " ");
const REF_COLORS = ["#2563eb", "#dc2626", "#7c3aed", "#059669", "#d97706"];

/** Excel'dagi F4 tartibi: A1 → $A$1 → A$1 → $A1 → A1 */
type Lock = { c: boolean; r: boolean };
const F4_ORDER: Lock[] = [{ c: false, r: false }, { c: true, r: true }, { c: false, r: true }, { c: true, r: false }];
const nextLock = (l: Lock) => F4_ORDER[(F4_ORDER.findIndex((x) => x.c === l.c && x.r === l.r) + 1) % 4];
const refText = (col: number, row: number, l: Lock) => `${l.c ? "$" : ""}${colName(col)}${l.r ? "$" : ""}${row}`;
const lockName = (l: Lock) => (l.c && l.r ? "absolyut — ikkalasi qotgan" : l.r ? "aralash — qator qotgan" : l.c ? "aralash — ustun qotgan" : "nisbiy — hech narsa qotmagan");

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener?.("change", f);
    return () => m.removeEventListener?.("change", f);
  }, []);
  return r;
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, v] as const;
}

/* ───────────────────────── 1) FillDemo ───────────────────────── */

type Scene = "ok" | "bad";
type Cell = string; // "D2"
type Frame = {
  ms: number;
  cap: string;
  active?: Cell;
  range?: Cell[];
  bar: string;
  refs: [Cell, number][];
  values: Record<Cell, string>;
  bad?: Cell[];
  cursor: { cell: Cell; corner?: boolean; drag?: boolean };
  /** formula satridagi tokenlar izohi */
  note?: { changed: string[]; locked: string[]; badRef?: string };
};

const ROWS = [
  { n: "Noutbuk", p: 650, q: 2 },
  { n: "Sichqoncha", p: 12, q: 5 },
  { n: "Monitor", p: 180, q: 3 },
  { n: "Klaviatura", p: 25, q: 4 },
];
const RATE = 12800;

function buildFrames(scene: Scene): Frame[] {
  const ok = scene === "ok";
  const rateRef = ok ? "$F$1" : "F1";
  const formula = `=B2*C2*${rateRef}`;
  const base: Record<Cell, string> = { A1: "Mahsulot", B1: "Narx ($)", C1: "Soni", D1: "Summa (so'm)", E1: "Kurs:", F1: fmt(RATE) };
  ROWS.forEach((r, i) => {
    base[`A${i + 2}`] = r.n;
    base[`B${i + 2}`] = String(r.p);
    base[`C${i + 2}`] = String(r.q);
  });
  const val = (row: number) => {
    const r = ROWS[row - 2];
    const rate = ok || row === 2 ? RATE : 0; // $ siz: F2, F3… bo'sh katak = 0
    return fmt(r.p * r.q * rate);
  };
  const f: Frame[] = [];
  const v0 = { ...base };
  f.push({ ms: 1400, cap: ok ? "Vazifa: summani so'mda hisoblash. Kurs bitta katakda — F1." : "Endi xuddi shu formulani $ belgisisiz yozib ko'ramiz…", bar: "", refs: [], values: v0, cursor: { cell: "F1" }, active: "F1" });
  f.push({ ms: 900, cap: "1. D2 katagini tanlaymiz", bar: "", refs: [], values: v0, cursor: { cell: "D2" }, active: "D2" });
  // yozish: har bir qism bilan
  const parts = ["=", "=B2", "=B2*", "=B2*C2", "=B2*C2*", formula];
  parts.forEach((p, i) => {
    const refs: [Cell, number][] = [];
    if (p.includes("B2")) refs.push(["B2", 0]);
    if (p.includes("C2")) refs.push(["C2", 1]);
    if (p.includes("F1")) refs.push(["F1", 2]);
    f.push({ ms: i === parts.length - 1 ? 1500 : 450, cap: "2. Formulani yozamiz — havola qilingan kataklar rangli ramkada ko'rinadi", bar: p, refs, values: { ...v0, D2: p }, cursor: { cell: "D2" }, active: "D2" });
  });
  if (ok) f.push({ ms: 1700, cap: "💡 F1 ni yozib, F4 ni bosdik: F1 → $F$1. Endi bu manzil «qotdi»", bar: formula, refs: [["B2", 0], ["C2", 1], ["F1", 2]], values: { ...v0, D2: formula }, cursor: { cell: "D2" }, active: "D2" });
  const v1: Record<Cell, string> = { ...v0, D2: val(2) };
  f.push({ ms: 1200, cap: "3. Enter — natija hisoblandi", bar: formula, refs: [], values: v1, cursor: { cell: "D2" }, active: "D2" });
  f.push({ ms: 1300, cap: "4. To'ldirish markerini (katakning o'ng pastki burchagidagi kvadrat) ushlaymiz", bar: formula, refs: [], values: v1, cursor: { cell: "D2", corner: true }, active: "D2" });
  const range: Cell[] = ["D2"];
  for (let r = 3; r <= 5; r++) {
    range.push(`D${r}`);
    f.push({ ms: 420, cap: "5. Pastga tortamiz…", bar: formula, refs: [], values: v1, cursor: { cell: `D${r}`, corner: true, drag: true }, active: "D2", range: [...range] });
  }
  const v2: Record<Cell, string> = { ...v1 };
  for (let r = 3; r <= 5; r++) v2[`D${r}`] = val(r);
  const bad = ok ? [] : ["D3", "D4", "D5"];
  f.push({ ms: 1500, cap: ok ? "6. Qo'yib yuboramiz — formula hamma qatorga nusxalandi ✅" : "6. Qo'yib yuboramiz… natijalar 0 chiqdi! ❌", bar: formula, refs: [], values: v2, cursor: { cell: "D5", corner: true }, active: "D2", range: [...range], bad });
  // har bir qatorni tekshirish
  for (let r = 3; r <= 5; r++) {
    const rr = ok ? "$F$1" : `F${r - 1}`;
    const fm = `=B${r}*C${r}*${rr}`;
    f.push({
      ms: 2300,
      cap: ok
        ? `D${r} ichida: B2→B${r}, C2→C${r} o'zgardi (nisbiy), $F$1 esa o'zgarmadi (absolyut) ✅`
        : `D${r} ichida: F1 ham pastga siljib F${r - 1} bo'lib qoldi — u bo'sh katak, shuning uchun natija 0 ❌`,
      bar: fm,
      refs: [[`B${r}`, 0], [`C${r}`, 1], [ok ? "F1" : `F${r - 1}`, ok ? 2 : 4]],
      values: v2,
      cursor: { cell: `D${r}` },
      active: `D${r}`,
      bad,
      note: ok ? { changed: [`B${r}`, `C${r}`], locked: ["$F$1"] } : { changed: [`B${r}`, `C${r}`], locked: [], badRef: `F${r - 1}` },
    });
  }
  f.push({
    ms: 2600,
    cap: ok ? "Xulosa: o'zgarmasligi kerak bo'lgan katakni $ bilan qotiramiz — $F$1" : "Xulosa: $ qo'yilmasa, kurs katagi ham siljiydi. Yechim — $F$1 (F4 tugmasi)",
    bar: ok ? formula : `=B2*C2*F1`,
    refs: [],
    values: v2,
    cursor: { cell: "F1" },
    active: "F1",
    bad,
  });
  return f;
}

function FormulaBar({ text, note, active }: { text: string; note?: Frame["note"]; active?: string }) {
  // tokenlarni ajratib, o'zgarganlari / qotganlarini bo'yash
  const toks = text.split(/(\$?[A-J]\$?\d+)/g).filter(Boolean);
  return (
    <div className="xl-bar">
      <span className="xl-name">{active ?? ""}</span>
      <span className="xl-fx">fx</span>
      <span className="xl-formula">
        {toks.map((t, i) => {
          const cls = note?.locked.includes(t) ? "lock" : note?.badRef === t ? "bad" : note?.changed.includes(t) ? "chg" : /^\$?[A-J]\$?\d+$/.test(t) ? "ref" : "";
          return <span key={i} className={cls}>{t}</span>;
        })}
        <i className="xl-caret" />
      </span>
    </div>
  );
}

export function ExcelFillDemo() {
  const reduce = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>();
  const [scene, setScene] = useState<Scene>("ok");
  const frames = useMemo(() => buildFrames(scene), [scene]);
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState({ x: 0, y: 0 });
  const fr = frames[Math.min(k, frames.length - 1)];

  // "GIF" kabi: ko'rinib turganda o'zi aylanadi, oxirida ikkinchi sahnaga o'tadi
  useEffect(() => {
    if (!play || !inView || reduce) return;
    const t = setTimeout(() => {
      if (k < frames.length - 1) setK(k + 1);
      else {
        setScene((s) => (s === "ok" ? "bad" : "ok"));
        setK(0);
      }
    }, fr.ms);
    return () => clearTimeout(t);
  }, [k, play, inView, reduce, fr.ms, frames.length]);

  useLayoutEffect(() => {
    const g = gridRef.current;
    const el = g?.querySelector<HTMLElement>(`[data-cell="${fr.cursor.cell}"]`);
    if (!g || !el) return;
    const a = g.getBoundingClientRect(), b = el.getBoundingClientRect();
    setCur({ x: b.left - a.left + (fr.cursor.corner ? b.width - 3 : b.width * 0.55), y: b.top - a.top + (fr.cursor.corner ? b.height - 3 : b.height * 0.6) });
  }, [fr]);

  const refColor = new Map(fr.refs.map(([c, i]) => [c, REF_COLORS[i]]));
  const inRange = new Set(fr.range ?? []);
  const cols = ["A", "B", "C", "D", "E", "F"];

  return (
    <div className="xl-demo" ref={wrap}>
      <div className="xl-head">
        <span className="xl-badge">🎬 Video-dars</span>
        <b>Formulani pastga tortganda nima bo&apos;ladi?</b>
        <span style={{ flex: 1 }} />
        <div className="arc-seg" role="tablist" aria-label="Sahna">
          <button type="button" role="tab" aria-selected={scene === "ok"} className={scene === "ok" ? "on" : ""} onClick={() => { setScene("ok"); setK(0); }}>✅ $F$1 bilan</button>
          <button type="button" role="tab" aria-selected={scene === "bad"} className={scene === "bad" ? "on" : ""} onClick={() => { setScene("bad"); setK(0); }}>❌ $ siz</button>
        </div>
      </div>

      <div className="xl-window">
        <div className="xl-title"><i /><i /><i /><span>Hisobot.xlsx — Excel</span></div>
        <FormulaBar text={fr.bar} note={fr.note} active={fr.active} />
        <div className="xl-grid" ref={gridRef} style={{ gridTemplateColumns: "34px 1.3fr .9fr .6fr 1.5fr .7fr 1fr" }}>
          <div className="xl-corner" />
          {cols.map((c) => <div key={c} className={`xl-ch${fr.active?.[0] === c ? " on" : ""}`}>{c}</div>)}
          {[1, 2, 3, 4, 5, 6].map((r) => (
            <Fragment key={r}>
              <div className={`xl-rh${fr.active?.slice(1) === String(r) ? " on" : ""}`}>{r}</div>
              {cols.map((c) => {
                const id = `${c}${r}`;
                const v = fr.values[id] ?? "";
                const isF = v.startsWith("=");
                const color = refColor.get(id);
                const cls = [
                  "xl-c",
                  r === 1 ? "hd" : "",
                  c === "F" && r === 1 ? "rate" : "",
                  /^-?[\d ]+$/.test(v) && !isF ? "num" : "",
                  fr.active === id ? "act" : "",
                  inRange.has(id) ? "rng" : "",
                  fr.bad?.includes(id) ? "bad" : "",
                  color ? "ref" : "",
                  isF ? "typing" : "",
                ].join(" ");
                return (
                  <div key={id} data-cell={id} className={cls} style={color ? ({ "--rc": color } as React.CSSProperties) : undefined}>
                    {v}
                    {fr.active === id && !fr.range && <i className="xl-handle" />}
                  </div>
                );
              })}
            </Fragment>
          ))}
          {!reduce && (
            <div className={`xl-cursor${fr.cursor.corner ? " cross" : ""}${fr.cursor.drag ? " drag" : ""}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }} aria-hidden>
              {fr.cursor.corner ? "✚" : "➤"}
            </div>
          )}
        </div>
      </div>

      <div className="xl-cap" aria-live="polite"><span key={scene + k}>{fr.cap}</span></div>
      <div className="xl-ctrl">
        <button type="button" className="btn" onClick={() => setPlay((p) => !p)} disabled={reduce} aria-label={play ? "Pauza" : "Davom etish"}>{play && !reduce ? "⏸" : "▶"}</button>
        <button type="button" className="btn" onClick={() => setK((x) => Math.max(0, x - 1))} aria-label="Oldingi kadr">◀</button>
        <button type="button" className="btn" onClick={() => setK((x) => Math.min(frames.length - 1, x + 1))} aria-label="Keyingi kadr">▶|</button>
        <div className="xl-prog" aria-hidden><i style={{ width: `${((k + 1) / frames.length) * 100}%` }} /></div>
        <button type="button" className="btn" onClick={() => setK(0)}>↺ Boshidan</button>
      </div>
    </div>
  );
}

/* ───────────────────────── 2) RefLab (F4 laboratoriyasi) ───────────────────────── */

const LAB_C = 6, LAB_R = 7;
const labVal = (c: number, r: number) => (r === 1 ? c * 10 : c === 1 ? r * 100 : r * 10 + c);

export function ExcelRefLab() {
  const src = { c: 3, r: 3 }; // C3 — formula shu yerda
  const [ref, setRef] = useState({ c: 1, r: 1 });
  const [lock, setLock] = useState<Lock>({ c: false, r: false });
  const [dst, setDst] = useState<{ c: number; r: number } | null>({ c: 4, r: 5 });
  const [pick, setPick] = useState(false);
  const [all, setAll] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  const moved = useCallback(
    (d: { c: number; r: number }) => {
      const dc = d.c - src.c, dr = d.r - src.r;
      return { c: lock.c ? ref.c : ref.c + dc, r: lock.r ? ref.r : ref.r + dr, dc, dr };
    },
    [lock, ref, src.c, src.r],
  );
  const m = dst ? moved(dst) : null;
  const refErr = !!m && (m.c < 1 || m.r < 1);

  useLayoutEffect(() => {
    const g = gridRef.current;
    if (!g || !dst || !m || refErr) return setLine(null);
    const a = g.querySelector<HTMLElement>(`[data-c="${dst.c}-${dst.r}"]`);
    const b = g.querySelector<HTMLElement>(`[data-c="${m.c}-${m.r}"]`);
    if (!a || !b) return setLine(null);
    const o = g.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    setLine({ x1: ra.left - o.left + ra.width / 2, y1: ra.top - o.top + ra.height / 2, x2: rb.left - o.left + rb.width / 2, y2: rb.top - o.top + rb.height / 2 });
  }, [dst, m?.c, m?.r, refErr]); // eslint-disable-line react-hooks/exhaustive-deps

  const formulaAt = (c: number, r: number) => {
    const mm = moved({ c, r });
    if (mm.c < 1 || mm.r < 1) return "=#REF!";
    return "=" + refText(mm.c, mm.r, lock);
  };

  const onCell = (c: number, r: number) => {
    if (pick) {
      setRef({ c, r });
      setPick(false);
      return;
    }
    if (c === src.c && r === src.r) return;
    setDst({ c, r });
  };

  const explainCol = !m ? "" : lock.c ? `ustun qotgan ($) → ${colName(ref.c)} o'zgarmaydi` : m.dc === 0 ? "ustun bo'yicha siljimadik → harf o'zgarmaydi" : `${Math.abs(m.dc)} ustun ${m.dc > 0 ? "o'ngga" : "chapga"} siljidik → ${colName(ref.c)} → ${m.c < 1 ? "#REF!" : colName(m.c)}`;
  const explainRow = !m ? "" : lock.r ? `qator qotgan ($) → ${ref.r} o'zgarmaydi` : m.dr === 0 ? "qator bo'yicha siljimadik → raqam o'zgarmaydi" : `${Math.abs(m.dr)} qator ${m.dr > 0 ? "pastga" : "yuqoriga"} siljidik → ${ref.r} → ${m.r < 1 ? "#REF!" : m.r}`;

  return (
    <div className="xl-lab">
      <div className="xl-head">
        <span className="xl-badge lab">🧪 Laboratoriya</span>
        <b>F4 bilan $ ni qo&apos;ying va formulani nusxalab ko&apos;ring</b>
      </div>
      <div className="xl-lab-top">
        <div className="xl-lab-formula">
          <small>C3 katagidagi formula</small>
          <div className="xl-big">
            =<button type="button" className="xl-refchip" onClick={() => setLock(nextLock(lock))} title="F4 — $ holatini almashtirish">{refText(ref.c, ref.r, lock)}</button>
          </div>
          <div className="xl-lockname">{lockName(lock)}</div>
        </div>
        <div className="xl-lab-btns">
          <button type="button" className="btn pri xl-f4" onClick={() => setLock(nextLock(lock))}><kbd>F4</kbd> $ holatini almashtirish</button>
          <button type="button" className={`btn${pick ? " pri" : ""}`} onClick={() => setPick((p) => !p)}>{pick ? "👆 Jadvaldan katak tanlang…" : "🎯 Boshqa katakka havola"}</button>
          <button type="button" className={`btn${all ? " pri" : ""}`} onClick={() => setAll((a) => !a)}>{all ? "🙈 Formulalarni yashirish" : "👀 Hamma kataklarga nusxalash"}</button>
        </div>
      </div>
      <div className="xl-f4row" aria-label="F4 tartibi">
        {F4_ORDER.map((l, i) => (
          <button type="button" key={i} className={`xl-f4step${l.c === lock.c && l.r === lock.r ? " on" : ""}`} onClick={() => setLock(l)}>
            {refText(ref.c, ref.r, l)}
          </button>
        ))}
        <span className="small">← F4 har bosilganda shu tartibda almashadi</span>
      </div>

      <div className="xl-window">
        <div className="xl-grid lab" ref={gridRef} style={{ gridTemplateColumns: `34px repeat(${LAB_C}, 1fr)` }}>
          <div className="xl-corner" />
          {Array.from({ length: LAB_C }, (_, i) => <div key={i} className="xl-ch">{colName(i + 1)}</div>)}
          {Array.from({ length: LAB_R }, (_, ri) => {
            const r = ri + 1;
            return (
              <Fragment key={r}>
                <div className="xl-rh">{r}</div>
                {Array.from({ length: LAB_C }, (_, ci) => {
                  const c = ci + 1;
                  const isSrc = c === src.c && r === src.r;
                  const isDst = !!dst && dst.c === c && dst.r === r;
                  const isRef = c === ref.c && r === ref.r;
                  const isTarget = !!m && !refErr && m.c === c && m.r === r;
                  const show = isSrc ? "=" + refText(ref.c, ref.r, lock) : isDst || all ? formulaAt(c, r) : String(labVal(c, r));
                  const err = show === "=#REF!";
                  return (
                    <button
                      type="button"
                      key={c}
                      data-c={`${c}-${r}`}
                      className={`xl-c lab${isSrc ? " src" : ""}${isDst ? " dst" : ""}${isRef ? " origin" : ""}${isTarget ? " target" : ""}${(isDst || all) && !isSrc ? " fx" : ""}${err ? " err" : ""}${pick ? " pickable" : ""}`}
                      onClick={() => onCell(c, r)}
                      aria-label={`${colName(c)}${r}`}
                    >
                      {show}
                    </button>
                  );
                })}
              </Fragment>
            );
          })}
          {line && (
            <svg className="xl-arrow" aria-hidden>
              <defs>
                <marker id="xlah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#7c3aed" /></marker>
              </defs>
              <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="6 5" markerEnd="url(#xlah)" />
            </svg>
          )}
        </div>
      </div>
      <div className="xl-explain" aria-live="polite">
        {!dst ? (
          <span>Jadvaldagi istalgan katakni bosing — C3 dagi formula o&apos;sha katakka nusxalanadi.</span>
        ) : (
          <>
            <div>
              📋 C3 → <b>{colName(dst.c)}{dst.r}</b> ga nusxalandi: <code className="md-ic">{formulaAt(dst.c, dst.r)}</code>
            </div>
            <div>↔️ {explainCol}</div>
            <div>↕️ {explainRow}</div>
            {refErr && <div className="xl-errline">⚠️ #REF! — havola jadval chegarasidan chiqib ketdi (A ustunidan chapda yoki 1-qatordan yuqorida katak yo&apos;q).</div>}
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── 3) MultTable (o'yin) ───────────────────────── */

const N = 6; // 1..6 ko'paytirish jadvali

export function ExcelMultTable() {
  const [l1, setL1] = useState<Lock>({ c: false, r: false }); // A2
  const [l2, setL2] = useState<Lock>({ c: false, r: false }); // B1
  const [filled, setFilled] = useState(0); // nechta katak to'ldirildi (animatsiya)
  const [running, setRunning] = useState(false);
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const reduce = useReducedMotion();
  const total = N * N;

  // B2 dagi formula =A2*B1 ni (c,r) katagiga nusxalaganda qaysi kataklar ko'paytiriladi
  const evalAt = useMemo(() => {
    const grid = new Map<string, number | null>();
    const get = (c: number, r: number): number | null => {
      if (c < 1 || r < 1) return null;
      if (r === 1 && c === 1) return 0;
      if (r === 1) return c - 1; // B1..G1 = 1..6
      if (c === 1) return r - 1; // A2..A7 = 1..6
      return grid.get(`${c}-${r}`) ?? 0; // hali hisoblanmagan ichki katak — 0
    };
    for (let r = 2; r <= N + 1; r++)
      for (let c = 2; c <= N + 1; c++) {
        const dc = c - 2, dr = r - 2;
        const a = get(l1.c ? 1 : 1 + dc, l1.r ? 2 : 2 + dr);
        const b = get(l2.c ? 2 : 2 + dc, l2.r ? 1 : 1 + dr);
        grid.set(`${c}-${r}`, a === null || b === null ? null : a * b);
      }
    return grid;
  }, [l1, l2]);

  const order = useMemo(() => {
    const o: string[] = [];
    for (let s = 0; s < 2 * N - 1; s++) for (let r = 2; r <= N + 1; r++) { const c = s - (r - 2) + 2; if (c >= 2 && c <= N + 1) o.push(`${c}-${r}`); }
    return o; // diagonal "to'lqin"
  }, []);
  const shown = new Set(order.slice(0, filled));

  useEffect(() => {
    if (!running) return;
    if (filled >= total) { setRunning(false); return; }
    const t = setTimeout(() => setFilled((f) => Math.min(total, f + (reduce ? total : 1))), reduce ? 0 : 45);
    return () => clearTimeout(t);
  }, [running, filled, total, reduce]);

  const correct = order.filter((k) => { const [c, r] = k.split("-").map(Number); return evalAt.get(k) === (c - 1) * (r - 1); }).length;
  const done = filled >= total && !running;
  const win = done && correct === total;

  const start = () => { setFilled(0); setRunning(true); setTries((t) => t + 1); };
  const reset = (fn: () => void) => { fn(); setFilled(0); setRunning(false); };

  return (
    <div className="xl-game">
      <div className="xl-head">
        <span className="xl-badge game">🎮 Topshiriq-o&apos;yin</span>
        <b>Ko&apos;paytirish jadvali: $ belgilarini to&apos;g&apos;ri qo&apos;ying</b>
      </div>
      <p className="xl-game-p">
        B2 katagiga <code className="md-ic">=A2*B1</code> yozildi va u butun jadvalga (B2:G7) nusxalanadi. Har bir katakda chapdagi son (A ustuni) va tepadagi son (1-qator) ko&apos;paytirilishi kerak.
        Manzillarni bosib (F4 kabi) $ ni to&apos;g&apos;ri joyga qo&apos;ying.
      </p>
      <div className="xl-game-formula">
        <span>B2 =</span>
        <button type="button" className="xl-refchip c1" onClick={() => reset(() => setL1(nextLock(l1)))}>{refText(1, 2, l1)}</button>
        <span>*</span>
        <button type="button" className="xl-refchip c2" onClick={() => reset(() => setL2(nextLock(l2)))}>{refText(2, 1, l2)}</button>
        <button type="button" className="btn pri" onClick={start} disabled={running}>{running ? "To'ldirilmoqda…" : "▶ Jadvalga tortish"}</button>
        <button type="button" className="btn" onClick={() => setHint((h) => !h)}>💡 Maslahat</button>
      </div>
      {hint && (
        <div className="xl-hint">
          A ustunidagi sonlar uchun <b>ustun</b> o&apos;zgarmasligi kerak (o&apos;ngga tortganda ham A qolsin) → <code className="md-ic">$A2</code>.
          1-qatordagi sonlar uchun <b>qator</b> o&apos;zgarmasligi kerak (pastga tortganda ham 1 qolsin) → <code className="md-ic">B$1</code>.
        </div>
      )}
      <div className="xl-window">
        <div className="xl-grid game" style={{ gridTemplateColumns: `34px repeat(${N + 1}, 1fr)` }}>
          <div className="xl-corner" />
          {Array.from({ length: N + 1 }, (_, i) => <div key={i} className="xl-ch">{colName(i + 1)}</div>)}
          {Array.from({ length: N + 1 }, (_, ri) => {
            const r = ri + 1;
            return (
              <Fragment key={r}>
                <div className="xl-rh">{r}</div>
                {Array.from({ length: N + 1 }, (_, ci) => {
                  const c = ci + 1;
                  if (r === 1 && c === 1) return <div key={c} className="xl-c hd">×</div>;
                  if (r === 1) return <div key={c} className="xl-c hd num ax">{c - 1}</div>;
                  if (c === 1) return <div key={c} className="xl-c hd num ax">{r - 1}</div>;
                  const k = `${c}-${r}`;
                  const v = evalAt.get(k);
                  const ok = v === (c - 1) * (r - 1);
                  const vis = shown.has(k);
                  return (
                    <div key={c} className={`xl-c num g${vis ? (ok ? " ok" : " no") : ""}${c === 2 && r === 2 && !vis ? " seed" : ""}`}>
                      {vis ? (v === null ? "#REF!" : v) : c === 2 && r === 2 ? "fx" : ""}
                    </div>
                  );
                })}
              </Fragment>
            );
          })}
        </div>
      </div>
      {done && (
        <div className={`xl-result ${win ? "win" : "lose"}`} role="status">
          {win ? (
            <>🎉 Ajoyib! {total}/{total} — <code className="md-ic">=$A2*B$1</code> aralash manzillar bilan butun jadval bitta formula bilan to&apos;ldi{tries > 1 ? ` (${tries}-urinishda)` : " — birinchi urinishdayoq!"}.</>
          ) : (
            <>❌ {correct}/{total} to&apos;g&apos;ri. Qizil kataklarda noto&apos;g&apos;ri kataklar ko&apos;paytirildi. Qaysi manzil siljimasligi kerakligini o&apos;ylang yoki «💡 Maslahat» ni oching.</>
          )}
        </div>
      )}
    </div>
  );
}
