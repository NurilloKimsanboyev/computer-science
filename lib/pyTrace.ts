/**
 * Python kodini qadamba-qadam bajarish (Pyodide + sys.settrace).
 * Sandbox iframe ichida ishlaydi va natijani parent oynaga postMessage bilan yuboradi.
 */

export type TraceVar = [type: string, repr: string];
export type TraceFile = { n: string; d: boolean; s: number; c?: string };
export type TraceStep = {
  /** keyingi bajariladigan qator (null — dastur tugadi) */
  ln: number | null;
  ev: "line" | "return" | "end";
  /** funksiya nomi (global darajada null) */
  fn: string | null;
  g: Record<string, TraceVar>;
  l: Record<string, TraceVar>;
  /** shu paytgacha chiqqan natija uzunligi */
  o: number;
  f: TraceFile[];
  /** return hodisasida qaytgan qiymat */
  rv?: string;
};
export type TraceError = { kind: "error" | "limit" | "syntax"; type?: string; msg?: string; ln?: number | null };
export type TraceData = { steps: TraceStep[]; out: string; err: TraceError | null };

export const TRACE_MAX = 400;

const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

const TRACER = String.raw`
import sys, os, json, builtins

_MAX = ${TRACE_MAX}
_out = []
_steps = []
_ns = {"__name__": "__main__"}
_HIDE = {"<genexpr>", "<listcomp>", "<dictcomp>", "<setcomp>", "<lambda>"}
try:
    _base = set(os.listdir("."))
except Exception:
    _base = set()

class _Stop(Exception):
    pass

class _W:
    def write(self, s):
        _out.append(s)
        return len(s)
    def flush(self):
        pass

def _val(v):
    t = type(v).__name__
    if t == "module":
        return None
    if t in ("function", "builtin_function_or_method"):
        return ["funksiya", getattr(v, "__name__", "?") + "()"]
    if t == "type":
        return ["class", v.__name__]
    if hasattr(v, "closed") and hasattr(v, "mode") and hasattr(v, "name"):
        return ["fayl", "<" + str(v.name) + ", rejim='" + str(v.mode) + "', " + ("yopiq" if v.closed else "ochiq") + ">"]
    try:
        r = repr(v)
    except Exception:
        r = "?"
    if len(r) > 90:
        r = r[:87] + "…"
    return [t, r]

def _vars(d):
    res = {}
    for k, v in list(d.items()):
        if k.startswith("_"):
            continue
        x = _val(v)
        if x is not None:
            res[k] = x
    return res

def _files():
    res = []
    try:
        for n in sorted(os.listdir(".")):
            if n in _base:
                continue
            if os.path.isdir(n):
                res.append({"n": n, "d": True, "s": len(os.listdir(n))})
            else:
                sz = os.path.getsize(n)
                item = {"n": n, "d": False, "s": sz}
                if sz <= 600:
                    try:
                        with builtins.open(n, encoding="utf-8") as fh:
                            item["c"] = fh.read()
                    except Exception:
                        pass
                res.append(item)
            if len(res) >= 12:
                break
    except Exception:
        pass
    return res

def _tr(frame, event, arg):
    co = frame.f_code
    if co.co_filename != "<kod>" or co.co_name in _HIDE:
        return None
    if event in ("line", "return"):
        top = co.co_name == "<module>"
        if event == "return" and top:
            return _tr
        if len(_steps) >= _MAX:
            raise _Stop()
        st = {
            "ln": frame.f_lineno, "ev": event, "fn": None if top else co.co_name,
            "g": _vars(_ns), "l": {} if top else _vars(frame.f_locals),
            "o": sum(len(x) for x in _out), "f": _files(),
        }
        if event == "return":
            x = _val(arg)
            st["rv"] = x[1] if x else "None"
        _steps.append(st)
    return _tr

_err = None
try:
    _code = compile(_SRC, "<kod>", "exec")
except SyntaxError as e:
    _code = None
    _err = {"kind": "syntax", "type": type(e).__name__, "msg": str(e.msg), "ln": e.lineno}

if _code is not None:
    _old = sys.stdout
    sys.stdout = _W()
    sys.settrace(_tr)
    try:
        exec(_code, _ns)
    except _Stop:
        _err = {"kind": "limit"}
    except BaseException as e:
        tb = e.__traceback__
        ln = None
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "<kod>":
                ln = tb.tb_lineno
            tb = tb.tb_next
        _err = {"kind": "error", "type": type(e).__name__, "msg": str(e), "ln": ln}
    finally:
        sys.settrace(None)
        sys.stdout = _old

_steps.append({"ln": None, "ev": "end", "fn": None, "g": _vars(_ns), "l": {}, "o": sum(len(x) for x in _out), "f": _files()})
json.dumps({"steps": _steps, "out": "".join(_out), "err": _err})
`;

/** Iframe uchun HTML: Python yuklanadi, kod kuzatiladi, natija parent'ga yuboriladi */
export function buildTraceDoc(code: string): string {
  const safe = (s: string) => s.replace(/<\/script/gi, "<\\/script");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>
<script src="${PYODIDE}pyodide.js"></script>
<script>
(async function(){
  function send(m){ parent.postMessage(Object.assign({ __pytrace: true }, m), "*"); }
  try{
    var py = await loadPyodide({ indexURL: "${PYODIDE}" });
    py.globals.set("_SRC", document.getElementById("src").textContent);
    var json = await py.runPythonAsync(document.getElementById("tracer").textContent);
    send({ ok: true, data: json });
  }catch(e){
    send({ ok: false, error: String(e && e.message || e).split("\\n").slice(-2).join(" ") });
  }
})();
</script>
<script type="text/plain" id="tracer">${safe(TRACER)}</script>
<script type="text/plain" id="src">${safe(code)}</script>
</body></html>`;
}
