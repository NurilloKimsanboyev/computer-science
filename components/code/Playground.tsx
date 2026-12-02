"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CodeMode } from "@/lib/programming";
import { askAi } from "@/components/ai/AiChat";
import TraceView from "./TraceView";
import { buildTraceDoc, type TraceData } from "@/lib/pyTrace";

/** Foydalanuvchi kodi </script> bilan sahifani "buzmasligi" uchun */
const safe = (code: string) => code.replace(/<\/script/gi, "<\\/script");

/** Python: Pyodide (brauzerda ishlaydigan Python) CDN'dan yuklanadi — serverga yuk yo'q */
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
function buildPy(code: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#0b1020;color:#e2e8f0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace}
#out{margin:0;padding:12px 14px;white-space:pre-wrap;word-break:break-word}
.e{color:#fca5a5}.m{color:#64748b}
</style></head><body><pre id="out"><span class="m">Python yuklanmoqda… (birinchi marta 10–20 soniya)</span></pre>
<script src="${PYODIDE}pyodide.js"></script>
<script>
(async function(){
  var out=document.getElementById("out"), first=true, n=0;
  function add(t,cls){ if(first){out.textContent="";first=false;} if(++n>3000) return; var s=document.createElement("span"); if(cls) s.className=cls; s.textContent=t+"\\n"; out.appendChild(s); }
  try{
    var py=await loadPyodide({indexURL:"${PYODIDE}"});
    py.setStdout({batched:function(t){add(t)}});
    py.setStderr({batched:function(t){add(t,"e")}});
    await py.runPythonAsync(document.getElementById("src").textContent);
    if(first) add("(natija yo'q — print(...) bilan chiqaring)","m");
  }catch(e){
    var msg=String(e && e.message || e); var lines=msg.trim().split("\\n");
    add("❌ Xato: "+lines[lines.length-1],"e");
  }
})();
</script><script type="text/plain" id="src">${code.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
}

function buildDoc(mode: CodeMode, code: string): string {
  if (mode === "py") return buildPy(code);
  if (mode === "web") return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${code}</body></html>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#0b1020;color:#e2e8f0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace}
#out{margin:0;padding:12px 14px;white-space:pre-wrap;word-break:break-word}
.e{color:#fca5a5}.w{color:#fde68a}.m{color:#64748b}
</style></head><body><pre id="out"></pre><script>
(function(){
  var out=document.getElementById("out"), n=0;
  function fmt(v){
    if(typeof v==="string") return v;
    try{ if(typeof v==="function") return String(v); return JSON.stringify(v); }catch(e){ return String(v); }
  }
  function add(cls,args){
    if(++n>2000){ if(n===2001){ var s=document.createElement("div"); s.className="w"; s.textContent="… juda ko'p natija, qolgani ko'rsatilmadi"; out.appendChild(s);} return; }
    var d=document.createElement("div"); if(cls) d.className=cls;
    d.textContent=Array.prototype.map.call(args,fmt).join(" "); out.appendChild(d);
  }
  console.log=function(){add("",arguments)}; console.info=console.log;
  console.warn=function(){add("w",arguments)};
  console.error=function(){add("e",arguments)};
  window.onerror=function(msg){ add("e",["❌ Xato: "+msg]); return true; };
  window.__done=function(){ if(!n) add("m",["(natija yo'q — console.log(...) bilan chiqaring)"]); };
})();
</script><script>
${safe(code)}
</script><script>window.__done()</script></body></html>`;
}

export default function Playground({ mode, starter, storeKey, height = 320 }: { mode: CodeMode; starter: string; storeKey?: string; height?: number }) {
  const key = storeKey ? `kn-code:${storeKey}` : "";
  const [code, setCode] = useState(starter);
  const [ran, setRan] = useState(starter);
  const [run, setRun] = useState(0);
  const ta = useRef<HTMLTextAreaElement>(null);
  // ⛶ To'liq ekran: maydon butun oynani egallaydi (Esc — chiqish)
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onEsc);
    requestAnimationFrame(() => ta.current?.focus());
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onEsc); };
  }, [full]);

  useEffect(() => {
    if (!key) return;
    try {
      const v = localStorage.getItem(key);
      if (v != null) {
        setCode(v);
        setRan(v);
      }
    } catch {}
  }, [key]);

  useEffect(() => {
    if (!key) return;
    const t = setTimeout(() => {
      try {
        if (code === starter) localStorage.removeItem(key);
        else localStorage.setItem(key, code);
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [code, key, starter]);

  const doc = useMemo(() => buildDoc(mode, ran), [mode, ran]);

  // 👣 Qadamba-qadam: kod alohida iframe'da kuzatiladi, natija postMessage bilan keladi
  const [tr, setTr] = useState<{ code: string; n: number; st: "load" | "ok" | "err"; data?: TraceData; error?: string } | null>(null);
  const trFrame = useRef<HTMLIFrameElement>(null);
  const trDoc = useMemo(() => (tr && tr.st === "load" ? buildTraceDoc(tr.code) : ""), [tr]);
  useEffect(() => {
    if (!tr || tr.st !== "load") return;
    const h = (e: MessageEvent) => {
      if (e.source !== trFrame.current?.contentWindow || !e.data || !e.data.__pytrace) return;
      if (e.data.ok) {
        try {
          const data = JSON.parse(e.data.data) as TraceData;
          setTr((t) => (t ? { ...t, st: "ok", data } : t));
        } catch {
          setTr((t) => (t ? { ...t, st: "err", error: "Natijani o'qib bo'lmadi." } : t));
        }
      } else setTr((t) => (t ? { ...t, st: "err", error: String(e.data.error || "Xatolik") } : t));
    };
    window.addEventListener("message", h);
    return () => window.removeEventListener("message", h);
  }, [tr]);
  const startTrace = () => setTr((t) => ({ code, n: (t?.n ?? 0) + 1, st: "load" }));
  const go = () => {
    setRan(code);
    setRun((r) => r + 1);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      go();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const s = el.selectionStart, en = el.selectionEnd;
      const v = code.slice(0, s) + "  " + code.slice(en);
      setCode(v);
      requestAnimationFrame(() => {
        if (ta.current) ta.current.selectionStart = ta.current.selectionEnd = s + 2;
      });
    }
  };

  const ui = (
    <div className={"pg" + (full ? " pg-full" : "")} role={full ? "dialog" : undefined} aria-modal={full || undefined} aria-label={full ? "Kod maydoni — to'liq ekran" : undefined}>
      <div className="pg-bar">
        <b>{mode === "js" ? "🧪 JavaScript maydoni" : mode === "py" ? "🐍 Python maydoni" : "🧪 HTML / CSS / JS maydoni"}</b>
        <span className="small">Kodni o'zgartiring va <kbd>Ctrl</kbd>+<kbd>Enter</kbd> bosing</span>
        <span style={{ flex: 1 }} />
        <button className="btn" title="AI ustoz kodingizni ko'rib, maslahat beradi" onClick={() => askAi({ text: "Kodimni tekshirib ber: xato bormi, nimani yaxshilasa bo'ladi? Tayyor yechim berma, yo'l ko'rsat.", code })}>🤖 AI tekshirsin</button>
        <button className="btn" onClick={() => { if (code === starter || window.confirm("Kodingiz asl misolga qaytarilsinmi?")) { setCode(starter); setRan(starter); setRun((r) => r + 1); } }}>↺ Asliga qaytarish</button>
        {mode === "py" && (
          <button className="btn" onClick={startTrace} disabled={tr?.st === "load"} title="Kod qanday bajarilishini qatorma-qator ko'ring">
            {tr?.st === "load" ? "⏳ Kuzatilmoqda…" : "👣 Qadamba-qadam"}
          </button>
        )}
        <button className="btn" onClick={() => setFull((f) => !f)} title={full ? "Oddiy ko'rinishga qaytish (Esc)" : "Kod maydonini butun ekranga kattalashtirish"} aria-pressed={full}>
          {full ? "🗗 Kichraytirish" : "⛶ To'liq ekran"}
        </button>
        <button className="btn pri" onClick={go}>▶ Ishga tushirish</button>
      </div>
      <div className="pg-body">
        <textarea
          ref={ta}
          className="pg-code"
          value={code}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={onKey}
          style={full ? undefined : { height }}
          aria-label="Kod"
        />
        <iframe
          key={run}
          className="pg-out"
          title="Natija"
          sandbox="allow-scripts"
          srcDoc={doc}
          style={{ ...(full ? {} : { height }), background: mode === "web" ? "#fff" : "#0b1020" }}
        />
      </div>
      {tr?.st === "load" && (
        <>
          <div className="tr-loading" role="status">⏳ Python kodni qatorma-qator kuzatyapti… (birinchi marta 10–20 soniya)</div>
          <iframe key={tr.n} ref={trFrame} title="Kuzatuvchi" sandbox="allow-scripts" srcDoc={trDoc} style={{ display: "none" }} />
        </>
      )}
      {tr?.st === "err" && <div className="msg err" style={{ marginTop: 10 }}>Qadamba-qadam ko&apos;rsatib bo&apos;lmadi: {tr.error}</div>}
      {tr?.st === "ok" && tr.data && <TraceView key={tr.n} code={tr.code} data={tr.data} onClose={() => setTr(null)} />}
    </div>
  );
  // to'liq ekranda body'ga ko'chiriladi: ota elementlardagi transform "fixed" ni buzmasin
  return full && typeof document !== "undefined" ? createPortal(ui, document.body) : ui;
}
