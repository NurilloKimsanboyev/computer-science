"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { TraceData, TraceStep, TraceVar } from "@/lib/utils/pyTrace";
import { SelectField } from "@/components/ui/select-field";

const SPEEDS = [
  { k: "sekin", ms: 1400 },
  { k: "o'rta", ms: 800 },
  { k: "tez", ms: 350 },
];

/** Ko'p uchraydigan xatolarning o'zbekcha izohi */
const ERR_UZ: Record<string, string> = {
  ZeroDivisionError: "nolga bo'lib bo'lmaydi",
  NameError: "bunday nomli o'zgaruvchi yoki funksiya hali yaratilmagan (yozilishini tekshiring)",
  TypeError: "qiymat turlari mos kelmaydi (masalan, matnga son qo'shilmoqda)",
  ValueError: "qiymat noto'g'ri (masalan, int(\"abc\"))",
  IndexError: "ro'yxatda bunday indeksli element yo'q",
  KeyError: "lug'atda bunday kalit yo'q",
  FileNotFoundError: "bunday fayl yoki papka topilmadi",
  FileExistsError: "bu nomli fayl allaqachon mavjud",
  IsADirectoryError: "bu fayl emas, papka",
  NotADirectoryError: "bu papka emas, fayl",
  PermissionError: "ruxsat yo'q",
  OSError: "fayl tizimi xatosi (masalan, bo'sh bo'lmagan papkani os.rmdir() bilan o'chirib bo'lmaydi)",
  AttributeError: "bu qiymatda bunday metod yoki xususiyat yo'q",
  IndentationError: "qator boshidagi bo'sh joylar (chekinish) noto'g'ri",
  SyntaxError: "kod yozilishida xato (ikki nuqta, qavs yoki qo'shtirnoq tushib qolgan bo'lishi mumkin)",
  RecursionError: "funksiya o'zini cheksiz chaqiryapti",
};

type Change = { name: string; scope: string; from?: string; to: string; kind: "new" | "upd" };

function diffVars(prev: Record<string, TraceVar> | undefined, cur: Record<string, TraceVar>, scope: string): Change[] {
  const out: Change[] = [];
  for (const [k, v] of Object.entries(cur)) {
    const p = prev?.[k];
    if (!p) out.push({ name: k, scope, to: v[1], kind: "new" });
    else if (p[1] !== v[1]) out.push({ name: k, scope, from: p[1], to: v[1], kind: "upd" });
  }
  return out;
}

/** Bitta qadamni oddiy o'zbek tilida tushuntiradi */
function explain(cur: TraceStep, prev: TraceStep | undefined, changes: Change[], newOut: string): string[] {
  const s: string[] = [];
  if (prev?.ln) {
    const where = prev.fn ? ` (${prev.fn}() ichida)` : "";
    s.push(`${prev.ln}-qator bajarildi${where}.`);
  } else if (!prev) {
    s.push("Dastur boshlanmoqda: hali hech narsa bajarilmagan, xotira bo'sh.");
  }
  for (const c of changes.slice(0, 4)) {
    const sc = c.scope === "global" ? "" : ` [${c.scope}()]`;
    if (c.kind === "new") s.push(`🆕 ${c.name}${sc} yaratildi = ${c.to}`);
    else s.push(`✏️ ${c.name}${sc}: ${c.from} → ${c.to}`);
  }
  if (changes.length > 4) s.push(`… yana ${changes.length - 4} ta o'zgarish`);
  if (newOut.trim()) s.push(`🖨 Ekranga chiqdi: ${newOut.trim().split("\n").slice(-2).join(" ⏎ ")}`);
  if (cur.ev === "return") s.push(`↩️ ${cur.fn}() tugadi va ${cur.rv} qiymatini qaytardi.`);
  else if (cur.ln && cur.fn && prev?.fn !== cur.fn && prev?.ev !== "return") s.push(`📞 ${cur.fn}() funksiyasi chaqirildi — endi uning ichidagi qatorlar bajariladi.`);
  if (cur.ev === "end") s.push("🏁 Dastur tugadi.");
  else if (cur.ln && cur.ev === "line") s.push(`➡️ Navbatdagi qator: ${cur.ln}.`);
  return s;
}

export default function TraceView({ code, data, onClose }: { code: string; data: TraceData; onClose: () => void }) {
  const steps = data.steps;
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(1);
  const codeRef = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);
  const last = steps.length - 1;
  const cur = steps[i];
  const prev = i > 0 ? steps[i - 1] : undefined;

  useEffect(() => {
    if (!play) return;
    if (i >= last) { setPlay(false); return; }
    const t = setTimeout(() => setI((x) => Math.min(last, x + 1)), SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [play, i, last, speed]);

  useEffect(() => {
    const el = codeRef.current?.querySelector<HTMLElement>(".tr-line.next");
    el?.scrollIntoView({ block: "nearest" });
  }, [i]);

  const changes = useMemo(() => {
    if (!prev) return [];
    const a = diffVars(prev.g, cur.g, "global");
    const sameFrame = prev.fn === cur.fn;
    const b = cur.fn ? diffVars(sameFrame ? prev.l : undefined, cur.l, cur.fn) : [];
    return [...a, ...b];
  }, [cur, prev]);
  const changed = new Set(changes.map((c) => c.scope + ":" + c.name));

  const out = data.out.slice(0, cur.o);
  const newOut = prev ? data.out.slice(prev.o, cur.o) : "";
  const hasFiles = steps.some((s) => s.f.length > 0);
  const prevFiles = new Set((prev?.f ?? []).map((f) => f.n));
  const curFiles = new Set(cur.f.map((f) => f.n));
  const gone = (prev?.f ?? []).filter((f) => !curFiles.has(f.n));
  const err = data.err;
  const errHere = !!err && i === last;

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); setPlay(false); setI((x) => Math.min(last, x + 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setPlay(false); setI((x) => Math.max(0, x - 1)); }
    if (e.key === " ") { e.preventDefault(); setPlay((p) => !p); }
  };

  const vars = (title: string, v: Record<string, TraceVar>, scope: string) => (
    <div className="tr-scope">
      <div className="tr-scope-h">{title}</div>
      {Object.keys(v).length === 0 ? (
        <div className="tr-empty">— hali o&apos;zgaruvchi yo&apos;q —</div>
      ) : (
        <table className="tr-vars">
          <tbody>
            {Object.entries(v).map(([k, [t, r]]) => (
              <tr key={k} className={changed.has(scope + ":" + k) ? "chg" : ""}>
                <th>{k}</th>
                <td><code>{r}</code></td>
                <td className="tr-type">{t}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div className="tr" tabIndex={0} onKeyDown={key} aria-label="Kodni qadamba-qadam ko'rish">
      <div className="tr-head">
        <b>👣 Qadamba-qadam</b>
        <span className="small">Sariq ➜ — navbatdagi qator, yashil — hozirgina bajarilgan qator</span>
        <span style={{ flex: 1 }} />
        <button type="button" className="btn" onClick={onClose}>Yopish</button>
      </div>

      <div className="tr-grid">
        <div className="tr-code" ref={codeRef}>
          {lines.map((t, n) => {
            const ln = n + 1;
            const isNext = cur.ln === ln && cur.ev === "line";
            const isRet = cur.ln === ln && cur.ev === "return";
            const isDone = prev?.ln === ln && !isNext;
            const isErr = errHere && err?.ln === ln;
            return (
              <div key={n} className={`tr-line${isNext ? " next" : ""}${isRet ? " ret" : ""}${isDone ? " done" : ""}${isErr ? " err" : ""}`}>
                <span className="tr-mark" aria-hidden>{isErr ? "✖" : isNext ? "➜" : isRet ? "↩" : isDone ? "✓" : ""}</span>
                <span className="tr-no">{ln}</span>
                <span className="tr-src">{t || " "}</span>
              </div>
            );
          })}
        </div>

        <div className="tr-side">
          <div className="tr-explain" aria-live="polite">
            {explain(cur, prev, changes, newOut).map((s, k) => <div key={k}>{s}</div>)}
            {errHere && err?.kind === "error" && (
              <div className="tr-errmsg">
                ❌ {err.ln ? `${err.ln}-qatorda ` : ""}<b>{err.type}</b>: {err.msg}
                {err.type && ERR_UZ[err.type] && <span className="tr-errhint">Ya&apos;ni: {ERR_UZ[err.type]}.</span>}
              </div>
            )}
            {errHere && err?.kind === "syntax" && (
              <div className="tr-errmsg">
                ❌ {err.ln}-qatorda <b>{err.type}</b>: {err.msg}. Kod umuman ishga tushmadi.
                <span className="tr-errhint">Ya&apos;ni: {ERR_UZ[err.type ?? "SyntaxError"] ?? ERR_UZ.SyntaxError}.</span>
              </div>
            )}
            {errHere && err?.kind === "limit" && <div className="tr-errmsg">⏸ Juda ko&apos;p qadam — faqat dastlabki {steps.length - 1} tasi ko&apos;rsatildi (cheksiz sikl bo&apos;lishi mumkin).</div>}
          </div>
          {vars("🌐 Global o'zgaruvchilar", cur.g, "global")}
          {cur.fn && vars(`🔧 ${cur.fn}() ichidagi o'zgaruvchilar`, cur.l, cur.fn)}
          <div className="tr-scope">
            <div className="tr-scope-h">🖨 Natija (ekran)</div>
            <pre className="tr-out">
              {!out && <span className="tr-empty">— hali hech narsa chiqmadi —</span>}
              {out.slice(0, out.length - newOut.length)}
              {newOut && <mark className="tr-new">{newOut}</mark>}
            </pre>
          </div>
          {hasFiles && (
            <div className="tr-scope">
              <div className="tr-scope-h">📁 Papkadagi fayllar</div>
              <div className="tr-files">
                {cur.f.length === 0 && gone.length === 0 && <div className="tr-empty">— papka bo&apos;sh —</div>}
                {cur.f.map((f) => {
                  const pf = prev?.f.find((x) => x.n === f.n);
                  const isNew = prev && !prevFiles.has(f.n);
                  const upd = pf && (pf.s !== f.s || pf.c !== f.c);
                  return (
                    <div key={f.n} className={`tr-file${isNew ? " new" : ""}${upd ? " upd" : ""}`}>
                      <div className="tr-file-h"><span>{f.d ? "📁" : "📄"} {f.n}</span><small>{f.d ? `${f.s} ta element` : `${f.s} bayt`}</small></div>
                      {!f.d && f.c !== undefined && <pre className="tr-file-c">{f.c || <i>(bo&apos;sh fayl)</i>}</pre>}
                    </div>
                  );
                })}
                {gone.map((f) => (
                  <div key={"x" + f.n} className="tr-file gone"><div className="tr-file-h"><span>🗑 {f.n}</span><small>o&apos;chirildi</small></div></div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="tr-ctrl">
        <button type="button" className="btn" onClick={() => { setPlay(false); setI(0); }} disabled={i === 0} title="Boshiga">⏮</button>
        <button type="button" className="btn" onClick={() => { setPlay(false); setI((x) => Math.max(0, x - 1)); }} disabled={i === 0} title="Orqaga (←)">◀ Orqaga</button>
        <button type="button" className="btn pri tr-play" onClick={() => { if (i >= last) setI(0); setPlay((p) => !p); }} title="Avtomatik (Probel)">{play ? "⏸ Pauza" : i >= last ? "↺ Qaytadan" : "▶ Avto"}</button>
        <button type="button" className="btn" onClick={() => { setPlay(false); setI((x) => Math.min(last, x + 1)); }} disabled={i >= last} title="Oldinga (→)">Oldinga ▶</button>
        <button type="button" className="btn" onClick={() => { setPlay(false); setI(last); }} disabled={i >= last} title="Oxiriga">⏭</button>
        <input className="tr-range" type="range" min={0} max={last} value={i} onChange={(e) => { setPlay(false); setI(Number(e.target.value)); }} aria-label="Qadam" />
        <span className="tr-count">{i} / {last}</span>
        <SelectField className="tr-speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Tezlik">
          {SPEEDS.map((s, k) => <option key={s.k} value={k}>{s.k}</option>)}
        </SelectField>
      </div>
    </div>
  );
}
