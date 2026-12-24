"use client";
// Matnni kitob betlariga terish: qatorlarga bo'lish, ikki tomonlama tekislash, rasmlar. Har so'zning o'rni ma'lum bo'ladi.
import type { Box, Doc, Unit, Word } from "./types";
import { PAPERS } from "./types";
import { toUnits } from "./sentences";

export type Para = string | { h: string } | { i: string; a: string };
type PW = Word & { par: number; f: number };
type Pic = { img: HTMLImageElement; x: number; y: number; w: number; h: number };
const SERIF = 'Georgia, "Iowan Old Style", "Noto Serif", "Times New Roman", serif';
const loadImg = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** clip(text) — bu xatboshining tayyor ovoz fayli bormi (bo'lsa, gaplarga bo'linmaydi) */
export async function textDoc(o: { title: string; emoji?: string; paras: Para[]; box: Box; base?: string; clip?: (t: string) => boolean }): Promise<Doc> {
  const { w: W, h: H, font: F } = o.box, x = document.createElement("canvas").getContext("2d")!;
  const mx = Math.round(Math.max(18, W * 0.095)), mt = Math.round(Math.max(22, H * 0.065)), mb = Math.round(Math.max(34, H * 0.075)), inW = W - mx * 2, bot = H - mb;
  const pages: { ws: PW[]; pics: Pic[]; emoji?: [string, number, number, number] }[] = [];
  let pg = { ws: [] as PW[], pics: [] as Pic[] } as (typeof pages)[number], y = mt, line = 0;
  pages.push(pg);
  const page = () => { pg = { ws: [], pics: [] }; pages.push(pg); y = mt; };
  const width = new Map<string, number>();
  const cur = { font: "" };
  const wide = (t: string, font: string) => { const k = font + t; let v = width.get(k); if (v === undefined) { if (cur.font !== font) { x.font = font; cur.font = font; } v = x.measureText(t).width; width.set(k, v); } return v; };
  const put = (text: string, par: number, size: number, head: boolean) => {
    const font = `${head ? 700 : 400} ${size}px ${SERIF}`, lh = size * (head ? 1.28 : 1.62), sp = wide(" ", font);
    const ts = text.split(/\s+/).filter(Boolean), rows: string[][] = [[]];
    let rw = 0;
    for (const t of ts) { const tw = wide(t, font), r = rows[rows.length - 1]; if (r.length && rw + sp + tw > inW) { rows.push([t]); rw = tw; } else { r.push(t); rw += (r.length > 1 ? sp : 0) + tw; } }
    rows.forEach((r, k) => {
      // yolg'iz qator qolmasin: xatboshining kamida ikki qatori birga turadi
      if (y + lh > bot || (rows.length > 1 && k === 0 && y + lh * 2 > bot) || (head && y + lh * 3 > bot && pg.ws.length)) page();
      line++;
      const sum = r.reduce((s, t) => s + wide(t, font), 0), last = k === rows.length - 1;
      let g = sp;
      if (!head && !last && r.length > 2) { const j = (inW - sum) / (r.length - 1); if (j < sp * 3.6) g = j; }
      let px = mx;
      for (const t of r) { const w = wide(t, font); pg.ws.push({ t, x: px, y, w, h: lh, line, par, f: head ? -size : size, brk: false }); px += w + g; }
      y += lh;
    });
  };
  const flow: { t: string; clip: boolean }[] = [];
  if (o.title) {
    if (o.emoji) { const s = Math.min(W * 0.34, H * 0.24); pg.emoji = [o.emoji, W / 2, y + s * 0.62, s]; y += s * 1.3; }
    flow.push({ t: o.title, clip: false });
    put(o.title, 0, Math.round(F * 1.5), true);
    y += F * 0.9;
  }
  const imgs = await Promise.all(o.paras.map((p) => (typeof p === "object" && "i" in p ? loadImg(`${o.base}/${p.i}`) : null)));
  o.paras.forEach((p, k) => {
    if (typeof p === "object" && "i" in p) {
      const im = imgs[k];
      if (!im) return;
      const s = Math.min(inW / im.width, (H * 0.5) / im.height, 2.2), w = im.width * s, h = im.height * s;
      if (y + h > bot && y > mt) page();
      pg.pics.push({ img: im, x: (W - w) / 2, y, w, h });
      y += h + F * 0.8;
      return;
    }
    const head = typeof p === "object", t = (head ? p.h : p).replace(/\s+/g, " ").trim();
    if (!t) return;
    const par = flow.push({ t, clip: !head && !!o.clip?.(t) }) - 1;
    put(t, par, head ? Math.round(F * 1.2) : F, head);
    y += F * 0.55;
  });
  if (!pages[pages.length - 1].ws.length && !pages[pages.length - 1].pics.length && pages.length > 1) pages.pop();

  // gaplar: so'zlar xatboshi tartibida yig'iladi, bir gap ikki betga o'tishi mumkin
  const byPar = new Map<number, { t: string; p: number; i: number; line: number }[]>();
  pages.forEach((q, p) => q.ws.forEach((w, i) => { const a = byPar.get(w.par) ?? []; a.push({ t: w.t, p, i, line: 0 }); byPar.set(w.par, a); }));
  const units: Unit[][] = pages.map(() => []);
  [...byPar.entries()].sort((a, b) => a[0] - b[0]).forEach(([par, ws]) => {
    if (!flow[par].clip) return toUnits(ws).forEach((u) => units[u.w[0].p].push(u));
    let at = 0;
    const w = ws.map((q) => { const r = { p: q.p, i: q.i, at }; at += q.t.length + 1; return r; });
    units[ws[0].p].push({ text: flow[par].t, w, clip: true, parts: toUnits(ws) });
  });
  const out = pages.map((q) => q.ws.map((w) => ({ ...w, x: w.x / W, y: w.y / H, w: w.w / W, h: w.h / H })));
  return {
    count: pages.length, ratio: W / H, cover: false,
    words: async (p) => out[p] ?? [],
    units: async (p) => units[p] ?? [],
    draw: async (p, c, g) => {
      const q = pages[p], col = PAPERS[g.paper], k = (g.w / W) * g.k;
      c.width = Math.round(g.w * g.k); c.height = Math.round(g.h * g.k);
      const d = c.getContext("2d")!;
      d.fillStyle = col.bg; d.fillRect(0, 0, c.width, c.height);
      d.setTransform(k, 0, 0, k, 0, 0);
      for (const m of q.pics) {
        if (g.paper === "tun") { d.fillStyle = "#efe8d8"; d.fillRect(m.x, m.y, m.w, m.h); }
        d.globalCompositeOperation = "multiply"; d.drawImage(m.img, m.x, m.y, m.w, m.h); d.globalCompositeOperation = "source-over";
      }
      if (q.emoji) { d.font = `${q.emoji[3]}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`; d.textAlign = "center"; d.textBaseline = "middle"; d.fillStyle = "#000"; d.fillText(q.emoji[0], q.emoji[1], q.emoji[2]); }
      d.fillStyle = col.ink; d.textAlign = "left"; d.textBaseline = "alphabetic";
      let f = 0;
      for (const w of q.ws) { if (w.f !== f) { f = w.f; d.font = `${f < 0 ? 700 : 400} ${Math.abs(f)}px ${SERIF}`; } d.fillText(w.t, w.x, w.y + w.h / 2 + Math.abs(f) * 0.33); }
      d.font = `${Math.max(11, Math.round(F * 0.7))}px ${SERIF}`; d.fillStyle = col.soft; d.textAlign = "center"; d.fillText(String(p + 1), W / 2, H - mb * 0.38);
    },
  };
}
