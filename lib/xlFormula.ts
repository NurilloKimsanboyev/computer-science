/* =====================================================================
   Mini-Excel formula dvigateli (brauzerda, serversiz).
   - Ajratgich: ";" yoki "," (ikkalasi ham qabul qilinadi); kasr — nuqta.
   - Funksiya nomlari: inglizcha va ruscha (СУММ, ЕСЛИ, ВПР…).
   - Qiymatlar: son, matn, mantiqiy, xato, diapazon. Sana — Excel seriya raqami.
   ===================================================================== */

export class XErr {
  constructor(public code: string, public why = "") {}
  toString() { return this.code; }
}
export type Scalar = number | string | boolean | XErr | null;
export type Range = { kind: "range"; c1: number; r1: number; c2: number; r2: number; vals: Scalar[][] };
type Val = Scalar | Range;

export type Sheet = {
  /** katak qiymati yoki formulasi ("=..."), masalan get(3, 2) — C2 */
  raw: (col: number, row: number) => string | number | boolean | null | undefined;
  maxRow: number;
  maxCol: number;
  /** "bugun" — sinovlarda barqaror natija uchun */
  today?: number;
};

export const ERR_UZ: Record<string, string> = {
  "#DIV/0!": "nolga bo'lish — bo'luvchi 0 yoki bo'sh katak",
  "#N/A": "qidirilgan qiymat topilmadi (yoki ortiqcha bo'sh joy bor)",
  "#VALUE!": "qiymat turi mos emas — masalan, matnni songa ko'paytirish",
  "#REF!": "havola noto'g'ri — jadvaldan tashqaridagi katak yoki ustun raqami juda katta",
  "#NAME?": "funksiya nomi noto'g'ri yozilgan yoki matn qo'shtirnoqsiz",
  "#NUM!": "son noto'g'ri — masalan, sanalar tartibi teskari",
  "#CYCLE!": "formula o'ziga o'zi murojaat qilyapti (aylanma havola)",
  "#SYNTAX": "formula yozilishida xato — qavs, qo'shtirnoq yoki ajratgich (;) tushib qolgan",
};

/* ───────────── manzillar ───────────── */
export const colToNum = (s: string) => s.toUpperCase().split("").reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
export const numToCol = (n: number) => {
  let s = "";
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
};
export const addr = (c: number, r: number) => numToCol(c) + r;

/* ───────────── sanalar (Excel 1900 tizimi) ───────────── */
const EPOCH = Date.UTC(1899, 11, 30);
export const dateToSerial = (y: number, m: number, d: number) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 86400000);
export const serialToDate = (s: number) => {
  const d = new Date(EPOCH + Math.floor(s) * 86400000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay() };
};
export const fmtDate = (s: number) => { const x = serialToDate(s); return `${String(x.d).padStart(2, "0")}.${String(x.m).padStart(2, "0")}.${x.y}`; };
export const todaySerial = () => { const n = new Date(); return dateToSerial(n.getFullYear(), n.getMonth() + 1, n.getDate()); };

/* ───────────── tokenlar ───────────── */
type Tok =
  | { t: "num"; v: number }
  | { t: "str"; v: string }
  | { t: "bool"; v: boolean }
  | { t: "ref"; c: number; r: number; ca: boolean; ra: boolean; text: string }
  | { t: "range"; c1: number; r1: number; c2: number; r2: number; text: string }
  | { t: "fn"; v: string }
  | { t: "op"; v: string }
  | { t: "("; } | { t: ")" } | { t: "sep" } | { t: "err"; v: string };

const RU: Record<string, string> = {
  СУММ: "SUM", СРЗНАЧ: "AVERAGE", МИН: "MIN", МАКС: "MAX", СЧЁТ: "COUNT", СЧЕТ: "COUNT", СЧЁТЗ: "COUNTA", СЧЕТЗ: "COUNTA", ОКРУГЛ: "ROUND", ABS: "ABS",
  ЕСЛИ: "IF", ЕСЛИМН: "IFS", И: "AND", ИЛИ: "OR", НЕ: "NOT", ЕСЛИОШИБКА: "IFERROR", ЕНД: "ISNA",
  СУММЕСЛИ: "SUMIF", СУММЕСЛИМН: "SUMIFS", СЧЁТЕСЛИ: "COUNTIF", СЧЕТЕСЛИ: "COUNTIF", СЧЁТЕСЛИМН: "COUNTIFS", СЧЕТЕСЛИМН: "COUNTIFS", СРЗНАЧЕСЛИ: "AVERAGEIF", СРЗНАЧЕСЛИМН: "AVERAGEIFS",
  ВПР: "VLOOKUP", ГПР: "HLOOKUP", ПРОСМОТРX: "XLOOKUP", ПРОСМОТРХ: "XLOOKUP", ИНДЕКС: "INDEX", ПОИСКПОЗ: "MATCH",
  ЛЕВСИМВ: "LEFT", ПРАВСИМВ: "RIGHT", ПСТР: "MID", ДЛСТР: "LEN", СЖПРОБЕЛЫ: "TRIM", ПРОПИСН: "UPPER", СТРОЧН: "LOWER", ПРОПНАЧ: "PROPER",
  СЦЕП: "CONCAT", СЦЕПИТЬ: "CONCATENATE", ОБЪЕДИНИТЬ: "TEXTJOIN", НАЙТИ: "FIND", ПОИСК: "SEARCH", ПОДСТАВИТЬ: "SUBSTITUTE", ТЕКСТ: "TEXT", ЗНАЧЕН: "VALUE",
  ДАТА: "DATE", СЕГОДНЯ: "TODAY", ГОД: "YEAR", МЕСЯЦ: "MONTH", ДЕНЬ: "DAY", РАЗНДАТ: "DATEDIF", ЧИСТРАБДНИ: "NETWORKDAYS", ДЕНЬНЕД: "WEEKDAY",
  ПРОМЕЖУТОЧНЫЕ_ИТОГИ: "SUBTOTAL", "ПРОМЕЖУТОЧНЫЕ.ИТОГИ": "SUBTOTAL", РАНГ: "RANK", НАИБОЛЬШИЙ: "LARGE", НАИМЕНЬШИЙ: "SMALL",
};
const BOOL_WORDS: Record<string, boolean> = { TRUE: true, FALSE: false, ИСТИНА: true, ЛОЖЬ: false };

function tokenize(src: string): Tok[] | XErr {
  const s = src.replace(/^\s*=/, "");
  const out: Tok[] = [];
  let i = 0;
  const refRe = /^(\$?)([A-Za-z]{1,2})(\$?)(\d{1,4})/;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '"') {
      let j = i + 1, v = "";
      while (j < s.length) {
        if (s[j] === '"') { if (s[j + 1] === '"') { v += '"'; j += 2; continue; } break; }
        v += s[j++];
      }
      if (j >= s.length) return new XErr("#SYNTAX", "qo'shtirnoq yopilmagan");
      out.push({ t: "str", v }); i = j + 1; continue;
    }
    if (/[0-9.]/.test(ch)) {
      const m = /^\d*\.?\d+(?:[eE][+-]?\d+)?/.exec(s.slice(i));
      if (!m) return new XErr("#SYNTAX", "son noto'g'ri");
      out.push({ t: "num", v: parseFloat(m[0]) }); i += m[0].length; continue;
    }
    if (ch === "(") { out.push({ t: "(" }); i++; continue; }
    if (ch === ")") { out.push({ t: ")" }); i++; continue; }
    if (ch === ";" || ch === ",") { out.push({ t: "sep" }); i++; continue; }
    const two = s.slice(i, i + 2);
    if (two === "<=" || two === ">=" || two === "<>") { out.push({ t: "op", v: two }); i += 2; continue; }
    if ("+-*/^&=<>%".includes(ch)) { out.push({ t: "op", v: ch }); i++; continue; }
    if (ch === "#") {
      const m = /^#(DIV\/0!|N\/A|VALUE!|REF!|NAME\?|NUM!)/.exec(s.slice(i));
      if (m) { out.push({ t: "err", v: m[0] }); i += m[0].length; continue; }
    }
    // diapazon: A1:B5 yoki A:A
    const rest = s.slice(i);
    const colRange = /^(\$?)([A-Za-z]{1,2}):(\$?)([A-Za-z]{1,2})(?![A-Za-z0-9(])/.exec(rest);
    if (colRange) {
      out.push({ t: "range", c1: colToNum(colRange[2]), r1: 1, c2: colToNum(colRange[4]), r2: 99999, text: colRange[0].toUpperCase() });
      i += colRange[0].length; continue;
    }
    const r1 = refRe.exec(rest);
    if (r1 && !/^[A-Za-z(]/.test(rest.slice(r1[0].length))) {
      const after = rest.slice(r1[0].length);
      const r2 = after.startsWith(":") ? refRe.exec(after.slice(1)) : null;
      if (r2) {
        out.push({ t: "range", c1: colToNum(r1[2]), r1: +r1[4], c2: colToNum(r2[2]), r2: +r2[4], text: (r1[0] + ":" + r2[0]).toUpperCase() });
        i += r1[0].length + 1 + r2[0].length; continue;
      }
      out.push({ t: "ref", c: colToNum(r1[2]), r: +r1[4], ca: !!r1[1], ra: !!r1[3], text: r1[0].toUpperCase() });
      i += r1[0].length; continue;
    }
    const w = /^[A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_.]*/.exec(rest);
    if (w) {
      const up = w[0].toUpperCase();
      i += w[0].length;
      let k = i; while (/\s/.test(s[k] ?? "")) k++;
      if (s[k] === "(") { out.push({ t: "fn", v: RU[up] ?? up }); continue; }
      if (up in BOOL_WORDS) { out.push({ t: "bool", v: BOOL_WORDS[up] }); continue; }
      return new XErr("#NAME?", `«${w[0]}» — noma'lum nom (matn bo'lsa, qo'shtirnoqqa oling)`);
    }
    return new XErr("#SYNTAX", `«${ch}» belgisi tushunarsiz`);
  }
  return out;
}

/* ───────────── sintaksis daraxti ───────────── */
type Node =
  | { k: "lit"; v: Scalar }
  | { k: "ref"; c: number; r: number }
  | { k: "range"; c1: number; r1: number; c2: number; r2: number }
  | { k: "un"; op: string; a: Node }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "pct"; a: Node }
  | { k: "call"; fn: string; args: Node[] };

function parse(toks: Tok[]): Node | XErr {
  let p = 0;
  const peek = () => toks[p];
  const fail = (why: string) => { throw new XErr("#SYNTAX", why); };
  const cmp = (): Node => {
    let a = cat();
    while (peek()?.t === "op" && ["=", "<>", "<", ">", "<=", ">="].includes((peek() as { v: string }).v)) { const op = (toks[p++] as { v: string }).v; a = { k: "bin", op, a, b: cat() }; }
    return a;
  };
  const cat = (): Node => {
    let a = add();
    while (peek()?.t === "op" && (peek() as { v: string }).v === "&") { p++; a = { k: "bin", op: "&", a, b: add() }; }
    return a;
  };
  const add = (): Node => {
    let a = mul();
    while (peek()?.t === "op" && ["+", "-"].includes((peek() as { v: string }).v)) { const op = (toks[p++] as { v: string }).v; a = { k: "bin", op, a, b: mul() }; }
    return a;
  };
  const mul = (): Node => {
    let a = pow();
    while (peek()?.t === "op" && ["*", "/"].includes((peek() as { v: string }).v)) { const op = (toks[p++] as { v: string }).v; a = { k: "bin", op, a, b: pow() }; }
    return a;
  };
  const pow = (): Node => {
    let a = unary();
    while (peek()?.t === "op" && (peek() as { v: string }).v === "^") { p++; a = { k: "bin", op: "^", a, b: unary() }; }
    return a;
  };
  const unary = (): Node => {
    const t = peek();
    if (t?.t === "op" && (t.v === "-" || t.v === "+")) { p++; return { k: "un", op: t.v, a: unary() }; }
    return postfix();
  };
  const postfix = (): Node => {
    let a = prim();
    while (peek()?.t === "op" && (peek() as { v: string }).v === "%") { p++; a = { k: "pct", a }; }
    return a;
  };
  const prim = (): Node => {
    const t = toks[p++];
    if (!t) return fail("formula tugallanmagan");
    switch (t.t) {
      case "num": return { k: "lit", v: t.v };
      case "str": return { k: "lit", v: t.v };
      case "bool": return { k: "lit", v: t.v };
      case "err": return { k: "lit", v: new XErr(t.v) };
      case "ref": return { k: "ref", c: t.c, r: t.r };
      case "range": return { k: "range", c1: Math.min(t.c1, t.c2), r1: Math.min(t.r1, t.r2), c2: Math.max(t.c1, t.c2), r2: Math.max(t.r1, t.r2) };
      case "(": { const e = cmp(); if (toks[p++]?.t !== ")") fail("qavs yopilmagan"); return e; }
      case "fn": {
        if (toks[p++]?.t !== "(") fail("funksiyadan keyin ( kerak");
        const args: Node[] = [];
        if (peek()?.t === ")") { p++; return { k: "call", fn: t.v, args }; }
        for (;;) {
          if (peek()?.t === "sep" || peek()?.t === ")") args.push({ k: "lit", v: null }); // bo'sh argument
          else args.push(cmp());
          const n = toks[p++];
          if (n?.t === ")") break;
          if (n?.t !== "sep") fail("argumentlar orasida ; yoki ) kerak");
        }
        return { k: "call", fn: t.v, args };
      }
      default: return fail("kutilmagan belgi");
    }
  };
  try {
    const n = cmp();
    if (p < toks.length) fail("ortiqcha belgilar bor — qavs yoki ; ni tekshiring");
    return n;
  } catch (e) {
    return e instanceof XErr ? e : new XErr("#SYNTAX");
  }
}

/* ───────────── yordamchilar ───────────── */
const isErr = (v: unknown): v is XErr => v instanceof XErr;
const isRange = (v: Val): v is Range => !!v && typeof v === "object" && (v as Range).kind === "range";
const flat = (v: Val): Scalar[] => (isRange(v) ? v.vals.flat() : [v]);

function num(v: Scalar): number | XErr {
  if (isErr(v)) return v;
  if (v === null || v === "") return 0;
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  const s = v.trim().replace(/\s/g, "").replace(",", ".");
  if (/^-?\d+(\.\d+)?%?$/.test(s)) return s.endsWith("%") ? parseFloat(s) / 100 : parseFloat(s);
  return new XErr("#VALUE!", `«${v}» — son emas (matn)`);
}
const str = (v: Scalar): string => (v === null ? "" : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : typeof v === "number" ? fmtNum(v) : isErr(v) ? v.code : v);
const bool = (v: Scalar): boolean | XErr => {
  if (isErr(v)) return v;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (v === null || v === "") return false;
  const u = v.toUpperCase();
  if (u === "TRUE" || u === "ИСТИНА") return true;
  if (u === "FALSE" || u === "ЛОЖЬ") return false;
  return new XErr("#VALUE!");
};
export const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1e10) / 1e10));

/** COUNTIF/SUMIFS shartlari: ">=60", "<>Toshkent", "*Samsung*", 5 */
function matcher(crit: Scalar): (v: Scalar) => boolean {
  if (typeof crit === "number") return (v) => (typeof v === "number" ? v === crit : typeof v === "string" && v.trim() !== "" && num(v) === crit);
  if (typeof crit === "boolean") return (v) => v === crit;
  const c = str(crit);
  const m = /^(<=|>=|<>|<|>|=)?(.*)$/s.exec(c)!;
  const op = m[1] ?? "=", rhs = m[2];
  const rn = rhs.trim() !== "" && !isErr(num(rhs)) ? (num(rhs) as number) : null;
  if (rn !== null && op !== "=" && op !== "<>") {
    return (v) => {
      if (typeof v !== "number") return false;
      return op === "<" ? v < rn : op === ">" ? v > rn : op === "<=" ? v <= rn : v >= rn;
    };
  }
  if (rn !== null) return (v) => { const eq = typeof v === "number" && v === rn; return op === "<>" ? !eq : eq; };
  if (op === "<" || op === ">" || op === "<=" || op === ">=") {
    const r = rhs.toLowerCase();
    return (v) => { if (typeof v !== "string") return false; const a = v.toLowerCase(); return op === "<" ? a < r : op === ">" ? a > r : op === "<=" ? a <= r : a >= r; };
  }
  const wild = /[*?]/.test(rhs);
  const re = wild ? new RegExp("^" + rhs.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "is") : null;
  const test = (v: Scalar) => {
    const s = v === null ? "" : str(v);
    return re ? re.test(s) : s.toLowerCase() === rhs.toLowerCase();
  };
  return op === "<>" ? (v) => !test(v) : test;
}

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const RU_MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];

function textFmt(v: number, f: string): string {
  const d = serialToDate(v);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const F = f.toLowerCase();
  if (/[dmyдмг]/i.test(f) && !/^[0#,.%]+$/.test(f)) {
    const ru = /[дмг]/i.test(f);
    return f
      .replace(/yyyy|гггг/gi, String(d.y))
      .replace(/yy|гг/gi, String(d.y).slice(2))
      .replace(/mmmm|мммм/gi, ru ? RU_MONTHS[d.m - 1] : EN_MONTHS[d.m - 1])
      .replace(/mmm|ммм/gi, (ru ? RU_MONTHS[d.m - 1] : EN_MONTHS[d.m - 1]).slice(0, 3))
      .replace(/mm|мм/gi, p2(d.m))
      .replace(/dd|дд/gi, p2(d.d));
  }
  if (F.includes("%")) return (v * 100).toFixed((F.split(".")[1] ?? "").replace(/[^0]/g, "").length) + "%";
  const dec = (F.split(".")[1] ?? "").replace(/[^0#]/g, "").length;
  let s = v.toFixed(dec);
  if (F.includes(",")) { const [a, b] = s.split("."); s = a.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (b ? "." + b : ""); }
  return s;
}

/* ───────────── hisoblovchi ───────────── */
export type EvalResult = { value: Scalar; refs: { c1: number; r1: number; c2: number; r2: number }[]; error?: string };

export class Engine {
  private cache = new Map<string, Scalar>();
  private stack = new Set<string>();
  constructor(private sh: Sheet) {}

  cell(c: number, r: number): Scalar {
    const k = `${c}:${r}`;
    if (this.cache.has(k)) return this.cache.get(k)!;
    if (this.stack.has(k)) return new XErr("#CYCLE!");
    const raw = this.sh.raw(c, r);
    let v: Scalar;
    if (raw === undefined || raw === null || raw === "") v = null;
    else if (typeof raw === "string" && raw.startsWith("=")) {
      this.stack.add(k);
      v = this.formula(raw).value;
      this.stack.delete(k);
    } else v = raw as Scalar;
    this.cache.set(k, v);
    return v;
  }

  private rng(n: { c1: number; r1: number; c2: number; r2: number }): Range {
    const r2 = Math.min(n.r2, this.sh.maxRow), c2 = Math.min(n.c2, this.sh.maxCol);
    const vals: Scalar[][] = [];
    for (let r = n.r1; r <= r2; r++) { const row: Scalar[] = []; for (let c = n.c1; c <= c2; c++) row.push(this.cell(c, r)); vals.push(row); }
    return { kind: "range", c1: n.c1, r1: n.r1, c2, r2, vals };
  }

  formula(src: string): EvalResult {
    const toks = tokenize(src);
    if (isErr(toks)) return { value: toks, refs: [], error: toks.why };
    const refs: EvalResult["refs"] = [];
    for (const t of toks) {
      if (t.t === "ref") refs.push({ c1: t.c, r1: t.r, c2: t.c, r2: t.r });
      if (t.t === "range") refs.push({ c1: t.c1, r1: t.r1, c2: Math.min(t.c2, this.sh.maxCol), r2: Math.min(t.r2, this.sh.maxRow) });
    }
    const ast = parse(toks);
    if (isErr(ast)) return { value: ast, refs, error: ast.why };
    try {
      let v = this.ev(ast);
      if (isRange(v)) v = v.vals.length === 1 && v.vals[0].length === 1 ? v.vals[0][0] : new XErr("#VALUE!", "natija bitta katak emas, diapazon");
      return { value: v, refs, error: isErr(v) ? v.why : undefined };
    } catch (e) {
      const x = e instanceof XErr ? e : new XErr("#VALUE!");
      return { value: x, refs, error: x.why };
    }
  }

  private sc(n: Node): Scalar {
    const v = this.ev(n);
    if (isRange(v)) return v.vals.length === 1 && v.vals[0].length === 1 ? v.vals[0][0] : new XErr("#VALUE!", "bu yerda bitta katak kerak, diapazon emas");
    return v;
  }
  private n(nd: Node): number { const v = num(this.sc(nd)); if (isErr(v)) throw v; return v; }
  private s(nd: Node): string { const v = this.sc(nd); if (isErr(v)) throw v; return str(v); }
  private r(nd: Node): Range {
    const v = this.ev(nd);
    if (isRange(v)) return v;
    if (nd.k === "ref") return this.rng({ c1: nd.c, r1: nd.r, c2: nd.c, r2: nd.r });
    throw new XErr("#VALUE!", "bu yerda diapazon kerak (masalan A2:A10)");
  }

  private ev(n: Node): Val {
    switch (n.k) {
      case "lit": return n.v;
      case "ref": return this.cell(n.c, n.r);
      case "range": return this.rng(n);
      case "pct": return this.n(n.a) / 100;
      case "un": { const v = this.n(n.a); return n.op === "-" ? -v : v; }
      case "bin": {
        if (n.op === "&") { const a = this.sc(n.a), b = this.sc(n.b); if (isErr(a)) return a; if (isErr(b)) return b; return str(a) + str(b); }
        if (["=", "<>", "<", ">", "<=", ">="].includes(n.op)) {
          const a = this.sc(n.a), b = this.sc(n.b);
          if (isErr(a)) return a; if (isErr(b)) return b;
          let d: number;
          const an = a === null ? (typeof b === "string" ? "" : 0) : a, bn = b === null ? (typeof a === "string" ? "" : 0) : b;
          if (typeof an === "number" && typeof bn === "number") d = an - bn;
          else if (typeof an === "string" && typeof bn === "string") d = an.toLowerCase() < bn.toLowerCase() ? -1 : an.toLowerCase() > bn.toLowerCase() ? 1 : 0;
          else if (typeof an === "boolean" && typeof bn === "boolean") d = Number(an) - Number(bn);
          else d = typeof an === "number" ? -1 : typeof bn === "number" ? 1 : typeof an === "string" ? -1 : 1; // Excel: son < matn < mantiqiy
          return n.op === "=" ? d === 0 : n.op === "<>" ? d !== 0 : n.op === "<" ? d < 0 : n.op === ">" ? d > 0 : n.op === "<=" ? d <= 0 : d >= 0;
        }
        const a = this.n(n.a), b = this.n(n.b);
        if (n.op === "+") return a + b;
        if (n.op === "-") return a - b;
        if (n.op === "*") return a * b;
        if (n.op === "/") return b === 0 ? new XErr("#DIV/0!") : a / b;
        return Math.pow(a, b);
      }
      case "call": return this.call(n.fn, n.args);
    }
  }

  private nums(args: Node[]): number[] {
    const out: number[] = [];
    for (const a of args) {
      const v = this.ev(a);
      if (isRange(v)) { for (const x of v.vals.flat()) { if (isErr(x)) throw x; if (typeof x === "number") out.push(x); } }
      else { const x = num(v); if (isErr(x)) throw x; out.push(x); }
    }
    return out;
  }

  private call(fn: string, a: Node[]): Val {
    const need = (k: number, m = k) => { if (a.length < k || a.length > m) throw new XErr("#VALUE!", `${fn} uchun ${k === m ? k : `${k}–${m}`} ta argument kerak, ${a.length} ta berildi`); };
    switch (fn) {
      case "SUM": return this.nums(a).reduce((x, y) => x + y, 0);
      case "AVERAGE": { const v = this.nums(a); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : new XErr("#DIV/0!", "o'rtacha uchun son yo'q"); }
      case "MIN": { const v = this.nums(a); return v.length ? Math.min(...v) : 0; }
      case "MAX": { const v = this.nums(a); return v.length ? Math.max(...v) : 0; }
      case "COUNT": return a.flatMap((x) => flat(this.ev(x))).filter((x) => typeof x === "number").length;
      case "COUNTA": return a.flatMap((x) => flat(this.ev(x))).filter((x) => x !== null && x !== "").length;
      case "ROUND": { need(1, 2); const f = Math.pow(10, a[1] ? this.n(a[1]) : 0); return Math.round(this.n(a[0]) * f + (this.n(a[0]) >= 0 ? 1e-9 : -1e-9)) / f; }
      case "ABS": need(1); return Math.abs(this.n(a[0]));
      case "LARGE": case "SMALL": { need(2); const v = this.nums([a[0]]).sort((x, y) => (fn === "LARGE" ? y - x : x - y)); const k = this.n(a[1]); return v[k - 1] ?? new XErr("#NUM!"); }
      case "RANK": { need(2, 3); const x = this.n(a[0]); const v = this.nums([a[1]]); const asc = a[2] ? this.n(a[2]) !== 0 : false; return 1 + v.filter((y) => (asc ? y < x : y > x)).length; }
      case "IF": {
        need(2, 3);
        const c = bool(this.sc(a[0])); if (isErr(c)) return c;
        return c ? this.sc(a[1]) : a[2] ? this.sc(a[2]) : false;
      }
      case "IFS": {
        if (a.length < 2 || a.length % 2) throw new XErr("#VALUE!", "IFS: shart va natija juft-juft bo'lishi kerak");
        for (let i = 0; i < a.length; i += 2) { const c = bool(this.sc(a[i])); if (isErr(c)) return c; if (c) return this.sc(a[i + 1]); }
        return new XErr("#N/A", "IFS: hech bir shart bajarilmadi (oxiriga TRUE; ... qo'shing)");
      }
      case "AND": case "OR": {
        const vs = a.flatMap((x) => flat(this.ev(x))).filter((x) => x !== null);
        const bs = vs.map(bool);
        const e = bs.find(isErr); if (e) return e;
        return fn === "AND" ? bs.every(Boolean) : bs.some(Boolean);
      }
      case "NOT": { need(1); const b = bool(this.sc(a[0])); return isErr(b) ? b : !b; }
      case "IFERROR": { need(2); let v: Scalar; try { v = this.sc(a[0]); } catch (e) { v = e instanceof XErr ? e : new XErr("#VALUE!"); } return isErr(v) ? this.sc(a[1]) : v; }
      case "ISNA": { need(1); let v: Scalar; try { v = this.sc(a[0]); } catch (e) { v = e as XErr; } return isErr(v) && v.code === "#N/A"; }
      case "COUNTIF": { need(2); const r = this.r(a[0]).vals.flat(); const m = matcher(this.sc(a[1])); return r.filter(m).length; }
      case "SUMIF": case "AVERAGEIF": {
        need(2, 3);
        const cr = this.r(a[0]); const m = matcher(this.sc(a[1]));
        const sr = a[2] ? this.r(a[2]) : cr;
        const xs: number[] = [];
        cr.vals.forEach((row, i) => row.forEach((v, j) => { if (m(v)) { const s = sr.vals[i]?.[j]; if (typeof s === "number") xs.push(s); } }));
        if (fn === "SUMIF") return xs.reduce((x, y) => x + y, 0);
        return xs.length ? xs.reduce((x, y) => x + y, 0) / xs.length : new XErr("#DIV/0!", "shartga mos qator yo'q");
      }
      case "COUNTIFS": case "SUMIFS": case "AVERAGEIFS": {
        const off = fn === "COUNTIFS" ? 0 : 1;
        if ((a.length - off) < 2 || (a.length - off) % 2) throw new XErr("#VALUE!", `${fn}: diapazon va shart juft-juft bo'lishi kerak`);
        const sr = off ? this.r(a[0]) : null;
        const pairs: { r: Range; m: (v: Scalar) => boolean }[] = [];
        for (let i = off; i < a.length; i += 2) pairs.push({ r: this.r(a[i]), m: matcher(this.sc(a[i + 1])) });
        const rows = pairs[0].r.vals.length;
        if (pairs.some((p) => p.r.vals.length !== rows) || (sr && sr.vals.length !== rows)) throw new XErr("#VALUE!", "diapazonlar o'lchami bir xil bo'lishi kerak");
        let cnt = 0; const xs: number[] = [];
        for (let i = 0; i < rows; i++) {
          if (pairs.every((p) => p.m(p.r.vals[i][0]))) { cnt++; const s = sr?.vals[i][0]; if (typeof s === "number") xs.push(s); }
        }
        if (fn === "COUNTIFS") return cnt;
        if (fn === "SUMIFS") return xs.reduce((x, y) => x + y, 0);
        return xs.length ? xs.reduce((x, y) => x + y, 0) / xs.length : new XErr("#DIV/0!", "shartga mos qator yo'q");
      }
      case "VLOOKUP": case "HLOOKUP": {
        need(3, 4);
        const key = this.sc(a[0]); if (isErr(key)) return key;
        const t = this.r(a[1]); const idx = this.n(a[2]);
        const approx = a[3] ? bool(this.sc(a[3])) : true;
        const lines = fn === "VLOOKUP" ? t.vals : t.vals[0].map((_, j) => t.vals.map((row) => row[j]));
        const width = lines[0]?.length ?? 0;
        if (idx < 1 || idx > width) return new XErr("#REF!", `ustun raqami ${idx} — jadvalda faqat ${width} ta ustun bor`);
        const eq = matcher(typeof key === "string" ? key.replace(/[*?]/g, (x) => x) : key);
        if (approx === false) {
          for (const line of lines) if (line[0] !== null && (typeof key === "number" ? line[0] === key : eq(line[0]))) return line[idx - 1];
          return new XErr("#N/A", `«${str(key)}» birinchi ustunda topilmadi`);
        }
        let best: Scalar[] | null = null;
        for (const line of lines) { const v = line[0]; if (typeof v === "number" && typeof key === "number" && v <= key) best = line; }
        return best ? best[idx - 1] : new XErr("#N/A", "taqribiy qidiruv: mos qiymat yo'q (oxirgi argumentni FALSE qiling)");
      }
      case "XLOOKUP": {
        need(3, 6);
        const key = this.sc(a[0]); if (isErr(key)) return key;
        const lk = this.r(a[1]).vals.flat(); const rt = this.r(a[2]);
        const rv = rt.vals.length === 1 ? rt.vals[0] : rt.vals.map((r) => r[0]);
        if (lk.length !== rv.length) throw new XErr("#VALUE!", "qidiruv va natija diapazonlari uzunligi teng bo'lishi kerak");
        const i = lk.findIndex((v) => (typeof key === "number" ? v === key : typeof v === "string" && typeof key === "string" && v.toLowerCase() === key.toLowerCase()));
        if (i >= 0) return rv[i];
        return a[3] && !(a[3].k === "lit" && a[3].v === null) ? this.sc(a[3]) : new XErr("#N/A", `«${str(key)}» topilmadi`);
      }
      case "INDEX": {
        need(2, 3);
        const t = this.r(a[0]); let r = this.n(a[1]); let c = a[2] ? this.n(a[2]) : 1;
        if (t.vals.length === 1 && !a[2]) { c = r; r = 1; }
        const v = t.vals[r - 1]?.[c - 1];
        return v === undefined ? new XErr("#REF!", "INDEX: qator yoki ustun raqami diapazondan tashqarida") : v;
      }
      case "MATCH": {
        need(2, 3);
        const key = this.sc(a[0]); const lk = this.r(a[1]).vals.flat(); const type = a[2] ? this.n(a[2]) : 1;
        if (type === 0) { const m = matcher(key); const i = lk.findIndex((v) => (typeof key === "number" ? v === key : m(v))); return i >= 0 ? i + 1 : new XErr("#N/A", `«${str(key)}» topilmadi`); }
        let best = -1; lk.forEach((v, i) => { if (typeof v === "number" && typeof key === "number" && v <= key) best = i; });
        return best >= 0 ? best + 1 : new XErr("#N/A");
      }
      case "LEFT": case "RIGHT": { need(1, 2); const s = this.s(a[0]); const k = a[1] ? this.n(a[1]) : 1; if (k < 0) return new XErr("#VALUE!"); return fn === "LEFT" ? s.slice(0, k) : k === 0 ? "" : s.slice(-k); }
      case "MID": { need(3); const s = this.s(a[0]); const st = this.n(a[1]), k = this.n(a[2]); if (st < 1 || k < 0) return new XErr("#VALUE!"); return s.substr(st - 1, k); }
      case "LEN": need(1); return this.s(a[0]).length;
      case "TRIM": need(1); return this.s(a[0]).replace(/ +/g, " ").trim();
      case "UPPER": need(1); return this.s(a[0]).toUpperCase();
      case "LOWER": need(1); return this.s(a[0]).toLowerCase();
      case "PROPER": need(1); return this.s(a[0]).toLowerCase().replace(/(^|[^a-zа-яё'ʻ’])([a-zа-яё])/gi, (_, p, c) => p + c.toUpperCase());
      case "CONCAT": case "CONCATENATE": return a.flatMap((x) => flat(this.ev(x))).map((v) => { if (isErr(v)) throw v; return str(v); }).join("");
      case "TEXTJOIN": {
        if (a.length < 3) throw new XErr("#VALUE!", "TEXTJOIN(ajratgich; TRUE; diapazon)");
        const sep = this.s(a[0]); const skip = bool(this.sc(a[1]));
        return a.slice(2).flatMap((x) => flat(this.ev(x))).map((v) => (v === null ? "" : str(v))).filter((v) => !(skip && v === "")).join(sep);
      }
      case "FIND": case "SEARCH": {
        need(2, 3);
        const what = this.s(a[0]); const s = this.s(a[1]); const st = a[2] ? this.n(a[2]) : 1;
        const i = fn === "FIND" ? s.indexOf(what, st - 1) : s.toLowerCase().indexOf(what.toLowerCase(), st - 1);
        return i >= 0 ? i + 1 : new XErr("#VALUE!", `«${what}» matnda topilmadi`);
      }
      case "SUBSTITUTE": { need(3, 4); return this.s(a[0]).split(this.s(a[1])).join(this.s(a[2])); }
      case "VALUE": { need(1); return num(this.sc(a[0])); }
      case "TEXT": { need(2); return textFmt(this.n(a[0]), this.s(a[1])); }
      case "DATE": { need(3); return dateToSerial(this.n(a[0]), this.n(a[1]), this.n(a[2])); }
      case "TODAY": need(0); return this.sh.today ?? todaySerial();
      case "YEAR": need(1); return serialToDate(this.n(a[0])).y;
      case "MONTH": need(1); return serialToDate(this.n(a[0])).m;
      case "DAY": need(1); return serialToDate(this.n(a[0])).d;
      case "WEEKDAY": { need(1, 2); const d = serialToDate(this.n(a[0])).dow; const t = a[1] ? this.n(a[1]) : 1; return t === 2 ? ((d + 6) % 7) + 1 : d + 1; }
      case "DATEDIF": {
        need(3);
        const s1 = this.n(a[0]), s2 = this.n(a[1]); const u = this.s(a[2]).toUpperCase();
        if (s2 < s1) return new XErr("#NUM!", "DATEDIF: boshlanish sanasi tugash sanasidan keyin");
        const x = serialToDate(s1), y = serialToDate(s2);
        let months = (y.y - x.y) * 12 + (y.m - x.m); if (y.d < x.d) months--;
        if (u === "Y") return Math.floor(months / 12);
        if (u === "M") return months;
        if (u === "D") return Math.floor(s2) - Math.floor(s1);
        if (u === "YM") return months % 12;
        return new XErr("#NUM!", "DATEDIF birligi: \"Y\", \"M\", \"D\" yoki \"YM\"");
      }
      case "NETWORKDAYS": {
        need(2, 3);
        let s1 = Math.floor(this.n(a[0])), s2 = Math.floor(this.n(a[1])); const sign = s2 < s1 ? -1 : 1; if (sign < 0) [s1, s2] = [s2, s1];
        let k = 0; for (let d = s1; d <= s2; d++) { const w = serialToDate(d).dow; if (w !== 0 && w !== 6) k++; }
        return k * sign;
      }
      case "SUBTOTAL": {
        if (a.length < 2) throw new XErr("#VALUE!");
        const code = this.n(a[0]) % 100; const v = this.nums(a.slice(1));
        if (code === 9) return v.reduce((x, y) => x + y, 0);
        if (code === 1) return v.length ? v.reduce((x, y) => x + y, 0) / v.length : new XErr("#DIV/0!");
        if (code === 2) return v.length;
        if (code === 4) return Math.max(...v);
        if (code === 5) return Math.min(...v);
        return new XErr("#VALUE!", "SUBTOTAL kodi: 1 (o'rtacha), 2 (soni), 4 (max), 5 (min), 9 (yig'indi)");
      }
      default:
        throw new XErr("#NAME?", `«${fn}» funksiyasi yo'q yoki bu mashq maydonida qo'llab-quvvatlanmaydi`);
    }
  }
}

/** Natijani katakda ko'rinadigan matnga aylantiradi */
export function display(v: Scalar, opts?: { date?: boolean; money?: boolean }): string {
  if (v === null) return "";
  if (isErr(v)) return v.code === "#SYNTAX" ? "#XATO" : v.code;
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "number") {
    if (opts?.date) return fmtDate(v);
    if (opts?.money || Math.abs(v) >= 10000) return (Math.round(v * 100) / 100).toLocaleString("ru-RU").replace(/ /g, " ");
    return fmtNum(Math.round(v * 1e6) / 1e6);
  }
  return v;
}

/** Ikki natija tengmi (topshiriqni tekshirish uchun) */
export function same(a: Scalar, b: Scalar): boolean {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  if (typeof a === "string" && typeof b === "string") return a.trim().toLowerCase() === b.trim().toLowerCase();
  return a === b;
}
export const isError = isErr;
