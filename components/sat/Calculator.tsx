"use client";
// Ilmiy kalkulyator (o'zimizniki): + − × ÷ ^ ( ) √ sin cos tan π, gradus/radian, ANS.
// eval ishlatilmaydi — kichik parser.
import { useEffect, useRef, useState } from "react";

type Tok = { t: "n"; v: number } | { t: "op"; v: string } | { t: "fn"; v: string } | { t: "("} | { t: ")" };
const FN = ["sqrt", "sin", "cos", "tan", "abs", "ln", "log"];

function lex(s: string, ans: number): Tok[] {
  const out: Tok[] = [];
  const src = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/√/g, "sqrt").replace(/π/g, "pi").replace(/\s+/g, "");
  for (let i = 0; i < src.length; ) {
    const c = src[i];
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
    if (num) { out.push({ t: "n", v: Number(num[0]) }); i += num[0].length; continue; }
    const w = /^[a-z]+/i.exec(src.slice(i));
    if (w) {
      const k = w[0].toLowerCase();
      if (k === "pi") out.push({ t: "n", v: Math.PI });
      else if (k === "e") out.push({ t: "n", v: Math.E });
      else if (k === "ans") out.push({ t: "n", v: ans });
      else if (FN.includes(k)) out.push({ t: "fn", v: k });
      else throw new Error("?");
      i += k.length;
      continue;
    }
    if ("+-*/^%".includes(c)) out.push({ t: "op", v: c });
    else if (c === "(") out.push({ t: "(" });
    else if (c === ")") out.push({ t: ")" });
    else throw new Error("?");
    i++;
  }
  // yashirin ko'paytirish: 2pi, 3(…), )(, 2sqrt
  const res: Tok[] = [];
  for (const t of out) {
    const p = res[res.length - 1];
    if (p && (p.t === "n" || p.t === ")") && (t.t === "n" || t.t === "(" || t.t === "fn")) res.push({ t: "op", v: "*" });
    res.push(t);
  }
  return res;
}

function calc(expr: string, ans: number, deg: boolean): number {
  const toks = lex(expr, ans);
  let i = 0;
  const peek = () => toks[i];
  const trig = (f: string, x: number) => {
    const r = deg ? (x * Math.PI) / 180 : x;
    const v = f === "sin" ? Math.sin(r) : f === "cos" ? Math.cos(r) : Math.tan(r);
    return Math.abs(v) < 1e-12 ? 0 : v;
  };
  function primary(): number {
    const t = toks[i++];
    if (!t) throw new Error("?");
    if (t.t === "n") return t.v;
    if (t.t === "(") { const v = expr0(); if (toks[i++]?.t !== ")") throw new Error("?"); return v; }
    if (t.t === "op" && t.v === "-") return -power();
    if (t.t === "op" && t.v === "+") return power();
    if (t.t === "fn") {
      const x = power();
      if (t.v === "sqrt") return Math.sqrt(x);
      if (t.v === "abs") return Math.abs(x);
      if (t.v === "ln") return Math.log(x);
      if (t.v === "log") return Math.log10(x);
      return trig(t.v, x);
    }
    throw new Error("?");
  }
  function power(): number {
    let b = primary();
    while (peek()?.t === "op" && (peek() as any).v === "%") { i++; b = b / 100; }
    if (peek()?.t === "op" && (peek() as any).v === "^") { i++; return Math.pow(b, unary()); }
    return b;
  }
  function unary(): number {
    const t = peek();
    if (t?.t === "op" && t.v === "-") { i++; return -unary(); }
    return power();
  }
  function term(): number {
    let v = unary();
    while (peek()?.t === "op" && "*/".includes((peek() as any).v)) {
      const op = (toks[i++] as any).v;
      const r = unary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function expr0(): number {
    let v = term();
    while (peek()?.t === "op" && "+-".includes((peek() as any).v)) {
      const op = (toks[i++] as any).v;
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  const v = expr0();
  if (i !== toks.length || !Number.isFinite(v)) throw new Error("?");
  return v;
}

const fmt = (v: number) => {
  if (Number.isInteger(v)) return String(v);
  const s = v.toPrecision(10);
  return String(Number(s));
};

/** o'nli kasrni oddiy kasrga (agar aniq bo'lsa) */
function asFraction(v: number): string | null {
  if (Number.isInteger(v)) return null;
  for (let d = 2; d <= 1000; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < 1e-9) return `${n}/${d}`;
  }
  return null;
}

const KEYS = [
  ["sin(", "cos(", "tan(", "π", "C"],
  ["√(", "^", "(", ")", "⌫"],
  ["7", "8", "9", "÷", "%"],
  ["4", "5", "6", "×", "ans"],
  ["1", "2", "3", "−", "^2"],
  ["0", ".", "(-)", "+", "="],
];

export default function Calculator({ onClose }: { onClose: () => void }) {
  const [expr, setExpr] = useState("");
  const [hist, setHist] = useState<{ e: string; r: string }[]>([]);
  const [ans, setAns] = useState(0);
  const [deg, setDeg] = useState(true);
  const [err, setErr] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => inp.current?.focus(), []);

  const run = () => {
    if (!expr.trim()) return;
    try {
      const v = calc(expr, ans, deg);
      setHist((h) => [...h.slice(-5), { e: expr, r: fmt(v) }]);
      setAns(v);
      setExpr("");
      setErr(false);
    } catch {
      setErr(true);
    }
  };
  const press = (k: string) => {
    setErr(false);
    if (k === "=") return run();
    if (k === "C") return setExpr("");
    if (k === "⌫") return setExpr((e) => e.slice(0, -1));
    if (k === "(-)") return setExpr((e) => e + "-");
    if (k === "ans") return setExpr((e) => e + "ans");
    if (k === "^2") return setExpr((e) => e + "^2");
    setExpr((e) => e + k);
    inp.current?.focus();
  };
  const last = hist[hist.length - 1];
  const frac = last ? asFraction(Number(last.r)) : null;
  return (
    <div className="calc" role="dialog" aria-label="Kalkulyator">
      <div className="calc-h">
        <b>Kalkulyator</b>
        <button type="button" className={`calc-mode${deg ? " on" : ""}`} onClick={() => setDeg((d) => !d)} title="Burchak birligi">{deg ? "DEG" : "RAD"}</button>
        <button type="button" className="calc-x" onClick={onClose} aria-label="Yopish">×</button>
      </div>
      <div className="calc-screen" data-no-translit>
        {hist.map((h, i) => (
          <div key={i} className="calc-line"><span>{h.e}</span><b>= {h.r}</b></div>
        ))}
        {frac && <div className="calc-frac">≈ {frac}</div>}
        <input
          ref={inp}
          value={expr}
          onChange={(e) => { setExpr(e.target.value); setErr(false); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); run(); } }}
          className={err ? "err" : ""}
          placeholder="masalan: 3*(2+5)^2"
          spellCheck={false}
        />
        {err && <small className="calc-err">Ifodada xato bor</small>}
      </div>
      <div className="calc-keys">
        {KEYS.flat().map((k) => (
          <button key={k} type="button" className={k === "=" ? "eq" : /^[0-9.]$/.test(k) ? "num" : ""} onClick={() => press(k)}>{k === "^2" ? "x²" : k}</button>
        ))}
      </div>
    </div>
  );
}
