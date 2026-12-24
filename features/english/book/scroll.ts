// "Lenta" ko'rinishi: betlar ketma-ket pastga suriladi. BookStage bilan bir xil buyruqlar.
import type { Doc, Paper, Ref, Word } from "./types";
import type { StageEvents } from "./stage";

export class ScrollStage {
  private wrap = document.createElement("div");
  private pgs: { el: HTMLDivElement; hl: HTMLDivElement; on: boolean; key: string }[] = [];
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  private cur = 0;
  private w = 0;
  private marks: { refs: Ref[]; cur: Ref | null } = { refs: [], cur: null };
  private tm: ReturnType<typeof setTimeout> | null = null;
  private dead = false;
  private hold = 0;
  sound = false;
  constructor(private host: HTMLElement, private doc: Doc, private paper: Paper, private ev: StageEvents, start: number, private zoomK: number) {
    this.wrap.className = "bk-scroll";
    this.wrap.tabIndex = 0;
    host.append(this.wrap);
    for (let p = 0; p < doc.count; p++) {
      const el = document.createElement("div"), hl = document.createElement("div");
      el.className = "bk-sp"; hl.className = "bk-hl"; el.dataset.p = String(p);
      el.style.aspectRatio = String(doc.ratio);
      el.append(hl);
      this.pgs.push({ el, hl, on: false, key: "" });
      this.wrap.append(el);
    }
    this.io = new IntersectionObserver((es) => es.forEach((e) => { const p = Number((e.target as HTMLElement).dataset.p); this.pgs[p].on = e.isIntersecting; void this.draw(p); }), { root: this.wrap, rootMargin: "90% 0px" });
    this.size();
    this.pgs.forEach((x) => this.io.observe(x.el));
    this.jump(start);
    this.wrap.addEventListener("scroll", this.onScroll, { passive: true });
    this.wrap.addEventListener("click", this.onClick);
    this.ro = new ResizeObserver(() => { const p = this.cur; if (this.size()) this.jump(p); });
    this.ro.observe(host);
    ev.onPage(start, start >= doc.count - 1);
  }
  private size() {
    const w = Math.round(Math.min(this.host.clientWidth - (this.host.clientWidth < 700 ? 0 : 40), 860) * this.zoomK);
    if (w === this.w || w < 50) return false;
    this.w = w;
    this.wrap.style.setProperty("--w", `${w}px`);
    this.pgs.forEach((x, p) => x.on && void this.draw(p));
    return true;
  }
  zoom(k: number) { this.zoomK = k; const p = this.cur; if (this.size()) this.jump(p); }
  private async draw(p: number) {
    const s = this.pgs[p], key = `${this.w}|${this.paper}`;
    if (!s.on) { const c = s.el.querySelector("canvas"); if (c) { c.width = 0; c.remove(); } s.key = ""; return; }
    if (s.key === key) return;
    s.key = key;
    const c = document.createElement("canvas");
    try { await this.doc.draw(p, c, { w: this.w, h: this.w / this.doc.ratio, k: Math.min(2, Math.max(1, window.devicePixelRatio || 1)), paper: this.paper }); } catch { s.key = ""; return; }
    if (this.dead || s.key !== key || !s.on) return;
    s.el.querySelector("canvas")?.remove();
    s.el.prepend(c);
    void this.paint(p);
  }
  private jump(p: number, smooth = false) { const e = this.pgs[Math.max(0, Math.min(this.doc.count - 1, p))]?.el; if (e) { this.hold = Date.now() + (smooth ? 700 : 0); this.wrap.scrollTo({ top: e.offsetTop - 8, behavior: smooth ? "smooth" : "auto" }); } }
  private onScroll = () => {
    if (this.tm) return;
    this.tm = setTimeout(() => {
      this.tm = null;
      const y = this.wrap.scrollTop + this.wrap.clientHeight * 0.4;
      let p = this.cur;
      while (p > 0 && this.pgs[p].el.offsetTop > y) p--;
      while (p + 1 < this.pgs.length && this.pgs[p + 1].el.offsetTop <= y) p++;
      const end = this.wrap.scrollTop + this.wrap.clientHeight > this.wrap.scrollHeight - 40;
      if (p !== this.cur || end) { this.cur = p; this.ev.onPage(p, end || p === this.doc.count - 1); }
    }, 90);
  };
  private onClick = async (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".bk-sp");
    if (!el) return;
    const b = el.getBoundingClientRect(), u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height, ws = await this.doc.words(Number(el.dataset.p));
    const i = ws.findIndex((w) => u >= w.x - 0.004 && u <= w.x + w.w + 0.004 && v >= w.y - 0.003 && v <= w.y + w.h + 0.003);
    if (i < 0) return;
    const w: Word = ws[i];
    this.cur = Number(el.dataset.p);
    this.ev.onWord(w, ws.slice(Math.max(0, i - 40), i + 41), new DOMRect(b.left + w.x * b.width, b.top + w.y * b.height, w.w * b.width, w.h * b.height));
  };
  get page() { return this.cur; }
  get pagesOpen() { return [this.cur]; }
  goTo(p: number) { if (p !== this.cur) { this.cur = p; this.jump(p, true); this.ev.onPage(p, p === this.doc.count - 1); } }
  turn(d: 1 | -1) { const n = this.cur + d; if (n < 0 || n >= this.doc.count) this.ev.onEdge(d); else this.goTo(n); }
  setPaper(p: Paper) { this.paper = p; this.pgs.forEach((x, i) => x.on && void this.draw(i)); }
  mark(refs: Ref[], cur: Ref | null) {
    const same = refs === this.marks.refs, old = new Set(this.marks.refs.map((r) => r.p));
    this.marks = { refs, cur };
    if (!same) { refs.forEach((r) => old.add(r.p)); old.forEach((p) => void this.paint(p)); }
    else if (cur) void this.cursor(cur.p);
  }
  private async paint(p: number) {
    const s = this.pgs[p], { refs } = this.marks, mine = refs.filter((r) => r.p === p);
    if (!s) return;
    if (!mine.length) { s.hl.replaceChildren(); return; }
    const ws = await this.doc.words(p);
    if (refs !== this.marks.refs) return;
    const rows = new Map<number, { x0: number; x1: number; y: number; h: number }>();
    for (const r of mine) { const w = ws[r.i]; if (!w) continue; const o = rows.get(w.line); if (o) { o.x0 = Math.min(o.x0, w.x); o.x1 = Math.max(o.x1, w.x + w.w); } else rows.set(w.line, { x0: w.x, x1: w.x + w.w, y: w.y, h: w.h }); }
    s.hl.replaceChildren(...[...rows.values()].map((o) => mk("s", o.x0 - 0.006, o.y, o.x1 - o.x0 + 0.012, o.h)), Object.assign(mk("w", 0, 0, 0, 0), { hidden: true }));
    // o'qilayotgan gap ko'rinib tursin
    const f = [...rows.values()][0], top = s.el.offsetTop + f.y * s.el.offsetHeight, a = this.wrap.scrollTop, h = this.wrap.clientHeight;
    if (refs[0].p === p && Date.now() > this.hold && (top < a + h * 0.12 || top > a + h * 0.68)) this.wrap.scrollTo({ top: top - h * 0.3, behavior: "smooth" });
    void this.cursor(p);
  }
  private async cursor(p: number) {
    const c = this.marks.cur, e = this.pgs[p]?.hl.querySelector<HTMLElement>(".w");
    if (!e || !c) return;
    if (c.p !== p) { e.hidden = true; return; }
    this.pgs.forEach((x, i) => { if (i !== p && x.hl.firstChild) { const q = x.hl.querySelector<HTMLElement>(".w"); if (q) q.hidden = true; } });
    const w = (await this.doc.words(p))[c.i];
    if (!w || c !== this.marks.cur) return;
    e.hidden = false;
    e.style.cssText = mk("", w.x - 0.004, w.y, w.w + 0.008, w.h).style.cssText;
  }
  dispose() { this.dead = true; this.io.disconnect(); this.ro.disconnect(); if (this.tm) clearTimeout(this.tm); this.wrap.remove(); }
}
const pc = (v: number) => `${(v * 100).toFixed(3)}%`;
const mk = (c: string, x: number, y: number, w: number, h: number) => { const e = document.createElement("i"); e.className = c; e.style.cssText = `left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`; return e; };
