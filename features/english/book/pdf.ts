"use client";
// PDF manbasi (pdf.js, public/pdfjs). Fayl brauzerning o'zida ochiladi — serverga yuborilmaydi.
import type { Doc, Paper, Source, Word, Box } from "./types";
import { PAPERS } from "./types";
import { endsSentence, toUnits } from "./sentences";
import { textDoc, type Para } from "./text";

let lib: Promise<any> | null = null;
const URL_ = "/pdfjs/pdf.min.mjs";
function pdfjs() {
  lib ??= import(/* webpackIgnore: true */ URL_).then((m) => { m.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs"; return m; }).catch((e) => { lib = null; throw e; });
  return lib;
}
export class PdfError extends Error {}
/** Ochish. pass — parolli fayl uchun parolni so'raydi (null — bekor) */
export async function openPdf(blob: Blob): Promise<any> {
  const m = await pdfjs();
  const task = m.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), cMapUrl: "/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/pdfjs/standard_fonts/", isEvalSupported: false, enableXfa: false });
  try { return await task.promise; } catch (e: any) {
    if (e?.name === "PasswordException") throw new PdfError("Bu PDF parol bilan himoyalangan. Parolini olib tashlab, qayta yuklang.");
    if (e?.name === "InvalidPDFException") throw new PdfError("Fayl buzilgan yoki PDF emas.");
    throw new PdfError("PDF ochilmadi. Boshqa fayl bilan urinib ko'ring.");
  }
}

let meter: CanvasRenderingContext2D | null = null;
const measure = (s: string) => { meter ??= document.createElement("canvas").getContext("2d")!; meter.font = "20px serif"; return meter.measureText(s).width; };

/** Sahifadagi so'zlar: matn bo'laklari qatorlarga va so'zlarga yig'iladi */
async function readWords(page: any): Promise<Word[]> {
  const m = await pdfjs(), vp = page.getViewport({ scale: 1 }), tc = await page.getTextContent();
  type R = { t: string; x: number; y: number; w: number; h: number };
  const raw: (R & { line: number; sp: boolean })[] = [];
  let line = 0, prev: R | null = null, space = true;
  for (const it of tc.items) {
    if (typeof it.str !== "string") continue;
    const t = m.Util.transform(vp.transform, it.transform), h = Math.hypot(t[2], t[3]) || 1;
    if (Math.abs(t[1]) > 0.2 * h) continue; // burilgan yozuv (vertikal suv belgisi va h.k.)
    if (!it.str.trim()) { space = true; if (it.hasEOL) space = true; continue; }
    const x0 = t[4], y = t[5];
    if (prev && (Math.abs(y - prev.y) > 0.45 * Math.max(h, prev.h) || x0 < prev.x - h)) { line++; space = true; }
    else if (prev && x0 - (prev.x + prev.w) > 0.17 * h) space = true;
    const full = measure(it.str) || 1, k = it.width / full;
    for (const g of it.str.matchAll(/\S+/g)) {
      const a = measure(it.str.slice(0, g.index)) * k, w = measure(g[0]) * k;
      const r = { t: g[0], x: x0 + a, y, w, h };
      const last = raw[raw.length - 1];
      if (g.index === 0 && !space && last && last.line === line) { last.t += r.t; last.w = r.x + r.w - last.x; last.h = Math.max(last.h, h); }
      else raw.push({ ...r, line, sp: true });
      prev = r;
    }
    space = /\s$/.test(it.str) || !!it.hasEOL;
    if (prev) prev = { ...prev, w: x0 + it.width - prev.x };
  }
  // xatboshi: qatorlar orasi katta, abzas chekinishi yoki shrift o'zgargan joy
  const first = new Map<number, (typeof raw)[number]>(), end = new Map<number, number>();
  raw.forEach((w) => { if (!first.has(w.line)) first.set(w.line, w); end.set(w.line, w.x + w.w); });
  const gaps = [...first.values()].map((w, i, a) => (i ? w.y - a[i - 1].y : 0)).filter((g) => g > 0).sort((a, b) => a - b), gap = gaps[Math.floor(gaps.length / 2)] || 0;
  const right = Math.max(...end.values(), 1);
  const brk = new Set<number>();
  let p: (typeof raw)[number] | null = null;
  for (const w of first.values()) {
    if (p) {
      const dy = w.y - p.y, short = (end.get(p.line) ?? 0) < right - 0.12 * vp.width;
      if ((dy > gap * 1.45 && dy > 0) || Math.abs(w.h - p.h) > 0.18 * p.h || (w.x - p.x > 0.7 * w.h && w.x - p.x < 5 * w.h && dy > 0) || (short && endsSentence(raw.filter((q) => q.line === p!.line).at(-1)!.t))) brk.add(w.line);
    }
    p = w;
  }
  return raw.map((w, i) => ({ t: w.t, x: w.x / vp.width, y: (w.y - w.h * 0.86) / vp.height, w: w.w / vp.width, h: (w.h * 1.14) / vp.height, line: w.line, brk: brk.has(w.line) && first.get(w.line) === raw[i] }));
}

/** Kolontitul va sahifa raqamlari: ovoz ularni o'qimaydi */
const lineKey = (ws: Word[]) => ws.map((w) => w.t).join(" ").toLowerCase().replace(/[\divxlc]+(?=\s|$)|\d+/g, "#");
function edges(ws: Word[]) {
  const by = new Map<number, Word[]>();
  ws.forEach((w) => { const l = by.get(w.line); if (l) l.push(w); else by.set(w.line, [w]); });
  const L = [...by.entries()].sort((a, b) => a[1][0].y - b[1][0].y);
  return [...L.slice(0, 2), ...L.slice(-2)].map(([n, l]) => ({ n, k: lineKey(l), num: /^[\s\-–—.|]*(\d+|[ivxlc]+)[\s\-–—.|]*$/i.test(l.map((w) => w.t).join(" ")), out: l[0].y < 0.12 || l[0].y > 0.86 }));
}

export class PdfText {
  private cache = new Map<number, Promise<Word[]>>();
  constructor(readonly pdf: any) {}
  words(p: number): Promise<Word[]> {
    let c = this.cache.get(p);
    if (!c) { c = p < 0 || p >= this.pdf.numPages ? Promise.resolve([]) : this.pdf.getPage(p + 1).then(readWords).catch(() => []); this.cache.set(p, c!); if (this.cache.size > 80) this.cache.delete(this.cache.keys().next().value!); }
    return c!;
  }
  /** O'qiladigan so'zlar (asl tartib raqami bilan) */
  async body(p: number) {
    const ws = await this.words(p), near = await Promise.all([p - 2, p - 1, p + 1, p + 2].map((q) => this.words(q)));
    const other = new Set(near.flatMap((x) => edges(x).filter((e) => e.out).map((e) => e.k)));
    const skip = new Set(edges(ws).filter((e) => e.out && (e.num || (e.k.length > 2 && other.has(e.k)))).map((e) => e.n));
    return ws.map((w, i) => ({ t: w.t, p, i, brk: w.brk, line: w.line })).filter((w) => !skip.has(w.line));
  }
  /** Sahifa boshida oldingi betdan davom etayotgan gapning so'zlari soni */
  private async lead(p: number) {
    if (p <= 0) return 0;
    const [a, b] = await Promise.all([this.body(p - 1), this.body(p)]), l = a.at(-1)?.t;
    if (!l || !b.length || endsSentence(l) || !/[\p{Ll},;-]$/u.test(l) || !/^["'“‘(]*\p{L}/u.test(b[0].t)) return 0;
    if (/^\p{Lu}/u.test(b[0].t) && b[0].line !== b[Math.min(b.length - 1, 4)].line) return 0; // yangi sarlavha
    for (let i = 0; i < Math.min(70, b.length); i++) { if (i && b[i].brk) return i; if (endsSentence(b[i].t, b[i + 1]?.t)) return i + 1; }
    return 0;
  }
  async units(p: number) {
    const [ws, a, b, nx] = await Promise.all([this.body(p), this.lead(p), this.lead(p + 1), this.body(p + 1)]);
    return toUnits([...ws.slice(a), ...nx.slice(0, b).map((w) => ({ ...w, brk: false, line: w.line + 10_000 }))]);
  }
}

/** Asl ko'rinish: har bet — PDF sahifasining o'zi */
async function facsimile(pdf: any, text: PdfText): Promise<Doc> {
  const v = (await pdf.getPage(1)).getViewport({ scale: 1 });
  // muqova boshqa o'lchamda bo'lishi mumkin — kitob o'lchami uchinchi betdan olinadi
  const q = pdf.numPages > 3 ? (await pdf.getPage(3)).getViewport({ scale: 1 }) : v;
  const ratio = Math.min(1.6, Math.max(0.5, q.width / q.height));
  return {
    count: pdf.numPages, ratio, cover: pdf.numPages > 2 && ratio < 1.15,
    words: async (p) => {
      const pg = await pdf.getPage(p + 1), a = pg.getViewport({ scale: 1 }), r = a.width / a.height, ws = await text.words(p);
      // sahifa kitob betiga sig'dirib joylanadi — so'z o'rinlari ham shunga moslanadi
      const kx = Math.min(1, r / ratio), ky = Math.min(1, ratio / r);
      return ws.map((w) => ({ ...w, x: (1 - kx) / 2 + w.x * kx, w: w.w * kx, y: (1 - ky) / 2 + w.y * ky, h: w.h * ky }));
    },
    units: (p) => text.units(p),
    draw: async (p, c, g) => {
      const pg = await pdf.getPage(p + 1), a = pg.getViewport({ scale: 1 });
      const W = Math.round(g.w * g.k), H = Math.round(g.h * g.k), s = Math.min(W / a.width, H / a.height), vp = pg.getViewport({ scale: s });
      const t = document.createElement("canvas");
      t.width = Math.round(vp.width); t.height = Math.round(vp.height);
      await pg.render({ canvasContext: t.getContext("2d", { alpha: false })!, viewport: vp, background: "#ffffff" }).promise;
      c.width = W; c.height = H;
      const x = c.getContext("2d")!;
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      x.drawImage(t, Math.round((W - t.width) / 2), Math.round((H - t.height) / 2));
      t.width = t.height = 0;
      tint(x, W, H, g.paper);
      pg.cleanup?.();
    },
  };
}
function tint(x: CanvasRenderingContext2D, w: number, h: number, p: Paper) {
  if (p === "oq") return;
  if (p === "krem") { x.globalCompositeOperation = "multiply"; x.fillStyle = PAPERS.krem.bg; }
  else { x.globalCompositeOperation = "difference"; x.fillStyle = "#e6e4e0"; }
  x.fillRect(0, 0, w, h);
  if (p === "tun") { x.globalCompositeOperation = "lighten"; x.fillStyle = PAPERS.tun.bg; x.fillRect(0, 0, w, h); }
  x.globalCompositeOperation = "source-over";
}

export const CHUNK = 20;
/** Ikki ko'rinish: asl betlar yoki ekranga moslab terilgan matn */
export function pdfSource(o: { id: string; title: string; sub: string; pdf: any; reflow: boolean; text: PdfText }): Source {
  const n = o.pdf.numPages as number;
  const base = { id: o.id, title: o.title, sub: o.sub, reflow: o.reflow };
  if (!o.reflow) { let d: Promise<Doc> | null = null; return { ...base, parts: [o.title], load: () => (d ??= facsimile(o.pdf, o.text)) }; }
  const parts = Array.from({ length: Math.ceil(n / CHUNK) }, (_, i) => `${i * CHUNK + 1}–${Math.min(n, (i + 1) * CHUNK)}-betlar`);
  return {
    ...base, parts,
    load: async (c: number, box: Box) => {
      const paras: Para[] = [];
      let open = false;
      for (let p = c * CHUNK; p < Math.min(n, (c + 1) * CHUNK); p++) {
        const ws = await o.text.body(p), all = await o.text.words(p), hs = all.map((w) => w.h).sort((a, b) => a - b), mid = hs[hs.length >> 1] || 0;
        let cur: typeof ws = [];
        const flush = () => {
          if (!cur.length) return;
          const t = toUnits(cur.map((w) => ({ ...w, brk: false }))).map((u) => u.text).join(" ") || cur.map((w) => w.t).join(" ");
          const big = all[cur[0].i]?.h > mid * 1.25 && t.length < 120;
          if (open && !big && typeof paras.at(-1) === "string") paras[paras.length - 1] = `${paras.at(-1)} ${t}`.replace(/(\p{L})[-\u00ad] (?=\p{Ll})/u, "$1");
          else paras.push(big ? { h: t } : t);
          open = false;
          cur = [];
        };
        ws.forEach((w) => { if (w.brk) flush(); cur.push(w); });
        const l = cur.at(-1)?.t;
        flush();
        open = !!l && !endsSentence(l) && /[\p{Ll},-]$/u.test(l);
      }
      return textDoc({ title: "", paras: paras.length ? paras : ["(Bu betlarda matn topilmadi.)"], box });
    },
  };
}
