import {
  applyKey, demoPick, burst, clamp, comboMult, DIFF, drawBanner, drawParts, Env, floatText, levelSub, nextText,
  Part, Phase, pick, rand, rr, Stats, star, stepParts, tag, Tgt, TypeGame,
} from "./core";

/* =====================================================================
   "Super sakrash" — yon tomonga yuguradigan platforma o'yini.
   Qahramon o'zi yuguradi; to'siq ustidagi harfni bossangiz u sakraydi,
   robot-qo'ng'izni bosib yanchadi, uchar dronni energiya shari bilan uradi,
   kristallarni yig'adi. Vaqtida yozilmagan to'siq — bitta jon.
   ===================================================================== */

type Kind = "pillar" | "pit" | "bot" | "drone" | "gem";
type Ob = Tgt & { kind: Kind; x: number; y: number; w: number; h: number; walk: number; t: number; gold: boolean; hit: boolean; jumped: boolean; dead: number; fly: number };
type Orb = { x: number; y: number; sx: number; sy: number; t: number; dur: number; ob: number };

const JD = 0.62; // sakrash davomiyligi (s)

export class JumpGame implements TypeGame {
  W = 800;
  H = 500;
  env: Env;
  obs: Ob[] = [];
  parts: Part[] = [];
  orbs: Orb[] = [];
  lock = { id: -1 };
  nid = 0;
  score = 0;
  lives: number;
  level = 1;
  ok = 0;
  miss = 0;
  kills = 0;
  combo = 0;
  maxCombo = 0;
  time = 0;
  over = false;
  dist = 0;
  nextAt = 0;
  scroll = 0;
  coins = 0;
  hero = { jy: 0, jStart: -9, jBase: 0, air: false, hurt: 0, run: 0, land: 0 };
  shake = 0;
  flash = 0;
  hurtFx = 0;
  banner: { text: string; sub?: string; t: number } | null = null;
  bg: HTMLCanvasElement | null = null;

  constructor(env: Env) {
    this.env = env;
    this.lives = DIFF[env.diff].lives;
    this.banner = { text: "1-daraja", sub: env.mode === "letters" ? levelSub("letters", 1) : "Qisqa so'zlar", t: 2.4 };
    this.nextAt = 260;
  }

  get u() { return this.H / 520; }
  get gy() { return Math.round(this.H * 0.8); }
  get hx() { return Math.max(80, this.W * 0.2); }
  get speed() { return (175 + Math.min(this.level, 14) * 15) * DIFF[this.env.diff].speed * this.u * (this.env.mode === "words" ? 0.72 : 1); }

  resize(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.bg = null;
  }

  stats(): Stats {
    return { score: this.score, lives: this.lives, life: "hearts", level: this.level, ok: this.ok, miss: this.miss, kills: this.kills, combo: this.combo, maxCombo: this.maxCombo, time: this.time, over: this.over };
  }

  /* ---------------- yaratish ---------------- */
  private spawn() {
    const u = this.u;
    const kinds: Kind[] = ["pillar", "pillar", "pit", "bot", "bot"];
    if (this.level >= 2) kinds.push("drone", "drone");
    if (this.level >= 3) kinds.push("pit");
    const kind = pick(kinds);
    const text = nextText(this.env.mode, this.level, this.env.pool, this.obs);
    const o: Ob = { id: this.nid++, text, typed: 0, doomed: false, kind, x: this.W + 70 * u, y: this.gy, w: 46 * u, h: 0, walk: 0, t: rand(0, 5), gold: false, hit: false, jumped: false, dead: 0, fly: 0 };
    if (kind === "pillar") { o.w = 44 * u; o.h = rand(58, 96) * u; }
    if (kind === "pit") { o.w = rand(74, 104) * u; }
    if (kind === "bot") { o.w = 46 * u; o.h = 36 * u; o.walk = rand(25, 55) * u; }
    if (kind === "drone") { o.w = 50 * u; o.h = 26 * u; o.y = this.gy - 62 * u; }
    this.obs.push(o);
    // ba'zan havoda kristall (ixtiyoriy bonus)
    if (Math.random() < 0.38) {
      const g: Ob = { id: this.nid++, text: nextText(this.env.mode, this.level, this.env.pool, this.obs), typed: 0, doomed: false, kind: "gem", x: o.x + rand(150, 230) * u, y: this.gy - rand(150, 185) * u, w: 24 * u, h: 24 * u, walk: 0, t: 0, gold: this.kills > 6 && Math.random() < 0.18, hit: false, jumped: false, dead: 0, fly: 0 };
      this.obs.push(g);
    }
  }

  /* ---------------- klaviatura ---------------- */
  key(k: string) {
    if (this.over) return;
    const hx = this.hx;
    const r = applyKey(this.obs.filter((o) => !o.hit && o.dead === 0 && o.x < this.W + 40), k, this.env.mode, this.lock, (o) => -(o.x - hx) - (o.kind === "gem" ? 100000 : 0));
    if (r.r === "miss") return this.onMiss();
    this.ok++;
    const o = r.t;
    if (r.r === "part") {
      burst(this.parts, o.x, this.tagY(o), 4, ["#fde68a", "#fff"], { speed: 90, size: 2, life: 0.35 });
      this.env.sfx("tick");
      return;
    }
    // to'liq yozildi
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.kills++;
    const base = this.env.mode === "letters" ? 10 : o.text.length * 10;
    const pts = Math.round(base * comboMult(this.combo) * (o.gold ? 2 : 1));
    this.score += pts;
    floatText(this.parts, o.x, this.tagY(o) - 18, `+${pts}`, o.gold ? "#fbbf24" : "#fff", 17);
    if (this.combo > 0 && this.combo % 10 === 0) floatText(this.parts, this.hx, this.gy - 120 * this.u, `🔥 ${this.combo} kombo!`, "#f472b6", 20);
    if (o.kind === "drone") {
      const hy = this.gy - this.hero.jy - 36 * this.u;
      this.orbs.push({ x: this.hx + 16, y: hy, sx: this.hx + 16, sy: hy, t: 0, dur: Math.max(0.12, Math.hypot(o.x - this.hx, o.y - hy) / 1100), ob: o.id });
      this.env.sfx("orb");
    } else if (o.kind === "gem") {
      o.fly = 0.0001;
      this.coins++;
      this.env.sfx("coin");
      if (o.gold && this.lives < 6) { this.lives++; floatText(this.parts, o.x, o.y + 26, "+❤", "#f43f5e", 20); this.env.sfx("life"); }
    }
    const per = this.env.mode === "letters" ? 12 : 6;
    const lv = 1 + Math.floor(this.kills / per);
    if (lv > this.level) {
      this.level = lv;
      this.banner = { text: `${lv}-daraja!`, sub: levelSub(this.env.mode, lv), t: 2.4 };
      this.env.sfx("level");
    }
  }

  demoKey() {
    const hx = this.hx;
    return demoPick(this.obs.filter((o) => !o.hit && o.dead === 0 && o.x < this.W * 0.8 && (o.kind !== "gem" || o.x < this.W * 0.6)), this.lock, (o) => -(o.x - hx) - (o.kind === "gem" ? 100000 : 0));
  }

  calm() {
    this.shake = 0;
    this.flash = 0;
    this.hurtFx = 0;
    this.banner = null;
    this.hero.hurt = 0;
  }

  clear() {
    const o = this.obs.find((x) => x.id === this.lock.id);
    if (o) o.typed = 0;
    this.lock.id = -1;
  }

  private onMiss() {
    this.miss++;
    this.combo = 0;
    this.flash = 1;
    floatText(this.parts, this.hx + rand(-8, 8), this.gy - this.hero.jy - 90 * this.u, "✕", "#ef4444", 20);
    this.env.sfx("miss");
  }

  private tagY(o: Ob) {
    const u = this.u;
    if (o.kind === "pillar") return this.gy - o.h - 24 * u;
    if (o.kind === "pit") return this.gy - 34 * u;
    if (o.kind === "bot") return this.gy - o.h - 22 * u;
    if (o.kind === "drone") return o.y - 34 * u;
    return o.y - 30 * u;
  }

  private jump() {
    const h = this.hero;
    h.jBase = h.jy;
    h.jStart = this.time;
    h.air = true;
    this.env.sfx("jump");
    burst(this.parts, this.hx, this.gy, 6, ["rgba(255,255,255,.7)", "rgba(253,230,138,.7)"], { speed: 70, size: 3, life: 0.4 });
  }

  private hurt(o: Ob) {
    o.hit = true;
    o.doomed = true;
    if (this.lock.id === o.id) this.lock.id = -1;
    this.lives--;
    this.combo = 0;
    this.hero.hurt = 1.2;
    this.hurtFx = 1;
    if (!this.env.reduce) this.shake = 12;
    this.env.sfx("hurt");
    floatText(this.parts, this.hx, this.gy - 110 * this.u, "Voy!", "#fca5a5", 20);
    if (o.kind !== "pit") {
      o.dead = 0.0001;
      burst(this.parts, o.x, this.gy - o.h / 2, 16, ["#94a3b8", "#e2e8f0", "#f87171"], { speed: 240, g: 700, kind: "sq", size: 7, life: 1 });
    }
    if (this.lives <= 0) { this.lives = 0; this.over = true; this.calm(); }
  }

  /* ---------------- yangilash ---------------- */
  update(dt: number) {
    if (this.over) return;
    const u = this.u;
    const v = this.speed;
    this.time += dt;
    this.dist += v * dt;
    this.scroll += v * dt;
    const D = DIFF[this.env.diff];
    if (this.dist >= this.nextAt) {
      const gapT = Math.max(0.8, (this.env.mode === "letters" ? 1.75 : 2.9) - this.level * 0.09) * D.gap;
      this.nextAt = this.dist + v * gapT * rand(0.85, 1.2);
      this.spawn();
    }
    const h = this.hero;
    h.run += dt * (v / (180 * u));
    h.hurt = Math.max(0, h.hurt - dt);
    // sakrash egri chizig'i
    if (h.air) {
      const p = (this.time - h.jStart) / JD;
      if (p >= 1) {
        h.air = false;
        h.jy = 0;
        h.land = 0.2;
        burst(this.parts, this.hx, this.gy, 5, ["rgba(255,255,255,.6)"], { speed: 60, size: 3, life: 0.35 });
      } else h.jy = h.jBase * (1 - p) + 128 * u * 4 * p * (1 - p);
    }
    h.land = Math.max(0, h.land - dt);
    const hx = this.hx;
    for (const o of this.obs) {
      o.t += dt;
      if (o.fly > 0) {
        o.fly += dt;
        o.x += (60 - o.x) * Math.min(1, dt * 5);
        o.y += (20 - o.y) * Math.min(1, dt * 5);
        continue;
      }
      if (o.dead > 0) { o.dead += dt; o.x -= v * dt; continue; }
      o.x -= (v + (o.kind === "bot" ? o.walk : 0)) * dt;
      if (o.kind === "drone") o.y = this.gy - 62 * u + Math.sin(o.t * 3) * 6 * u;
      if (o.kind === "gem") o.y += Math.sin(o.t * 2.5) * 0.25 * u;
      const rel = v + (o.kind === "bot" ? o.walk : 0);
      // yozilgan to'siq: cho'qqi to'siq ustiga to'g'ri kelishi uchun o'z vaqtida sakraydi
      if (o.doomed && !o.hit && !o.jumped && (o.kind === "pillar" || o.kind === "pit" || o.kind === "bot")) {
        if (o.x - hx <= rel * JD * 0.5 + 6 * u) { o.jumped = true; this.jump(); }
      }
      if (o.doomed && !o.hit && o.kind === "bot" && o.x <= hx + 4 && o.dead === 0) {
        o.dead = 0.0001;
        this.env.sfx("stomp");
        burst(this.parts, o.x, this.gy - 10 * u, 12, ["#fde68a", "#f87171", "#fff"], { speed: 200, g: 500, size: 4, kind: "star", life: 0.8 });
      }
      // vaqtida yozilmagan to'siqqa urilish
      if (!o.doomed && !o.hit && o.kind !== "gem" && o.x - o.w / 2 <= hx + 12 * u) this.hurt(o);
    }
    for (const b of this.orbs) {
      const o = this.obs.find((x) => x.id === b.ob);
      b.t = Math.min(1, b.t + dt / b.dur);
      if (o) { b.x = b.sx + (o.x - b.sx) * b.t; b.y = b.sy + (o.y - b.sy) * b.t; }
      if (b.t >= 1 && o && o.dead === 0) {
        o.dead = 0.0001;
        this.env.sfx("hit");
        burst(this.parts, o.x, o.y, 22, ["#67e8f9", "#a78bfa", "#fff", "#f0abfc"], { speed: 300, size: 3, life: 0.8 });
        this.parts.push({ x: o.x, y: o.y, vx: 0, vy: 0, g: 0, life: 0.4, max: 0.4, size: 48 * u, color: "#a5f3fc", kind: "ring" });
      }
    }
    this.orbs = this.orbs.filter((b) => b.t < 1);
    this.obs = this.obs.filter((o) => o.x > -160 && o.dead < 0.7 && o.fly < 0.6);
    if (this.lock.id >= 0 && !this.obs.some((o) => o.id === this.lock.id && !o.doomed)) this.lock.id = -1;
    this.parts = stepParts(this.parts, dt);
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
    this.shake = Math.max(0, this.shake - 40 * dt);
    this.flash = Math.max(0, this.flash - 4 * dt);
    this.hurtFx = Math.max(0, this.hurtFx - 2 * dt);
  }

  /* ---------------- chizish ---------------- */
  private paintBg() {
    const { W, H } = this;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement("canvas");
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const x = cv.getContext("2d")!;
    x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1e1b4b");
    g.addColorStop(0.35, "#5b21b6");
    g.addColorStop(0.62, "#db2777");
    g.addColorStop(0.8, "#fb923c");
    g.addColorStop(1, "#fde68a");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    // retro quyosh (chiziqli)
    const sx = W * 0.68, sy = H * 0.52, sr = Math.min(W, H) * 0.2;
    const sg = x.createLinearGradient(0, sy - sr, 0, sy + sr);
    sg.addColorStop(0, "#fef08a");
    sg.addColorStop(1, "#f472b6");
    x.save();
    x.beginPath();
    x.arc(sx, sy, sr, 0, Math.PI * 2);
    x.clip();
    x.fillStyle = sg;
    x.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    x.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 7; i++) {
      const yy = sy + sr * 0.05 + i * sr * 0.14;
      x.fillRect(sx - sr, yy, sr * 2, 2 + i * 1.3);
    }
    x.restore();
    const glow = x.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 2.2);
    glow.addColorStop(0, "rgba(253,186,116,.35)");
    glow.addColorStop(1, "rgba(253,186,116,0)");
    x.fillStyle = glow;
    x.fillRect(0, 0, W, H);
    // yulduzlar
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(255,255,255,${rand(0.2, 0.8)})`;
      x.fillRect(rand(0, W), rand(0, H * 0.35), 1.5, 1.5);
    }
    return cv;
  }

  private layer(c: CanvasRenderingContext2D, off: number, base: number, amp: number, freq: number, col: string, ph: number) {
    const { W, H } = this;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, H);
    for (let i = 0; i <= W + 10; i += 8) {
      const X = i + off;
      c.lineTo(i, base - Math.abs(Math.sin(X / freq + ph)) * amp - Math.sin(X / (freq * 0.37) + ph * 2) * amp * 0.25);
    }
    c.lineTo(W, H);
    c.fill();
  }

  draw(c: CanvasRenderingContext2D, t: number, phase: Phase) {
    const { W, H } = this;
    const u = this.u;
    const gy = this.gy;
    if (!this.bg) this.bg = this.paintBg();
    const idle = phase !== "play";
    const sc = idle ? t * 120 * u : this.scroll;
    c.save();
    if (this.shake > 0 && phase === "play") c.translate(rand(-this.shake, this.shake), rand(-this.shake, this.shake));
    c.drawImage(this.bg, 0, 0, W, H);
    // bulutlar
    c.fillStyle = "rgba(255,255,255,.18)";
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 260 - sc * 0.06 - t * 8) % (W + 300) + W + 300) % (W + 300) - 150;
      const cy = H * (0.12 + (i % 3) * 0.08);
      c.beginPath();
      c.ellipse(cx, cy, 60 * u, 14 * u, 0, 0, Math.PI * 2);
      c.ellipse(cx + 30 * u, cy - 8 * u, 36 * u, 14 * u, 0, 0, Math.PI * 2);
      c.fill();
    }
    // parallaks tog'lar va tepaliklar
    this.layer(c, sc * 0.12, gy - 70 * u, 90 * u, 170, "rgba(76,29,149,.85)", 0.5);
    this.layer(c, sc * 0.3, gy - 22 * u, 55 * u, 110, "rgba(134,25,143,.9)", 2.1);
    // yaqin daraxtlar (siluet)
    c.fillStyle = "rgba(49,16,84,.9)";
    const tw = 190 * u;
    for (let i = -1; i < W / tw + 2; i++) {
      const X = i * tw - ((sc * 0.55) % tw);
      c.fillRect(X + 40 * u, gy - 52 * u, 6 * u, 52 * u);
      c.beginPath();
      c.arc(X + 43 * u, gy - 58 * u, 20 * u, 0, Math.PI * 2);
      c.arc(X + 30 * u, gy - 46 * u, 14 * u, 0, Math.PI * 2);
      c.arc(X + 56 * u, gy - 46 * u, 14 * u, 0, Math.PI * 2);
      c.fill();
    }
    // yer
    const gg = c.createLinearGradient(0, gy, 0, H);
    gg.addColorStop(0, "#7c2d12");
    gg.addColorStop(1, "#431407");
    c.fillStyle = gg;
    c.fillRect(0, gy, W, H - gy);
    const tile = 36 * u;
    c.strokeStyle = "rgba(0,0,0,.25)";
    c.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const yy = gy + 16 * u + row * 20 * u;
      c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke();
      for (let i = -1; i < W / tile + 2; i++) {
        const X = i * tile - (sc % tile) + (row % 2 ? tile / 2 : 0);
        c.beginPath(); c.moveTo(X, yy); c.lineTo(X, yy + 20 * u); c.stroke();
      }
    }
    // o't qatlami
    const grass = c.createLinearGradient(0, gy - 4 * u, 0, gy + 16 * u);
    grass.addColorStop(0, "#86efac");
    grass.addColorStop(0.3, "#22c55e");
    grass.addColorStop(1, "#15803d");
    c.fillStyle = grass;
    c.fillRect(0, gy - 3 * u, W, 18 * u);
    c.fillStyle = "rgba(255,255,255,.35)";
    c.fillRect(0, gy - 3 * u, W, 2);

    // chuqurlar
    for (const o of this.obs) if (o.kind === "pit") this.drawPit(c, o);
    // to'siqlar
    for (const o of this.obs) {
      if (o.kind === "pillar") this.drawPillar(c, o);
      else if (o.kind === "bot") this.drawBot(c, o, t);
      else if (o.kind === "drone") this.drawDrone(c, o, t);
      else if (o.kind === "gem") this.drawGem(c, o, t);
    }
    // energiya sharlari
    for (const b of this.orbs) {
      c.save();
      c.shadowColor = "#67e8f9";
      c.shadowBlur = 18;
      c.fillStyle = "#cffafe";
      c.beginPath(); c.arc(b.x, b.y, 7 * u, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    this.drawHero(c, idle ? t : this.time, idle);
    // yorliqlar
    for (const o of this.obs) {
      if (o.dead > 0 || o.fly > 0 || o.hit) continue;
      if (o.doomed && this.env.mode === "letters") continue;
      if (o.doomed) continue;
      const urgent = o.kind === "gem" ? undefined : clamp(1 - (o.x - this.hx) / (W * 0.75), 0, 1);
      tag(c, o.x, this.tagY(o), o.text, o.typed, {
        active: this.lock.id === o.id,
        size: (this.env.mode === "letters" ? 19 : 16) * Math.max(0.8, u),
        fill: o.kind === "gem" ? (o.gold ? "rgba(161,98,7,.92)" : "rgba(8,145,178,.9)") : undefined,
        ring: urgent, ringColor: urgent !== undefined && urgent > 0.7 ? "#ef4444" : "#f59e0b",
      });
    }
    drawParts(c, this.parts);
    c.restore();
    // kristall hisobi
    if ((phase === "play" || phase === "pause") && !this.env.mini) {
      c.save();
      c.font = `800 ${Math.round(15 * Math.max(0.8, u))}px system-ui, sans-serif`;
      c.fillStyle = "#fff";
      c.textBaseline = "middle";
      c.fillText(`💎 ${this.coins}`, 16, 22);
      c.restore();
    }
    if (this.hurtFx > 0 && phase === "play") {
      const vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
      vg.addColorStop(0, "rgba(239,68,68,0)");
      vg.addColorStop(1, `rgba(239,68,68,${0.45 * this.hurtFx})`);
      c.fillStyle = vg;
      c.fillRect(0, 0, W, H);
    }
    if (this.flash > 0 && phase === "play") { c.fillStyle = `rgba(239,68,68,${0.12 * this.flash})`; c.fillRect(0, 0, W, H); }
    if (phase === "play" && !this.env.mini) drawBanner(c, W, H, this.banner);
  }

  private drawPit(c: CanvasRenderingContext2D, o: Ob) {
    const { H } = this;
    const gy = this.gy;
    const x0 = o.x - o.w / 2;
    const g = c.createLinearGradient(0, gy, 0, H);
    g.addColorStop(0, "#1e1b4b");
    g.addColorStop(1, "#020617");
    c.fillStyle = g;
    c.fillRect(x0, gy - 3 * this.u, o.w, H - gy + 3 * this.u);
    // lava nuri
    const lg = c.createLinearGradient(0, H - 30 * this.u, 0, H);
    lg.addColorStop(0, "rgba(249,115,22,0)");
    lg.addColorStop(1, "rgba(249,115,22,.75)");
    c.fillStyle = lg;
    c.fillRect(x0, H - 30 * this.u, o.w, 30 * this.u);
    c.fillStyle = "#15803d";
    c.fillRect(x0 - 3, gy - 3 * this.u, 4, 18 * this.u);
    c.fillRect(x0 + o.w - 1, gy - 3 * this.u, 4, 18 * this.u);
  }

  private drawPillar(c: CanvasRenderingContext2D, o: Ob) {
    const u = this.u;
    const x = o.x - o.w / 2, y = this.gy - o.h;
    c.save();
    if (o.dead > 0) c.globalAlpha = Math.max(0, 1 - o.dead * 2);
    const g = c.createLinearGradient(x, 0, x + o.w, 0);
    g.addColorStop(0, "#0e7490");
    g.addColorStop(0.35, "#22d3ee");
    g.addColorStop(1, "#155e75");
    c.fillStyle = g;
    rr(c, x + 3 * u, y + 10 * u, o.w - 6 * u, o.h - 8 * u, 4 * u);
    c.fill();
    // qopqoq
    const cg = c.createLinearGradient(0, y, 0, y + 14 * u);
    cg.addColorStop(0, "#a5f3fc");
    cg.addColorStop(1, "#06b6d4");
    c.fillStyle = cg;
    rr(c, x - 2 * u, y, o.w + 4 * u, 14 * u, 5 * u);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,.45)";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 10 * u, y + 18 * u); c.lineTo(x + 10 * u, this.gy - 6 * u); c.stroke();
    c.restore();
  }

  private drawBot(c: CanvasRenderingContext2D, o: Ob, t: number) {
    const u = this.u;
    const gy = this.gy;
    c.save();
    c.translate(o.x, gy);
    if (o.dead > 0) {
      c.globalAlpha = Math.max(0, 1 - o.dead * 1.6);
      c.scale(1.3, 0.3);
    }
    const step = Math.sin((o.t + t * 0) * 14);
    c.strokeStyle = "#1f2937";
    c.lineWidth = 4 * u;
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * 10 * u, -10 * u);
      c.lineTo(s * 14 * u + step * s * 4 * u, -1 * u);
      c.stroke();
    }
    const g = c.createLinearGradient(0, -o.h, 0, 0);
    g.addColorStop(0, "#fb7185");
    g.addColorStop(1, "#be123c");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, -14 * u, o.w / 2, o.h / 2 + 2 * u, 0, Math.PI, 0);
    c.lineTo(o.w / 2, -8 * u);
    c.lineTo(-o.w / 2, -8 * u);
    c.closePath();
    c.fill();
    // vizor
    c.fillStyle = "#0f172a";
    rr(c, -16 * u, -26 * u, 22 * u, 9 * u, 4 * u);
    c.fill();
    c.fillStyle = "#facc15";
    c.shadowColor = "#facc15";
    c.shadowBlur = 8;
    c.beginPath(); c.arc(-11 * u, -21.5 * u, 2.6 * u, 0, Math.PI * 2); c.arc(-2 * u, -21.5 * u, 2.6 * u, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  private drawDrone(c: CanvasRenderingContext2D, o: Ob, t: number) {
    const u = this.u;
    c.save();
    c.translate(o.x, o.y);
    if (o.dead > 0) c.globalAlpha = Math.max(0, 1 - o.dead * 3);
    c.strokeStyle = "#e2e8f0";
    c.lineWidth = 2;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 8 * u, -6 * u); c.lineTo(s * 20 * u, -12 * u); c.stroke();
      const w = Math.abs(Math.sin(t * 40 + s)) * 14 * u + 4 * u;
      c.fillStyle = "rgba(226,232,240,.6)";
      c.beginPath(); c.ellipse(s * 20 * u, -13 * u, w, 2.5 * u, 0, 0, Math.PI * 2); c.fill();
    }
    const g = c.createLinearGradient(0, -12 * u, 0, 12 * u);
    g.addColorStop(0, "#a78bfa");
    g.addColorStop(1, "#4c1d95");
    c.fillStyle = g;
    c.beginPath(); c.ellipse(0, 0, o.w / 2 - 6 * u, o.h / 2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ef4444";
    c.shadowColor = "#ef4444";
    c.shadowBlur = 10;
    c.beginPath(); c.arc(-8 * u, 2 * u, 4 * u, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  private drawGem(c: CanvasRenderingContext2D, o: Ob, t: number) {
    const u = this.u;
    c.save();
    c.translate(o.x, o.y);
    if (o.fly > 0) c.globalAlpha = Math.max(0, 1 - o.fly * 1.7);
    c.scale(Math.cos(t * 2.4 + o.id) * 0.35 + 0.75, 1);
    c.shadowColor = o.gold ? "#fbbf24" : "#22d3ee";
    c.shadowBlur = 16;
    const g = c.createLinearGradient(0, -14 * u, 0, 14 * u);
    g.addColorStop(0, o.gold ? "#fef3c7" : "#cffafe");
    g.addColorStop(1, o.gold ? "#d97706" : "#0891b2");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -14 * u); c.lineTo(11 * u, -4 * u); c.lineTo(0, 15 * u); c.lineTo(-11 * u, -4 * u);
    c.closePath();
    c.fill();
    c.restore();
  }

  private drawHero(c: CanvasRenderingContext2D, t: number, idle: boolean) {
    const u = this.u;
    const h = this.hero;
    const x = this.hx, gy = this.gy;
    const jy = idle ? 0 : h.jy;
    const y = gy - jy;
    // soya
    c.fillStyle = `rgba(0,0,0,${0.3 - Math.min(0.2, jy / (500 * u))})`;
    c.beginPath(); c.ellipse(x, gy + 2, 18 * u * (1 - Math.min(0.5, jy / (300 * u))), 4 * u, 0, 0, Math.PI * 2); c.fill();
    c.save();
    if (h.hurt > 0 && Math.floor(h.hurt * 12) % 2 === 0) c.globalAlpha = 0.35;
    c.translate(x, y);
    const air = !idle && h.air;
    const sq = h.land > 0 ? 1 - h.land * 0.6 : 1;
    c.scale(1 / sq, sq);
    if (air) c.rotate(-0.12);
    const run = idle ? t * 9 : h.run * 9;
    const sw = Math.sin(run);
    // sharf
    c.strokeStyle = "#22d3ee";
    c.lineWidth = 5 * u;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-4 * u, -42 * u);
    c.quadraticCurveTo(-18 * u, -44 * u + Math.sin(run * 1.3) * 4 * u, -30 * u, -38 * u + Math.sin(run * 1.7) * 6 * u);
    c.stroke();
    // oyoqlar
    c.strokeStyle = "#1e3a8a";
    c.lineWidth = 6 * u;
    const legs = air ? [[-6, -10], [8, -12]] : [[sw * 9, 0], [-sw * 9, 0]];
    for (const [lx, ly] of legs) {
      c.beginPath(); c.moveTo(0, -20 * u); c.lineTo(lx * u, ly * u - 2 * u); c.stroke();
      c.fillStyle = "#f8fafc";
      c.beginPath(); c.ellipse(lx * u + 3 * u, ly * u - 1 * u, 5 * u, 3 * u, 0, 0, Math.PI * 2); c.fill();
    }
    // ryukzak
    c.fillStyle = "#1e40af";
    rr(c, -17 * u, -42 * u, 9 * u, 18 * u, 3 * u);
    c.fill();
    // tana (xudi)
    const bg = c.createLinearGradient(0, -46 * u, 0, -18 * u);
    bg.addColorStop(0, "#fb923c");
    bg.addColorStop(1, "#ea580c");
    c.fillStyle = bg;
    rr(c, -11 * u, -46 * u, 22 * u, 28 * u, 8 * u);
    c.fill();
    // qo'l
    c.strokeStyle = "#ea580c";
    c.lineWidth = 5 * u;
    c.beginPath(); c.moveTo(2 * u, -38 * u); c.lineTo(air ? 14 * u : 4 * u - sw * 8 * u, air ? -50 * u : -26 * u); c.stroke();
    // bosh
    c.fillStyle = "#fcd5b5";
    c.beginPath(); c.arc(2 * u, -56 * u, 11 * u, 0, Math.PI * 2); c.fill();
    // kepka
    c.fillStyle = "#2563eb";
    c.beginPath(); c.arc(2 * u, -58 * u, 11.5 * u, Math.PI, 0); c.fill();
    rr(c, 6 * u, -60 * u, 13 * u, 4 * u, 2 * u);
    c.fill();
    c.fillStyle = "#facc15";
    c.beginPath(); c.arc(2 * u, -66 * u, 2.5 * u, 0, Math.PI * 2); c.fill();
    // ko'z
    c.fillStyle = "#0f172a";
    c.beginPath(); c.arc(8 * u, -55 * u, 1.8 * u, 0, Math.PI * 2); c.fill();
    c.restore();
    if (air) {
      c.fillStyle = "rgba(255,255,255,.5)";
      star(c, x - 24 * u, y - 20 * u, 4 * u, 2 * u, 4);
      c.fill();
    }
  }
}
