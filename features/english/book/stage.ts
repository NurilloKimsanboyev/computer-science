// Kitob sahnasi: ochiq betlar, varaqlash (tugma, bosish, barmoq bilan tortish), belgilash va so'zni topish.
import type { Doc, Paper, Ref, Word } from "./types";
import { PAPERS } from "./types";
import { Flipper, rustle } from "./flip";

export type StageEvents = {
  onPage: (p: number, last: boolean) => void;
  /** Chetdan ham nariga varaqlandi: -1 — kitob boshi, 1 — oxiri */
  onEdge: (dir: 1 | -1) => void;
  onWord: (w: Word, ctx: Word[], r: DOMRect) => void;
};
type Slot = { el: HTMLDivElement; hl: HTMLDivElement; p: number };
type Anim = { dir: 1 | -1; t: number; gy: number; to: number; raf: number; drag?: { x0: number; t0: number; v: number; lx: number; lt: number } };

export class BookStage {
  /** yopiq muqova markazda turishi uchun butun sahna suriladi */
  private inn = document.createElement("div");
  private book = document.createElement("div");
  private L: Slot;
  private R: Slot;
  private flip: Flipper | null = null;
  private cache = new Map<number, Promise<HTMLCanvasElement>>();
  private ready = new Map<number, HTMLCanvasElement>();
  private two = false;
  private pw = 1;
  private ph = 1;
  private spine = 0;
  private top = 0;
  private at = 0; // ochiq juftlikning birinchi beti
  private an: Anim | null = null;
  private dead = false;
  private marks: { refs: Ref[]; cur: Ref | null } = { refs: [], cur: null };
  private off: (() => void)[] = [];
  private calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  sound = true;

  constructor(private host: HTMLElement, private doc: Doc, private paper: Paper, private ev: StageEvents, start: number) {
    this.book.className = "bk-book";
    this.L = this.slot("l"); this.R = this.slot("r");
    this.inn.className = "bk-inn";
    this.inn.append(this.book);
    host.append(this.inn);
    try { this.flip = this.calm ? null : new Flipper(); } catch { this.flip = null; }
    if (this.flip) this.inn.append(this.flip.el);
    this.input();
    this.at = start;
    this.layout();
    const ro = new ResizeObserver(() => this.layout());
    ro.observe(host);
    this.off.push(() => ro.disconnect());
  }
  private slot(k: string): Slot {
    const el = document.createElement("div"), hl = document.createElement("div");
    el.className = `bk-pg ${k}`; hl.className = "bk-hl";
    el.append(hl);
    this.book.append(el);
    return { el, hl, p: -1 };
  }

  /* ───────── o'lcham ───────── */
  /** p qaysi juftlikda: muqovali kitobda [–,0][1,2]…, aks holda [0,1][2,3]… */
  private pair(p: number) { return !this.two ? p : this.doc.cover ? (p % 2 ? p : p - 1) : p - (p % 2); }
  private layout() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.finish();
    const keep = this.page;
    this.two = w >= 760 && w / h > 1.12 && this.doc.count > 1;
    const pad = w < 700 ? 0 : 16, W = (w - pad * 2) / (this.two ? 2 : 1), H = h - (w < 700 ? 0 : 12);
    this.pw = Math.floor(Math.min(W, H * this.doc.ratio)); this.ph = Math.floor(this.pw / this.doc.ratio);
    this.top = Math.floor((h - this.ph) / 2);
    this.spine = this.two ? Math.floor(w / 2) : Math.floor((w - this.pw) / 2);
    this.book.style.cssText = `left:${this.spine - (this.two ? this.pw : 0)}px;top:${this.top}px;width:${this.pw * (this.two ? 2 : 1)}px;height:${this.ph}px`;
    this.book.classList.toggle("two", this.two);
    this.L.el.style.display = this.two ? "" : "none";
    this.L.el.style.width = this.R.el.style.width = `${this.pw}px`;
    this.flip?.size({ sw: w, sh: h, spine: this.spine, top: this.top, w: this.pw, h: this.ph, single: !this.two });
    this.cache.clear(); this.ready.clear();
    this.at = this.pair(Math.max(0, Math.min(this.doc.count - 1, keep)));
    void this.show();
  }
  setPaper(p: Paper) { if (p === this.paper) return; this.paper = p; this.finish(); this.cache.clear(); this.ready.clear(); void this.show(); }
  /** Hozirgi (birinchi ko'rinib turgan) bet */
  get page() { return Math.max(0, this.at); }
  get pagesOpen() { return this.two ? [this.at, this.at + 1].filter((p) => p >= 0 && p < this.doc.count) : [this.at]; }
  private get step() { return this.two ? 2 : 1; }
  private get isLast() { return this.at + this.step >= this.doc.count; }

  /* ───────── betlarni chizish ───────── */
  private render(p: number): Promise<HTMLCanvasElement> {
    let c = this.cache.get(p);
    if (!c) {
      const el = document.createElement("canvas"), k = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
      c = (async () => {
        await this.doc.draw(p, el, { w: this.pw, h: this.ph, k, paper: this.paper });
        // muqova yonidagi egilish soyasi — betning o'ziga chiziladi, varaqlanganda birga harakatlanadi
        const x = el.getContext("2d")!, left = this.two && p === this.pair(p), W = el.width, g = x.createLinearGradient(left ? W : 0, 0, left ? W * 0.86 : W * 0.14, 0), a = this.paper === "tun" ? 0.5 : 0.2;
        g.addColorStop(0, `rgba(30,20,10,${a})`); g.addColorStop(0.25, `rgba(30,20,10,${a * 0.38})`); g.addColorStop(1, "rgba(30,20,10,0)");
        x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = g; x.fillRect(0, 0, W, el.height);
        if (this.cache.get(p) === c) this.ready.set(p, el);
        return el;
      })();
      this.cache.set(p, c);
      c.catch(() => this.cache.delete(p));
    }
    return c;
  }
  private fill(s: Slot, p: number) {
    const ok = p >= 0 && p < this.doc.count;
    s.el.classList.toggle("none", !ok);
    s.p = ok ? p : -1;
    s.el.querySelector("canvas")?.remove();
    s.hl.replaceChildren();
    if (!ok) return;
    const c = this.ready.get(p);
    if (c) { s.el.prepend(c); this.paint(s); return; }
    s.el.classList.add("wait");
    this.render(p).then((el) => { if (this.dead || s.p !== p) return; s.el.classList.remove("wait"); s.el.querySelector("canvas")?.remove(); s.el.prepend(el); this.paint(s); }, () => s.p === p && s.el.classList.remove("wait"));
  }
  private center(at: number) {
    const alone = this.two ? (at < 0 ? -1 : at + 1 >= this.doc.count ? 1 : 0) : 0;
    this.inn.style.transform = alone ? `translateX(${(alone * this.pw) / 2}px)` : "none";
  }
  private place(at: number) {
    if (this.two) { this.fill(this.L, at); this.fill(this.R, at + 1); } else this.fill(this.R, at);
    // kitob qalinligi: o'qilgan va qolgan betlar
    const k = this.doc.count > 1 ? Math.max(0, at) / (this.doc.count - 1) : 0, m = Math.min(9, 2 + this.doc.count / 40);
    this.book.style.setProperty("--el", `${(k * m).toFixed(1)}px`);
    this.book.style.setProperty("--er", `${((1 - k) * m).toFixed(1)}px`);
    this.book.style.setProperty("--paper", PAPERS[this.paper].bg);
  }
  private async show() {
    this.center(this.at);
    this.place(this.at);
    this.ev.onPage(this.page, this.isLast);
    await Promise.all(this.pagesOpen.map((p) => this.render(p).catch(() => null)));
    if (this.dead) return;
    // qo'shni betlar oldindan tayyorlanadi
    const near = [...this.pagesOpen];
    for (const p of [this.at + this.step, this.at + this.step + 1, this.at - 1, this.at - this.step]) if (p >= 0 && p < this.doc.count && !near.includes(p)) near.push(p);
    const at = this.at;
    for (const p of near) { await this.render(p).catch(() => null); if (this.dead || at !== this.at) return; }
    for (const k of this.cache.keys()) if (!near.includes(k)) { this.cache.delete(k); this.ready.delete(k); }
    if (!this.an) this.flip?.warm(near.map((p) => this.ready.get(p)).filter(Boolean) as HTMLCanvasElement[]);
  }

  /* ───────── varaqlash ───────── */
  goTo(p: number) {
    const at = this.pair(Math.max(0, Math.min(this.doc.count - 1, p)));
    if (at === this.at) return;
    if (at === this.at + this.step) return this.turn(1);
    if (at === this.at - this.step) return this.turn(-1);
    this.finish();
    this.at = at;
    void this.show();
  }
  turn(dir: 1 | -1) {
    this.finish();
    if (!this.begin(dir, 0.55)) return;
    if (this.an) this.settle(true);
  }
  private begin(dir: 1 | -1, gy: number): boolean {
    const nx = this.at + dir * this.step;
    if (dir > 0 ? nx >= this.doc.count : nx + this.step <= 0) { this.ev.onEdge(dir); return false; }
    const lo = Math.min(this.at, nx), hi = Math.max(this.at, nx);
    // varaq: old tomoni — o'ngdagi bet, orqasi — keyingi juftlikning chap beti
    const front = this.ready.get(this.two ? lo + 1 : lo), back = this.two ? this.ready.get(hi) : null;
    if (!this.flip || !front || (this.two && !back) || !this.ready.get(this.two ? hi + 1 : hi) && hi + (this.two ? 1 : 0) < this.doc.count) {
      this.at = nx; this.book.classList.remove("fade"); void this.book.offsetWidth; this.book.classList.add("fade"); void this.show(); if (this.sound) rustle(0.07);
      return true;
    }
    this.an = { dir, t: dir > 0 ? 0 : 1, gy, to: nx, raf: 0 };
    this.flip.leaf({ front, back: back ?? null, paper: PAPERS[this.paper].bg });
    this.flip.draw(this.an.t, gy);
    this.flip.el.style.visibility = "visible";
    // varaq ostida ko'rinadigan betlar
    if (this.two) { this.fill(this.L, lo); this.fill(this.R, hi + 1); } else this.fill(this.R, hi);
    if (this.sound) rustle();
    return true;
  }
  private settle(ok: boolean) {
    const a = this.an;
    if (!a) return;
    this.center(ok ? a.to : this.at);
    const goal = (a.dir > 0) === ok ? 1 : 0, from = a.t, dist = Math.abs(goal - from), ms = 260 + 620 * dist, t0 = performance.now();
    const f = (now: number) => {
      if (this.an !== a) return;
      const k = Math.min(1, (now - t0) / ms), e = from > 0.02 && from < 0.98 ? 1 - (1 - k) ** 3 : k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      a.t = from + (goal - from) * e;
      this.flip!.draw(a.t, a.gy * (1 - k * 0.6));
      if (k < 1) a.raf = requestAnimationFrame(f); else this.end(ok);
    };
    a.raf = requestAnimationFrame(f);
  }
  private end(ok: boolean) {
    const a = this.an;
    if (!a) return;
    cancelAnimationFrame(a.raf);
    this.an = null;
    if (ok) this.at = a.to;
    this.place(this.at);
    this.flip!.el.style.visibility = "hidden";
    if (ok) void this.show();
  }
  private finish() { if (this.an) this.end(!this.an.drag); }

  /* ───────── bosish va tortish ───────── */
  private input() {
    const h = this.host;
    let d: { x: number; y: number; id: number; t: number; moved: boolean } | null = null;
    const on = (n: string, f: (e: PointerEvent) => void) => { h.addEventListener(n, f as EventListener); this.off.push(() => h.removeEventListener(n, f as EventListener)); };
    const rel = (e: PointerEvent) => { const b = this.inn.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    on("pointerdown", (e) => { if (e.button || d) return; const p = rel(e); d = { ...p, id: e.pointerId, t: performance.now(), moved: false }; });
    on("pointermove", (e) => {
      if (!d || e.pointerId !== d.id) return;
      const p = rel(e), dx = p.x - d.x;
      if (!d.moved) {
        if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(p.y - d.y)) return;
        d.moved = true;
        try { h.setPointerCapture(d.id); } catch { /* */ }
        this.finish();
        const gy = Math.max(-1, Math.min(1, ((d.y - this.top) / this.ph) * 2 - 1));
        if (!this.begin(dx < 0 ? 1 : -1, gy) || !this.an) { d = null; return; }
        this.an.drag = { x0: d.x, t0: this.an.t, v: 0, lx: p.x, lt: performance.now() };
      }
      const a = this.an, g = a?.drag;
      if (!a || !g) return;
      const now = performance.now();
      if (now > g.lt) g.v = 0.6 * g.v + 0.4 * ((p.x - g.lx) / (now - g.lt));
      g.lx = p.x; g.lt = now;
      const span = this.pw * (this.two ? 1.7 : 1.05), raw = Math.max(0, Math.min(1, g.t0 - (p.x - g.x0) / span));
      a.t = Math.acos(1 - 2 * raw) / Math.PI;
      this.flip!.draw(a.t, a.gy);
    });
    const up = (e: PointerEvent) => {
      if (!d || e.pointerId !== d.id) return;
      const s = d;
      d = null;
      const a = this.an;
      if (s.moved) {
        if (a?.drag) { const v = a.drag.v, done = a.dir > 0 ? a.t > 0.36 || v < -0.35 : a.t < 0.64 || v > 0.35; a.drag = undefined; this.settle(e.type === "pointercancel" ? false : done); }
        return;
      }
      if (e.type === "pointercancel" || performance.now() - s.t > 700) return;
      void this.tap(s.x, s.y);
    };
    on("pointerup", up);
    on("pointercancel", up);
    on("pointermove", (e) => { if (e.pointerType !== "mouse" || d) return; const p = rel(e), z = this.zone(p.x); h.style.cursor = z ? "pointer" : "default"; });
  }
  private zone(x: number): 0 | 1 | -1 {
    const l = this.spine - (this.two ? this.pw : 0), r = this.spine + this.pw, m = Math.min(70, this.pw * 0.12);
    return x < l + m ? -1 : x > r - m ? 1 : 0;
  }
  private async tap(x: number, y: number) {
    const hit = [this.R, this.L].find((s) => s.p >= 0 && (s === this.R ? x >= this.spine : this.two && x < this.spine)), u = hit ? (x - (hit === this.R ? this.spine : this.spine - this.pw)) / this.pw : 0, v = (y - this.top) / this.ph;
    if (hit) {
      const ws = await this.doc.words(hit.p), px = 3 / this.pw, py = 3 / this.ph, i = ws.findIndex((w) => u >= w.x - px && u <= w.x + w.w + px && v >= w.y - py && v <= w.y + w.h + py);
      if (i >= 0) {
        const w = ws[i], b = hit.el.getBoundingClientRect();
        this.ev.onWord(w, ws.slice(Math.max(0, i - 40), i + 41), new DOMRect(b.left + w.x * b.width, b.top + w.y * b.height, w.w * b.width, w.h * b.height));
        return;
      }
    }
    const z = this.zone(x);
    if (z) this.turn(z);
  }

  /* ───────── belgilash (ovoz bilan birga) ───────── */
  mark(refs: Ref[], cur: Ref | null) {
    const same = this.marks.refs === refs;
    this.marks = { refs, cur };
    for (const s of [this.L, this.R]) if (same) this.cursor(s); else this.paint(s);
  }
  private async paint(s: Slot) {
    const { refs } = this.marks, p = s.p, mine = refs.filter((r) => r.p === p);
    if (!mine.length) { s.hl.replaceChildren(); return; }
    const ws = await this.doc.words(p);
    if (this.marks.refs !== refs || s.p !== p) return;
    // bir qatordagi so'zlar bitta yumshoq tasmaga birlashadi
    const rows = new Map<number, { x0: number; x1: number; y: number; h: number }>();
    for (const r of mine) { const w = ws[r.i]; if (!w) continue; const o = rows.get(w.line); if (o) { o.x0 = Math.min(o.x0, w.x); o.x1 = Math.max(o.x1, w.x + w.w); } else rows.set(w.line, { x0: w.x, x1: w.x + w.w, y: w.y, h: w.h }); }
    s.hl.replaceChildren(...[...rows.values()].map((o) => box("s", o.x0 - 0.006, o.y, o.x1 - o.x0 + 0.012, o.h)), Object.assign(document.createElement("i"), { className: "w", hidden: true }));
    this.cursor(s, ws);
  }
  private async cursor(s: Slot, ws?: Word[]) {
    const e = s.hl.querySelector<HTMLElement>(".w"), c = this.marks.cur;
    if (!e) return;
    if (!c || c.p !== s.p) { e.hidden = true; return; }
    const w = (ws ?? (await this.doc.words(s.p)))[c.i];
    if (!w || this.marks.cur !== c) return;
    e.hidden = false;
    e.style.cssText = pos(w.x - 0.004, w.y, w.w + 0.008, w.h);
  }
  dispose() {
    this.dead = true;
    if (this.an) cancelAnimationFrame(this.an.raf);
    this.an = null;
    this.off.forEach((f) => f());
    this.flip?.dispose();
    this.inn.remove();
  }
}
const pc = (v: number) => `${(v * 100).toFixed(3)}%`;
const pos = (x: number, y: number, w: number, h: number) => `left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`;
const box = (c: string, x: number, y: number, w: number, h: number) => { const e = document.createElement("i"); e.className = c; e.style.cssText = pos(x, y, w, h); return e; };
