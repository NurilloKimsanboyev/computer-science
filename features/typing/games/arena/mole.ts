import {
  applyKey, demoPick, burst, clamp, comboMult, DIFF, drawBanner, drawParts, Env, floatText, levelSub, nextText,
  Part, Phase, pick, rand, rr, Stats, star, stepParts, tag, Tgt, TypeGame,
} from "./core";

/* =====================================================================
   "Ko'rsichqonni ur" (Whack-A-Mole) — 9 ta inidan harfli ko'rsichqonlar
   chiqadi. Harfni bossangiz virtual bolg'a o'sha inga uriladi.
   60 soniya. Qochib ketgan ko'rsichqon −1 s, oltin ko'rsichqon +2 s.
   ===================================================================== */

type Mole = Tgt & { hole: number; st: "up" | "stay" | "down" | "hit"; t: number; stay: number; gold: boolean; p: number };
const GAME_TIME = 60;

export class MoleGame implements TypeGame {
  W = 800;
  H = 500;
  env: Env;
  moles: Mole[] = [];
  parts: Part[] = [];
  lock = { id: -1 };
  nid = 0;
  score = 0;
  level = 1;
  ok = 0;
  miss = 0;
  kills = 0;
  combo = 0;
  maxCombo = 0;
  time = 0;
  left = GAME_TIME;
  over = false;
  spawnT = -1;
  hammer = { x: 0, y: 0, tx: 0, ty: 0, sw: 0, init: false };
  shake = 0;
  flash = 0;
  banner: { text: string; sub?: string; t: number } | null = null;
  bg: HTMLCanvasElement | null = null;
  lastTick = GAME_TIME;

  constructor(env: Env) {
    this.env = env;
    this.banner = { text: "1-daraja", sub: env.mode === "letters" ? levelSub("letters", 1) : "Qisqa so'zlar", t: 2.4 };
  }

  get u() { return Math.min(this.H / 520, this.W / 820); }

  resize(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.bg = null;
  }

  /** i-in markazi va masshtabi (orqa qator kichikroq — perspektiva) */
  holePos(i: number) {
    const r = Math.floor(i / 3), col = i % 3;
    const s = (0.78 + r * 0.14) * this.u;
    const y = this.H * (0.43 + r * 0.2);
    const gap = Math.min(this.W * 0.28, 250 * this.u) * (0.86 + r * 0.1);
    return { x: this.W / 2 + (col - 1) * gap, y, s };
  }

  stats(): Stats {
    return { score: this.score, lives: Math.ceil(this.left), life: "time", level: this.level, ok: this.ok, miss: this.miss, kills: this.kills, combo: this.combo, maxCombo: this.maxCombo, time: this.time, over: this.over };
  }

  private spawn() {
    const busy = new Set(this.moles.map((m) => m.hole));
    const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((h) => !busy.has(h));
    if (!free.length) return;
    const D = DIFF[this.env.diff];
    const text = nextText(this.env.mode, this.level, this.env.pool, this.moles);
    const base = this.env.mode === "letters" ? Math.max(0.85, 2.1 - this.level * 0.11) : Math.max(1.6, 1.4 + text.length * 0.42 - this.level * 0.06);
    this.moles.push({ id: this.nid++, text, typed: 0, doomed: false, hole: pick(free), st: "up", t: 0, stay: base / D.speed, gold: this.kills > 5 && Math.random() < 0.05, p: 0 });
  }

  key(k: string) {
    if (this.over) return;
    const r = applyKey(this.moles.filter((m) => m.st === "up" || m.st === "stay"), k, this.env.mode, this.lock, (m) => (m.st === "stay" ? m.t / m.stay : 0));
    if (r.r === "miss") {
      this.miss++;
      this.combo = 0;
      this.flash = 1;
      this.hammer.sw = 1;
      this.env.sfx("miss");
      floatText(this.parts, this.hammer.x, this.hammer.y - 60 * this.u, "✕", "#ef4444", 22);
      return;
    }
    this.ok++;
    const m = r.t;
    const hp = this.holePos(m.hole);
    // bolg'a boshi tushadigan nuqta — ko'rsichqon boshi
    this.hammer.tx = hp.x;
    this.hammer.ty = hp.y - 70 * hp.s;
    if (r.r === "part") { this.env.sfx("tick"); return; }
    // urildi!
    this.hammer.x = this.hammer.tx;
    this.hammer.y = this.hammer.ty;
    this.hammer.sw = 1;
    m.st = "hit";
    m.t = 0;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.kills++;
    const base = this.env.mode === "letters" ? 10 : m.text.length * 10;
    const pts = Math.round(base * comboMult(this.combo) * (m.gold ? 2 : 1));
    this.score += pts;
    this.env.sfx("whack");
    if (!this.env.reduce) this.shake = 5;
    floatText(this.parts, hp.x, hp.y - 95 * hp.s, `+${pts}`, m.gold ? "#fbbf24" : "#fff", 20);
    floatText(this.parts, hp.x + rand(-20, 20), hp.y - 125 * hp.s, pick(["BONK!", "TAQ!", "GUP!", "POQ!"]), "#fde047", 16);
    burst(this.parts, hp.x, hp.y - 40 * hp.s, 10, ["#fde047", "#fff", "#fb923c"], { speed: 220, size: 7 * hp.s, kind: "star", life: 0.6 });
    burst(this.parts, hp.x, hp.y, 8, ["#a16207", "#854d0e"], { speed: 160, g: 600, size: 3, life: 0.6 });
    if (m.gold) {
      this.left += 2;
      floatText(this.parts, hp.x, hp.y - 70 * hp.s, "+2 s ⏱", "#4ade80", 18);
      this.env.sfx("life");
    }
    if (this.combo > 0 && this.combo % 10 === 0) floatText(this.parts, this.W / 2, this.H * 0.2, `🔥 ${this.combo} kombo!`, "#f472b6", 24);
    const per = this.env.mode === "letters" ? 12 : 6;
    const lv = 1 + Math.floor(this.kills / per);
    if (lv > this.level) {
      this.level = lv;
      this.banner = { text: `${lv}-daraja!`, sub: levelSub(this.env.mode, lv), t: 2.4 };
      this.env.sfx("level");
    }
  }

  demoKey() {
    return demoPick(this.moles.filter((m) => m.st === "stay" && m.t > 0.25), this.lock, (m) => m.t / m.stay);
  }

  calm() {
    this.shake = 0;
    this.flash = 0;
    this.banner = null;
  }

  clear() {
    const m = this.moles.find((x) => x.id === this.lock.id);
    if (m) m.typed = 0;
    this.lock.id = -1;
  }

  update(dt: number) {
    if (this.over) return;
    this.time += dt;
    this.left -= dt;
    if (this.left <= 5 && Math.ceil(this.left) < this.lastTick) { this.lastTick = Math.ceil(this.left); this.env.sfx("tick"); }
    if (this.left <= 0) { this.left = 0; this.over = true; this.calm(); return; }
    const D = DIFF[this.env.diff];
    this.spawnT += dt;
    const gap = (this.env.mode === "letters" ? Math.max(0.36, 1.05 - this.level * 0.07) : Math.max(1, 2.3 - this.level * 0.1)) * D.gap;
    const maxUp = this.env.mode === "letters" ? Math.min(3 + Math.floor(this.level / 2), 6) : Math.min(2 + Math.floor(this.level / 3), 3);
    const up = this.moles.filter((m) => m.st !== "hit" && m.st !== "down").length;
    if (this.spawnT >= gap && up < maxUp) { this.spawnT = 0; this.spawn(); }
    for (const m of this.moles) {
      m.t += dt;
      if (m.st === "up") { m.p = clamp(m.t / 0.16, 0, 1); if (m.t >= 0.16) { m.st = "stay"; m.t = 0; } }
      else if (m.st === "stay") {
        m.p = 1;
        if (m.t >= m.stay && !(this.lock.id === m.id && m.typed > 0 && m.t < m.stay + 1.2)) {
          m.st = "down";
          m.t = 0;
          // qochib ketdi
          if (this.lock.id === m.id) this.lock.id = -1;
          this.combo = 0;
          this.left = Math.max(0, this.left - 1);
          const hp = this.holePos(m.hole);
          floatText(this.parts, hp.x, hp.y - 90 * hp.s, "Qochdi! −1 s", "#fca5a5", 15);
          this.env.sfx("pop");
        }
      } else if (m.st === "down") m.p = clamp(1 - m.t / 0.2, 0, 1);
      else if (m.st === "hit") m.p = clamp(1 - Math.max(0, m.t - 0.28) / 0.22, 0, 1);
    }
    this.moles = this.moles.filter((m) => !((m.st === "down" && m.t > 0.2) || (m.st === "hit" && m.t > 0.5)));
    const h = this.hammer;
    h.x += (h.tx - h.x) * Math.min(1, dt * 18);
    h.y += (h.ty - h.y) * Math.min(1, dt * 18);
    h.sw = Math.max(0, h.sw - dt * 4.5);
    this.parts = stepParts(this.parts, dt);
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
    this.shake = Math.max(0, this.shake - 40 * dt);
    this.flash = Math.max(0, this.flash - 4 * dt);
  }

  /* ---------------- chizish ---------------- */
  private paintBg() {
    const { W, H } = this;
    const u = this.u;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement("canvas");
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const x = cv.getContext("2d")!;
    x.scale(dpr, dpr);
    const sky = x.createLinearGradient(0, 0, 0, H * 0.3);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(1, "#bae6fd");
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H * 0.3);
    const sun = x.createRadialGradient(W * 0.86, H * 0.08, 0, W * 0.86, H * 0.08, 90 * u);
    sun.addColorStop(0, "rgba(255,251,235,1)");
    sun.addColorStop(0.3, "rgba(253,224,71,.9)");
    sun.addColorStop(1, "rgba(253,224,71,0)");
    x.fillStyle = sun;
    x.fillRect(0, 0, W, H * 0.3);
    // uzoq tepaliklar
    x.fillStyle = "#4ade80";
    x.beginPath();
    x.moveTo(0, H * 0.3);
    for (let i = 0; i <= W; i += 10) x.lineTo(i, H * 0.24 - Math.sin(i / 120) * 14 * u - Math.sin(i / 47) * 5 * u);
    x.lineTo(W, H * 0.3);
    x.fill();
    // maysa (yo'l-yo'l o'rilgan)
    const lawn = x.createLinearGradient(0, H * 0.28, 0, H);
    lawn.addColorStop(0, "#65a30d");
    lawn.addColorStop(1, "#3f6212");
    x.fillStyle = lawn;
    x.fillRect(0, H * 0.28, W, H);
    for (let i = 0; i < 9; i++) {
      x.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.04)";
      const x0 = (i / 9) * W, x1 = ((i + 1) / 9) * W;
      x.beginPath();
      x.moveTo(W / 2 + (x0 - W / 2) * 0.55, H * 0.28);
      x.lineTo(W / 2 + (x1 - W / 2) * 0.55, H * 0.28);
      x.lineTo(W / 2 + (x1 - W / 2) * 1.6, H);
      x.lineTo(W / 2 + (x0 - W / 2) * 1.6, H);
      x.fill();
    }
    // yog'och devor (to'siq)
    const fy = H * 0.235;
    for (let i = 0; i < W / (26 * u) + 1; i++) {
      const px = i * 26 * u;
      x.fillStyle = i % 2 ? "#b45309" : "#c2410c";
      x.beginPath();
      x.moveTo(px, fy + 34 * u); x.lineTo(px, fy + 6 * u); x.lineTo(px + 10 * u, fy); x.lineTo(px + 20 * u, fy + 6 * u); x.lineTo(px + 20 * u, fy + 34 * u);
      x.fill();
    }
    x.fillStyle = "#92400e";
    x.fillRect(0, fy + 12 * u, W, 5 * u);
    x.fillRect(0, fy + 25 * u, W, 5 * u);
    // gullar
    for (let i = 0; i < 40; i++) {
      const fx = rand(0, W), fy2 = rand(H * 0.32, H);
      if (Math.abs(fy2 - H * 0.43) < 30 * u || Math.abs(fy2 - H * 0.63) < 34 * u || Math.abs(fy2 - H * 0.83) < 38 * u) continue;
      x.fillStyle = pick(["#fde047", "#f472b6", "#fff", "#c084fc"]);
      x.beginPath(); x.arc(fx, fy2, rand(2, 3.5) * u, 0, Math.PI * 2); x.fill();
    }
    return cv;
  }

  draw(c: CanvasRenderingContext2D, t: number, phase: Phase) {
    const { W, H } = this;
    if (!this.bg) this.bg = this.paintBg();
    if (!this.hammer.init) {
      this.hammer = { x: W * 0.72, y: H * 0.62, tx: W * 0.72, ty: H * 0.62, sw: 0, init: true };
    }
    c.save();
    if (this.shake > 0 && phase === "play") c.translate(rand(-this.shake, this.shake), rand(-this.shake, this.shake));
    c.drawImage(this.bg, 0, 0, W, H);
    // bulutlar
    c.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 330 + t * 12) % (W + 260)) - 130, cy = H * (0.06 + i * 0.05);
      c.beginPath();
      c.ellipse(cx, cy, 44 * this.u, 12 * this.u, 0, 0, Math.PI * 2);
      c.ellipse(cx + 22 * this.u, cy - 8 * this.u, 26 * this.u, 12 * this.u, 0, 0, Math.PI * 2);
      c.fill();
    }
    const idleMoles: Mole[] = [];
    if (phase === "menu") {
      // menyu orqasida "jonli" ko'rinish
      const i = Math.floor(t / 1.2) % 9;
      idleMoles.push({ id: -1, text: "", typed: 0, doomed: false, hole: (i * 4) % 9, st: "stay", t: 0, stay: 1, gold: false, p: clamp(Math.sin(((t % 1.2) / 1.2) * Math.PI) * 1.6, 0, 1) });
    }
    const list = phase === "menu" ? idleMoles : this.moles;
    for (let i = 0; i < 9; i++) {
      const m = list.find((x) => x.hole === i);
      this.drawHole(c, i, m, t);
    }
    // yorliqlar (hammasining ustida)
    if (phase !== "menu") {
      for (const m of this.moles) {
        if (m.st === "hit" || m.p < 0.6) continue;
        const hp = this.holePos(m.hole);
        const life = m.st === "stay" ? m.t / m.stay : 0;
        tag(c, hp.x, hp.y - 132 * hp.s, m.text, m.typed, {
          active: this.lock.id === m.id,
          size: (this.env.mode === "letters" ? 22 : 17) * Math.max(0.75, hp.s),
          fill: m.gold ? "rgba(161,98,7,.95)" : undefined,
          ring: life, ringColor: life > 0.7 ? "#ef4444" : "#facc15",
        });
      }
    }
    drawParts(c, this.parts);
    if (phase === "play" || phase === "pause") this.drawHammer(c);
    c.restore();
    // vaqt tasmasi
    if (phase === "play" || phase === "pause") {
      const p = clamp(this.left / GAME_TIME, 0, 1);
      c.fillStyle = "rgba(0,0,0,.25)";
      c.fillRect(0, 0, W, 6);
      c.fillStyle = this.left <= 10 ? "#ef4444" : "#facc15";
      c.fillRect(0, 0, W * p, 6);
    }
    if (this.flash > 0 && phase === "play") { c.fillStyle = `rgba(239,68,68,${0.1 * this.flash})`; c.fillRect(0, 0, W, H); }
    if (phase === "play" && !this.env.mini) drawBanner(c, W, H, this.banner);
  }

  private drawHole(c: CanvasRenderingContext2D, i: number, m: Mole | undefined, t: number) {
    const { x, y, s } = this.holePos(i);
    const rx = 62 * s, ry = 20 * s;
    // tuproq uyumi va in
    c.fillStyle = "#713f12";
    c.beginPath(); c.ellipse(x, y + 4 * s, rx * 1.22, ry * 1.5, 0, 0, Math.PI * 2); c.fill();
    const hole = c.createRadialGradient(x, y + 6 * s, 2, x, y, rx);
    hole.addColorStop(0, "#0c0a09");
    hole.addColorStop(1, "#292524");
    c.fillStyle = hole;
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    if (m && m.p > 0) {
      c.save();
      c.beginPath();
      c.rect(x - rx * 1.4, y - 200 * s, rx * 2.8, 200 * s);
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI);
      c.clip();
      const rise = (1 - m.p) * 110 * s;
      this.drawMole(c, x, y + rise, s, m, t);
      c.restore();
    }
    // old lab (ko'rsichqon pastini yopadi)
    c.strokeStyle = "#a16207";
    c.lineWidth = 7 * s;
    c.beginPath(); c.ellipse(x, y + 1, rx, ry, 0, 0.05, Math.PI - 0.05); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.15)";
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y - 1, rx, ry, 0, Math.PI + 0.3, Math.PI * 2 - 0.3); c.stroke();
  }

  private drawMole(c: CanvasRenderingContext2D, x: number, y: number, s: number, m: Mole, t: number) {
    const hit = m.st === "hit";
    c.save();
    c.translate(x, y);
    if (hit) c.scale(1.12, 0.86);
    const fur = c.createLinearGradient(0, -100 * s, 0, 0);
    fur.addColorStop(0, m.gold ? "#fde68a" : "#a16207");
    fur.addColorStop(1, m.gold ? "#d97706" : "#713f12");
    c.fillStyle = fur;
    c.beginPath();
    c.ellipse(0, -46 * s, 40 * s, 56 * s, 0, Math.PI, 0);
    c.lineTo(40 * s, 10 * s);
    c.lineTo(-40 * s, 10 * s);
    c.closePath();
    c.fill();
    // qorin
    c.fillStyle = m.gold ? "#fef3c7" : "#d6a46a";
    c.beginPath(); c.ellipse(0, -12 * s, 25 * s, 30 * s, 0, 0, Math.PI * 2); c.fill();
    // panjalar
    c.fillStyle = "#fda4af";
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 30 * s, -8 * s, 10 * s, 7 * s, d * 0.4, 0, Math.PI * 2); c.fill(); }
    // ko'zlar
    if (hit) {
      c.strokeStyle = "#1c1917";
      c.lineWidth = 3 * s;
      for (const d of [-1, 1]) {
        const ex = d * 14 * s, ey = -62 * s;
        c.beginPath(); c.moveTo(ex - 5 * s, ey - 5 * s); c.lineTo(ex + 5 * s, ey + 5 * s); c.moveTo(ex + 5 * s, ey - 5 * s); c.lineTo(ex - 5 * s, ey + 5 * s); c.stroke();
      }
    } else {
      const blink = Math.sin(t * 3 + m.hole) > 0.97;
      for (const d of [-1, 1]) {
        c.fillStyle = "#fff";
        c.beginPath(); c.ellipse(d * 14 * s, -62 * s, 8 * s, blink ? 1.5 * s : 9 * s, 0, 0, Math.PI * 2); c.fill();
        if (!blink) { c.fillStyle = "#1c1917"; c.beginPath(); c.arc(d * 14 * s + 2 * s, -61 * s, 4.2 * s, 0, Math.PI * 2); c.fill(); }
      }
    }
    // tumshuq, burun, tishlar
    c.fillStyle = m.gold ? "#fde68a" : "#e7c08f";
    c.beginPath(); c.ellipse(0, -44 * s, 16 * s, 11 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f472b6";
    c.beginPath(); c.ellipse(0, -50 * s, 8 * s, 6 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff";
    c.fillRect(-5 * s, -38 * s, 4.5 * s, 7 * s);
    c.fillRect(0.5 * s, -38 * s, 4.5 * s, 7 * s);
    c.strokeStyle = "rgba(28,25,23,.6)";
    c.lineWidth = 1.2;
    for (const d of [-1, 1]) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(d * 12 * s, -46 * s); c.lineTo(d * 32 * s, -46 * s + k * 5 * s); c.stroke(); }
    // kaska yoki toj
    if (m.gold) {
      c.fillStyle = "#facc15";
      c.beginPath();
      c.moveTo(-22 * s, -92 * s); c.lineTo(-22 * s, -112 * s); c.lineTo(-11 * s, -100 * s); c.lineTo(0, -116 * s); c.lineTo(11 * s, -100 * s); c.lineTo(22 * s, -112 * s); c.lineTo(22 * s, -92 * s);
      c.closePath(); c.fill();
    } else {
      c.fillStyle = "#facc15";
      c.beginPath(); c.ellipse(0, -90 * s, 34 * s, 22 * s, 0, Math.PI, 0); c.fill();
      c.fillRect(-40 * s, -92 * s, 80 * s, 6 * s);
      c.fillStyle = "#fef9c3";
      c.beginPath(); c.arc(0, -102 * s, 6 * s, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    if (hit) {
      // bosh atrofida aylanuvchi yulduzchalar
      for (let i = 0; i < 3; i++) {
        const a = t * 6 + (i / 3) * Math.PI * 2;
        c.fillStyle = "#fde047";
        star(c, x + Math.cos(a) * 30 * s, y - 100 * s + Math.sin(a) * 8 * s, 6 * s, 2.6 * s, 5);
        c.fill();
      }
    }
  }

  private drawHammer(c: CanvasRenderingContext2D) {
    const h = this.hammer;
    const s = this.env.mini ? this.u * 1.15 : Math.max(0.75, this.u);
    // tinch holatda bolg'a yuqorida (0.35 rad), zarba payti -0.85 rad — boshi ko'rsichqon boshiga tushadi
    const w = clamp(h.sw, 0, 1);
    const a = 0.35 - 1.2 * (w > 0.8 ? (1 - w) / 0.2 : w / 0.8);
    c.save();
    c.translate(h.x + 80 * s, h.y + 70 * s);
    c.rotate(a);
    c.fillStyle = "rgba(0,0,0,.15)";
    rr(c, -5 * s, -86 * s, 12 * s, 92 * s, 5 * s);
    c.fill();
    const hd = c.createLinearGradient(-6 * s, 0, 6 * s, 0);
    hd.addColorStop(0, "#92400e");
    hd.addColorStop(1, "#d97706");
    c.fillStyle = hd;
    rr(c, -6 * s, -90 * s, 12 * s, 94 * s, 5 * s);
    c.fill();
    const head = c.createLinearGradient(0, -122 * s, 0, -84 * s);
    head.addColorStop(0, "#f87171");
    head.addColorStop(1, "#b91c1c");
    c.fillStyle = head;
    rr(c, -40 * s, -122 * s, 80 * s, 38 * s, 12 * s);
    c.fill();
    c.fillStyle = "#fecaca";
    rr(c, -40 * s, -122 * s, 12 * s, 38 * s, 8 * s);
    c.fill();
    rr(c, 28 * s, -122 * s, 12 * s, 38 * s, 8 * s);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.35)";
    rr(c, -26 * s, -118 * s, 50 * s, 7 * s, 3 * s);
    c.fill();
    c.restore();
  }
}
