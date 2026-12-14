// Speaking savollar banki: tekshirish (cleanBank) va fayldan o'qish (parseBankText).
// Server ham, admin sahifasi ham shu qoidalardan foydalanadi.
import type { Bank, Part, Picture } from "./types";
import defaultBankRaw from "./multilevel.json";

export const DEFAULT_BANK = defaultBankRaw as Bank;
export const BANK_PARTS: Part[] = ["p11", "p12", "p2", "p3"];
/** Imtihon har bir bo'limdan shuncha savol/to'plam oladi — bundan kam bo'lsa saqlanmaydi */
export const BANK_MIN: Record<Part, number> = { p11: 3, p12: 1, p2: 1, p3: 1 };
export const BANK_LIMIT = 1000;

const MAX_Q = 300;
const MAX_CAP = 120;
const line = (v: unknown, n = MAX_Q) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
const emojiOf = (v: unknown) => line(v, 24);

function pic(v: any): Picture | null {
  const caption = line(v?.caption, MAX_CAP);
  if (!caption) return null;
  const p: Picture = { caption };
  const e = emojiOf(v?.emoji);
  if (e) p.emoji = e;
  const s = line(v?.search, MAX_CAP);
  if (s) p.search = s;
  return p;
}
const qs = (v: unknown, n: number) => (Array.isArray(v) ? v.map((x) => line(x)).filter(Boolean) : []).slice(0, n);

/** Bitta element to'g'rimi? Xato bo'lsa — o'zbekcha sabab, aks holda null. */
export function itemError(part: Part, x: any): string | null {
  if (part === "p11") return line(x) ? null : "Savol bo'sh";
  if (part === "p12") {
    if (!pic(x?.a)) return "1-rasm izohi yo'q";
    if (!pic(x?.b)) return "2-rasm izohi yo'q";
    return qs(x?.questions, 9).length === 3 ? null : "Aynan 3 ta savol bo'lishi kerak";
  }
  if (part === "p2") {
    if (!pic(x)) return "Rasm izohi yo'q";
    return qs(x?.questions, 9).length === 3 ? null : "Aynan 3 ta savol bo'lishi kerak";
  }
  if (!line(x?.topic)) return "Mavzu (fikr) yo'q";
  const f = qs(x?.for, 9).length, a = qs(x?.against, 9).length;
  if (f < 2 || f > 5) return "«For» fikrlari 2–5 ta bo'lishi kerak";
  if (a < 2 || a > 5) return "«Against» fikrlari 2–5 ta bo'lishi kerak";
  return null;
}

function cleanItem(part: Part, x: any): any {
  if (part === "p11") return line(x);
  if (part === "p12") return { a: pic(x.a), b: pic(x.b), questions: qs(x.questions, 3) };
  if (part === "p2") return { ...pic(x), questions: qs(x.questions, 3) };
  return { topic: line(x.topic), for: qs(x.for, 5), against: qs(x.against, 5) };
}

/** Kelgan bankni tozalaydi. strict=true bo'lsa — birinchi xatoda Error (saqlashda). */
export function cleanBank(raw: unknown, strict = false): Bank {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out = { p11: [], p12: [], p2: [], p3: [] } as unknown as Record<Part, any[]>;
  for (const p of BANK_PARTS) {
    const arr = Array.isArray(r[p]) ? (r[p] as unknown[]).slice(0, BANK_LIMIT) : [];
    arr.forEach((x, i) => {
      const err = itemError(p, x);
      if (err) {
        if (strict) throw new Error(`${PART_LABEL[p]}, ${i + 1}-element: ${err}`);
        return;
      }
      out[p].push(cleanItem(p, x));
    });
    if (out[p].length < BANK_MIN[p]) {
      if (strict) throw new Error(`${PART_LABEL[p]} bo'limida kamida ${BANK_MIN[p]} ta ${p === "p11" ? "savol" : "to'plam"} bo'lishi kerak.`);
      out[p] = (DEFAULT_BANK[p] as any[]).slice();
    }
  }
  return out as unknown as Bank;
}

export const PART_LABEL: Record<Part, string> = { p11: "Part 1.1", p12: "Part 1.2", p2: "Part 2", p3: "Part 3" };

/* ------------------------------------------------------------------------------------------------
 * Fayl formati (Word, PDF yoki .txt). Bo'limlar sarlavha bilan boshlanadi:
 *   PART 1.1            — har qatorda bitta savol (raqam bilan yoki raqamsiz)
 *   PART 1.2            — har to'plam: "Rasm 1: izoh | emoji", "Rasm 2: izoh | emoji" va 3 ta savol
 *   PART 2              — har to'plam: "Rasm: izoh | emoji" va 3 ta savol
 *   PART 3              — har to'plam: "Mavzu: ...", keyin "For: ..." va "Against: ..." qatorlari
 * Emoji ixtiyoriy. "#" bilan boshlangan qatorlar — izoh, o'qilmaydi. Birinchi sarlavhadan oldingi matn ham o'qilmaydi.
 * ---------------------------------------------------------------------------------------------- */
export type ParseIssue = { line: number; text: string; error: string };
export type ParseResult = { bank: Record<Part, any[]>; issues: ParseIssue[] };

const HEAD = /^(?:part|qism|bo['ʻ’`]?lim)\s*([123](?:\s*[.,]\s*[12])?)\b[\s:.\-–—]*$/i;
const PIC1 = /^(?:rasm|picture|image)\s*(?:1|a)\s*[:.\-–—)]\s*(.+)$/i;
const PIC2 = /^(?:rasm|picture|image)\s*(?:2|b)\s*[:.\-–—)]\s*(.+)$/i;
const PIC = /^(?:rasm|picture|image)\s*[:.\-–—]\s*(.+)$/i;
const TOPIC = /^(?:mavzu|topic|statement|fikr)\s*[:.\-–—]\s*(.+)$/i;
const FOR = /^(?:for|tarafdor|\+)\s*[:.\-–—)]?\s*(.+)$/i;
const AGAINST = /^(?:against|qarshi|-|–|—)\s*[:.\-–—)]?\s*(.+)$/i;
const NUM = /^\s*(?:\(?\d{1,3}[.)]|[•●▪◦\-–*]|q\d{1,3}[.:)])\s*/i;

function picFrom(s: string): Picture {
  const [cap, emo] = s.split("|");
  const p: Picture = { caption: line(cap, MAX_CAP) };
  const e = emojiOf(emo);
  if (e) p.emoji = e;
  return p;
}

/** Fayldan olingan matnni bo'limlarga ajratadi. Xato topilsa — qator raqami bilan qaytaradi. */
export function parseBankText(text: string): ParseResult {
  const bank = { p11: [], p12: [], p2: [], p3: [] } as unknown as Record<Part, any[]>;
  const issues: ParseIssue[] = [];
  let part: Part | null = null;
  let cur: any = null;
  let curLine = 0;

  const flush = () => {
    if (!cur || !part) return (cur = null);
    const err = itemError(part, cur);
    if (err) issues.push({ line: curLine, text: cur.__head || "", error: `${PART_LABEL[part]}: ${err}` });
    else bank[part].push(cleanItem(part, cur));
    cur = null;
  };

  // PDF uzun savolni bir necha qatorga bo'ladi: kichik harf bilan boshlangan, raqamsiz qator — oldingi qatorning davomi
  const lines = text.replace(/\r/g, "").split("\n");
  let prevAt = -1;
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i].replace(/\u00a0/g, " ").trim();
    if (!cur) continue;
    const prev = prevAt >= 0 ? lines[prevAt].replace(/\u00a0/g, " ").trim() : "";
    if (/^[a-z(“"']/.test(cur) && prev && !prev.startsWith("#") && !/[?!.:]$/.test(prev) && !HEAD.test(prev)) {
      lines[prevAt] = `${prev} ${cur}`;
      lines[i] = "";
      continue;
    }
    prevAt = i;
  }
  lines.forEach((raw, i) => {
    const n = i + 1;
    const s = raw.replace(/ /g, " ").trim();
    if (!s || s.startsWith("#") || /^[=_\-–—*]{3,}$/.test(s)) return;
    const h = s.replace(/^[\s#*]+/, "").match(HEAD);
    if (h) {
      flush();
      const k = h[1].replace(/\s|,/g, "").replace(",", ".");
      part = k === "1.1" ? "p11" : k === "1.2" ? "p12" : k === "2" ? "p2" : k === "3" ? "p3" : null;
      if (!part) issues.push({ line: n, text: s, error: "Noma'lum bo'lim (PART 1.1, 1.2, 2 yoki 3 bo'lishi kerak)" });
      return;
    }
    // Birinchi «PART …» sarlavhasidan oldingi matn (kirish, qoidalar) o'qilmaydi
    if (!part) return;
    const body = s.replace(NUM, "").trim();
    if (!body) return;

    if (part === "p11") {
      bank.p11.push(line(body));
      return;
    }
    if (part === "p12") {
      let m = body.match(PIC1);
      if (m) { flush(); cur = { a: picFrom(m[1]), questions: [], __head: s }; curLine = n; return; }
      m = body.match(PIC2);
      if (m) {
        if (!cur || cur.b) return issues.push({ line: n, text: s, error: "«Rasm 2» dan oldin «Rasm 1» bo'lishi kerak" }), undefined;
        cur.b = picFrom(m[1]);
        return;
      }
      if (!cur) return issues.push({ line: n, text: s, error: "Savoldan oldin «Rasm 1: …» va «Rasm 2: …» qatorlari kerak" }), undefined;
      cur.questions.push(body);
      return;
    }
    if (part === "p2") {
      const m = body.match(PIC);
      if (m) { flush(); cur = { ...picFrom(m[1]), questions: [], __head: s }; curLine = n; return; }
      if (!cur) return issues.push({ line: n, text: s, error: "Savoldan oldin «Rasm: …» qatori kerak" }), undefined;
      cur.questions.push(body);
      return;
    }
    // p3
    let m = body.match(TOPIC);
    if (m) { flush(); cur = { topic: m[1], for: [], against: [], __head: s }; curLine = n; return; }
    if (!cur) return issues.push({ line: n, text: s, error: "Avval «Mavzu: …» qatori kerak" }), undefined;
    // "-" bilan boshlangan qatorlarni NUM olib tashlagan bo'lishi mumkin — asl qatordan tekshiramiz
    m = s.match(FOR);
    if (m && !/^-/.test(s)) { cur.for.push(m[1]); return; }
    m = s.match(AGAINST) || body.match(AGAINST);
    if (m) { cur.against.push(m[1]); return; }
    issues.push({ line: n, text: s, error: "Part 3 da faqat «Mavzu:», «For:» va «Against:» qatorlari bo'ladi" });
  });
  flush();
  return { bank, issues };
}

/** Bankni shu formatdagi matnga aylantiradi (yuklab olish va zaxira nusxa uchun). */
export function bankToText(b: Bank): string {
  const L: string[] = ["# UniBilim — Speaking savollar banki", ""];
  L.push("PART 1.1", ...b.p11.map((q, i) => `${i + 1}. ${q}`), "");
  L.push("PART 1.2");
  b.p12.forEach((s) => {
    const em = (p: Picture) => (p.emoji ? ` | ${p.emoji}` : "");
    L.push(`Rasm 1: ${s.a.caption}${em(s.a)}`, `Rasm 2: ${s.b.caption}${em(s.b)}`, ...s.questions.map((q, i) => `${i + 1}. ${q}`), "");
  });
  L.push("PART 2");
  b.p2.forEach((s) => L.push(`Rasm: ${s.caption}${s.emoji ? ` | ${s.emoji}` : ""}`, ...s.questions.map((q, i) => `${i + 1}. ${q}`), ""));
  L.push("PART 3");
  b.p3.forEach((s) => L.push(`Mavzu: ${s.topic}`, ...s.for.map((x) => `For: ${x}`), ...s.against.map((x) => `Against: ${x}`), ""));
  return L.join("\n");
}

/** Takrorlanishni aniqlash uchun kalit (katta-kichik harf va tinish belgilarisiz) */
export function itemKey(part: Part, x: any): string {
  const t = part === "p11" ? x : part === "p3" ? x.topic : part === "p2" ? x.caption + "|" + x.questions?.[0] : x.a?.caption + "|" + x.b?.caption;
  return String(t ?? "").toLowerCase().replace(/[^a-z0-9а-яёўқғҳ]+/gi, " ").trim();
}
