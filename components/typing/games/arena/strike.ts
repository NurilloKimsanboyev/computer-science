import {
  applyKey, demoPick, burst, clamp, comboMult, DIFF, drawParts, Env, floatText, nextText,
  Part, Phase, pick, rand, rr, Stats, stepParts, tag, Tgt, TypeGame, SET_NAMES, LETTER_SETS,
} from "./core";

/* =====================================================================
   "Maxsus otryad" — taktik otishma uslubidagi typing o'yini.
   Cho'l shaharchasidagi hovli: dushmanlar eshik, deraza, yashik va
   bochkalar ortidan chiqadi. Ustidagi harfni bossangiz — o'q uzasiz.
   Ulgurmasangiz, dushman sizga o'q uzadi (HP / zirh). Raundlar, o'qdon
   (30 ta, Probel — qayta o'qlash), "headshot", kill-lenta va radar.
   ===================================================================== */

type SpotKind = "door" | "window" | "cover" | "side";
type Spot = { fx: number; fy: number; sc: number; kind: SpotKind; w?: number };
const SPOTS: Spot[] = [
  { fx: 0.5, fy: 0.565, sc: 0.42, kind: "door" },
  { fx: 0.16, fy: 0.77, sc: 0.78, kind: "door" },
  { fx: 0.255, fy: 0.42, sc: 0.5, kind: "window" },
  { fx: 0.735, fy: 0.405, sc: 0.48, kind: "window" },
  { fx: 0.86, fy: 0.8, sc: 0.84, kind: "door" },
  { fx: 0.37, fy: 0.86, sc: 0.98, kind: "cover" },
  { fx: 0.635, fy: 0.88, sc: 1.02, kind: "cover" },
  { fx: 0.335, fy: 0.62, sc: 0.56, kind: "side" },
];

type Foe = Tgt & { spot: number; st: "in" | "aim" | "dead"; t: number; p: number; fireAt: number; aimT: number; shots: number; fall: number; flash: number; born: number };
type Feed = { name: string; hs: boolean; t: number };
type Hole = { x: number; y: number; t: number };

/** Har raundda xarita (fon) almashadi */
type Theme = {
  name: string; sky: [string, string, string]; orb: { kind: "sun" | "moon"; color: string; fx: number; fy: number };
  far: string; back: [string, string]; left: [string, string]; right: [string, string]; ground: [string, string];
  trim: string; door: string; shadow: string; clouds: string; awning: [string, string]; camo: [string, string];
  night?: boolean; snow?: boolean; dust?: boolean;
};
const THEMES: Theme[] = [
  { name: "Cho'l hovlisi", sky: ["#2563eb", "#93c5fd", "#fef3c7"], orb: { kind: "sun", color: "#fffbeb", fx: 0.84, fy: 0.1 }, far: "#d9bb8c", back: ["#e6c792", "#d1a96c"], left: ["#c4955a", "#e3bd84"], right: ["#e8c48c", "#bd8c50"], ground: ["#ead0a0", "#c19a5b"], trim: "#8a6233", door: "#2a1d12", shadow: "rgba(70,45,15,.22)", clouds: "rgba(255,255,255,.75)", awning: ["#b91c1c", "#fef3c7"], camo: ["#57534e", "#4d5a3a"] },
  { name: "Shom chog'i", sky: ["#312e81", "#db2777", "#fdba74"], orb: { kind: "sun", color: "#fde68a", fx: 0.14, fy: 0.46 }, far: "#7c2d12", back: ["#d9824f", "#b45309"], left: ["#9a3412", "#c96a2e"], right: ["#c96a2e", "#86330f"], ground: ["#d99058", "#7c3a12"], trim: "#5b2a0c", door: "#1c0f07", shadow: "rgba(40,10,0,.38)", clouds: "rgba(253,186,116,.6)", awning: ["#1e3a8a", "#fde68a"], camo: ["#44403c", "#57442c"], dust: true },
  { name: "Tungi operatsiya", sky: ["#020617", "#0f172a", "#1e293b"], orb: { kind: "moon", color: "#e2e8f0", fx: 0.78, fy: 0.12 }, far: "#1e293b", back: ["#3b4a60", "#2b384c"], left: ["#253142", "#364559"], right: ["#364559", "#202b3a"], ground: ["#3b4a60", "#111827"], trim: "#64748b", door: "#04060b", shadow: "rgba(0,0,0,.45)", clouds: "rgba(148,163,184,.14)", awning: ["#7f1d1d", "#cbd5e1"], camo: ["#1f2937", "#273322"], night: true },
  { name: "Qishki baza", sky: ["#64748b", "#cbd5e1", "#f1f5f9"], orb: { kind: "sun", color: "#f8fafc", fx: 0.7, fy: 0.09 }, far: "#94a3b8", back: ["#d4d4d8", "#a1a1aa"], left: ["#a8a29e", "#d6d3d1"], right: ["#d6d3d1", "#9ca3af"], ground: ["#f8fafc", "#cbd5e1"], trim: "#57534e", door: "#1c1917", shadow: "rgba(30,41,59,.2)", clouds: "rgba(255,255,255,.7)", awning: ["#0f766e", "#f8fafc"], camo: ["#e5e7eb", "#9ca3af"], snow: true },
];

const MAG = 30;

export class StrikeGame implements TypeGame {
  W = 800;
  H = 500;
  env: Env;
  foes: Foe[] = [];
  parts: Part[] = [];
  feed: Feed[] = [];
  holes: Hole[] = [];
  hitMark = 0;
  hitHs = false;
  lock = { id: -1 };
  nid = 0;
  score = 0;
  hp = 100;
  armor = 100;
  round = 1;
  toSpawn = 0;
  roundPause = 0;
  ok = 0;
  miss = 0;
  kills = 0;
  combo = 0;
  maxCombo = 0;
  time = 0;
  over = false;
  spawnT = 0;
  ammo = MAG;
  reload = 0;
  aim = { x: 0, y: 0, tx: 0, ty: 0, init: false };
  recoil = 0;
  spread = 0;
  muzzle = 0;
  shake = 0;
  hurtFx = 0;
  hurtDir = 0;
  banner: { text: string; sub?: string; t: number } | null = null;
  bg: HTMLCanvasElement | null = null;
  lastSpot = -1;

  constructor(env: Env) {
    this.env = env;
    if (env.diff === "easy") this.armor = 100;
    if (env.diff === "hard") this.armor = 50;
    this.startRound(1);
  }

  get u() { return Math.min(this.H / 520, this.W / 820); }
  private D() { return DIFF[this.env.diff]; }

  resize(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.bg = null;
  }

  stats(): Stats {
    return { score: this.score, lives: Math.max(0, Math.ceil(this.hp)), life: "hp", level: this.round, levelLabel: "Raund", ok: this.ok, miss: this.miss, kills: this.kills, combo: this.combo, maxCombo: this.maxCombo, time: this.time, over: this.over };
  }

  private startRound(r: number) {
    this.round = r;
    this.toSpawn = this.env.mode === "letters" ? 5 + r * 2 : 3 + r;
    this.spawnT = -1.6;
    let sub = "Dushmanlarni zararsizlantiring";
    if (this.env.mode === "letters" && r <= LETTER_SETS.length) sub = `${r > 1 ? "Yangi harflar — " : ""}${SET_NAMES[r - 1]}: ${LETTER_SETS[r - 1].toUpperCase().split("").join(" ")}`;
    this.banner = { text: `${r}-raund · ${this.theme.name}`, sub, t: 2.6 };
    this.bg = null; // yangi xarita
  }

  get theme() { return THEMES[(this.round - 1) % THEMES.length]; }

  private spot(i: number) {
    const s = SPOTS[i];
    return { x: s.fx * this.W, y: s.fy * this.H, s: s.sc * this.u * 1.05, kind: s.kind };
  }

  /** Dushman oyoq osti nuqtasi (chiqish animatsiyasi bilan) */
  private baseOf(f: Foe) {
    const p = this.spot(f.spot);
    const s = p.s;
    let x = p.x, y = p.y;
    if (p.kind === "cover") y = p.y + (1 - f.p) * 150 * s;
    if (p.kind === "window") y = p.y + 80 * s + (1 - f.p) * 120 * s;
    if (p.kind === "side") x = p.x + (30 + (-36 - 30) * f.p) * s;
    return { x, y, s, kind: p.kind };
  }

  /** Dushman bosh nuqtasi (nishon) */
  private headOf(f: Foe) {
    const b = this.baseOf(f);
    return { x: b.x, y: b.y - 170 * b.s, s: b.s };
  }

  private spawn() {
    const busy = new Set(this.foes.map((f) => f.spot));
    const free = SPOTS.map((_, i) => i).filter((i) => !busy.has(i) && i !== this.lastSpot);
    const all = SPOTS.map((_, i) => i).filter((i) => !busy.has(i));
    const list = free.length ? free : all;
    if (!list.length) return false;
    const spot = pick(list);
    this.lastSpot = spot;
    const text = nextText(this.env.mode, this.round, this.env.pool, this.foes);
    const D = this.D();
    const fireAt = (this.env.mode === "letters" ? Math.max(1.35, 3.3 - this.round * 0.16) : Math.max(2.4, 2.1 + text.length * 0.5 - this.round * 0.1)) / D.speed;
    this.foes.push({ id: this.nid++, text, typed: 0, doomed: false, spot, st: "in", t: 0, p: 0, fireAt, aimT: 0, shots: 0, fall: 0, flash: 0, born: this.time });
    this.toSpawn--;
    return true;
  }

  key(k: string) {
    if (this.over || this.roundPause > 0) return;
    if (this.reload > 0) { this.env.sfx("dry"); return; }
    const live = this.foes.filter((f) => f.st !== "dead");
    const r = applyKey(live, k, this.env.mode, this.lock, (f) => (f.st === "aim" ? f.aimT / f.fireAt : -1));
    if (r.r === "miss") {
      // noto'g'ri tugma — o'q devorga ketadi
      this.miss++;
      this.combo = 0;
      const x = this.aim.x + rand(-60, 60) * this.u, y = this.aim.y + rand(-40, 40) * this.u;
      this.fire(x, y, 1);
      this.holes.push({ x, y, t: 6 });
      burst(this.parts, x, y, 6, ["#d6d3d1", "#a8a29e"], { speed: 120, g: 500, size: 2, life: 0.5 });
      floatText(this.parts, this.W / 2, this.H * 0.56, "✕", "#ef4444", 22);
      this.env.sfx("miss");
      return;
    }
    this.ok++;
    const f = r.t;
    const h = this.headOf(f);
    this.aim.tx = h.x;
    this.aim.ty = h.y;
    if (r.r === "part") { this.env.sfx("tick"); return; }
    // otish
    this.aim.x += (h.x - this.aim.x) * 0.85;
    this.aim.y += (h.y - this.aim.y) * 0.85;
    this.fire(h.x, h.y, this.env.mode === "words" ? 3 : 1);
    f.st = "dead";
    f.t = 0;
    this.hitMark = 0.28;
    const hs = this.time - f.born < (this.env.mode === "letters" ? 1.25 : 2.2) + 0.25;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.kills++;
    const base = this.env.mode === "letters" ? 10 : f.text.length * 10;
    const pts = Math.round(base * comboMult(this.combo) * (hs ? 1.5 : 1));
    this.score += pts;
    this.hitHs = hs;
    this.feed.unshift({ name: f.text.length === 1 ? f.text.toUpperCase() : f.text, hs, t: 4.5 });
    this.feed = this.feed.slice(0, 5);
    floatText(this.parts, h.x, h.y - 34 * h.s, `+${pts}`, hs ? "#fbbf24" : "#fff", 18);
    if (hs) floatText(this.parts, h.x, h.y - 58 * h.s, "HEADSHOT", "#fbbf24", 14);
    burst(this.parts, h.x, h.y, 14, ["#7f1d1d", "#b91c1c", "#78716c"], { speed: 170, g: 300, size: 3 * Math.max(0.6, h.s), life: 0.6 });
    this.env.sfx("hit");
    if (this.combo > 0 && this.combo % 10 === 0) floatText(this.parts, this.W / 2, this.H * 0.25, `🔥 ${this.combo} kombo!`, "#f472b6", 22);
  }

  demoKey() {
    if (this.reload > 0 || this.roundPause > 0) return null;
    return demoPick(this.foes.filter((f) => f.st === "aim" && f.aimT > 0.35), this.lock, (f) => f.aimT / f.fireAt);
  }

  calm() {
    this.shake = 0;
    this.hurtFx = 0;
    this.hitMark = 0;
    this.banner = null;
  }

  clear() {
    const f = this.foes.find((x) => x.id === this.lock.id);
    if (f) f.typed = 0;
    this.lock.id = -1;
  }

  space() {
    if (this.reload <= 0 && this.ammo < MAG && !this.over) this.startReload();
  }

  private startReload() {
    this.reload = 1.7;
    this.env.sfx("reload");
  }

  private fire(x: number, y: number, n: number) {
    this.ammo = Math.max(0, this.ammo - n);
    this.recoil = 1;
    this.muzzle = 1;
    this.spread = Math.min(1, this.spread + 0.45);
    // otish: nishon biroz yuqoriga "tepadi", tegan joyda uchqun
    this.aim.y -= 7 * this.u;
    burst(this.parts, x, y, 5, ["#fef08a", "#fde047", "#fff"], { speed: 140, size: 2, life: 0.25 });
    this.env.sfx("shot");
    if (!this.env.reduce) this.shake = Math.max(this.shake, 2.5);
    if (this.ammo <= 0) this.startReload();
  }

  update(dt: number) {
    if (this.over) return;
    this.time += dt;
    const D = this.D();
    if (this.reload > 0) {
      this.reload -= dt;
      if (this.reload <= 0) { this.reload = 0; this.ammo = MAG; }
    }
    if (this.roundPause > 0) {
      this.roundPause -= dt;
      if (this.roundPause <= 0) this.startRound(this.round + 1);
    } else {
      this.spawnT += dt;
      const gap = (this.env.mode === "letters" ? Math.max(0.5, 1.5 - this.round * 0.09) : Math.max(1.4, 2.6 - this.round * 0.12)) * D.gap;
      const maxUp = this.env.mode === "letters" ? Math.min(2 + Math.floor(this.round / 2), 5) : Math.min(1 + Math.floor(this.round / 2), 3);
      const alive = this.foes.filter((f) => f.st !== "dead").length;
      if (this.toSpawn > 0 && this.spawnT >= gap && alive < maxUp) { if (this.spawn()) this.spawnT = 0; }
      if (this.toSpawn <= 0 && !this.foes.some((f) => f.st !== "dead")) {
        // raund yutildi
        this.roundPause = 2.6;
        this.hp = Math.min(100, this.hp + 30);
        this.armor = Math.max(this.armor, this.env.diff === "hard" ? 50 : 100);
        this.ammo = MAG;
        this.reload = 0;
        this.banner = { text: "Raund yutildi!", sub: "Hovli tozalandi · +30 HP", t: 2.4 };
        this.env.sfx("level");
      }
    }
    for (const f of this.foes) {
      f.t += dt;
      f.flash = Math.max(0, f.flash - dt * 8);
      if (f.st === "in") {
        f.p = clamp(f.t / 0.3, 0, 1);
        if (f.t >= 0.3) { f.st = "aim"; f.t = 0; f.aimT = 0; }
      } else if (f.st === "aim") {
        f.aimT += dt;
        if (f.aimT >= f.fireAt) this.enemyFire(f);
      } else if (f.st === "dead") {
        f.fall = clamp(f.t / 0.55, 0, 1);
      }
    }
    this.foes = this.foes.filter((f) => !(f.st === "dead" && f.t > 1));
    if (this.lock.id >= 0 && !this.foes.some((f) => f.id === this.lock.id && f.st !== "dead")) this.lock.id = -1;
        // nishon (crosshair) harakati
        const a = this.aim;
        if (this.lock.id < 0 && this.recoil < 0.05) {
            a.tx += (this.W / 2 + Math.sin(this.time * 0.7) * 30 * this.u - a.tx) * Math.min(1, dt * 1.2);
            a.ty += (this.H * 0.5 + Math.cos(this.time * 0.9) * 14 * this.u - a.ty) * Math.min(1, dt * 1.2);
        }
        a.x += (a.tx - a.x) * Math.min(1, dt * 14);
        a.y += (a.ty - a.y) * Math.min(1, dt * 14);
        this.recoil = Math.max(0, this.recoil - dt * 9);
        this.muzzle = Math.max(0, this.muzzle - dt * 18);
        this.spread = Math.max(0, this.spread - dt * 2.5);
        this.shake = Math.max(0, this.shake - 40 * dt);
        this.hurtFx = Math.max(0, this.hurtFx - dt * 1.6);
        for (const h of this.holes)
            h.t -= dt;
        this.holes = this.holes.filter((h) => h.t > 0).slice(-24);
        this.hitMark = Math.max(0, this.hitMark - dt);
        for (const k of this.feed)
            k.t -= dt;
        this.feed = this.feed.filter((k) => k.t > 0);
        this.parts = stepParts(this.parts, dt);
        if (this.banner) {
            this.banner.t -= dt;
            if (this.banner.t <= 0)
                this.banner = null;
        }
  }

  private enemyFire(f: Foe) {
        f.aimT = f.fireAt * 0.25; // keyingi o'qqacha biroz qisqaroq
        f.shots++;
        f.flash = 1;
        const mul = this.env.diff === "easy" ? 0.65 : this.env.diff === "hard" ? 1.3 : 1;
        let dmg = rand(9, 17) * mul;
        if (this.armor > 0) {
            const absorb = Math.min(this.armor, dmg * 0.5);
            this.armor -= absorb * 1.2;
            this.armor = Math.max(0, this.armor);
            dmg -= absorb;
        }
        this.hp -= dmg;
        this.combo = 0;
        this.hurtFx = 1;
        const p = this.spot(f.spot);
        this.hurtDir = Math.atan2(p.y - this.H / 2, p.x - this.W / 2);
        if (!this.env.reduce)
            this.shake = 9;
        this.env.sfx("enemy");
        setTimeout(() => this.env.sfx("hurt"), 60);
        if (this.hp <= 0) {
            this.hp = 0;
            this.over = true;
            this.calm();
        }
    }

  /* ---------------- chizish ---------------- */
  /** Yorug'lik manbalari (tungi xaritada porlaydi) */
  private lamps() {
    const { W, H } = this;
    const d1 = this.spot(1), d2 = this.spot(4);
    const out: { x: number; y: number; r: number }[] = [];
    // hovli ustidagi sim chiroqlar
    for (let i = 1; i < 8; i++) {
      const fx = 0.3 + (i / 8) * 0.4;
      const sag = Math.sin((i / 8) * Math.PI) * H * 0.05;
      out.push({ x: fx * W, y: H * 0.2 + sag + 6 * this.u, r: 60 * this.u });
    }
    out.push({ x: d1.x, y: d1.y - 222 * d1.s, r: 150 * this.u });
    out.push({ x: d2.x, y: d2.y - 232 * d2.s, r: 160 * this.u });
    out.push({ x: W * 0.5, y: H * 0.4, r: 110 * this.u });
    return out;
  }

  private paintBg() {
    const { W, H } = this;
    const u = this.u;
    const T = this.theme;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement("canvas");
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const x = cv.getContext("2d")!;
    x.scale(dpr, dpr);
    let seed = 11 + this.round * 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const R = (a: number, b: number) => a + rnd() * (b - a);
    const hz = H * 0.56;

    // osmon
    const sky = x.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, T.sky[0]);
    sky.addColorStop(0.65, T.sky[1]);
    sky.addColorStop(1, T.sky[2]);
    x.fillStyle = sky;
    x.fillRect(0, 0, W, hz);
    if (T.night) for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(255,255,255,${R(0.2, 0.9)})`; x.fillRect(R(0, W), R(0, hz * 0.8), R(0.8, 1.8), R(0.8, 1.8)); }
    // quyosh / oy
    const ox = T.orb.fx * W, oy = T.orb.fy * H, orr = 26 * u;
    const glow = x.createRadialGradient(ox, oy, 0, ox, oy, orr * 6);
    glow.addColorStop(0, T.orb.kind === "moon" ? "rgba(226,232,240,.35)" : "rgba(255,247,200,.85)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = glow;
    x.fillRect(0, 0, W, hz);
    x.fillStyle = T.orb.color;
    x.beginPath(); x.arc(ox, oy, orr, 0, Math.PI * 2); x.fill();
    if (T.orb.kind === "moon") {
      x.fillStyle = "rgba(148,163,184,.45)";
      for (const [dx, dy, r] of [[-8, -6, 6], [9, 5, 4], [-2, 11, 3]]) { x.beginPath(); x.arc(ox + dx * u, oy + dy * u, r * u, 0, Math.PI * 2); x.fill(); }
    }
    // bulutlar
    x.fillStyle = T.clouds;
    for (let i = 0; i < 6; i++) {
      const cx = R(0, W), cy = R(hz * 0.08, hz * 0.5), s = R(0.6, 1.3) * u;
      for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(cx + (k - 1.5) * 26 * s, cy + Math.sin(k * 2) * 5 * s, 34 * s, 12 * s, 0, 0, Math.PI * 2); x.fill(); }
    }
    // uzoq shahar siluetlari: tekis tomlar, gumbazlar va minoralar
    x.fillStyle = T.far;
    let px = -20;
    while (px < W) {
      const bw = R(40, 110) * u, bh = R(30, 85) * u;
      x.fillRect(px, hz - bh, bw, bh + 4);
      if (rnd() < 0.35) { x.beginPath(); x.arc(px + bw / 2, hz - bh, bw * 0.32, Math.PI, 0); x.fill(); }
      if (rnd() < 0.18) { x.fillRect(px + bw * 0.8, hz - bh - 60 * u, 9 * u, 60 * u); x.beginPath(); x.arc(px + bw * 0.8 + 4.5 * u, hz - bh - 60 * u, 7 * u, Math.PI, 0); x.fill(); }
      if (T.night) { x.fillStyle = "rgba(253,224,71,.75)"; for (let k = 0; k < 3; k++) if (rnd() < 0.5) x.fillRect(px + R(4, bw - 8), hz - R(8, bh - 6), 3 * u, 4 * u); x.fillStyle = T.far; }
      px += bw + R(-6, 10) * u;
    }
    // yer: tosh plitalar + qum/qor uyumlari
    const gr = x.createLinearGradient(0, hz, 0, H);
    gr.addColorStop(0, T.ground[0]);
    gr.addColorStop(1, T.ground[1]);
    x.fillStyle = gr;
    x.fillRect(0, hz, W, H - hz);
    x.strokeStyle = T.snow ? "rgba(100,116,139,.12)" : "rgba(80,50,20,.16)";
    x.lineWidth = 1.5;
    for (let i = -14; i <= 14; i++) { x.beginPath(); x.moveTo(W / 2 + i * 36 * u, hz); x.lineTo(W / 2 + i * 240 * u, H); x.stroke(); }
    for (let k = 1; k < 9; k++) { const yy = hz + (H - hz) * Math.pow(k / 9, 1.7); x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); }
    for (let i = 0; i < 14; i++) {
      x.fillStyle = T.snow ? "rgba(255,255,255,.7)" : "rgba(255,240,210,.18)";
      x.beginPath(); x.ellipse(R(0, W), R(hz + 10, H), R(30, 90) * u, R(4, 10) * u, 0, 0, Math.PI * 2); x.fill();
    }

    // devor yordamchisi: suvoq teksturasi, yoriqlar, tom parapeti va to'sinlar
    const wall = (x0: number, y0: number, w: number, h: number, c: [string, string], beams = true) => {
      const g = x.createLinearGradient(x0, 0, x0 + w, 0);
      g.addColorStop(0, c[0]);
      g.addColorStop(1, c[1]);
      x.fillStyle = g;
      x.fillRect(x0, y0, w, h);
      for (let i = 0; i < (w * h) / (260 * u * u); i++) {
        x.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.07)";
        x.fillRect(x0 + R(0, w), y0 + R(0, h), R(1, 3) * u, R(1, 3) * u);
      }
      // ko'chgan suvoq — g'isht ko'rinadi
      for (let k = 0; k < 2; k++) {
        const bx = x0 + R(0.1, 0.7) * w, by = y0 + R(0.2, 0.7) * h;
        x.fillStyle = "rgba(0,0,0,.1)";
        x.beginPath(); x.ellipse(bx + 20 * u, by + 10 * u, 28 * u, 15 * u, 0, 0, Math.PI * 2); x.fill();
        x.strokeStyle = "rgba(0,0,0,.18)";
        x.lineWidth = 1;
        for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) x.strokeRect(bx + q * 14 * u + (r % 2) * 7 * u, by + r * 7 * u, 14 * u, 7 * u);
      }
      x.strokeStyle = "rgba(0,0,0,.2)";
      x.lineWidth = 1.2;
      x.beginPath();
      let cx = x0 + R(0.2, 0.8) * w, cy = y0 + 4;
      x.moveTo(cx, cy);
      for (let k = 0; k < 5; k++) { cx += R(-10, 10) * u; cy += R(8, 18) * u; x.lineTo(cx, cy); }
      x.stroke();
      // parapet
      x.fillStyle = "rgba(255,255,255,.14)";
      x.fillRect(x0, y0, w, 6 * u);
      x.fillStyle = "rgba(0,0,0,.18)";
      x.fillRect(x0, y0 + 6 * u, w, 3 * u);
      if (T.snow) { x.fillStyle = "#f8fafc"; x.beginPath(); x.moveTo(x0, y0 + 2); for (let i = 0; i <= w; i += 8 * u) x.lineTo(x0 + i, y0 - R(2, 7) * u); x.lineTo(x0 + w, y0 + 4 * u); x.closePath(); x.fill(); }
      if (beams) { x.fillStyle = T.trim; for (let bx = x0 + 18 * u; bx < x0 + w - 10 * u; bx += 46 * u) x.fillRect(bx, y0 + 14 * u, 7 * u, 6 * u); }
      x.fillStyle = "rgba(0,0,0,.12)";
      x.fillRect(x0, y0 + h - 14 * u, w, 14 * u);
    };
    const frame = (fx: number, fy: number, w: number, h: number, s: number, arch = false) => {
      x.fillStyle = T.door;
      x.beginPath();
      if (arch) { x.moveTo(fx - w / 2, fy); x.lineTo(fx - w / 2, fy - h + w / 2); x.arc(fx, fy - h + w / 2, w / 2, Math.PI, 0); x.lineTo(fx + w / 2, fy); }
      else x.rect(fx - w / 2, fy - h, w, h);
      x.fill();
      // ichki chuqurlik soyasi
      const ig = x.createLinearGradient(fx - w / 2, 0, fx + w / 2, 0);
      ig.addColorStop(0, "rgba(0,0,0,.45)");
      ig.addColorStop(0.3, "rgba(0,0,0,0)");
      x.fillStyle = ig;
      x.fill();
      x.strokeStyle = T.trim;
      x.lineWidth = 6 * s;
      x.stroke();
      x.fillStyle = T.trim;
      if (!arch) x.fillRect(fx - w / 2 - 8 * s, fy - h - 12 * s, w + 16 * s, 10 * s);
    };

    // orqa devor va ark
    wall(W * 0.28, H * 0.27, W * 0.44, hz - H * 0.27 + 6 * u, T.back);
    const a0 = this.spot(0);
    frame(a0.x, hz + 4 * u, 104 * u, 122 * u, u, true);
    x.strokeStyle = T.trim;
    x.lineWidth = 9 * u;
    x.beginPath(); x.arc(a0.x, hz + 4 * u - 70 * u, 58 * u, Math.PI, 0); x.stroke();
    x.fillStyle = T.trim;
    x.fillRect(a0.x - 7 * u, hz - 136 * u, 14 * u, 14 * u);
    // chap bino
    wall(0, H * 0.12, W * 0.3, H * 0.76, T.left);
    const d1 = this.spot(1);
    frame(d1.x, d1.y, 104 * d1.s, 200 * d1.s, d1.s);
    // "A" belgisi va elektr qutisi
    x.fillStyle = "rgba(0,0,0,.25)";
    x.beginPath(); x.arc(d1.x + 92 * d1.s, d1.y - 150 * d1.s, 22 * d1.s, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#fbbf24";
    x.font = `900 ${Math.round(26 * d1.s)}px system-ui, sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("A", d1.x + 92 * d1.s, d1.y - 149 * d1.s);
    x.fillStyle = "#64748b";
    x.fillRect(d1.x - 110 * d1.s, d1.y - 130 * d1.s, 30 * d1.s, 40 * d1.s);
    x.strokeStyle = "#334155";
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(d1.x - 95 * d1.s, d1.y - 130 * d1.s); x.lineTo(d1.x - 95 * d1.s, H * 0.12); x.stroke();
    const w1 = this.spot(2);
    this.windowBox(x, w1.x, w1.y, w1.s);
    // o'ng bino
    wall(W * 0.7, H * 0.1, W * 0.3, H * 0.8, T.right);
    const w2 = this.spot(3);
    this.windowBox(x, w2.x, w2.y, w2.s);
    const d2 = this.spot(4);
    frame(d2.x, d2.y, 108 * d2.s, 205 * d2.s, d2.s);
    // yo'l-yo'l soyabon
    const aw = 150 * d2.s, ay = d2.y - 232 * d2.s;
    for (let i = 0; i < 8; i++) {
      x.fillStyle = T.awning[i % 2];
      x.beginPath();
      x.moveTo(d2.x - aw / 2 + (i * aw) / 8, ay);
      x.lineTo(d2.x - aw / 2 + ((i + 1) * aw) / 8, ay);
      x.lineTo(d2.x - aw / 2 + ((i + 1) * aw) / 8 - 4 * d2.s, ay + 34 * d2.s);
      x.lineTo(d2.x - aw / 2 + (i * aw) / 8 - 4 * d2.s, ay + 34 * d2.s);
      x.fill();
    }
    x.fillStyle = "rgba(0,0,0,.2)";
    x.fillRect(d2.x - aw / 2 - 4 * d2.s, ay + 34 * d2.s, aw, 5 * d2.s);
    // gul tuvak
    x.fillStyle = "#9a3412";
    x.beginPath(); x.moveTo(d2.x - 96 * d2.s, d2.y); x.lineTo(d2.x - 90 * d2.s, d2.y - 30 * d2.s); x.lineTo(d2.x - 66 * d2.s, d2.y - 30 * d2.s); x.lineTo(d2.x - 60 * d2.s, d2.y); x.fill();
    x.fillStyle = T.snow ? "#64748b" : "#15803d";
    for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(d2.x - 78 * d2.s + R(-14, 14) * d2.s, d2.y - R(36, 60) * d2.s, 9 * d2.s, 16 * d2.s, R(-0.6, 0.6), 0, Math.PI * 2); x.fill(); }
    // hovli ustidagi chiroq simi
    x.strokeStyle = "#1f2937";
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(W * 0.3, H * 0.2);
    x.quadraticCurveTo(W * 0.5, H * 0.2 + H * 0.1, W * 0.7, H * 0.2);
    x.stroke();
    for (const l of this.lamps().slice(0, 7)) {
      x.fillStyle = T.night ? "#fef08a" : "#fde68a";
      x.beginPath(); x.arc(l.x, l.y, 3.2 * u, 0, Math.PI * 2); x.fill();
    }
    // binolar soyasi yerda
    x.fillStyle = T.shadow;
    x.beginPath(); x.moveTo(W * 0.3, hz); x.lineTo(W * 0.3, H); x.lineTo(W * 0.3 + (T.orb.fx < 0.5 ? 160 : 40) * u, H); x.lineTo(W * 0.3 + (T.orb.fx < 0.5 ? 70 : 20) * u, hz); x.fill();
    x.beginPath(); x.moveTo(W * 0.7, hz); x.lineTo(W * 0.7, H); x.lineTo(W * 0.7 - (T.orb.fx < 0.5 ? 30 : 140) * u, H); x.lineTo(W * 0.7 - (T.orb.fx < 0.5 ? 10 : 60) * u, hz); x.fill();
    return cv;
  }

  private windowBox(x: CanvasRenderingContext2D, cx: number, by: number, s: number) {
    const T = this.theme;
    x.fillStyle = T.door;
    x.fillRect(cx - 46 * s, by - 105 * s, 92 * s, 105 * s);
    if (T.night) { x.fillStyle = "rgba(253,186,116,.18)"; x.fillRect(cx - 46 * s, by - 105 * s, 92 * s, 105 * s); }
    x.strokeStyle = T.trim;
    x.lineWidth = 6 * s;
    x.strokeRect(cx - 46 * s, by - 105 * s, 92 * s, 105 * s);
    // ochiq darcha qanotlari
    x.fillStyle = T.trim;
    for (const d of [-1, 1]) {
      x.beginPath();
      x.moveTo(cx + d * 49 * s, by - 105 * s);
      x.lineTo(cx + d * 76 * s, by - 112 * s);
      x.lineTo(cx + d * 76 * s, by + 6 * s);
      x.lineTo(cx + d * 49 * s, by);
      x.fill();
      x.strokeStyle = "rgba(0,0,0,.25)";
      x.lineWidth = 1;
      for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(cx + d * 52 * s, by - 105 * s + k * 13 * s); x.lineTo(cx + d * 73 * s, by - 110 * s + k * 14 * s); x.stroke(); }
    }
    x.fillStyle = "#b08850";
    x.fillRect(cx - 56 * s, by - 2 * s, 112 * s, 12 * s);
    if (T.snow) { x.fillStyle = "#f8fafc"; x.fillRect(cx - 56 * s, by - 6 * s, 112 * s, 5 * s); }
  }

  /** Atmosfera: tun (qorong'ilik + chiroq nurlari), qor, chang */
  private drawAtmos(c: CanvasRenderingContext2D, t: number) {
    const { W, H } = this;
    const T = this.theme;
    if (T.night) {
      c.fillStyle = "rgba(2,6,23,.38)";
      c.fillRect(0, 0, W, H);
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const l of this.lamps()) {
        const fl = 0.85 + Math.sin(t * 7 + l.x) * 0.05;
        const g = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, `rgba(253,186,116,${0.38 * fl})`);
        g.addColorStop(1, "rgba(253,186,116,0)");
        c.fillStyle = g;
        c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
      c.restore();
    }
    if (T.snow || T.dust) {
      const n = T.snow ? 90 : 45;
      for (let i = 0; i < n; i++) {
        const a = (i * 9301 + 49297) % 233280 / 233280, b = (i * 7919 + 1237) % 1000 / 1000;
        if (T.snow) {
          const y = ((b * H + t * (30 + a * 50) * this.u) % (H + 20)) - 10;
          const x = (a * W + Math.sin(t * 0.8 + i) * 18 * this.u + W) % W;
          c.fillStyle = `rgba(255,255,255,${0.5 + a * 0.5})`;
          c.beginPath(); c.arc(x, y, (1 + a * 2.2) * Math.max(0.7, this.u), 0, Math.PI * 2); c.fill();
        } else {
          const x = ((a * W + t * (20 + b * 40) * this.u) % (W + 20)) - 10;
          const y = b * H * 0.9 + Math.sin(t + i) * 6;
          c.fillStyle = `rgba(254,215,170,${0.15 + a * 0.3})`;
          c.fillRect(x, y, 2, 2);
        }
      }
    }
  }

  /** Nishon: dinamik ochiluvchi xoch, markaziy nuqta va "tegdi" belgisi */
  private drawCross(c: CanvasRenderingContext2D) {
    const k = Math.max(0.8, this.u);
    const gap = (5 + this.spread * 14) * k;
    const len = 11 * k;
    const { x: ax, y: ay } = this.aim;
    const lines = () => {
      c.beginPath();
      c.moveTo(ax - gap - len, ay); c.lineTo(ax - gap, ay);
      c.moveTo(ax + gap, ay); c.lineTo(ax + gap + len, ay);
      c.moveTo(ax, ay - gap - len); c.lineTo(ax, ay - gap);
      c.moveTo(ax, ay + gap); c.lineTo(ax, ay + gap + len);
      c.stroke();
    };
    c.save();
    c.lineCap = "butt";
    c.strokeStyle = "rgba(0,0,0,.75)";
    c.lineWidth = 4;
    lines();
    const locked = this.lock.id >= 0;
    c.strokeStyle = locked ? "#facc15" : "#4ade80";
    c.lineWidth = 2;
    lines();
    c.fillStyle = locked ? "#facc15" : "#4ade80";
    c.fillRect(ax - 1.5, ay - 1.5, 3, 3);
    // tashqi halqa (nishonga olinganda torayadi)
    c.strokeStyle = locked ? "rgba(250,204,21,.55)" : "rgba(74,222,128,.25)";
    c.lineWidth = 1.2;
    c.beginPath(); c.arc(ax, ay, (locked ? 22 : 30) * k + this.spread * 10 * k, 0, Math.PI * 2); c.stroke();
    if (this.hitMark > 0) {
      const a = this.hitMark / 0.28;
      const o = 8 * k, l = 9 * k;
      c.strokeStyle = this.hitHs ? `rgba(248,113,113,${a})` : `rgba(255,255,255,${a})`;
      c.lineWidth = 2.5;
      c.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.moveTo(ax + sx * o, ay + sy * o); c.lineTo(ax + sx * (o + l), ay + sy * (o + l)); }
      c.stroke();
    }
    c.restore();
  }

  private drawCrates(c: CanvasRenderingContext2D) {
        const a = this.spot(5);
        this.crate(c, a.x - 92 * a.s, a.y - 92 * a.s, 92 * a.s);
        this.crate(c, a.x, a.y - 92 * a.s, 92 * a.s);
        this.crate(c, a.x + 70 * a.s, a.y - 150 * a.s, 70 * a.s, true);
        this.crate(c, a.x + 70 * a.s, a.y - 80 * a.s, 80 * a.s);
    }
  private drawBarrels(c: CanvasRenderingContext2D) {
        const b = this.spot(6);
        for (const dx of [-58, 0, 58])
            this.barrel(c, b.x + dx * b.s, b.y, b.s);
    }
    /** Hovlidagi tosh ustun (yon tomondan chiqadigan dushman shu ortida turadi) */
  private drawPillar(c: CanvasRenderingContext2D) {
        const sd = this.spot(7);
        const g = c.createLinearGradient(sd.x, 0, sd.x + 70 * sd.s, 0);
        g.addColorStop(0, this.theme.back[0]);
        g.addColorStop(1, this.theme.back[1]);
        c.fillStyle = g;
        c.fillRect(sd.x - 4 * sd.s, sd.y - 232 * sd.s, 74 * sd.s, 234 * sd.s);
        c.fillStyle = "rgba(0,0,0,.08)";
        for (let yy = sd.y - 220 * sd.s; yy < sd.y; yy += 18 * sd.s)
            c.fillRect(sd.x - 4 * sd.s, yy, 74 * sd.s, 1.5);
        c.fillStyle = this.theme.trim;
        c.fillRect(sd.x - 10 * sd.s, sd.y - 240 * sd.s, 86 * sd.s, 12 * sd.s);
        if (this.theme.snow) { c.fillStyle = "#f8fafc"; c.fillRect(sd.x - 10 * sd.s, sd.y - 246 * sd.s, 86 * sd.s, 7 * sd.s); }
        c.fillStyle = "rgba(60,40,10,.18)";
        c.fillRect(sd.x + 70 * sd.s, sd.y - 4 * sd.s, 40 * sd.s, 6 * sd.s);
    }
  private crate(c: CanvasRenderingContext2D, x: number, y: number, s: number, top = false) {
        const g = c.createLinearGradient(x, y, x + s, y + s);
        g.addColorStop(0, top ? "#c08a4a" : "#b07a3e");
        g.addColorStop(1, "#7c4f22");
        c.fillStyle = g;
        c.fillRect(x, y, s, s);
        c.strokeStyle = "#5b3815";
        c.lineWidth = Math.max(2, s * 0.07);
        c.strokeRect(x + s * 0.04, y + s * 0.04, s * 0.92, s * 0.92);
        c.beginPath();
        c.moveTo(x + s * 0.06, y + s * 0.06);
        c.lineTo(x + s * 0.94, y + s * 0.94);
        c.stroke();
        if (this.theme.snow) { c.fillStyle = "#f8fafc"; rr(c, x - 2, y - s * 0.06, s + 4, s * 0.1, s * 0.05); c.fill(); }
        if (this.theme.night) { c.fillStyle = "rgba(2,6,23,.2)"; c.fillRect(x, y, s, s); }
    }
  private barrel(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
        const w = 52 * s, h = 92 * s;
        const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
        g.addColorStop(0, "#1e3a5f");
        g.addColorStop(0.4, "#3b6ea5");
        g.addColorStop(1, "#16324f");
        c.fillStyle = g;
        rr(c, x - w / 2, y - h, w, h, 8 * s);
        c.fill();
        c.fillStyle = "rgba(0,0,0,.25)";
        c.fillRect(x - w / 2, y - h * 0.68, w, 4 * s);
        c.fillRect(x - w / 2, y - h * 0.32, w, 4 * s);
        c.fillStyle = "#264b74";
        c.beginPath();
        c.ellipse(x, y - h, w / 2, 7 * s, 0, 0, Math.PI * 2); c.fill(); if (this.theme.snow) { c.fillStyle = "#f8fafc"; c.beginPath(); c.ellipse(x, y - h - 2 * s, w / 2 + 1, 6 * s, 0, 0, Math.PI * 2); }
        c.fill();
    }
    /** Dushman figurasi: oyoq-tizza nuqtasi (x, y), masshtab s */
  private drawSoldier(c: CanvasRenderingContext2D, f: Foe, t: number) {
        const p = this.spot(f.spot);
        const s = p.s;
        const b = this.baseOf(f);
        c.save();
        if (p.kind === "door" && f.st === "in")
            c.globalAlpha = f.p;
        if (p.kind === "window") {
            c.beginPath();
            c.rect(p.x - 46 * s, p.y - 105 * s, 92 * s, 105 * s);
            c.clip();
        }
        c.translate(b.x, b.y);
        if (f.st === "dead") {
            c.globalAlpha = 1 - Math.max(0, f.t - 0.6) / 0.4;
            c.rotate(f.fall * (f.spot % 2 ? 1.3 : -1.3));
            c.translate(0, f.fall * 20 * s);
        }
        c.scale(s, s);
        const breath = Math.sin(t * 3 + f.id) * 1.5;
        // oyoqlar
        c.fillStyle = "#3f3f2e";
        c.fillRect(-20, -78, 16, 78);
        c.fillRect(4, -78, 16, 78);
        c.fillStyle = "#1c1917";
        c.fillRect(-22, -6, 20, 8);
        c.fillRect(2, -6, 20, 8);
        // tana va jilet
        c.fillStyle = this.theme.camo[0];
        rr(c, -26, -150 + breath, 52, 78, 10);
        c.fill();
        c.fillStyle = this.theme.camo[1];
        rr(c, -22, -144 + breath, 44, 58, 6);
        c.fill();
        c.fillStyle = "#3b4630";
        for (const dx of [-16, -3, 10])
            c.fillRect(dx, -118 + breath, 10, 14);
        // bosh (yuz niqobi va ko'zoynak)
        c.fillStyle = "#1c1917";
        c.beginPath();
        c.ellipse(0, -170 + breath, 16, 19, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#0f172a";
        rr(c, -13, -176 + breath, 26, 8, 3);
        c.fill();
        c.fillStyle = f.st === "aim" && f.aimT / f.fireAt > 0.7 ? "#ef4444" : "#38bdf8";
        c.fillRect(-10, -174 + breath, 7, 4);
        c.fillRect(3, -174 + breath, 7, 4);
        // qo'llar va qurol (bizga qaratilgan)
        c.fillStyle = this.theme.camo[0];
        rr(c, -34, -138 + breath, 14, 40, 6);
        c.fill();
        rr(c, 20, -138 + breath, 14, 40, 6);
        c.fill();
        c.fillStyle = "#111827";
        rr(c, -20, -122 + breath, 40, 18, 4);
        c.fill();
        c.beginPath();
        c.arc(0, -113 + breath, 7, 0, Math.PI * 2);
        c.fillStyle = "#030712";
        c.fill();
        if (f.flash > 0) {
            c.fillStyle = `rgba(253,224,71,${f.flash})`;
            c.beginPath();
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2, r = i % 2 ? 10 : 26;
                c.lineTo(Math.cos(a) * r, -113 + breath + Math.sin(a) * r);
            }
            c.fill();
        }
        c.restore();
    }

  draw(c: CanvasRenderingContext2D, t: number, phase: Phase) {
        const { W, H } = this;
        const u = this.u;
        if (!this.bg)
            this.bg = this.paintBg();
        if (!this.aim.init)
            this.aim = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, init: true };
        c.save();
        if (this.shake > 0 && phase === "play")
            c.translate(rand(-this.shake, this.shake), rand(-this.shake, this.shake));
        c.drawImage(this.bg, 0, 0, W, H);
        // o'q izlari
        for (const h of this.holes) {
            c.globalAlpha = Math.min(1, h.t);
            c.fillStyle = "#292524";
            c.beginPath();
            c.arc(h.x, h.y, 3 * u, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = "rgba(255,255,255,.4)";
            c.lineWidth = 1;
            c.stroke();
            c.globalAlpha = 1;
        }
        // menyuda bitta dushman "jonli" turadi
        const list = phase === "menu" ? [{ id: -1, text: "", typed: 0, doomed: false, spot: 4, st: "aim", t: 1, p: 1, fireAt: 9, aimT: 0, shots: 0, fall: 0, flash: 0, born: 0 } as Foe] : this.foes;
        // chuqurlik bo'yicha: uzoqdagilar avval; to'siqlar o'z dushmanidan keyin (uni yopadi)
        const layers: { z: number; d: () => void }[] = list.map((f) => ({ z: SPOTS[f.spot].sc, d: () => this.drawSoldier(c, f, t) }));
        layers.push({ z: SPOTS[7].sc + 0.001, d: () => this.drawPillar(c) });
        layers.push({ z: SPOTS[5].sc + 0.001, d: () => this.drawCrates(c) });
        layers.push({ z: SPOTS[6].sc + 0.001, d: () => this.drawBarrels(c) });
        layers.sort((a, b) => a.z - b.z).forEach((l) => l.d());
        this.drawAtmos(c, t);
        // yorliqlar
        if (phase !== "menu") {
            for (const f of this.foes) {
                if (f.st === "dead" || f.p < 0.7)
                    continue;
                const h = this.headOf(f);
                const danger = f.st === "aim" ? f.aimT / f.fireAt : 0;
                tag(c, h.x, h.y - 40 * Math.max(0.6, h.s), f.text, f.typed, {
                    active: this.lock.id === f.id,
                    size: (this.env.mode === "letters" ? 19 : 15) * Math.max(0.8, Math.min(1.15, h.s * 1.3)),
                    fill: "rgba(127,29,29,.9)",
                    ring: danger, ringColor: danger > 0.7 ? "#fde047" : "#fca5a5",
                });
            }
        }
        drawParts(c, this.parts);
        c.restore();
        // chekka qorong'ilik (vinyetka)
        const vg0 = c.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75);
        vg0.addColorStop(0, "rgba(0,0,0,0)");
        vg0.addColorStop(1, "rgba(0,0,0,.35)");
        c.fillStyle = vg0;
        c.fillRect(0, 0, W, H);
        if (phase === "menu") return;
    this.drawCross(c);
    if (!this.env.mini) this.drawHud(c);
    if (this.hurtFx > 0 && phase === "play") {
      const vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
      vg.addColorStop(0, "rgba(220,38,38,0)");
      vg.addColorStop(1, `rgba(220,38,38,${0.5 * this.hurtFx})`);
      c.fillStyle = vg;
      c.fillRect(0, 0, W, H);
      // qayerdan o'q kelgani
      c.strokeStyle = `rgba(239,68,68,${this.hurtFx})`;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(W / 2, H / 2, Math.min(W, H) * 0.2, this.hurtDir - 0.35, this.hurtDir + 0.35);
      c.stroke();
    }
    if (phase === "play" && this.banner && !this.env.mini) {
      const b = this.banner;
      const al = clamp(Math.min(b.t, 2.4 - b.t + 0.2) * 3, 0, 1);
      c.save();
      c.globalAlpha = al;
      c.fillStyle = "rgba(0,0,0,.55)";
      const bw = Math.min(W * 0.8, 520 * Math.max(0.7, u));
      c.fillRect(W / 2 - bw / 2, H * 0.2, bw, 70 * Math.max(0.7, u));
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#fde68a";
      c.font = `900 ${Math.round(26 * Math.max(0.7, u))}px system-ui, sans-serif`;
      c.fillText(b.text.toUpperCase(), W / 2, H * 0.2 + 24 * Math.max(0.7, u));
      if (b.sub) {
        c.fillStyle = "#e5e7eb";
        c.font = `600 ${Math.round(13 * Math.max(0.7, u))}px system-ui, sans-serif`;
        c.fillText(b.sub, W / 2, H * 0.2 + 52 * Math.max(0.7, u));
      }
      c.restore();
    }
  }

  private drawHud(c: CanvasRenderingContext2D) {
    const { W, H } = this;
    const k = Math.max(0.75, this.u);
    c.save();
    c.textBaseline = "middle";
    c.font = `800 ${Math.round(22 * k)}px ui-monospace, Menlo, monospace`;
    // HP va zirh (pastki chap)
    const y = H - 22 * k;
    c.fillStyle = "rgba(0,0,0,.45)";
    rr(c, 10, y - 18 * k, 210 * k, 36 * k, 8);
    c.fill();
    c.fillStyle = this.hp <= 30 ? "#f87171" : "#fde68a";
    c.fillText(`✚ ${Math.ceil(this.hp)}`, 20, y);
    c.fillStyle = "#bae6fd";
    c.fillText(`⛨ ${Math.ceil(this.armor)}`, 20 + 105 * k, y);
    // o'q-dori (pastki o'ng) — qurol ustida
    const ammoTxt = this.reload > 0 ? "QAYTA O'QLASH…" : `${this.ammo} / ∞`;
    c.font = `800 ${Math.round((this.reload > 0 ? 15 : 22) * k)}px ui-monospace, Menlo, monospace`;
    const aw = c.measureText(ammoTxt).width + 24;
    c.fillStyle = "rgba(0,0,0,.45)";
    rr(c, W - aw - 10, 10, aw, 36 * k, 8);
    c.fill();
    c.fillStyle = this.ammo <= 5 || this.reload > 0 ? "#f87171" : "#fde68a";
    c.fillText(ammoTxt, W - aw + 2, 10 + 18 * k);
    // raund ma'lumoti (yuqori o'rta)
    const left = this.toSpawn + this.foes.filter((f) => f.st !== "dead").length;
    c.font = `700 ${Math.round(13 * k)}px system-ui, sans-serif`;
    c.textAlign = "center";
    const rt = `RAUND ${this.round}  ·  DUSHMAN: ${left}`;
    const rw = c.measureText(rt).width + 26;
    c.fillStyle = "rgba(0,0,0,.45)";
    rr(c, W / 2 - rw / 2, 8, rw, 26 * k, 13 * k);
    c.fill();
    c.fillStyle = "#fff";
    c.fillText(rt, W / 2, 8 + 13 * k);
    // kill-lenta (yuqori o'ng, o'q-dori ostida)
    c.textAlign = "right";
    c.font = `700 ${Math.round(13 * k)}px system-ui, sans-serif`;
    this.feed.forEach((f, i) => {
      const fy = 58 * k + i * 26 * k;
      c.globalAlpha = Math.min(1, f.t);
      const txt = `Siz  ▸  ${f.hs ? "⌖ " : ""}Dushman [${f.name}]`;
      const tw = c.measureText(txt).width + 18;
      c.fillStyle = "rgba(0,0,0,.5)";
      rr(c, W - tw - 10, fy - 11 * k, tw, 22 * k, 5);
      c.fill();
      c.strokeStyle = "rgba(239,68,68,.8)";
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = "#e5e7eb";
      c.fillText(txt, W - 19, fy);
    });
    c.globalAlpha = 1;
    // radar (yuqori chap)
    const R = 42 * k, rx = 12 + R, ry = 12 + R;
    c.fillStyle = "rgba(0,0,0,.5)";
    c.beginPath(); c.arc(rx, ry, R, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(74,222,128,.45)";
    c.lineWidth = 1;
    c.beginPath(); c.arc(rx, ry, R * 0.5, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(rx - R, ry); c.lineTo(rx + R, ry); c.moveTo(rx, ry - R); c.lineTo(rx, ry + R); c.stroke();
    const sw = (this.time * 2.4) % (Math.PI * 2);
    c.strokeStyle = "rgba(74,222,128,.8)";
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(sw) * R, ry + Math.sin(sw) * R); c.stroke();
    c.fillStyle = "#fff";
    c.beginPath(); c.moveTo(rx, ry - 5); c.lineTo(rx - 4, ry + 4); c.lineTo(rx + 4, ry + 4); c.closePath(); c.fill();
    for (const f of this.foes) {
      if (f.st === "dead") continue;
      const sp = SPOTS[f.spot];
      const dx = (sp.fx - 0.5) * 1.6, dy = -(1 - sp.sc) * 1.4 - 0.2;
      c.fillStyle = "#ef4444";
      c.beginPath(); c.arc(rx + dx * R * 0.8, ry + dy * R * 0.8, 3.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
}

