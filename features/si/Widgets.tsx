"use client";
// SI kursining interaktiv tajribalari: har biri haqiqiy algoritmni kichik ko'rinishda ishlatadi.
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import type { WidgetKind } from "@/lib/si/types";

/* ═════════ 1. Piksellar: rasm = raqamlar jadvali ═════════ */
const SMILE = [
  "00111100", "01000010", "10100101", "10000001", "10100101", "10011001", "01000010", "00111100",
].map((r) => r.split("").map((c) => (c === "1" ? 0 : 255)));
function Pixels() {
  const [g, setG] = useState<number[][]>(() => SMILE.map((r) => [...r]));
  const [nums, setNums] = useState(true);
  const cycle = (v: number) => (v === 255 ? 128 : v === 128 ? 0 : 255);
  const tap = (i: number, j: number) => setG((x) => x.map((r, a) => r.map((v, b) => (a === i && b === j ? cycle(v) : v))));
  const dark = g.flat().filter((v) => v === 0).length;
  return (
    <div className="si-w-pix">
      <div className="si-pix-grid" role="grid" aria-label="8×8 rasm">
        {g.map((r, i) =>
          r.map((v, j) => (
            <button key={`${i}-${j}`} className="si-px" style={{ background: `rgb(${v},${v},${v})`, color: v > 120 ? "#111" : "#eee" }} onClick={() => tap(i, j)} aria-label={`piksel ${i + 1}-${j + 1}: ${v}`}>
              {nums ? v : ""}
            </button>
          )),
        )}
      </div>
      <div className="si-w-side">
        <p>Katakni bosing: <b>255 (oq) → 128 (kulrang) → 0 (qora)</b>. Kompyuter rasmni aynan shu raqamlar sifatida saqlaydi.</p>
        <label className="si-chk"><input type="checkbox" checked={nums} onChange={(e) => setNums(e.target.checked)} /> Raqamlarni ko'rsatish</label>
        <div className="si-stat">Jami: <b>64</b> ta raqam · qora piksellar: <b>{dark}</b></div>
        <div className="si-row">
          <button className="btn" onClick={() => setG(SMILE.map((r) => [...r]))}>🙂 Tabassum</button>
          <button className="btn" onClick={() => setG(Array.from({ length: 8 }, () => Array(8).fill(255)))}>🧽 Tozalash</button>
          <button className="btn" onClick={() => setG((x) => x.map((r) => r.map((v) => 255 - v)))}>🔄 Teskari (255 − x)</button>
        </div>
        <p className="si-mute">"Teskari" tugmasi har bir raqamga bitta formula qo'llaydi — rasm tahrirlash dasturlari ham shunday ishlaydi.</p>
      </div>
    </div>
  );
}

/* ═════════ 2. Tasniflash: k-eng yaqin qo'shni bilan o'qitish ═════════ */
type Pt = { x: number; y: number; c: 0 | 1 };
const CLS = [
  { icon: "🍎", name: "Olma", col: "#ef4444" },
  { icon: "🍌", name: "Banan", col: "#eab308" },
];
function Classify() {
  const W = 320, H = 220;
  const [pts, setPts] = useState<Pt[]>([
    { x: 60, y: 60, c: 0 }, { x: 80, y: 90, c: 0 }, { x: 50, y: 110, c: 0 },
    { x: 250, y: 160, c: 1 }, { x: 230, y: 180, c: 1 }, { x: 270, y: 130, c: 1 },
  ]);
  const [mode, setMode] = useState<0 | 1 | "test">(0);
  const [test, setTest] = useState<{ x: number; y: number; c: number; nn: Pt[] } | null>(null);
  const [k, setK] = useState(3);
  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    if (mode === "test") {
      const nn = [...pts].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, k);
      const v = nn.filter((p) => p.c === 1).length;
      setTest({ x, y, c: v * 2 > nn.length ? 1 : 0, nn });
    } else {
      setPts((p) => [...p, { x, y, c: mode }]);
      setTest(null);
    }
  };
  return (
    <div className="si-w-cls">
      <svg viewBox={`0 0 ${W} ${H}`} className="si-plane" onClick={click} role="img" aria-label="Misollar tekisligi">
        <text x={W - 6} y={H - 6} textAnchor="end" className="si-axis">uzunlik →</text>
        <text x={6} y={14} className="si-axis">↑ sariqlik</text>
        {test?.nn.map((p, i) => <line key={i} x1={test.x} y1={test.y} x2={p.x} y2={p.y} className="si-nnline" />)}
        {pts.map((p, i) => <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize="18">{CLS[p.c].icon}</text>)}
        {test && (
          <g>
            <circle cx={test.x} cy={test.y} r="15" fill="none" stroke={CLS[test.c].col} strokeWidth="3" />
            <text x={test.x} y={test.y} textAnchor="middle" dominantBaseline="central" fontSize="14">❓</text>
          </g>
        )}
      </svg>
      <div className="si-w-side">
        <p><b>1)</b> Sinfni tanlab, tekislikka misollar qo'shing (bu — <b>belgilangan ma'lumot</b>). <b>2)</b> "Sinash"ni tanlab, istalgan joyni bosing — model <b>{k} ta eng yaqin qo'shni</b> ovozi bilan javob beradi.</p>
        <div className="si-row">
          {CLS.map((c, i) => (
            <button key={i} className={`btn${mode === i ? " on" : ""}`} onClick={() => setMode(i as 0 | 1)}>{c.icon} {c.name} qo'shish</button>
          ))}
          <button className={`btn${mode === "test" ? " on" : ""}`} onClick={() => setMode("test")}>❓ Sinash</button>
        </div>
        <label className="si-range">k = {k} <input type="range" min={1} max={7} step={2} value={k} onChange={(e) => setK(+e.target.value)} /></label>
        {test ? (
          <div className="si-verdict" style={{ borderColor: CLS[test.c].col }}>Model javobi: <b>{CLS[test.c].icon} {CLS[test.c].name}</b> ({test.nn.filter((p) => p.c === test.c).length}/{test.nn.length} ovoz)</div>
        ) : (
          <div className="si-mute">Misollar: {pts.filter((p) => !p.c).length} 🍎 · {pts.filter((p) => p.c).length} 🍌</div>
        )}
        <button className="btn ghost" onClick={() => { setPts([]); setTest(null); }}>🧽 Hammasini o'chirish</button>
        <p className="si-mute">Sinab ko'ring: faqat 1 ta banan qo'shing, keyin sinang. Misollar kam bo'lsa model ko'p adashadi!</p>
      </div>
    </div>
  );
}

/* ═════════ 3. Klasterlash: k-o'rtacha (k-means) qadam-baqadam ═════════ */
function blobs(): { x: number; y: number }[] {
  const centers = [[70, 60], [240, 70], [150, 170]];
  const out: { x: number; y: number }[] = [];
  centers.forEach(([cx, cy]) => {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 38;
      out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  });
  return out;
}
const KCOL = ["#6366f1", "#10b981", "#f59e0b", "#ec4899"];
function Cluster() {
  const W = 320, H = 220;
  const [pts, setPts] = useState(blobs);
  const [k, setK] = useState(3);
  const [cent, setCent] = useState<{ x: number; y: number }[]>([]);
  const [asg, setAsg] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const reset = (newK = k, p = pts) => {
    setCent(Array.from({ length: newK }, () => ({ x: 20 + Math.random() * (W - 40), y: 20 + Math.random() * (H - 40) })));
    setAsg(p.map(() => -1));
    setStep(0);
  };
  useEffect(() => reset(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const once = () => {
    if (!cent.length) return;
    const a = pts.map((p) => cent.reduce((best, c, i) => (Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - cent[best].x, p.y - cent[best].y) ? i : best), 0));
    const nc = cent.map((c, i) => {
      const mine = pts.filter((_, j) => a[j] === i);
      return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
    });
    setAsg(a);
    setCent(nc);
    setStep((s) => s + 1);
  };
  return (
    <div className="si-w-cls">
      <svg viewBox={`0 0 ${W} ${H}`} className="si-plane" role="img" aria-label="Klasterlash">
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="5" fill={asg[i] >= 0 ? KCOL[asg[i]] : "var(--muted)"} opacity=".85" />)}
        {cent.map((c, i) => (
          <g key={i} style={{ transition: "transform .5s" }} transform={`translate(${c.x},${c.y})`}>
            <circle r="11" fill="none" stroke={KCOL[i]} strokeWidth="3" />
            <text textAnchor="middle" dominantBaseline="central" fontSize="11">✚</text>
          </g>
        ))}
      </svg>
      <div className="si-w-side">
        <p>Nuqtalarga <b>hech qanday belgi yo'q</b>. Algoritm ✚ markazlarni tasodifiy joylaydi, keyin har qadamda: <b>1)</b> har nuqtani eng yaqin markazga beradi, <b>2)</b> markazni o'z guruhining o'rtasiga suradi.</p>
        <div className="si-row">
          <button className="btn primary" onClick={once}>▶ Qadam ({step})</button>
          <button className="btn" onClick={() => reset()}>🎲 Markazlarni qayta tashlash</button>
          <button className="btn" onClick={() => { const p = blobs(); setPts(p); reset(k, p); }}>🔄 Yangi ma'lumot</button>
        </div>
        <label className="si-range">Guruhlar soni k = {k} <input type="range" min={2} max={4} value={k} onChange={(e) => { setK(+e.target.value); reset(+e.target.value); }} /></label>
        <p className="si-mute">{step === 0 ? "«Qadam»ni bir necha marta bosing." : step < 4 ? "Markazlar siljiyapti…" : "Markazlar deyarli to'xtadi — guruhlar topildi! k ni o'zgartirib ko'ring."}</p>
      </div>
    </div>
  );
}

/* ═════════ 4. Mukofotli o'qitish: Q-learning labirintda ═════════ */
const GRID = [
  "S...#",
  ".#.F.",
  "...#.",
  ".F...",
  "#...G",
];
const N = 5;
const MOVES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const ARROW = ["↑", "→", "↓", "←"];
function RlGrid() {
  const [Q, setQ] = useState<number[][]>(() => Array.from({ length: N * N }, () => [0, 0, 0, 0]));
  const [eps, setEps] = useState(0);
  const [hist, setHist] = useState<number[]>([]);
  const [path, setPath] = useState<number[]>([]);
  const [bot, setBot] = useState<number | null>(null);
  const cell = (i: number) => GRID[Math.floor(i / N)][i % N];
  const step = (s: number, a: number): [number, number, boolean] => {
    const r = Math.floor(s / N) + MOVES[a][0], c = (s % N) + MOVES[a][1];
    if (r < 0 || c < 0 || r >= N || c >= N || GRID[r][c] === "#") return [s, -3, false];
    const ns = r * N + c;
    const ch = GRID[r][c];
    if (ch === "G") return [ns, 20, true];
    if (ch === "F") return [ns, -15, true];
    return [ns, -1, false];
  };
  const train = (n: number) => {
    const q = Q.map((x) => [...x]);
    const h: number[] = [];
    for (let e = 0; e < n; e++) {
      let s = 0, total = 0;
      const explore = Math.max(0.05, 0.6 - (eps + e) / 300);
      for (let t = 0; t < 60; t++) {
        const a = Math.random() < explore ? Math.floor(Math.random() * 4) : q[s].indexOf(Math.max(...q[s]));
        const [ns, r, done] = step(s, a);
        q[s][a] += 0.5 * (r + (done ? 0 : 0.9 * Math.max(...q[ns])) - q[s][a]);
        s = ns;
        total += r;
        if (done) break;
      }
      h.push(total);
    }
    setQ(q);
    setEps((x) => x + n);
    setHist((x) => [...x, ...h].slice(-120));
    setPath([]);
  };
  const run = () => {
    const p = [0];
    let s = 0;
    for (let t = 0; t < 25; t++) {
      const a = Q[s].indexOf(Math.max(...Q[s]));
      const [ns, , done] = step(s, a);
      if (ns === s) break;
      p.push(ns);
      s = ns;
      if (done) break;
    }
    setPath(p);
    let i = 0;
    const tick = () => {
      setBot(p[i]);
      i++;
      if (i < p.length) setTimeout(tick, 280);
    };
    tick();
  };
  const best = (i: number) => (Q[i].every((v) => v === 0) ? "" : ARROW[Q[i].indexOf(Math.max(...Q[i]))]);
  const reached = path.length && cell(path[path.length - 1]) === "G";
  const avg = hist.length ? Math.round(hist.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, hist.length)) : null;
  return (
    <div className="si-w-cls">
      <div className="si-rl" role="grid" aria-label="Labirint">
        {Array.from({ length: N * N }, (_, i) => {
          const ch = cell(i);
          const v = Math.max(...Q[i]);
          return (
            <div key={i} className={`si-rlc${ch === "#" ? " wall" : ""}${path.includes(i) ? " path" : ""}`} style={ch === "." || ch === "S" ? { background: `color-mix(in srgb, ${v >= 0 ? "#10b981" : "#ef4444"} ${Math.min(60, Math.abs(v) * 4)}%, var(--panel2))` } : undefined}>
              {bot === i ? "🤖" : ch === "G" ? "🏆" : ch === "F" ? "🔥" : ch === "#" ? "" : ch === "S" ? (best(i) || "🚩") : best(i)}
            </div>
          );
        })}
      </div>
      <div className="si-w-side">
        <p>🤖 robot 🏆 ga yetsa <b>+20</b>, 🔥 ga tushsa <b>−15</b>, har qadam <b>−1</b>. Unga yo'l aytilmaydi — u faqat <b>mukofot va jazo</b>dan o'rganadi. Strelkalar — robot o'rgangan eng yaxshi yo'nalish.</p>
        <div className="si-row">
          <button className="btn" onClick={() => train(1)}>1 urinish</button>
          <button className="btn primary" onClick={() => train(50)}>50 urinish o'rgat</button>
          <button className="btn" onClick={run} disabled={!eps}>▶ Robotni yurgiz</button>
          <button className="btn ghost" onClick={() => { setQ(Array.from({ length: N * N }, () => [0, 0, 0, 0])); setEps(0); setHist([]); setPath([]); setBot(null); }}>⟲</button>
        </div>
        <div className="si-stat">Urinishlar: <b>{eps}</b>{avg != null && <> · oxirgi 20 tasining o'rtacha mukofoti: <b>{avg}</b></>}</div>
        {hist.length > 1 && (
          <svg viewBox="0 0 120 40" className="si-spark" aria-label="Mukofot grafigi">
            <polyline fill="none" stroke="var(--a)" strokeWidth="1.5" points={hist.map((v, i) => `${(i / Math.max(1, hist.length - 1)) * 120},${40 - ((Math.max(-40, Math.min(20, v)) + 40) / 60) * 40}`).join(" ")} />
          </svg>
        )}
        <p className="si-mute">{!eps ? "Avval o'rgating — o'rgatilmagan robot adashadi." : path.length ? (reached ? "🎉 Robot o'zi eng yaxshi yo'lni topdi!" : "Hali to'liq o'rganmadi — yana o'rgating.") : "Grafik ko'tarilyaptimi? Demak robot o'rganyapti."}</p>
      </div>
    </div>
  );
}

/* ═════════ 5. Neyron: og'irliklar va chegara ═════════ */
const INS = [
  { icon: "☀️", name: "Quyoshli" },
  { icon: "👫", name: "Do'stim keladi" },
  { icon: "📚", name: "Uy vazifasi bor" },
];
function Neuron() {
  const [x, setX] = useState([1, 1, 1]);
  const [w, setW] = useState([2, 3, -4]);
  const [b, setB] = useState(-0.5);
  const sum = x.reduce((s, v, i) => s + v * w[i], 0) + b;
  const on = sum > 0;
  return (
    <div className="si-w-neu">
      <div className="si-neu-rows">
        {INS.map((it, i) => (
          <div key={i} className="si-neu-row">
            <button className={`si-tog${x[i] ? " on" : ""}`} onClick={() => setX((a) => a.map((v, j) => (j === i ? 1 - v : v)))} aria-pressed={!!x[i]}>
              {it.icon} {it.name}: <b>{x[i]}</b>
            </button>
            <label className="si-range">og'irlik <b>{w[i] > 0 ? "+" : ""}{w[i]}</b><input type="range" min={-5} max={5} step={0.5} value={w[i]} onChange={(e) => setW((a) => a.map((v, j) => (j === i ? +e.target.value : v)))} /></label>
          </div>
        ))}
        <label className="si-range">siljish b = <b>{b}</b><input type="range" min={-5} max={5} step={0.5} value={b} onChange={(e) => setB(+e.target.value)} /></label>
      </div>
      <div className="si-neu-out">
        <div className="si-formula">
          {x.map((v, i) => <span key={i}>{v}×({w[i]}){" + "}</span>)}({b}) = <b>{Math.round(sum * 10) / 10}</b>
        </div>
        <div className={`si-lamp${on ? " on" : ""}`}>{on ? "💡" : "⚫"}</div>
        <div className="si-verdict" style={{ borderColor: on ? "#10b981" : "#ef4444" }}>{on ? "Yig'indi > 0 → neyron YONDI: sayrga chiqaman! 🚶" : "Yig'indi ≤ 0 → neyron yonmadi: uyda qolaman 🏠"}</div>
        <p className="si-mute">Vazifa: shunday og'irliklar topingki, uy vazifasi bo'lsa — har doim uyda qolinsin.</p>
      </div>
    </div>
  );
}

/* ═════════ 6. Keyingi so'z: til modeli ichida ═════════ */
const NEXT: Record<string, [string, number][]> = {
  "": [["Bugun", 30], ["Men", 28], ["Ertaga", 20], ["Choy", 12], ["Kitob", 10]],
  bugun: [["havo", 40], ["men", 25], ["maktabda", 20], ["juda", 15]],
  ertaga: [["havo", 35], ["men", 30], ["maktabga", 25], ["imtihon", 10]],
  men: [["maktabga", 30], ["kitob", 25], ["choy", 15], ["juda", 15], ["futbol", 15]],
  havo: [["juda", 45], ["sovuq", 25], ["issiq", 20], ["bulutli", 10]],
  juda: [["sovuq", 30], ["issiq", 30], ["mazali", 20], ["qiziqarli", 20]],
  sovuq: [["shuning", 45], ["edi", 30], ["bo'ladi", 25]],
  issiq: [["choy", 40], ["shuning", 30], ["edi", 30]],
  shuning: [["uchun", 95], ["bilan", 5]],
  uchun: [["men", 50], ["issiq", 30], ["uyda", 20]],
  choy: [["juda", 45], ["ichdim", 35], ["sovidi", 20]],
  kitob: [["o'qidim", 50], ["juda", 30], ["oldim", 20]],
  maktabga: [["bordim", 50], ["boraman", 40], ["kech", 10]],
  maktabda: [["dars", 50], ["imtihon", 30], ["futbol", 20]],
  futbol: [["o'ynadim", 60], ["o'ynaymiz", 40]],
  imtihon: [["bor", 50], ["juda", 30], ["oson", 20]],
  dars: [["juda", 60], ["tugadi", 40]],
  mazali: [["edi", 70], ["bo'ldi", 30]],
  qiziqarli: [["edi", 70], ["bo'ldi", 30]],
  uyda: [["qolaman", 60], ["kitob", 40]],
};
function NextWord() {
  const [words, setWords] = useState<string[]>([]);
  const [temp, setTemp] = useState(1);
  const last = (words[words.length - 1] ?? "").toLowerCase();
  const raw = NEXT[last] ?? [[".", 100]];
  const dist = useMemo(() => {
    const ex = raw.map(([w, p]) => [w, Math.pow(p, 1 / Math.max(0.15, temp))] as [string, number]);
    const tot = ex.reduce((s, [, p]) => s + p, 0);
    return ex.map(([w, p]) => [w, Math.round((p / tot) * 100)] as [string, number]).sort((a, b) => b[1] - a[1]);
  }, [raw, temp]);
  const done = !NEXT[last] && words.length > 0;
  const sample = () => {
    let r = Math.random() * 100;
    for (const [w, p] of dist) {
      if ((r -= p) <= 0) return setWords((x) => [...x, w]);
    }
    setWords((x) => [...x, dist[0][0]]);
  };
  return (
    <div className="si-w-next">
      <div className="si-sent" aria-live="polite">
        {words.length ? words.join(" ") : <span className="si-mute">Gapni boshlash uchun so'z tanlang…</span>}
        {!done && <span className="si-cursor">▍</span>}
      </div>
      {!done ? (
        <div className="si-bars">
          {dist.map(([w, p]) => (
            <button key={w} className="si-bar" onClick={() => setWords((x) => [...x, w])}>
              <span className="si-bar-w">{w}</span>
              <span className="si-bar-t"><i style={{ width: `${p}%` }} /></span>
              <span className="si-bar-p">{p}%</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="si-verdict">✅ Gap tugadi. Model har qadamda faqat <b>bitta</b> so'z qo'shdi!</div>
      )}
      <div className="si-row">
        <button className="btn primary" onClick={sample} disabled={done}>🎲 Model tanlasin</button>
        <button className="btn" onClick={() => setWords((x) => x.slice(0, -1))} disabled={!words.length}>↶ Orqaga</button>
        <button className="btn ghost" onClick={() => setWords([])}>⟲ Boshidan</button>
      </div>
      <label className="si-range">Ijodkorlik (temperature) = <b>{temp.toFixed(1)}</b><input type="range" min={0.2} max={2.5} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} /></label>
      <p className="si-mute">Past qiymatda eng ehtimolli so'z deyarli doim tanlanadi; yuqorisida — kutilmagan so'zlar ham. Haqiqiy model shunday ehtimolliklarni yuz minglab tokenlar uchun hisoblaydi.</p>
    </div>
  );
}

/* ═════════ 7. Prompt quruvchi ═════════ */
const PARTS = [
  { k: "rol", name: "🎭 Rol", text: "Sen tajribali va sabrli biologiya o'qituvchisisan.", pts: 15 },
  { k: "ctx", name: "🧩 Kontekst", text: "Men 7-sinf o'quvchisiman, ertaga nazorat ishi bor.", pts: 25 },
  { k: "fmt", name: "📋 Format", text: "5 ta qisqa band va 1 ta hayotiy misol bilan tushuntir.", pts: 20 },
  { k: "lim", name: "🔍 Cheklov", text: "Murakkab atamalarsiz, 150 so'zdan oshmasin.", pts: 15 },
  { k: "chk", name: "✅ O'zini tekshirish", text: "Oxirida meni tekshirish uchun 2 ta savol ber.", pts: 15 },
];
function PromptW() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const score = 10 + PARTS.reduce((s, p) => s + (on[p.k] ? p.pts : 0), 0);
  const text = [PARTS[0], ...PARTS.slice(1)].filter((p) => on[p.k]).map((p) => p.text);
  const full = (on.rol ? text[0] + " " : "") + "Fotosintezni tushuntir." + (text.slice(on.rol ? 1 : 0).length ? " " + text.slice(on.rol ? 1 : 0).join(" ") : "");
  const fb = score < 35 ? "Javob umumiy va uzun bo'ladi — SI kim uchun va qanday yozishni bilmaydi." : score < 70 ? "Yaxshilanmoqda! Javob sizga yaqinroq, lekin hali aniqlashtirsa bo'ladi." : score < 100 ? "Zo'r prompt! Javob aniq, tushunarli va maqsadga mos." : "🏆 Mukammal: SI nafaqat tushuntiradi, balki sizni tekshirib o'rganishga yordam beradi!";
  return (
    <div className="si-w-next">
      <div className="si-row">
        {PARTS.map((p) => (
          <button key={p.k} className={`si-tog${on[p.k] ? " on" : ""}`} onClick={() => setOn((o) => ({ ...o, [p.k]: !o[p.k] }))} aria-pressed={!!on[p.k]}>{p.name}</button>
        ))}
      </div>
      <div className="si-prompt">{full}</div>
      <div className="si-meter"><i style={{ width: `${score}%`, background: score < 35 ? "#ef4444" : score < 70 ? "#f59e0b" : "#10b981" }} /></div>
      <div className="si-stat">Prompt sifati: <b>{score}/100</b></div>
      <p>{fb}</p>
      <p className="si-mute">Bu promptni nusxalab, UniBilim'dagi <b>AI ustoz</b>da sinab ko'ring — farqni o'zingiz ko'rasiz.</p>
    </div>
  );
}

/* ═════════ 8. Fakt tekshiruvi o'yini ═════════ */
const CLAIMS: { t: string; check: boolean; why: string }[] = [
  { t: "SI: \"Suv 100 °C da qaynaydi (dengiz sathida).\"", check: false, why: "Hamma darsliklarda bor, keng tarqalgan va barqaror fakt." },
  { t: "SI: \"Bu mavzuda 2019-yilda Karimov degan olim 'SI va maktab' kitobini yozgan.\"", check: true, why: "Aniq ism + sana + kitob nomi — SI aynan shunday manbalarni to'qishi mumkin." },
  { t: "SI: \"Kecha bo'lib o'tgan o'yinda jamoangiz 3:1 hisobida yutdi.\"", check: true, why: "Yangi voqealarni model bilmasligi mumkin (bilim chegarasi)." },
  { t: "SI: \"Uchburchak ichki burchaklari yig'indisi 180°.\"", check: false, why: "Asosiy matematik qoida — barqaror va hamma joyda bir xil." },
  { t: "SI: \"O'zbekistonda 2025-yilda aholi soni aniq 37 412 905 kishi bo'lgan.\"", check: true, why: "Juda aniq raqam — rasmiy statistika manbasidan tekshirish kerak." },
  { t: "SI: \"Bu dorini kuniga 4 marta ichsangiz bo'ladi.\"", check: true, why: "Sog'liq bo'yicha maslahatni faqat shifokor yoki dori yo'riqnomasi bilan tekshiring." },
  { t: "SI: \"Quyosh sharqdan chiqadi.\"", check: false, why: "Kundalik kuzatuvda tasdiqlanadigan oddiy fakt." },
];
function FactCheck() {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<(boolean | null)[]>(() => CLAIMS.map(() => null));
  const c = CLAIMS[i];
  const pick = (v: boolean) => setAns((a) => a.map((x, j) => (j === i ? v : x)));
  const got = ans[i];
  const score = ans.filter((a, j) => a === CLAIMS[j].check).length;
  const finished = ans.every((a) => a !== null);
  return (
    <div className="si-w-next">
      <div className="si-stat">{i + 1} / {CLAIMS.length} · to'g'ri: <b>{score}</b></div>
      <div className="si-claim">{c.t}</div>
      {got === null ? (
        <div className="si-row">
          <button className="btn" onClick={() => pick(false)}>👍 Ishonsa bo'ladi</button>
          <button className="btn" onClick={() => pick(true)}>🔎 Tekshirish kerak</button>
        </div>
      ) : (
        <div className="si-verdict" style={{ borderColor: got === c.check ? "#10b981" : "#ef4444" }}>
          {got === c.check ? "✅ To'g'ri! " : "❌ Unchalik emas. "}
          {c.why}
        </div>
      )}
      <div className="si-row">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>←</button>
        <button className="btn ghost" disabled={i === CLAIMS.length - 1} onClick={() => setI(i + 1)}>→</button>
        {finished && <span className="si-mute">Natija: {score}/{CLAIMS.length}. Qoida: <b>aniq raqam, ism, sana, manba va sog'liq</b> — doim tekshiriladi.</span>}
      </div>
    </div>
  );
}

const MAP: Record<WidgetKind, ComponentType> = {
  pixels: Pixels,
  classify: Classify,
  cluster: Cluster,
  rlgrid: RlGrid,
  neuron: Neuron,
  nextword: NextWord,
  prompt: PromptW,
  factcheck: FactCheck,
};

export default function SiWidget({ kind, title }: { kind: WidgetKind; title?: string }) {
  const W = MAP[kind];
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section className="si-widget" ref={ref}>
      <header><span className="si-wtag">🧪 Interaktiv</span> {title}</header>
      <W />
    </section>
  );
}
