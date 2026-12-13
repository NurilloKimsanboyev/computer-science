"use client";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { display, Engine, fmtDate, todaySerial, dateToSerial, type Scalar } from "@/lib/utils/xlFormula";
import { SALES } from "@/lib/content/lessons/excelLabs";
import { SelectField } from "@/components/ui/select-field";

/* =====================================================================
   Excel kursi darslari uchun animatsion va interaktiv vidjetlar
   ===================================================================== */

const money = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/ /g, " ");

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return r;
}

function Head({ badge, kind, title, children }: { badge: string; kind: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="xl-head">
      <span className={`xl-badge ${kind}`}>{badge}</span>
      <b>{title}</b>
      <span style={{ flex: 1 }} />
      {children}
    </div>
  );
}

/* ───────────────────────── 1. To'g'ri jadval: xatolarni toping ───────────────────────── */

type Bug = { id: string; cells: string[]; title: string; why: string };
const BUGS: Bug[] = [
  { id: "merge", cells: ["A1"], title: "Birlashtirilgan sarlavha", why: "1-qatorda «Mart savdosi» degan birlashtirilgan (merge) katak turibdi. Sarlavhalar 1-qatorda bo'lishi kerak — aks holda filtr, saralash va Pivot ishlamaydi. Nomni varaq nomiga yozing." },
  { id: "text", cells: ["D4"], title: "Summa matn qilib yozilgan", why: "«1 500 000 so'm» — bu matn. SUM uni qo'shmaydi, shuning uchun jami summa kam chiqadi. Faqat son yozing (1500000), «so'm» ni katak formati bilan qo'ying." },
  { id: "empty", cells: ["A5", "B5", "C5", "D5"], title: "Bo'sh qator", why: "Jadval o'rtasidagi bo'sh qator uni ikkiga bo'lib qo'yadi: Ctrl + T, filtr va saralash faqat bo'sh qatorgacha bo'lgan qismni oladi." },
  { id: "date", cells: ["A6"], title: "Sana matn ko'rinishida", why: "«15-mart» — Excel buni sana deb tanimaydi (katak chapga tekislangan). Sanani 15.03.2026 ko'rinishida kiriting — shunda oy bo'yicha hisoblash mumkin." },
  { id: "city", cells: ["B7"], title: "Bir xil narsa turlicha yozilgan", why: "«toshkent» va «Toshkent» shart funksiyalarida bir xil hisoblanadi, lekin «Tashkent» — boshqa qiymat. Filial nomlari ochiladigan ro'yxat (Data Validation) bilan kiritilsin." },
  { id: "two", cells: ["C8"], title: "Bitta katakda ikki ma'lumot", why: "«Noutbuk, 2 dona» — mahsulot va soni bitta katakda. Ularni alohida ustunlarga ajrating: Mahsulot | Soni." },
  { id: "total", cells: ["A9", "B9", "C9", "D9"], title: "Jadval ichidagi «Jami» qatori", why: "Oraliq «Jami» qatori ma'lumotlar orasida turibdi. Pivot va SUMIF uni ham oddiy yozuv deb qo'shib yuboradi. Jamilarni jadval tagida yoki alohida hisobotda hisoblang." },
];
const MESSY: Record<string, string> = {
  A1: "Mart savdosi (Toshkent va viloyatlar)",
  A2: "Sana", B2: "Filial", C2: "Mahsulot", D2: "Summa",
  A3: "02.03.2026", B3: "Toshkent", C3: "Telefon", D3: "7500000",
  A4: "05.03.2026", B4: "Toshkent", C4: "Noutbuk", D4: "1 500 000 so'm",
  A6: "15-mart", B6: "Samarqand", C6: "Telefon", D6: "12500000",
  A7: "19.03.2026", B7: "Tashkent", C7: "Planshet", D7: "8000000",
  A8: "22.03.2026", B8: "Buxoro", C8: "Noutbuk, 2 dona", D8: "17600000",
  A9: "Jami", D9: "45600000",
  A10: "28.03.2026", B10: "toshkent", C10: "Telefon", D10: "5200000",
};
const CLEAN = [
  ["Sana", "Filial", "Mahsulot", "Soni", "Summa"],
  ["02.03.2026", "Toshkent", "Telefon", "3", "7 500 000"],
  ["05.03.2026", "Toshkent", "Noutbuk", "1", "1 500 000"],
  ["15.03.2026", "Samarqand", "Telefon", "5", "12 500 000"],
  ["19.03.2026", "Toshkent", "Planshet", "2", "8 000 000"],
  ["22.03.2026", "Buxoro", "Noutbuk", "2", "17 600 000"],
  ["28.03.2026", "Toshkent", "Telefon", "2", "5 200 000"],
];

export function TableFixGame() {
  const [found, setFound] = useState<string[]>([]);
  const [last, setLast] = useState<Bug | null>(null);
  const [miss, setMiss] = useState<string | null>(null);
  const [clean, setClean] = useState(false);
  const all = found.length === BUGS.length;
  const bugOf = (cell: string) => BUGS.find((b) => b.cells.includes(cell));

  const click = (cell: string) => {
    const b = bugOf(cell);
    if (!b) { setMiss(cell); setTimeout(() => setMiss(null), 600); return; }
    setLast(b);
    if (!found.includes(b.id)) setFound((f) => [...f, b.id]);
  };
  // "Jami" qatorini ham, matnni ham hisobga olib — SUM nima beradi
  const messySum = [7500000, 12500000, 8000000, 17600000, 45600000, 5200000].reduce((a, b) => a + b, 0);
  const cleanSum = 7500000 + 1500000 + 12500000 + 8000000 + 17600000 + 5200000;

  return (
    <div className="xl-game">
      <Head badge="🔎 Xatoni toping" kind="game" title="Bu jadvalda 7 ta xato bor — ularni bosib toping">
        <span className="xl-score">{found.length}/{BUGS.length}</span>
      </Head>
      {!clean ? (
        <>
          <div className="xl-window">
            <div className="xl-grid fix" style={{ gridTemplateColumns: "34px 1.1fr 1fr 1.3fr 1.2fr" }}>
              <div className="xl-corner" />
              {"ABCD".split("").map((c) => <div key={c} className="xl-ch">{c}</div>)}
              {Array.from({ length: 10 }, (_, ri) => {
                const r = ri + 1;
                return (
                  <Fragment key={r}>
                    <div className="xl-rh">{r}</div>
                    {r === 1 ? (
                      <button type="button" className={`xl-c fix merged${found.includes("merge") ? " found" : ""}`} style={{ gridColumn: "span 4" }} onClick={() => click("A1")}>{MESSY.A1}</button>
                    ) : (
                      "ABCD".split("").map((c) => {
                        const id = c + r;
                        const b = bugOf(id);
                        const v = MESSY[id] ?? "";
                        const isNum = /^\d+$/.test(v);
                        return (
                          <button type="button" key={id} className={`xl-c fix${r === 2 ? " hd" : ""}${isNum ? " num" : ""}${b && found.includes(b.id) ? " found" : ""}${miss === id ? " miss" : ""}${r === 9 ? " total" : ""}`} onClick={() => click(id)} aria-label={id}>
                            {isNum ? money(+v) : v}
                          </button>
                        );
                      })
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>
          <div className="xl-explain" aria-live="polite">
            {last ? <><b>✅ {last.title}.</b> {last.why}</> : <span>Shubhali katakni bosing. Topilgan xatolar yashil ramka bilan belgilanadi.</span>}
          </div>
          <div className="xl-sumcmp">
            <span>Bu jadvalda <code className="md-ic">=SUM(D3:D10)</code> = <b className="bad">{money(messySum)}</b></span>
            <small>«Jami» qatori ikki marta qo&apos;shildi, matn ko&apos;rinishidagi 1 500 000 esa umuman qo&apos;shilmadi.</small>
          </div>
        </>
      ) : (
        <>
          <div className="xl-window">
            <div className="xl-grid fix" style={{ gridTemplateColumns: "34px 1fr 1fr 1fr .6fr 1.1fr" }}>
              <div className="xl-corner" />
              {"ABCDE".split("").map((c) => <div key={c} className="xl-ch">{c}</div>)}
              {CLEAN.map((row, ri) => (
                <Fragment key={ri}>
                  <div className="xl-rh">{ri + 1}</div>
                  {row.map((v, ci) => <div key={ci} className={`xl-c clean${ri === 0 ? " hd tbl-h" : ri % 2 ? " band" : ""}${ci >= 3 && ri ? " num" : ""}`} style={{ animationDelay: `${ri * 60 + ci * 25}ms` }}>{v}{ri === 0 && <i className="xl-filter">▾</i>}</div>)}
                </Fragment>
              ))}
            </div>
          </div>
          <div className="xl-sumcmp good">
            <span>Toza jadvalda <code className="md-ic">=SUM(E2:E7)</code> = <b>{money(cleanSum)}</b> ✅</span>
            <small>Ctrl + T bilan «aqlli jadval»ga aylantirildi: chiziqli ranglar, sarlavhada filtr tugmalari, har ustun — bitta turdagi ma&apos;lumot.</small>
          </div>
        </>
      )}
      <div className="xl-ctrl">
        <button type="button" className={`btn${all || clean ? " pri" : ""}`} onClick={() => setClean((c) => !c)}>{clean ? "↩ Xato jadvalga qaytish" : all ? "✨ Tuzatilgan holatni ko'rish" : "✨ Tuzatilganini ko'rish (spoiler)"}</button>
        {!clean && <button type="button" className="btn" onClick={() => { setFound([]); setLast(null); }}>↺ Qaytadan</button>}
        {all && !clean && <span className="xl-done">🎉 Hammasini topdingiz!</span>}
      </div>
    </div>
  );
}

/* ───────────────────────── 1b. Ctrl + T aqlli jadval ───────────────────────── */

export function SmartTableDemo() {
  const [smart, setSmart] = useState(false);
  const [rows, setRows] = useState([["Telefon", 2500000, 3], ["Noutbuk", 9000000, 1], ["Planshet", 4000000, 2]] as [string, number, number][]);
  const [flash, setFlash] = useState(-1);
  const extra: [string, number, number][] = [["Monitor", 2200000, 2], ["Quloqchin", 350000, 6], ["Sichqoncha", 150000, 4]];
  const add = () => {
    if (rows.length >= 6) return;
    setRows((r) => [...r, extra[r.length - 3]]);
    setFlash(rows.length);
    setTimeout(() => setFlash(-1), 1400);
  };
  return (
    <div className="xl-demo">
      <Head badge="⌨️ Ctrl + T" kind="lab" title="Oddiy diapazon va «aqlli jadval» farqi" />
      <div className="xl-window">
        <div className={`xl-grid smart${smart ? " on" : ""}`} style={{ gridTemplateColumns: "34px 1.3fr 1fr .7fr 1.2fr" }}>
          <div className="xl-corner" />
          {"ABCD".split("").map((c) => <div key={c} className="xl-ch">{c}</div>)}
          <div className="xl-rh">1</div>
          {["Mahsulot", "Narx", "Soni", "Summa"].map((h) => <div key={h} className="xl-c hd tbl-h">{h}{smart && <i className="xl-filter">▾</i>}</div>)}
          {rows.map((r, i) => (
            <Fragment key={i}>
              <div className="xl-rh">{i + 2}</div>
              <div className={`xl-c${smart && i % 2 ? " band" : ""}${flash === i ? " newrow" : ""}`}>{r[0]}</div>
              <div className={`xl-c num${smart && i % 2 ? " band" : ""}${flash === i ? " newrow" : ""}`}>{money(r[1])}</div>
              <div className={`xl-c num${smart && i % 2 ? " band" : ""}${flash === i ? " newrow" : ""}`}>{r[2]}</div>
              <div className={`xl-c num${smart && i % 2 ? " band" : ""}${flash === i ? " newrow auto" : ""}${!smart && i >= 3 ? " empty" : ""}`} title={smart ? "=[@Narx]*[@Soni]" : i < 3 ? `=B${i + 2}*C${i + 2}` : "formula yo'q"}>
                {smart || i < 3 ? money(r[1] * r[2]) : "—"}
              </div>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="xl-cap">
        {smart
          ? "Aqlli jadval: yangi qator qo'shilsa, Summa formulasi (=[@Narx]*[@Soni]) o'zi davom etadi, ranglar va filtr ham avtomatik."
          : rows.length > 3
            ? "Oddiy diapazonda yangi qatorga formula o'zi qo'shilmadi — «—» kataklarni qo'lda to'ldirish kerak. Ctrl + T ni bosib ko'ring."
            : "Hozir bu oddiy diapazon. «+ Qator qo'shish» ni bosing, keyin Ctrl + T bilan farqini ko'ring."}
      </div>
      <div className="xl-ctrl">
        <button type="button" className={`btn${smart ? "" : " pri"}`} onClick={() => setSmart((s) => !s)}><kbd className="xl-kbd">Ctrl</kbd>+<kbd className="xl-kbd">T</kbd> {smart ? "o'chirish" : "bosish"}</button>
        <button type="button" className="btn" onClick={add} disabled={rows.length >= 6}>+ Qator qo&apos;shish</button>
        <button type="button" className="btn" onClick={() => setRows((r) => r.slice(0, 3))}>↺</button>
      </div>
    </div>
  );
}

/* ───────────────────────── 2. Mantiqiy: IF daraxti ───────────────────────── */

export function IfTree() {
  const [ball, setBall] = useState(78);
  const steps = [
    { cond: "B2>=86", ok: ball >= 86, res: "5" },
    { cond: "B2>=71", ok: ball >= 71, res: "4" },
    { cond: "B2>=56", ok: ball >= 56, res: "3" },
  ];
  const hit = steps.findIndex((s) => s.ok);
  const result = hit >= 0 ? steps[hit].res : "2";
  const [sales, setSales] = useState(62);
  const [days, setDays] = useState(23);
  const a = sales > 50, b = days > 22;
  return (
    <div className="xl-demo">
      <Head badge="🌳 Qaror daraxti" kind="lab" title="Ichma-ich IF qanday «o'ylaydi»" />
      <div className="xl-formula-line"><code>=IF(B2&gt;=86; 5; IF(B2&gt;=71; 4; IF(B2&gt;=56; 3; 2)))</code></div>
      <label className="xl-slider">
        <span>B2 (ball): <b>{ball}</b></span>
        <input type="range" min={0} max={100} value={ball} onChange={(e) => setBall(+e.target.value)} aria-label="Ball" />
      </label>
      <div className="xl-tree" aria-live="polite">
        {steps.map((s, i) => {
          const state = hit === -1 || i <= hit ? (i === hit ? "yes" : "no") : "skip";
          return (
            <div key={i} className={`xl-node ${state}`}>
              <div className="xl-q">{i + 1}. <code>{s.cond.replace("B2", String(ball))}</code> ?</div>
              <div className="xl-branch">
                <span className={`xl-yes${state === "yes" ? " on" : ""}`}>✓ Ha → <b>{s.res}</b></span>
                <span className={`xl-no${state === "no" ? " on" : ""}`}>✗ Yo&apos;q → {i < 2 ? "keyingi IF ⤵" : <b>2</b>}</span>
              </div>
            </div>
          );
        })}
        <div className="xl-final">Natija: <b key={result} className="xl-pop">{result}</b> <small>{hit === -1 ? "— hech bir shart bajarilmadi, oxirgi qiymat olindi" : `— ${hit + 1}-shartda to'xtadi, keyingilari tekshirilmadi`}</small></div>
      </div>
      <div className="xl-andor">
        <div className="xl-andor-in">
          <label>Sotuv: <b>{sales} mln</b><input type="range" min={20} max={90} value={sales} onChange={(e) => setSales(+e.target.value)} /></label>
          <label>Kelgan kun: <b>{days}</b><input type="range" min={10} max={26} value={days} onChange={(e) => setDays(+e.target.value)} /></label>
        </div>
        <div className="xl-lamps">
          <div className={`xl-lamp ${a ? "on" : ""}`}>sotuv &gt; 50 mln<br /><b>{a ? "TRUE" : "FALSE"}</b></div>
          <div className={`xl-lamp ${b ? "on" : ""}`}>kun &gt; 22<br /><b>{b ? "TRUE" : "FALSE"}</b></div>
          <div className={`xl-lamp big ${a && b ? "on" : ""}`}>AND(…)<br /><b>{a && b ? "TRUE → bonus" : "FALSE → 0"}</b><small>ikkalasi ham rost bo&apos;lsa</small></div>
          <div className={`xl-lamp big ${a || b ? "on" : ""}`}>OR(…)<br /><b>{a || b ? "TRUE" : "FALSE"}</b><small>kamida bittasi rost bo&apos;lsa</small></div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 3. SUMIFS: shart bo'yicha filtr animatsiyasi ───────────────────────── */

export function SumifsAnim() {
  const reduce = useReduced();
  const [fil, setFil] = useState("Toshkent");
  const [mah, setMah] = useState("Telefon");
  const [k, setK] = useState(-1);
  const [run, setRun] = useState(false);
  const rows = SALES.map((r) => ({ d: r[0] as number, f: r[1] as string, m: r[2] as string, s: r[5] as number }));
  const match = (r: (typeof rows)[0]) => (fil === "(hammasi)" || r.f === fil) && (mah === "(hammasi)" || r.m === mah);
  const upto = k < 0 ? -1 : k;
  const sum = rows.slice(0, upto + 1).filter(match).reduce((a, r) => a + r.s, 0);
  const cnt = rows.slice(0, upto + 1).filter(match).length;
  const finished = k >= rows.length - 1;

  useEffect(() => {
    if (!run) return;
    if (k >= rows.length - 1) { setRun(false); return; }
    const t = setTimeout(() => setK((x) => x + 1), reduce ? 0 : 380);
    return () => clearTimeout(t);
  }, [run, k, rows.length, reduce]);
  useEffect(() => { setK(-1); setRun(false); }, [fil, mah]);

  const crit: string[] = [];
  if (fil !== "(hammasi)") crit.push(`B2:B13; "${fil}"`);
  if (mah !== "(hammasi)") crit.push(`C2:C13; "${mah}"`);
  const formula = crit.length ? `=SUMIFS(F2:F13; ${crit.join("; ")})` : "=SUM(F2:F13)";
  const countF = crit.length ? `=COUNTIFS(${crit.join("; ")})` : "=COUNTA(F2:F13)";

  return (
    <div className="xl-demo">
      <Head badge="🎬 Animatsiya" kind="" title="SUMIFS qatorlarni qanday tanlaydi" />
      <div className="xl-crit">
        <label>Filial: <SelectField value={fil} onChange={(e) => setFil(e.target.value)}>{["(hammasi)", "Toshkent", "Samarqand", "Buxoro"].map((x) => <option key={x}>{x}</option>)}</SelectField></label>
        <label>Mahsulot: <SelectField value={mah} onChange={(e) => setMah(e.target.value)}>{["(hammasi)", "Telefon", "Noutbuk", "Planshet"].map((x) => <option key={x}>{x}</option>)}</SelectField></label>
        <button type="button" className="btn pri" onClick={() => { setK(-1); setTimeout(() => setRun(true), 30); }} disabled={run}>▶ Hisoblashni ko&apos;rsatish</button>
      </div>
      <div className="xl-formula-line"><code>{formula}</code></div>
      <div className="xl-window">
        <div className="xl-grid sumifs" style={{ gridTemplateColumns: "34px 1fr 1fr 1fr 1.2fr 70px" }}>
          <div className="xl-corner" />
          {["A Sana", "B Filial", "C Mahsulot", "F Summa", ""].map((c) => <div key={c} className="xl-ch">{c}</div>)}
          {rows.map((r, i) => {
            const seen = i <= upto;
            const ok = match(r);
            const cur = i === k;
            const okF = fil === "(hammasi)" || r.f === fil;
            const okM = mah === "(hammasi)" || r.m === mah;
            return (
              <Fragment key={i}>
                <div className={`xl-rh${cur ? " on" : ""}`}>{i + 2}</div>
                <div className={`xl-c${seen ? (ok ? " pass" : " fail") : ""}${cur ? " scan" : ""}`}>{fmtDate(r.d)}</div>
                <div className={`xl-c${seen ? (ok ? " pass" : " fail") : ""}${cur ? " scan" : ""}${seen && fil !== "(hammasi)" ? (okF ? " ck" : " cx") : ""}`}>{r.f}</div>
                <div className={`xl-c${seen ? (ok ? " pass" : " fail") : ""}${cur ? " scan" : ""}${seen && mah !== "(hammasi)" ? (okM ? " ck" : " cx") : ""}`}>{r.m}</div>
                <div className={`xl-c num${seen ? (ok ? " pass take" : " fail") : ""}${cur ? " scan" : ""}`}>{money(r.s)}</div>
                <div className={`xl-c mark${cur && ok ? " fly" : ""}`}>{seen ? (ok ? "＋" : "—") : ""}</div>
              </Fragment>
            );
          })}
        </div>
      </div>
      <div className="xl-counters">
        <div className="xl-counter"><small>SUMIFS — yig&apos;indi</small><b key={sum} className="xl-pop">{money(sum)}</b></div>
        <div className="xl-counter"><small>COUNTIFS — nechta</small><b key={"c" + cnt} className="xl-pop">{cnt}</b><code>{countF}</code></div>
        <div className="xl-counter"><small>AVERAGEIFS — o&apos;rtacha</small><b>{cnt ? money(sum / cnt) : "—"}</b></div>
      </div>
      <div className="xl-cap">{k < 0 ? "Shartlarni tanlang va ▶ ni bosing: Excel har bir qatorni yuqoridan pastga tekshiradi." : finished ? `Tayyor: ${cnt} ta qator hamma shartga mos keldi. Faqat ularning Summa'si qo'shildi.` : `${k + 2}-qator: ${match(rows[k]) ? "barcha shartlar bajarildi → summa qo'shiladi ✅" : "shartlardan biri bajarilmadi → o'tkazib yuboriladi"}`}</div>
    </div>
  );
}

/* ───────────────────────── 4. Qidiruv animatsiyasi ───────────────────────── */

const PRODUCTS = [["P-101", "Telefon", "Gadjet", 2500000], ["P-102", "Noutbuk", "Kompyuter", 9000000], ["P-103", "Planshet", "Gadjet", 4000000], ["P-104", "Monitor", "Kompyuter", 2200000], ["P-105", "Quloqchin", "Aksessuar", 350000]] as const;

export function LookupAnim() {
  const reduce = useReduced();
  const [mode, setMode] = useState<"v" | "x" | "im">("v");
  const [key, setKey] = useState("P-103");
  const [space, setSpace] = useState(false);
  const [col, setCol] = useState(4);
  const [ph, setPh] = useState<{ row: number; col: number; done: boolean; found: boolean }>({ row: -1, col: 1, done: false, found: false });
  const [run, setRun] = useState(false);
  const q = key + (space ? " " : "");
  const target = PRODUCTS.findIndex((p) => p[0] === q);
  const lookCol = mode === "v" ? 1 : mode === "x" ? 1 : 2; // INDEX+MATCH misolida nom bo'yicha qidiramiz
  const qIM = "Monitor";
  const targetIM = PRODUCTS.findIndex((p) => p[1] === qIM);

  useEffect(() => {
    if (!run) return;
    const tgt = mode === "im" ? targetIM : target;
    const t = setTimeout(() => {
      setPh((p) => {
        if (!p.found) {
          const next = p.row + 1;
          if (next > PRODUCTS.length - 1) { setRun(false); return { ...p, done: true, row: PRODUCTS.length - 1 }; }
          if (next === tgt) return { row: next, col: lookCol, done: false, found: true };
          return { row: next, col: lookCol, done: false, found: false };
        }
        const retCol = mode === "v" ? col : mode === "x" ? 4 : 1;
        if (mode === "v" && p.col < retCol) return { ...p, col: p.col + 1 };
        setRun(false);
        return { ...p, col: retCol, done: true };
      });
    }, reduce ? 0 : 450);
    return () => clearTimeout(t);
  }, [run, ph, mode, target, targetIM, col, lookCol, reduce]);

  const start = () => { setPh({ row: -1, col: lookCol, done: false, found: false }); setRun(true); };
  useEffect(() => { setPh({ row: -1, col: 1, done: false, found: false }); setRun(false); }, [mode, key, space, col]);

  const formula = mode === "v" ? `=VLOOKUP("${q}"; A2:D6; ${col}; FALSE)` : mode === "x" ? `=XLOOKUP("${q}"; A2:A6; D2:D6; "Topilmadi")` : `=INDEX(A2:A6; MATCH("${qIM}"; B2:B6; 0))`;
  const tgt = mode === "im" ? targetIM : target;
  let result = "";
  if (ph.done) {
    if (tgt < 0) result = mode === "x" ? "Topilmadi" : "#N/A";
    else if (mode === "v") result = col > 4 ? "#REF!" : String(PRODUCTS[tgt][col - 1]);
    else if (mode === "x") result = String(PRODUCTS[tgt][3]);
    else result = String(PRODUCTS[tgt][0]);
  }
  const resNum = /^\d+$/.test(result) ? money(+result) : result;

  return (
    <div className="xl-demo">
      <Head badge="🎬 Animatsiya" kind="" title="Qidiruv funksiyasi jadvalda qanday «yuradi»">
        <div className="arc-seg" role="tablist">
          <button type="button" className={mode === "v" ? "on" : ""} onClick={() => setMode("v")}>VLOOKUP</button>
          <button type="button" className={mode === "x" ? "on" : ""} onClick={() => setMode("x")}>XLOOKUP</button>
          <button type="button" className={mode === "im" ? "on" : ""} onClick={() => setMode("im")}>INDEX+MATCH</button>
        </div>
      </Head>
      <div className="xl-crit">
        {mode !== "im" && (
          <label>Qidiriladigan kod: <SelectField value={key} onChange={(e) => setKey(e.target.value)}>{["P-101", "P-102", "P-103", "P-104", "P-105", "P-999"].map((x) => <option key={x}>{x}</option>)}</SelectField></label>
        )}
        {mode === "v" && <label>Ustun raqami: <SelectField value={col} onChange={(e) => setCol(+e.target.value)}>{[2, 3, 4, 5].map((x) => <option key={x}>{x}</option>)}</SelectField></label>}
        {mode !== "im" && <label className="xl-check"><input type="checkbox" checked={space} onChange={(e) => setSpace(e.target.checked)} /> Kod oxirida bo&apos;sh joy bor</label>}
        <button type="button" className="btn pri" onClick={start} disabled={run}>▶ Qidirish</button>
      </div>
      <div className="xl-formula-line"><code>{formula}</code></div>
      <div className="xl-window">
        <div className="xl-grid lookup" style={{ gridTemplateColumns: "34px .9fr 1.1fr 1fr 1fr" }}>
          <div className="xl-corner" />
          {["A Kod", "B Mahsulot", "C Toifa", "D Narx"].map((c, i) => (
            <div key={c} className={`xl-ch${mode === "v" && ph.found && i + 1 <= ph.col ? " count" : ""}`}>{c}{mode === "v" && <small className="xl-colno">{i + 1}</small>}</div>
          ))}
          {PRODUCTS.map((p, i) => (
            <Fragment key={i}>
              <div className="xl-rh">{i + 2}</div>
              {p.map((v, j) => {
                const c = j + 1;
                const scanning = !ph.done && i === ph.row && c === (mode === "im" ? 2 : 1) && !ph.found;
                const passed = i < ph.row && c === (mode === "im" ? 2 : 1) || (ph.done && tgt < 0 && c === (mode === "im" ? 2 : 1));
                const hitKey = ph.found && i === ph.row && c === (mode === "im" ? 2 : 1);
                const onRow = ph.found && i === ph.row;
                const isRes = ph.done && tgt >= 0 && i === tgt && c === (mode === "v" ? col : mode === "x" ? 4 : 1);
                const walking = mode === "v" && ph.found && i === ph.row && c <= ph.col && c > 1;
                const retColumn = mode === "x" && c === 4 || mode === "im" && c === 1;
                return (
                  <div key={j} className={`xl-c${typeof v === "number" ? " num" : ""}${scanning ? " scan" : ""}${passed ? " fail" : ""}${hitKey ? " hit" : ""}${onRow ? " onrow" : ""}${walking ? " walk" : ""}${isRes ? " res" : ""}${retColumn ? " retcol" : ""}${(mode !== "im" ? c === 1 : c === 2) ? " lookcol" : ""}`}>
                    {typeof v === "number" ? money(v) : v}
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <div className="xl-counters">
        <div className={`xl-counter wide${result.startsWith("#") ? " err" : ""}`}><small>Natija</small><b key={result} className="xl-pop">{result ? resNum : "…"}</b></div>
      </div>
      <div className="xl-cap">
        {!run && !ph.done && (mode === "v" ? "VLOOKUP faqat ENG CHAP ustunda (A) qidiradi, keyin o'ngga ustun raqamicha sanaydi." : mode === "x" ? "XLOOKUP qidiruv ustuni va natija ustunini alohida oladi — sanash shart emas." : "Kodni nomdan topish kerak — kod chapda. VLOOKUP chapga qaray olmaydi, INDEX + MATCH esa qila oladi.")}
        {run && !ph.found && `${ph.row + 2}-qator: «${mode === "im" ? PRODUCTS[Math.max(0, ph.row)][1] : PRODUCTS[Math.max(0, ph.row)][0]}» = «${mode === "im" ? qIM : q}» ? Yo'q — pastga…`}
        {run && ph.found && mode === "v" && `Topildi! Endi o'ngga ${col}-ustungacha sanaymiz: ${ph.col}…`}
        {ph.done && tgt < 0 && (space ? "❌ Topilmadi: «P-103 » oxirida bo'sh joy bor — Excel uchun bu boshqa matn. Yechim: =VLOOKUP(TRIM(A2); …)." : mode === "x" ? "Kod jadvalda yo'q — XLOOKUP 4-argumentdagi «Topilmadi» ni qaytardi." : "❌ #N/A — kod jadvalda yo'q. IFERROR(…; \"Topilmadi\") bilan o'rash mumkin.")}
        {ph.done && tgt >= 0 && (mode === "v" && col > 4 ? "❌ #REF! — jadval (A:D) faqat 4 ustundan iborat, 5-ustun yo'q." : mode === "im" ? `MATCH «Monitor» ni ${targetIM + 1}-o'rinda topdi → INDEX A ustunidagi ${targetIM + 1}-qiymatni qaytardi (chapga qidiruv!).` : `✅ ${tgt + 2}-qatordagi qiymat qaytarildi.`)}
      </div>
    </div>
  );
}

/* ───────────────────────── 5. Matn va sana o'yingohi ───────────────────────── */

export function TextDatePlay() {
  const [s, setS] = useState("  valiyev   ali karimovich ");
  const [bd, setBd] = useState("2000-05-14");
  const sheet = useMemo(() => {
    const [y, m, d] = bd.split("-").map(Number);
    const serial = y && m && d ? dateToSerial(y, m, d) : todaySerial();
    return { maxRow: 2, maxCol: 2, raw: (c: number, r: number) => (c === 1 && r === 1 ? s : c === 2 && r === 1 ? serial : null) };
  }, [s, bd]);
  const ev = (f: string): string => display(new Engine(sheet).formula(f).value as Scalar);
  const rows: [string, string, string][] = [
    ["=TRIM(A1)", "СЖПРОБЕЛЫ", "ortiqcha bo'sh joylar olib tashlandi"],
    ["=PROPER(TRIM(A1))", "ПРОПНАЧ", "har so'z bosh harf bilan"],
    ["=UPPER(A1)", "ПРОПИСН", "hammasi katta harf"],
    ["=LEN(A1)", "ДЛСТР", "belgilar soni (bo'sh joylar bilan)"],
    ["=LEN(TRIM(A1))", "ДЛСТР", "tozalangandan keyin"],
    ["=LEFT(TRIM(A1);FIND(\" \";TRIM(A1))-1)", "ЛЕВСИМВ + НАЙТИ", "faqat familiya"],
  ];
  const drows: [string, string][] = [
    ["=DATEDIF(B1;TODAY();\"Y\")", "to'liq yosh (yil)"],
    ["=DATEDIF(B1;TODAY();\"YM\")", "+ qo'shimcha oylar"],
    ["=TODAY()-B1", "yashagan kunlar"],
    ["=TEXT(B1;\"dd.mm.yyyy\")", "sana matn ko'rinishida"],
    ["=TEXT(B1;\"mmmm yyyy\")", "inglizcha Excel'da oy nomi"],
    ["=TEXT(B1;\"ММММ ГГГГ\")", "ruscha Excel'da (format kodi kirillcha!)"],
    ["=WEEKDAY(B1;2)", "hafta kuni (1 = dushanba)"],
  ];
  return (
    <div className="xl-demo">
      <Head badge="🧪 O'yingoh" kind="lab" title="Matn va sana funksiyalari — o'zgartiring va natijani ko'ring" />
      <div className="xl-play">
        <div className="xl-play-col">
          <label className="xl-inp"><span>A1 (matn)</span><input value={s} onChange={(e) => setS(e.target.value)} spellCheck={false} /></label>
          <div className="xl-showspace" aria-hidden>{s.split("").map((ch, i) => <i key={i} className={ch === " " ? "sp" : ""}>{ch === " " ? "·" : ch}</i>)}</div>
          <table className="xl-ftable">
            <tbody>
              {rows.map(([f, ru, d]) => (
                <tr key={f}>
                  <td><code>{f}</code><small>{ru} — {d}</small></td>
                  <td className="xl-out" key={ev(f)}>«{ev(f)}»</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="xl-play-col">
          <label className="xl-inp"><span>B1 (tug&apos;ilgan sana)</span><input type="date" value={bd} onChange={(e) => setBd(e.target.value)} /></label>
          <table className="xl-ftable">
            <tbody>
              {drows.map(([f, d]) => (
                <tr key={f}>
                  <td><code>{f}</code><small>{d}</small></td>
                  <td className="xl-out" key={ev(f)}>{ev(f)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="xl-note">Excel sanani son sifatida saqlaydi: {bd ? <><b>{fmtDate(Number(new Engine(sheet).cell(2, 1)))}</b> = <b>{String(new Engine(sheet).cell(2, 1))}</b>-kun (1900-yildan beri)</> : null}. Shuning uchun ikki sanani ayirish mumkin.</p>
        </div>
      </div>
      <FlashFill />
    </div>
  );
}

function FlashFill() {
  const src = ["Valiyev Ali Karimovich", "Karimova Dilnoza Rustamovna", "Toshev Sardor Bahodirovich", "Aliyeva Madina Olimovna"];
  const [k, setK] = useState(0);
  const reduce = useReduced();
  useEffect(() => {
    if (k === 0 || k >= src.length) return;
    const t = setTimeout(() => setK((x) => x + 1), reduce ? 0 : 260);
    return () => clearTimeout(t);
  }, [k, reduce, src.length]);
  return (
    <div className="xl-flash">
      <div className="xl-flash-h"><b>⚡ Flash Fill (Ctrl + E)</b><small>Bitta namuna yozing — Excel qolganini o&apos;zi tushunadi</small></div>
      <div className="xl-flash-grid">
        <div className="xl-c hd">F.I.Sh.</div><div className="xl-c hd">Ism</div>
        {src.map((s, i) => (
          <Fragment key={s}>
            <div className="xl-c">{s}</div>
            <div className={`xl-c${i === 0 ? " sample" : i < k ? " filled" : " ghost"}`}>{i === 0 || i < k ? s.split(" ")[1] : ""}</div>
          </Fragment>
        ))}
      </div>
      <button type="button" className="btn pri" onClick={() => setK(k >= src.length ? 0 : 1)}>{k >= src.length ? "↺ Qaytadan" : <>⌨️ <kbd className="xl-kbd">Ctrl</kbd>+<kbd className="xl-kbd">E</kbd> bosish</>}</button>
    </div>
  );
}

/* ───────────────────────── 6. Saralash, filtr, shartli formatlash, tekshiruv ───────────────────────── */

export function SortFilterCF() {
  type R = { id: number; d: number; f: string; m: string; s: number };
  const base: R[] = SALES.map((r, i) => ({ id: i, d: r[0] as number, f: r[1] as string, m: r[2] as string, s: r[5] as number }));
  const [sort, setSort] = useState<{ k: "d" | "f" | "s"; asc: boolean } | null>(null);
  const [fil, setFil] = useState<string[]>([]);
  const [cf, setCf] = useState({ green: true, bars: false, scale: false });
  const rowRefs = useRef(new Map<number, HTMLDivElement>());
  const prev = useRef(new Map<number, number>());

  const shown = useMemo(() => {
    let r = base.filter((x) => !fil.length || fil.includes(x.f));
    if (sort) r = [...r].sort((a, b) => { const va = a[sort.k], vb = b[sort.k]; const d = typeof va === "number" ? (va as number) - (vb as number) : String(va).localeCompare(String(vb)); return sort.asc ? d : -d; });
    return r;
  }, [sort, fil]); // eslint-disable-line react-hooks/exhaustive-deps

  // FLIP: qatorlar yangi joyiga silliq "suriladi"
  useLayoutEffect(() => {
    const now = new Map<number, number>();
    rowRefs.current.forEach((el, id) => { if (el.isConnected) now.set(id, el.getBoundingClientRect().top); });
    now.forEach((top, id) => {
      const was = prev.current.get(id);
      const el = rowRefs.current.get(id);
      if (el && was !== undefined && was !== top) {
        el.animate([{ transform: `translateY(${was - top}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    });
    prev.current = now;
  }, [shown]);

  const max = Math.max(...base.map((x) => x.s)), min = Math.min(...base.map((x) => x.s));
  const total = base.reduce((a, x) => a + x.s, 0);
  const sub = shown.reduce((a, x) => a + x.s, 0);
  const head = (k: "d" | "f" | "s", label: string) => (
    <button type="button" className={`xl-ch sortable${sort?.k === k ? " on" : ""}`} onClick={() => setSort((s) => (s?.k === k ? { k, asc: !s.asc } : { k, asc: k !== "s" }))}>
      {label} {sort?.k === k ? (sort.asc ? "▲" : "▼") : "⇅"}
    </button>
  );

  return (
    <div className="xl-demo">
      <Head badge="🧰 Interaktiv" kind="lab" title="Saralang, filtrlang va rang bering" />
      <div className="xl-crit">
        <span className="small">Filtr (Filial):</span>
        {["Toshkent", "Samarqand", "Buxoro"].map((f) => (
          <button type="button" key={f} className={`xl-chip${fil.includes(f) ? " on" : ""}`} onClick={() => setFil((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]))}>{fil.includes(f) ? "☑" : "☐"} {f}</button>
        ))}
        {fil.length > 0 && <button type="button" className="xl-chip" onClick={() => setFil([])}>✕ tozalash</button>}
      </div>
      <div className="xl-crit">
        <span className="small">Shartli formatlash:</span>
        <button type="button" className={`xl-chip${cf.green ? " on" : ""}`} onClick={() => setCf((c) => ({ ...c, green: !c.green }))}>🟩 &gt; 10 mln — yashil</button>
        <button type="button" className={`xl-chip${cf.bars ? " on" : ""}`} onClick={() => setCf((c) => ({ ...c, bars: !c.bars }))}>📊 Data Bars</button>
        <button type="button" className={`xl-chip${cf.scale ? " on" : ""}`} onClick={() => setCf((c) => ({ ...c, scale: !c.scale }))}>🌈 Color Scale</button>
      </div>
      <div className="xl-window">
        <div className="xl-grid sortf" style={{ gridTemplateColumns: "1fr 1fr 1fr 1.4fr" }}>
          {head("d", "Sana")}
          {head("f", "Filial")}
          <div className="xl-ch">Mahsulot</div>
          {head("s", "Summa")}
          {shown.map((r) => {
            const t = (r.s - min) / (max - min);
            const bg = cf.scale ? `hsl(${Math.round(t * 120)}, 70%, ${92 - t * 12}%)` : undefined;
            return (
              <div key={r.id} className="xl-row4" style={{ gridTemplateColumns: "1fr 1fr 1fr 1.4fr" }} ref={(el) => { if (el) rowRefs.current.set(r.id, el); }}>
                <div className="xl-c">{fmtDate(r.d)}</div>
                <div className="xl-c">{r.f}</div>
                <div className="xl-c">{r.m}</div>
                <div className={`xl-c num${cf.green && r.s > 10000000 ? " cf-green" : ""}`} style={bg ? { background: bg } : undefined}>
                  {cf.bars && <i className="xl-bar-fill" style={{ width: `${(r.s / max) * 100}%` }} />}
                  <span>{money(r.s)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="xl-counters">
        <div className="xl-counter"><small><code>=SUM(F2:F13)</code></small><b>{money(total)}</b><span className="small">yashirin qatorlarni ham qo&apos;shadi</span></div>
        <div className="xl-counter good"><small><code>=SUBTOTAL(9; F2:F13)</code></small><b key={sub} className="xl-pop">{money(sub)}</b><span className="small">faqat ko&apos;rinib turganlari ({shown.length} qator)</span></div>
      </div>
      <ValidationDemo />
    </div>
  );
}

function ValidationDemo() {
  const [on, setOn] = useState(true);
  const [val, setVal] = useState("");
  const [err, setErr] = useState(false);
  const list = ["Toshkent", "Samarqand", "Buxoro"];
  const submit = (v: string) => {
    setVal(v);
    setErr(on && !!v && !list.includes(v));
  };
  return (
    <div className="xl-valid">
      <div className="xl-flash-h"><b>✅ Data Validation (Проверка данных)</b><small>Katakka faqat ruxsat etilgan qiymat kiritilsin</small></div>
      <div className="xl-crit">
        <label className="xl-check"><input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); setErr(false); }} /> Ro&apos;yxat qoidasi yoqilgan: Toshkent; Samarqand; Buxoro</label>
      </div>
      <div className="xl-valid-row">
        <span className="xl-name">B14</span>
        {on ? (
          <SelectField value={list.includes(val) ? val : ""} onChange={(e) => submit(e.target.value)} aria-label="Filial">
            <option value="">— tanlang ▾ —</option>
            {list.map((x) => <option key={x}>{x}</option>)}
          </SelectField>
        ) : null}
        <input placeholder="yoki qo'lda yozing: Tashkent" value={list.includes(val) ? "" : val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit((e.target as HTMLInputElement).value.trim()); }} />
        <button type="button" className="btn" onClick={() => submit(val.trim())}>Enter</button>
      </div>
      {err && (
        <div className="xl-dialog" role="alertdialog">
          <b>⛔ Microsoft Excel</b>
          <p>Bu qiymat ushbu katak uchun belgilangan ma&apos;lumotlarni tekshirish cheklovlariga mos kelmaydi.</p>
          <button type="button" className="btn" onClick={() => { setErr(false); setVal(""); }}>Qayta urinish</button>
        </div>
      )}
      {!err && val && <div className="xl-explain">{list.includes(val) ? `✅ «${val}» qabul qilindi.` : `⚠️ Qoida o'chiq — «${val}» kiritildi. Endi SUMIF("Toshkent") bu qatorni hisoblamaydi!`}</div>}
    </div>
  );
}

/* ───────────────────────── 7. Pivot konstruktori ───────────────────────── */

type Field = "Filial" | "Mahsulot" | "Oy";
const FIELDS: Field[] = ["Filial", "Mahsulot", "Oy"];
const MONTHS = ["", "Yanvar", "Fevral", "Mart", "Aprel"];

export function PivotBuilder() {
  const [rowsF, setRowsF] = useState<Field | null>("Filial");
  const [colsF, setColsF] = useState<Field | null>(null);
  const [agg, setAgg] = useState<"sum" | "count" | "avg">("sum");
  const [only, setOnly] = useState<string | null>(null);
  const data = SALES.map((r) => ({ Filial: r[1] as string, Mahsulot: r[2] as string, Oy: MONTHS[new Date(Date.UTC(1899, 11, 30) + (r[0] as number) * 864e5).getUTCMonth() + 1], s: r[5] as number }));
  const d = only ? data.filter((x) => x.Mahsulot === only) : data;
  const uniq = (f: Field | null) => (f ? Array.from(new Set(d.map((x) => x[f]))) : ["Jami"]);
  const rv = uniq(rowsF), cv = uniq(colsF);
  const calc = (xs: typeof d) => (agg === "sum" ? xs.reduce((a, x) => a + x.s, 0) : agg === "count" ? xs.length : xs.length ? xs.reduce((a, x) => a + x.s, 0) / xs.length : 0);
  const cell = (r: string, c: string) => calc(d.filter((x) => (!rowsF || x[rowsF] === r) && (!colsF || x[colsF] === c)));
  const fmt = (n: number) => (agg === "count" ? String(n) : money(n));
  const rowTot = (r: string) => calc(d.filter((x) => !rowsF || x[rowsF] === r));
  const best = rowsF ? rv.reduce((a, r) => (rowTot(r) > rowTot(a) ? r : a), rv[0]) : "";
  const setZone = (f: Field, z: "rows" | "cols" | "none") => {
    if (z === "rows") { setRowsF(f); if (colsF === f) setColsF(null); }
    else if (z === "cols") { setColsF(f); if (rowsF === f) setRowsF(null); }
    else { if (rowsF === f) setRowsF(null); if (colsF === f) setColsF(null); }
  };
  const sig = `${rowsF}-${colsF}-${agg}-${only}`;

  return (
    <div className="xl-demo">
      <Head badge="🧩 Konstruktor" kind="lab" title="Pivot Table'ni o'zingiz yig'ing" />
      <div className="xl-pv">
        <div className="xl-pv-panel">
          <div className="xl-pv-h">PivotTable maydonlari</div>
          {FIELDS.map((f) => (
            <div key={f} className="xl-pv-field">
              <span>☰ {f}</span>
              <div className="xl-pv-btns">
                <button type="button" className={rowsF === f ? "on" : ""} onClick={() => setZone(f, rowsF === f ? "none" : "rows")} title="Rows (Строки)">Qatorlar</button>
                <button type="button" className={colsF === f ? "on" : ""} onClick={() => setZone(f, colsF === f ? "none" : "cols")} title="Columns (Столбцы)">Ustunlar</button>
              </div>
            </div>
          ))}
          <div className="xl-pv-field">
            <span>Σ Summa</span>
            <SelectField value={agg} onChange={(e) => setAgg(e.target.value as "sum" | "count" | "avg")} aria-label="Hisoblash turi">
              <option value="sum">Sum (yig&apos;indi)</option>
              <option value="count">Count (soni)</option>
              <option value="avg">Average (o&apos;rtacha)</option>
            </SelectField>
          </div>
          <div className="xl-pv-h">Slicer — Mahsulot</div>
          <div className="xl-slicer">
            {["Telefon", "Noutbuk", "Planshet"].map((m) => <button type="button" key={m} className={only === m ? "on" : ""} onClick={() => setOnly(only === m ? null : m)}>{m}</button>)}
          </div>
        </div>
        <div className="xl-pv-out">
          <table className="xl-pv-table" key={sig}>
            <thead>
              <tr>
                <th>{rowsF ?? ""} {colsF ? `↓ / ${colsF} →` : ""}</th>
                {cv.map((c) => <th key={c}>{c}</th>)}
                {colsF && <th>Jami</th>}
              </tr>
            </thead>
            <tbody>
              {rv.map((r, i) => (
                <tr key={r} style={{ animationDelay: `${i * 70}ms` }} className={r === best && rowsF && agg === "sum" ? "best" : ""}>
                  <th>{r}</th>
                  {cv.map((c) => <td key={c}>{fmt(cell(r, colsF ? c : ""))}</td>)}
                  {colsF && <td className="tot">{fmt(rowTot(r))}</td>}
                </tr>
              ))}
              {rowsF && (
                <tr className="grand">
                  <th>Umumiy jami</th>
                  {cv.map((c) => <td key={c}>{fmt(calc(d.filter((x) => !colsF || x[colsF] === c)))}</td>)}
                  {colsF && <td className="tot">{fmt(calc(d))}</td>}
                </tr>
              )}
            </tbody>
          </table>
          <div className="xl-cap">
            {rowsF
              ? `12 qatorli ma'lumot ${rv.length}${colsF ? `×${cv.length}` : ""} katakli hisobotga aylandi — birorta formula yozilmadi.${agg === "sum" && rowsF ? ` Eng ko'p: ${best}.` : ""}${only ? ` (Slicer: faqat ${only})` : ""}`
              : "Biror maydonni «Qatorlar» ga qo'ying."}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 8. Diagramma tanlash ───────────────────────── */

type ChartT = "col" | "line" | "pie";
const CHART_TASKS: { q: string; ok: ChartT; labels: string[]; vals: number[]; why: Record<ChartT, string> }[] = [
  { q: "Filiallar savdosini solishtiring", ok: "col", labels: ["Toshkent", "Samarqand", "Buxoro"], vals: [63.6, 33.8, 26.2], why: { col: "To'g'ri: toifalarni bir-biri bilan solishtirish — ustunli diagramma.", line: "Chiziq vaqt bo'yicha o'zgarishni ko'rsatadi; filiallar orasida «vaqt» yo'q.", pie: "Doiraviy ulushni ko'rsatadi, lekin aniq solishtirish qiyin — ustunli yaxshiroq." } },
  { q: "Oylar bo'yicha savdo qanday o'zgardi?", ok: "line", labels: ["Yan", "Fev", "Mar", "Apr", "May", "Iyun"], vals: [52, 58, 89, 34.5, 61, 70], why: { line: "To'g'ri: vaqt bo'yicha dinamika — chiziqli diagramma.", col: "Ishlaydi, lekin o'sish-tushish tendensiyasini chiziq yaxshiroq ko'rsatadi.", pie: "Oylarni bo'laklarga bo'lish dinamikani ko'rsatmaydi." } },
  { q: "Mahsulot turlarining savdodagi ulushi", ok: "pie", labels: ["Telefon", "Noutbuk", "Planshet"], vals: [49.5, 46, 28.1], why: { pie: "To'g'ri: 3–5 qismning butunga nisbati — doiraviy diagramma.", col: "Mumkin, lekin «ulush» savoliga doiraviy aniqroq javob beradi.", line: "Chiziq toifalar ulushi uchun mos emas." } },
];
const PAL = ["#2563eb", "#16a34a", "#f59e0b", "#db2777", "#7c3aed", "#0891b2"];

function MiniChart({ t, labels, vals }: { t: ChartT; labels: string[]; vals: number[] }) {
  const W = 340, H = 190, P = 28;
  const max = Math.max(...vals) * 1.15;
  if (t === "pie") {
    const sum = vals.reduce((a, b) => a + b, 0);
    let a0 = -Math.PI / 2;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="xl-chart" role="img" aria-label="Doiraviy diagramma">
        {vals.map((v, i) => {
          const a1 = a0 + (v / sum) * Math.PI * 2;
          const r = 74, cx = 110, cy = H / 2;
          const p = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`;
          const mid = (a0 + a1) / 2;
          const el = (
            <g key={i} className="xl-slice" style={{ animationDelay: `${i * 120}ms` }}>
              <path d={p} fill={PAL[i]} />
              <text x={cx + 48 * Math.cos(mid)} y={cy + 48 * Math.sin(mid) + 4} textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">{Math.round((v / sum) * 100)}%</text>
            </g>
          );
          a0 = a1;
          return el;
        })}
        {labels.map((l, i) => <g key={l}><rect x={220} y={50 + i * 22} width="11" height="11" rx="2" fill={PAL[i]} /><text x={237} y={60 + i * 22} fontSize="12" fill="currentColor">{l}</text></g>)}
      </svg>
    );
  }
  const bw = (W - P * 2) / vals.length;
  const y = (v: number) => H - P - (v / max) * (H - P * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="xl-chart" role="img" aria-label={t === "col" ? "Ustunli diagramma" : "Chiziqli diagramma"}>
      <line x1={P} y1={H - P} x2={W - P / 2} y2={H - P} stroke="currentColor" opacity=".25" />
      {t === "col" && vals.map((v, i) => (
        <g key={i}>
          <rect className="xl-barc" x={P + i * bw + bw * 0.18} y={y(v)} width={bw * 0.64} height={H - P - y(v)} rx="3" fill={PAL[0]} style={{ animationDelay: `${i * 90}ms` }} />
          <text x={P + i * bw + bw / 2} y={y(v) - 5} textAnchor="middle" fontSize="11" fill="currentColor">{v}</text>
        </g>
      ))}
      {t === "line" && (
        <>
          <polyline className="xl-linec" fill="none" stroke={PAL[0]} strokeWidth="3" strokeLinejoin="round" points={vals.map((v, i) => `${P + i * bw + bw / 2},${y(v)}`).join(" ")} />
          {vals.map((v, i) => <circle key={i} cx={P + i * bw + bw / 2} cy={y(v)} r="4" fill="#fff" stroke={PAL[0]} strokeWidth="2.5" />)}
        </>
      )}
      {labels.map((l, i) => <text key={l} x={P + i * bw + bw / 2} y={H - 9} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".75">{l}</text>)}
    </svg>
  );
}

export function ChartChooser() {
  const [ti, setTi] = useState(0);
  const [pick, setPick] = useState<ChartT | null>(null);
  const [score, setScore] = useState<boolean[]>([]);
  const t = CHART_TASKS[ti];
  const choose = (c: ChartT) => {
    if (pick) return;
    setPick(c);
    setScore((s) => { const n = [...s]; n[ti] = c === t.ok; return n; });
  };
  const names: Record<ChartT, string> = { col: "📊 Ustunli", line: "📈 Chiziqli", pie: "🥧 Doiraviy" };
  const allDone = score.length === CHART_TASKS.length && score.every((x) => x !== undefined);
  return (
    <div className="xl-game">
      <Head badge="🎯 Tanlang" kind="game" title="Qaysi diagramma mos keladi?">
        <span className="xl-score">{score.filter(Boolean).length}/{CHART_TASKS.length}</span>
      </Head>
      <div className="xl-task"><b>{ti + 1}/{CHART_TASKS.length}. {t.q}</b></div>
      <div className="xl-chartpick">
        {(["col", "line", "pie"] as ChartT[]).map((c) => (
          <button type="button" key={c} className={`xl-cp${pick && c === t.ok ? " ok" : ""}${pick === c && c !== t.ok ? " no" : ""}`} onClick={() => choose(c)} disabled={!!pick}>
            <MiniChart t={c} labels={t.labels} vals={t.vals} />
            <span>{names[c]}</span>
          </button>
        ))}
      </div>
      {pick && <div className={`xl-fb ${pick === t.ok ? "good" : "no"}`}>{pick === t.ok ? "✅ " : "❌ "}{t.why[pick]}</div>}
      <div className="xl-ctrl">
        {pick && ti < CHART_TASKS.length - 1 && <button type="button" className="btn pri" onClick={() => { setTi(ti + 1); setPick(null); }}>Keyingi savol →</button>}
        {pick && ti === CHART_TASKS.length - 1 && <span className="xl-done">{allDone && score.every(Boolean) ? "🎉 Hammasi to'g'ri!" : "Tugadi — xatolarni qaytadan ko'rib chiqing."}</span>}
        <button type="button" className="btn" onClick={() => { setTi(0); setPick(null); setScore([]); }}>↺ Qaytadan</button>
      </div>
      <div className="xl-note">💡 Yaxshi diagramma sarlavhasi xulosani aytadi: «Savdo» emas, «Martda savdo 53% o&apos;sdi».</div>
    </div>
  );
}

