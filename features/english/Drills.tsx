"use client";
// Gap yasash mashqlari: tizim o'zi tekshiradi va xato qayerdaligini ko'rsatadi; AI faqat «tushuntirib bering» uchun
import { useState } from "react";
import { api } from "@/lib/progress/account";
import { diff, drillOk, type Drill } from "@/lib/english/grammar/drills";
import { Combo, Sentence } from "./Fx";

export default function Drills({ unit, list, who, hit, combo, onDone }: { unit: string; list: Drill[]; who: string; hit: (ok: boolean) => void; combo: number; onDone: (ok: number, n: number) => void }) {
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [state, setState] = useState<null | boolean>(null);
  const [right, setRight] = useState(0);
  const [ai, setAi] = useState<{ busy: boolean; text?: string; err?: string }>({ busy: false });
  const d = list[i];
  const check = () => { const ok = drillOk(d, val); setState(ok); hit(ok); if (ok) setRight((r) => r + 1); };
  const next = () => {
    if (i < list.length - 1) { setI(i + 1); setVal(""); setState(null); setAi({ busy: false }); }
    else onDone(right, list.length);
  };
  const explain = async () => {
    setAi({ busy: true });
    const r = await api<{ text: string }>("/api/english/ai", { action: "explain", kind: "grammar", unit, task: d.task, src: d.src, answer: val, right: d.a[0] });
    setAi(r.ok ? { busy: false, text: r.data.text } : { busy: false, err: r.data.error ?? "Xatolik" });
  };
  return (
    <div className="eq gd" data-no-translit>
      <div className="eq-h"><b>🛠 Gap yasash</b><span><Combo n={combo} /> {i + 1} / {list.length}</span></div>
      <div className="eq-bar"><i style={{ width: `${(100 * (i + (state !== null ? 1 : 0))) / list.length}%` }} /></div>
      <div className="gd-task">{d.task}</div>
      <div className="gd-src">{d.src}</div>
      <input className={`eq-in gd-in${state === null ? "" : state ? " right" : " wrong"}`} value={val} readOnly={state !== null} autoFocus spellCheck={false} autoCapitalize="off" autoComplete="off" placeholder="Yangi gapni to'liq yozing…"
        onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { if (state === null && val.trim()) check(); else if (state !== null) next(); } }} />
      {state === true && <div className="eq-why ok"><b>✓ To&apos;g&apos;ri!</b> <Sentence text={d.a[0]} /></div>}
      {state === false && (
        <div className="eq-why no">
          <b>✗ Deyarli. Farqi:</b>
          <div className="gd-diff">
            {diff(val, d.a[0]).map((x, j) => <span key={j} className={x.k}>{j === 0 ? x.t[0].toUpperCase() + x.t.slice(1) : x.t === "i" ? "I" : x.t}</span>)}
          </div>
          <div className="gd-key"><span className="extra">ortiqcha</span> <span className="miss">yetishmaydi</span></div>
          <div>To&apos;g&apos;ri javob: <Sentence text={d.a[0]} /></div>
          {who !== "guest" && !ai.text && <button type="button" className="btn small" disabled={ai.busy} onClick={explain}>{ai.busy ? "AI o'ylayapti…" : "🤖 Nega xato? AI tushuntirib bersin"}</button>}
          {ai.text && <p className="gd-ai">🤖 {ai.text}</p>}
          {ai.err && <p className="small" style={{ color: "var(--no)" }}>{ai.err}</p>}
        </div>
      )}
      <div className="eq-act">
        {state === null ? <button className="btn pri" disabled={!val.trim()} onClick={check}>Tekshirish</button> : <button className="btn pri" onClick={next}>{i < list.length - 1 ? "Keyingisi →" : "Natija"}</button>}
      </div>
    </div>
  );
}
