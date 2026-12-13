"use client";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { addr, colToNum, display, Engine, ERR_UZ, isError, numToCol, same, type Scalar, type Sheet } from "@/lib/utils/xlFormula";

/* =====================================================================
   XlLab — jonli Excel: o'quvchi formulani o'zi yozadi, natija darhol hisoblanadi
   va topshiriq bo'yicha tekshiriladi. Katakni bosish — manzilni formulaga qo'shadi,
   tortib tanlash — diapazon (Excel'dagi kabi).
   ===================================================================== */

export type LabTask = {
  q: string;
  /** natija yoziladigan katak, masalan "G2" */
  target: string;
  /** to'g'ri yechim — kutilgan natija shu formuladan hisoblanadi */
  solution: string;
  hint: string;
  /** qo'shimcha talab: formulada shu funksiya bo'lishi kerak */
  mustUse?: string[];
  /** formulada aynan shu yozuv bo'lishi kerak, masalan "$G$2" */
  mustHave?: string[];
};
export type LabSpec = {
  id: string;
  title: string;
  cols: string[];
  rows: (string | number | null)[][];
  dateCols?: number[];
  extra?: Record<string, string | number>;
  tasks: LabTask[];
  /** ustun kengliklari (CSS grid), bo'lmasa avtomatik */
  widths?: string;
};

const RC = ["#2563eb", "#dc2626", "#7c3aed", "#059669", "#d97706", "#db2777"];
const parseAddr = (a: string) => { const m = /^([A-Z]+)(\d+)$/.exec(a.toUpperCase())!; return { c: colToNum(m[1]), r: +m[2] }; };

export default function XlLab({ spec }: { spec: LabSpec }) {
  const nCols = Math.max(spec.cols.length, ...Object.keys(spec.extra ?? {}).map((k) => parseAddr(k).c), ...spec.tasks.map((t) => parseAddr(t.target).c));
  const nRows = Math.max(spec.rows.length + 1, ...Object.keys(spec.extra ?? {}).map((k) => parseAddr(k).r), ...spec.tasks.map((t) => parseAddr(t.target).r));
  const storeKey = `xl-lab:${spec.id}`;
  const [ti, setTi] = useState(0);
  const [done, setDone] = useState<Record<number, string>>({});
  const [f, setF] = useState("=");
  const [res, setRes] = useState<{ v: Scalar; refs: { c1: number; r1: number; c2: number; r2: number }[]; why?: string; f: string } | null>(null);
  const [hint, setHint] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  const drag = useRef<{ c: number; r: number } | null>(null);
  const [sel, setSel] = useState<{ c1: number; r1: number; c2: number; r2: number } | null>(null);
  const task = spec.tasks[ti];
  const allDone = spec.tasks.every((_, i) => done[i]);

  useEffect(() => {
    try { const v = localStorage.getItem(storeKey); if (v) setDone(JSON.parse(v)); } catch {}
  }, [storeKey]);
  useEffect(() => {
    try { localStorage.setItem(storeKey, JSON.stringify(done)); } catch {}
  }, [done, storeKey]);

  const T = parseAddr(task.target);
  const baseRaw = (c: number, r: number) => {
    const k = addr(c, r);
    if (spec.extra && k in spec.extra) return spec.extra[k];
    if (r === 1) return spec.cols[c - 1] ?? null;
    return spec.rows[r - 2]?.[c - 1] ?? null;
  };
  const sheetWith = (formula: string | null): Sheet => ({
    maxRow: nRows,
    maxCol: nCols,
    raw: (c, r) => (formula !== null && c === T.c && r === T.r ? formula : baseRaw(c, r)),
  });
  const expected = useMemo(() => new Engine(sheetWith(task.solution)).cell(T.c, T.r), [ti]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = (src = f) => {
    let s = src.trim();
    if (!s.startsWith("=")) s = "=" + s;
    const e = new Engine(sheetWith(s));
    const r = e.formula(s);
    const v = e.cell(T.c, T.r);
    setRes({ v, refs: r.refs, why: r.error, f: s });
    if (!isError(v) && same(v, expected) && rulesOk(s)) setDone((d) => ({ ...d, [ti]: s }));
  };
  function rulesOk(s: string) {
    return (!task.mustUse || task.mustUse.every((fn) => new RegExp(`\\b${fn}\\s*\\(`, "i").test(s))) &&
      (!task.mustHave || task.mustHave.every((x) => s.toUpperCase().replace(/\s/g, "").includes(x.toUpperCase())));
  }

  const ok = !!res && !isError(res.v) && same(res.v, expected) && rulesOk(res.f);
  const missingFn = !!res && !isError(res.v) && same(res.v, expected) && !ok;

  const go = (i: number) => { setTi(i); setF(done[i] ?? "="); setRes(null); setHint(false); setTimeout(() => inp.current?.focus(), 0); };

  // katakni bosish — manzil formulaga qo'shiladi (formula maydonida kursor turgan joyga)
  const insert = (text: string) => {
    const el = inp.current;
    const a = el?.selectionStart ?? f.length, b = el?.selectionEnd ?? f.length;
    const nf = f.slice(0, a) + text + f.slice(b);
    setF(nf);
    requestAnimationFrame(() => { if (el) { el.focus(); el.selectionStart = el.selectionEnd = a + text.length; } });
  };
  const down = (c: number, r: number) => { drag.current = { c, r }; setSel({ c1: c, r1: r, c2: c, r2: r }); };
  const over = (c: number, r: number) => { if (drag.current) setSel({ c1: drag.current.c, r1: drag.current.r, c2: c, r2: r }); };
  const up = () => {
    if (!drag.current || !sel) return;
    const c1 = Math.min(sel.c1, sel.c2), c2 = Math.max(sel.c1, sel.c2), r1 = Math.min(sel.r1, sel.r2), r2 = Math.max(sel.r1, sel.r2);
    insert(c1 === c2 && r1 === r2 ? addr(c1, r1) : `${addr(c1, r1)}:${addr(c2, r2)}`);
    drag.current = null;
    setTimeout(() => setSel(null), 250);
  };
  useEffect(() => {
    const u = () => { if (drag.current) up(); };
    window.addEventListener("mouseup", u);
    return () => window.removeEventListener("mouseup", u);
  });

  const refOf = (c: number, r: number) => res?.refs.findIndex((x) => c >= x.c1 && c <= Math.max(x.c1, x.c2) && r >= x.r1 && r <= Math.max(x.r1, x.r2)) ?? -1;
  const inSel = (c: number, r: number) => !!sel && c >= Math.min(sel.c1, sel.c2) && c <= Math.max(sel.c1, sel.c2) && r >= Math.min(sel.r1, sel.r2) && r <= Math.max(sel.r1, sel.r2);
  const isDate = (c: number) => spec.dateCols?.includes(c);

  const fnNames = Array.from(new Set((task.solution.match(/[A-ZА-ЯЁ.]+(?=\()/gi) ?? []).map((x) => x.toUpperCase())));
  const errCode = res && isError(res.v) ? res.v.code : "";

  return (
    <div className="xl-livelab">
      <div className="xl-head">
        <span className="xl-badge xlv">🧮 Jonli Excel</span>
        <b>{spec.title}</b>
        <span style={{ flex: 1 }} />
        <span className="xl-score">{Object.keys(done).length}/{spec.tasks.length} ✓</span>
      </div>

      <div className="xl-tasks" role="tablist" aria-label="Topshiriqlar">
        {spec.tasks.map((t, i) => (
          <button type="button" key={i} role="tab" aria-selected={i === ti} className={`xl-tdot${i === ti ? " on" : ""}${done[i] ? " ok" : ""}`} onClick={() => go(i)} title={t.q}>
            {done[i] ? "✓" : i + 1}
          </button>
        ))}
      </div>

      <div className="xl-task">
        <div><b>{ti + 1}-topshiriq.</b> {task.q}</div>
        <small>Natija <b>{task.target}</b> katagiga yoziladi. Katakni bosib manzil qo&apos;shing, sichqoncha bilan tortib diapazon tanlang. <kbd>Enter</kbd> — hisoblash.</small>
      </div>

      <div className="xl-window">
        <div className="xl-bar xlv">
          <span className="xl-name">{task.target}</span>
          <span className="xl-fx">fx</span>
          <input
            ref={inp}
            className="xl-input"
            value={f}
            onChange={(e) => setF(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); run(); } }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`${task.target} katagi uchun formula`}
            placeholder="=SUM(…)"
          />
          <button type="button" className="xl-go" onClick={() => run()}>↵ Hisoblash</button>
        </div>
        <div className="xl-scroll">
          <div className="xl-grid xlv" style={{ gridTemplateColumns: `34px ${spec.widths ?? `repeat(${nCols}, minmax(84px, 1fr))`}` }} onMouseLeave={() => { if (!drag.current) setSel(null); }}>
            <div className="xl-corner" />
            {Array.from({ length: nCols }, (_, i) => (
              <button type="button" key={i} className={`xl-ch${T.c === i + 1 ? " on" : ""}`} onClick={() => insert(`${numToCol(i + 1)}2:${numToCol(i + 1)}${spec.rows.length + 1}`)} title="Ustunni (sarlavhasiz) formulaga qo'shish">
                {numToCol(i + 1)}
              </button>
            ))}
            {Array.from({ length: nRows }, (_, ri) => {
              const r = ri + 1;
              return (
                <Fragment key={r}>
                  <div className={`xl-rh${T.r === r ? " on" : ""}`}>{r}</div>
                  {Array.from({ length: nCols }, (_, ci) => {
                    const c = ci + 1;
                    const isT = c === T.c && r === T.r;
                    const raw = baseRaw(c, r);
                    const k = refOf(c, r);
                    let text: string;
                    if (isT) text = res ? display(res.v) : "";
                    else if (typeof raw === "string" && raw.startsWith("=")) text = display(new Engine(sheetWith(null)).cell(c, r), { date: isDate(c) });
                    else text = raw === null || raw === undefined ? "" : typeof raw === "number" ? display(raw, { date: isDate(c) && r > 1 }) : String(raw);
                    const num = typeof raw === "number" || (isT && res && typeof res.v === "number");
                    return (
                      <div
                        key={c}
                        className={`xl-c xlv${r === 1 ? " hd" : ""}${num ? " num" : ""}${isT ? " tgt" : ""}${isT && res ? (ok ? " good" : " no") : ""}${k >= 0 ? " ref" : ""}${inSel(c, r) ? " sel" : ""}`}
                        style={k >= 0 ? ({ "--rc": RC[k % RC.length] } as React.CSSProperties) : undefined}
                        onMouseDown={(e) => { if (!isT) { e.preventDefault(); down(c, r); } }}
                        onMouseEnter={() => over(c, r)}
                        title={addr(c, r)}
                      >
                        {text}
                      </div>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {res && (
        <div className={`xl-fb ${ok ? "good" : "no"}`} role="status">
          {ok && <>✅ To&apos;g&apos;ri! <b>{task.target}</b> = {display(res.v)}. {ti < spec.tasks.length - 1 && <button type="button" className="btn pri" onClick={() => go(ti + 1)}>Keyingi topshiriq →</button>}</>}
          {missingFn && (task.mustHave?.length
            ? <>Natija to&apos;g&apos;ri, lekin formulada <b>{task.mustHave.join(", ")}</b> bo&apos;lishi kerak — aks holda formulani pastga cho&apos;zganda xato chiqadi.</>
            : <>Natija to&apos;g&apos;ri, lekin bu topshiriqda <b>{(task.mustUse ?? []).join(", ")}</b> funksiyasidan foydalanish kerak.</>)}
          {!ok && !missingFn && errCode && (
            <>❌ <b>{errCode === "#SYNTAX" ? "Yozuvda xato" : errCode}</b> — {res.why || ERR_UZ[errCode] || "xato"}.</>
          )}
          {!ok && !missingFn && !errCode && <>Natija: <b>{display(res.v)}</b>, lekin boshqa qiymat kutilgan. Formulani tekshiring yoki maslahatni oching.</>}
        </div>
      )}

      <div className="xl-tools">
        {fnNames.map((fn) => (
          <button type="button" key={fn} className="xl-fnchip" onClick={() => insert(fn + "(")} title={`${fn}( ni qo'shish`}>{fn}(</button>
        ))}
        <span style={{ flex: 1 }} />
        <button type="button" className="btn" onClick={() => setHint((h) => !h)}>💡 Maslahat</button>
        <button type="button" className="btn" onClick={() => { setF(task.solution); run(task.solution); }}>👀 Yechim</button>
      </div>
      {hint && <div className="xl-hint">{task.hint}</div>}
      {allDone && <div className="xl-result win">🏆 Barcha {spec.tasks.length} ta topshiriq bajarildi! Endi xuddi shu formulalarni haqiqiy Excel&apos;da sinab ko&apos;ring.</div>}
      <p className="xl-note">Bu yerda <code className="md-ic">;</code> ham, <code className="md-ic">,</code> ham ishlaydi; funksiya nomlarini inglizcha (SUM) yoki ruscha (СУММ) yozish mumkin.</p>
    </div>
  );
}
