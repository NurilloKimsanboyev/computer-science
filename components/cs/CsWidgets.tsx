"use client";
import { useEffect, useMemo, useRef, useState } from "react";

/* ═══════════ 1. Bitlar laboratoriyasi: sonni bitlardan yig'ish ═══════════ */
const W8 = [128, 64, 32, 16, 8, 4, 2, 1];
export function BaseLab() {
  const [n, setN] = useState(13);
  const [goal, setGoal] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const bits = W8.map((w) => (n & w ? 1 : 0));
  const flip = (w: number) => setN((x) => x ^ w);
  const steps = useMemo(() => {
    const out: [number, number, number][] = [];
    let x = n;
    while (x > 0) { out.push([x, Math.floor(x / 2), x % 2]); x = Math.floor(x / 2); }
    return out;
  }, [n]);
  const ok = goal !== null && n === goal;
  useEffect(() => { if (ok) setScore((s) => s + 1); }, [ok]);
  const newGoal = () => { setGoal(1 + Math.floor(Math.random() * 254)); setN(0); };
  const ch = n >= 32 && n <= 126 ? String.fromCharCode(n) : null;
  return (
    <div className="cw">
      <div className="cw-head"><span className="xl-badge lab">🧪 Laboratoriya</span><b>Bitlarni bosing — son qanday yig'ilishini ko'ring</b></div>
      {goal !== null && (
        <div className={`cw-goal${ok ? " ok" : ""}`}>
          {ok ? `✅ To'g'ri! ${goal} = ${goal.toString(2).padStart(8, "0")}₂` : <>🎯 Bitlarni bosib <b>{goal}</b> sonini yig'ing</>}
          <span className="cw-score">⭐ {score}</span>
        </div>
      )}
      <div className="cw-bits">
        {W8.map((w, i) => (
          <button key={w} type="button" className={`cw-bit${bits[i] ? " on" : ""}`} onClick={() => flip(w)} aria-label={`${w} og'irlikdagi bit: ${bits[i]}`}>
            <b>{bits[i]}</b><small>{w}</small>
          </button>
        ))}
      </div>
      <div className="cw-sum">
        {bits.some(Boolean) ? W8.filter((w, i) => bits[i]).join(" + ") + " = " : ""}<b>{n}</b>
      </div>
      <input type="range" min={0} max={255} value={n} onChange={(e) => setN(+e.target.value)} aria-label="Son" className="cw-range" />
      <div className="cw-out">
        <div><small>O&apos;nlik</small><b>{n}</b></div>
        <div><small>Ikkilik</small><b>{n.toString(2).padStart(8, "0")}</b></div>
        <div><small>Sakkizlik</small><b>{n.toString(8)}</b></div>
        <div><small>O&apos;n oltilik</small><b>{n.toString(16).toUpperCase().padStart(2, "0")}</b></div>
        <div><small>ASCII belgi</small><b>{ch ?? "—"}</b></div>
      </div>
      {steps.length > 0 && (
        <details className="cw-steps">
          <summary>📝 {n} ni 2 ga bo&apos;lish usuli bilan o&apos;tkazish</summary>
          <table><thead><tr><th>Bo&apos;linuvchi</th><th>: 2 =</th><th>Qoldiq</th></tr></thead>
            <tbody>{steps.map(([a, b, r], i) => <tr key={i}><td>{a}</td><td>{b}</td><td><b>{r}</b></td></tr>)}</tbody>
          </table>
          <p>Qoldiqlarni pastdan yuqoriga o&apos;qing: <b>{n.toString(2)}</b></p>
        </details>
      )}
      <div className="cw-act">
        <button type="button" className="btn pri" onClick={newGoal}>🎯 {goal === null ? "Mashqni boshlash" : "Yangi son"}</button>
        <button type="button" className="btn" onClick={() => setN(0)}>0 ga qaytarish</button>
        <button type="button" className="btn" onClick={() => setN(255)}>Hammasi 1 (255)</button>
      </div>
    </div>
  );
}

/* ═══════════ 2. Morze laboratoriyasi: tovush va chiroq ═══════════ */
const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--",
};
const REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const norm = (s: string) => s.toUpperCase().replace(/[ʻʼ'‘’`]/g, "");
const toMorse = (s: string) => norm(s).trim().split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => MORSE[c] ?? "").filter(Boolean).join(" ")).join(" / ");
const fromMorse = (s: string) => s.trim().split(/\s*\/\s*|\s{3,}/).map((w) => w.trim().split(/\s+/).map((c) => REV[c.replace(/·/g, ".").replace(/[—–]/g, "-")] ?? (c ? "?" : "")).join("")).join(" ");

export function MorseLab() {
  const [text, setText] = useState("SOS");
  const [wpm, setWpm] = useState(14);
  const [playing, setPlaying] = useState(false);
  const [lit, setLit] = useState(false);
  const [pos, setPos] = useState(-1);
  const [dec, setDec] = useState("... .- .-.. --- --");
  const stop = useRef(false);
  const code = toMorse(text);
  const pretty = code.replace(/\./g, "·").replace(/-/g, "—");

  const play = async () => {
    if (playing) { stop.current = true; return; }
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    const ac: AudioContext | null = AC ? new AC() : null;
    const unit = 1200 / wpm;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    stop.current = false;
    setPlaying(true);
    try {
      for (let i = 0; i < code.length && !stop.current; i++) {
        const c = code[i];
        setPos(i);
        if (c === "." || c === "-") {
          const d = (c === "." ? 1 : 3) * unit;
          let osc: OscillatorNode | null = null;
          if (ac) {
            osc = ac.createOscillator(); const g = ac.createGain();
            osc.frequency.value = 650; g.gain.value = 0.15;
            osc.connect(g).connect(ac.destination); osc.start();
          }
          setLit(true);
          await wait(d);
          osc?.stop();
          setLit(false);
          await wait(unit); // harf ichidagi tanaffus
        } else if (c === " ") await wait(2 * unit); // harflar orasi: jami 3
        else if (c === "/") await wait(2 * unit); // so'zlar orasi (atrofidagi probellar bilan jami 7)
      }
    } finally {
      setLit(false); setPos(-1); setPlaying(false);
      ac?.close();
    }
  };
  useEffect(() => () => { stop.current = true; }, []);

  return (
    <div className="cw">
      <div className="cw-head"><span className="xl-badge lab">📡 Telegraf</span><b>Matnni Morzega o&apos;tkazing va eshiting</b></div>
      <div className="cw-morse">
        <div className={`cw-lamp${lit ? " on" : ""}`} aria-hidden />
        <div className="cw-col">
          <label className="cw-lbl">Matn (lotin harflari, raqamlar)</label>
          <input className="input" value={text} onChange={(e) => setText(e.target.value.slice(0, 60))} />
          <div className="cw-code" aria-live="polite">
            {[...pretty].map((c, i) => <span key={i} className={i === pos ? "cur" : ""}>{c}</span>)}
            {!pretty && <span className="cw-muted">Kod shu yerda chiqadi</span>}
          </div>
          <div className="cw-act">
            <button type="button" className="btn pri" onClick={play} disabled={!code}>{playing ? "⏹ To'xtatish" : "▶ Tinglash"}</button>
            <label className="cw-wpm">Tezlik: <input type="range" min={5} max={25} value={wpm} onChange={(e) => setWpm(+e.target.value)} /> {wpm} so&apos;z/daq</label>
            {["SOS", "SALOM", "BILIMHUB 2026"].map((s) => <button key={s} type="button" className="chip" onClick={() => setText(s)}>{s}</button>)}
          </div>
        </div>
      </div>
      <div className="cw-col" style={{ marginTop: 12 }}>
        <label className="cw-lbl">Teskari: Morze kodini o&apos;qing (harflar orasida probel, so&apos;zlar orasida /)</label>
        <input className="input cw-mono" value={dec} onChange={(e) => setDec(e.target.value.slice(0, 200))} />
        <div className="cw-res">➡️ <b>{fromMorse(dec) || "—"}</b></div>
      </div>
    </div>
  );
}

/* ═══════════ 3. Shifrlash laboratoriyasi: Sezar va Vijener ═══════════ */
const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const shiftCh = (c: string, k: number) => { const i = AB.indexOf(c); return i < 0 ? c : AB[(((i + k) % 26) + 26) % 26]; };
const caesar = (s: string, k: number) => [...norm(s)].map((c) => shiftCh(c, k)).join("");
const vigenere = (s: string, key: string, dir: 1 | -1) => {
  const ks = [...norm(key)].filter((c) => AB.includes(c));
  if (!ks.length) return norm(s);
  let j = 0;
  return [...norm(s)].map((c) => (AB.includes(c) ? shiftCh(c, dir * AB.indexOf(ks[j++ % ks.length])) : c)).join("");
};

export function CipherLab() {
  const [mode, setMode] = useState<"caesar" | "vig">("caesar");
  const [dir, setDir] = useState<1 | -1>(1);
  const [k, setK] = useState(3);
  const [key, setKey] = useState("KEY");
  const [text, setText] = useState("SALOM DUNYO");
  const [brute, setBrute] = useState(false);
  const out = mode === "caesar" ? caesar(text, dir * k) : vigenere(text, key, dir);
  const vrows = useMemo(() => {
    if (mode !== "vig") return [];
    const ks = [...norm(key)].filter((c) => AB.includes(c));
    if (!ks.length) return [];
    let j = 0;
    return [...norm(text)].filter((c) => AB.includes(c)).slice(0, 12).map((c) => { const kc = ks[j++ % ks.length]; return { c, kc, s: AB.indexOf(kc), o: shiftCh(c, dir * AB.indexOf(kc)) }; });
  }, [mode, key, text, dir]);

  return (
    <div className="cw">
      <div className="cw-head"><span className="xl-badge lab">🔐 Kriptolab</span><b>Shifrlang, oching va buzib ko&apos;ring</b></div>
      <div className="cw-act">
        <button type="button" className={`chip${mode === "caesar" ? " on" : ""}`} onClick={() => setMode("caesar")}>Sezar shifri</button>
        <button type="button" className={`chip${mode === "vig" ? " on" : ""}`} onClick={() => setMode("vig")}>Vijener shifri</button>
        <span style={{ flex: 1 }} />
        <button type="button" className={`chip${dir === 1 ? " on" : ""}`} onClick={() => setDir(1)}>🔒 Shifrlash</button>
        <button type="button" className={`chip${dir === -1 ? " on" : ""}`} onClick={() => setDir(-1)}>🔓 Ochish</button>
      </div>
      {mode === "caesar" ? (
        <>
          <label className="cw-wpm">Kalit (surish): <input type="range" min={0} max={25} value={k} onChange={(e) => setK(+e.target.value)} /> <b>{k}</b></label>
          <div className="cw-ring" aria-label="Harflar mosligi">
            <div>{[...AB].map((c) => <span key={c}>{c}</span>)}</div>
            <div className="sh">{[...AB].map((c) => <span key={c}>{shiftCh(c, k)}</span>)}</div>
          </div>
        </>
      ) : (
        <label className="cw-wpm">Kalit so&apos;z: <input className="input cw-mono" style={{ width: 160 }} value={key} onChange={(e) => setKey(e.target.value.slice(0, 20))} /></label>
      )}
      <div className="cw-two">
        <div className="cw-col"><label className="cw-lbl">{dir === 1 ? "Ochiq matn" : "Shifrmatn"}</label><textarea className="input cw-mono" rows={2} value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} /></div>
        <div className="cw-col"><label className="cw-lbl">{dir === 1 ? "Shifrmatn" : "Ochiq matn"}</label><div className="cw-outbox cw-mono">{out}</div></div>
      </div>
      {vrows.length > 0 && (
        <div className="cw-vtab">
          {vrows.map((r, i) => <div key={i}><span>{r.c}</span><small>+{r.s} ({r.kc})</small><b>{r.o}</b></div>)}
        </div>
      )}
      {mode === "caesar" && (
        <>
          <div className="cw-act"><button type="button" className="btn" onClick={() => setBrute((x) => !x)}>🔓 {brute ? "Yashirish" : "Buzish: 25 ta kalitning hammasini sinash"}</button></div>
          {brute && (
            <div className="cw-brute">
              {Array.from({ length: 25 }, (_, i) => i + 1).map((s) => <div key={s}><small>{s}</small> {caesar(out, -dir * s)}</div>)}
              <p className="cw-muted">Ro&apos;yxatdan ma&apos;noli matnni toping — kalit topildi! Kompyuter buni millisekundlarda qiladi.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ═══════════ 4. Matn → Unicode → UTF-8 baytlar ═══════════ */
export function TextBytesLab() {
  const [s, setS] = useState("Salom! Ж oʻ 😀");
  const chars = Array.from(s).slice(0, 40);
  const enc = useMemo(() => new TextEncoder(), []);
  const total = enc.encode(s).length;
  return (
    <div className="cw">
      <div className="cw-head"><span className="xl-badge lab">🔤 Laboratoriya</span><b>Har bir belgi xotirada qanday saqlanadi</b></div>
      <input className="input" value={s} onChange={(e) => setS(e.target.value.slice(0, 80))} aria-label="Matn" />
      <div className="cw-stat"><span>Belgilar: <b>{Array.from(s).length}</b></span><span>UTF-8 baytlar: <b>{total}</b></span><span>Bitlar: <b>{total * 8}</b></span></div>
      <div className="cw-chars">
        {chars.map((c, i) => {
          const cp = c.codePointAt(0)!;
          const bytes = Array.from(enc.encode(c));
          return (
            <div key={i} className={`cw-ch b${Math.min(bytes.length, 4)}`}>
              <b>{c === " " ? "␠" : c}</b>
              <small>U+{cp.toString(16).toUpperCase().padStart(4, "0")}</small>
              <small>{cp}</small>
              <span className="cw-mono">{bytes.map((x) => x.toString(16).toUpperCase().padStart(2, "0")).join(" ")}</span>
              <span className="cw-bin">{bytes.map((x) => x.toString(2).padStart(8, "0")).join(" ")}</span>
            </div>
          );
        })}
      </div>
      <div className="cw-legend"><i className="b1" /> 1 bayt (ASCII) <i className="b2" /> 2 bayt <i className="b3" /> 3 bayt <i className="b4" /> 4 bayt (emoji)</div>
    </div>
  );
}

/* ═══════════ 5. SHA-256: lavina effekti ═══════════ */
async function sha(s: string) {
  if (!window.crypto?.subtle) return "";
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}
export function HashLab() {
  const [a, setA] = useState("Salom");
  const [b, setB] = useState("Salom.");
  const [ha, setHa] = useState("");
  const [hb, setHb] = useState("");
  useEffect(() => { sha(a).then(setHa); }, [a]);
  useEffect(() => { sha(b).then(setHb); }, [b]);
  const diff = ha && hb ? [...ha].filter((c, i) => c !== hb[i]).length : 0;
  return (
    <div className="cw">
      <div className="cw-head"><span className="xl-badge lab">#️⃣ Laboratoriya</span><b>SHA-256: bitta belgi — butunlay boshqa xesh</b></div>
      {[[a, setA, ha], [b, setB, hb]].map(([v, set, h], i) => (
        <div className="cw-col" key={i} style={{ marginBottom: 10 }}>
          <label className="cw-lbl">{i ? "Ikkinchi matn" : "Birinchi matn"}</label>
          <input className="input" value={v as string} onChange={(e) => (set as (x: string) => void)(e.target.value.slice(0, 200))} />
          <div className="cw-hash cw-mono">
            {[...(h as string)].map((c, j) => <span key={j} className={i && ha[j] !== c ? "chg" : ""}>{c}</span>)}
          </div>
        </div>
      ))}
      <div className="cw-res">{a === b ? "✅ Matnlar bir xil — xeshlar ham bir xil." : <>🔁 64 ta belgidan <b>{diff}</b> tasi farq qiladi ({Math.round((diff / 64) * 100)}%). Matn uzunligidan qat&apos;i nazar, xesh doim 256 bit.</>}</div>
    </div>
  );
}
