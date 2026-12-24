// UniBilim shaharchasi — three.js sahnasi (React'dan mustaqil, imperativ). Uslub: oq-bej qog'oz maket.
// Tuzilishi: egri asosiy yo'l → 3 ta mavze (daraja) + yon ko'chadagi Amaliyot mavzesi → maydoncha atrofida binolar
// (har biri — yo'nalish, eshigi ustida lavha); aylanma yo'l, to'ldiruvchi uylar, daraxtlar, skameyka va fonarlar
// (InstancedMesh), yo'llarda tabiiy yuruvchi odamchalar.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { layoutCity, type Foot } from "./cityLayout";
import { PALETTE as C, PRACTICE, ROLES, SIGN, STAGES, rng, type Arch, type CityBuilding, type Role } from "./cityData";

export type Pin = { slug: string; x: number; y: number; z: number; on: boolean };
export type WalkerInfo = { x: number; y: number; name: string; color: string; to: string } | null;
export type SceneOpts = {
  buildings: CityBuilding[];
  mobile: boolean;
  reduced: boolean;
  onFrame: (pins: Pin[]) => void;
  onPick: (slug: string | null) => void;
  onHover: (slug: string | null) => void;
  onWalker: (w: WalkerInfo) => void;
  onInteract: () => void;
};

/* ---------------- joylashuv ---------------- */
// Yo'l chapga-o'ngga keng buriladi: maydonchalar bir-biridan uzoq, binolarga joy yetadi
const CURVE: [number, number][] = [[0, 84], [-21, 81], [-34, 38], [20, 10], [43, -5], [55, -36], [-9, -35], [-32, -34], [-18, -49], [25, -81]];
const STAGE_T = [0.185, 0.567, 0.824];
const CROSS_T = [0.457, 0.682]; // yon ko'chalar chiqadigan joylar
const PRACTICE_D = 61; // amaliyot maydonchasi asosiy yo'ldan qancha uzoqda
const BOARD = 104; // taxta yarim kengligi
const RING = { rx: 86, rz: 92 };
const SAMPLES = 600;
const MAIN_W = 6.2;

type BMeta = {
  b: CityBuilding;
  group: THREE.Group;
  pos: THREE.Vector3;
  normal: THREE.Vector3; // old tomonga (maydonchaga) qaragan yo'nalish
  door: THREE.Vector3;
  inside: THREE.Vector3; // eshik ortidagi nuqta (odamcha shu yerga kirib ko'rinmay qoladi)
  front: THREE.Vector3; // eshik oldidagi nuqta
  edge: THREE.Vector3; // maydoncha cheti
  top: number;
  plaza: number; // asosiy yo'ldagi namunaviy nuqta indeksi
  access: THREE.Vector3[]; // asosiy yo'ldan maydoncha markazigacha (amaliyot mavzesi uchun)
  doorMat: THREE.MeshStandardMaterial;
  radius: number;
};

type CamState = { theta: number; phi: number; radius: number; tx: number; ty: number; tz: number };

type Walker = {
  role: Role;
  g: THREE.Group;
  body: THREE.Object3D;
  legs: [THREE.Object3D, THREE.Object3D];
  arms: [THREE.Object3D, THREE.Object3D];
  head: THREE.Object3D;
  mats: THREE.MeshStandardMaterial[];
  hits: THREE.Mesh[];
  shadow: THREE.Mesh;
  path: THREE.Vector3[];
  pauseAt: number;
  seg: number;
  segT: number;
  v: number; // joriy tezlik
  vmax: number;
  lane: number;
  laneGoal: number;
  state: "walk" | "pause" | "inside";
  timer: number;
  at: string; // hozirgi bino (yoki "gate")
  to: string;
  phase: number;
  look: number;
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c: number) => new THREE.Color(c);
const hexCss = (c: number) => "#" + c.toString(16).padStart(6, "0");
const std = (c: number | THREE.Color, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, ...o });

/** Tekis lenta (yo'l): markaz chizig'i bo'ylab kengligi w */
function ribbon(pts: THREE.Vector3[], w: number, y: number, mat: THREE.Material, closed = false): THREE.Mesh {
  const n = pts.length;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let len = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const t = V(b.x - a.x, 0, b.z - a.z).normalize();
    const nx = -t.z, nz = t.x;
    const p = pts[i];
    if (i > 0) len += p.distanceTo(pts[i - 1]);
    pos.push(p.x + (nx * w) / 2, y, p.z + (nz * w) / 2, p.x - (nx * w) / 2, y, p.z - (nz * w) / 2);
    uv.push(len / 6, 0, len / 6, 1);
  }
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = i * 2, b = ((i + 1) % n) * 2;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/** Uchburchak tom: tizma X o'qi bo'ylab */
function gableX(w: number, d: number, rh: number) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(d / 2, 0);
  s.lineTo(0, rh);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.rotateY(Math.PI / 2);
  g.translate(-w / 2, 0, 0);
  return g;
}
/** Uchburchak tom: tizma Z o'qi bo'ylab (old tomonda uchburchak — frontón) */
function gableZ(w: number, d: number, rh: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, rh);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
}

/** Deraza teksturasi: bitta katak = bitta deraza (rom, oyna, tokcha); takrorlanadi */
function winTexture(wall: number, aniso: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = hexCss(wall);
  g.fillRect(0, 0, 128, 128);
  // devor ustida juda yengil chiziq (qavatlar chegarasi)
  g.fillStyle = "rgba(0,0,0,.035)";
  g.fillRect(0, 124, 128, 4);
  // chuqurcha va rom
  g.fillStyle = "rgba(0,0,0,.09)";
  g.fillRect(34, 22, 62, 74);
  g.fillStyle = C.winFrame;
  g.fillRect(36, 24, 56, 68);
  // oyna (yuqorisi och)
  const gr = g.createLinearGradient(0, 28, 0, 88);
  gr.addColorStop(0, "#e8dccb");
  gr.addColorStop(1, C.win);
  g.fillStyle = gr;
  g.fillRect(41, 29, 46, 58);
  // ramka bo'laklari
  g.fillStyle = C.winFrame;
  g.fillRect(62, 29, 4, 58);
  g.fillRect(41, 54, 46, 4);
  // tokcha va uning soyasi
  g.fillStyle = "#fbf7f0";
  g.fillRect(30, 92, 68, 6);
  g.fillStyle = "rgba(0,0,0,.08)";
  g.fillRect(32, 98, 64, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

/** Bino lavhasi: daraja rangida hoshiya, emoji va ixtisoslik nomi (matn eniga moslab kichrayadi) */
function signTexture(text: string, emoji: string, color: string, aniso: number) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  const r = 44;
  g.beginPath();
  g.roundRect(8, 8, 1008, 240, r);
  g.fillStyle = "#fffdf8";
  g.fill();
  g.lineWidth = 14;
  g.strokeStyle = color;
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(30, 30, 196, 196, 34);
  g.fill();
  g.font = "120px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(emoji, 128, 136);
  let size = 112;
  const maxW = 1024 - 260 - 50;
  const font = (s: number) => `800 ${s}px "Inter","Segoe UI",system-ui,sans-serif`;
  g.font = font(size);
  while (g.measureText(text).width > maxW && size > 40) g.font = font((size -= 4));
  g.fillStyle = "#1f2937";
  g.textAlign = "left";
  g.fillText(text, 260, 134);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/** Yumshoq yumaloq soya teksturasi */
function blobTexture(alpha = 0.35) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, `rgba(60,45,30,${alpha})`);
  gr.addColorStop(1, "rgba(60,45,30,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* ===================================================================== */
/** Sifat pog'onalari: 0 — eng yuqori. Kadrlar sekin bo'lsa avtomatik pastga tushadi. */
const QUALITY = [
  { dpr: 2, map: 4096, soft: true, shadowEvery: 1, half: false },
  { dpr: 1.5, map: 2048, soft: true, shadowEvery: 2, half: false },
  { dpr: 1.25, map: 2048, soft: false, shadowEvery: 2, half: false },
  { dpr: 1, map: 1024, soft: false, shadowEvery: 3, half: false },
  { dpr: 0.85, map: 1024, soft: false, shadowEvery: 4, half: true },
];

export class CityScene {
  private o: SceneOpts;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.5, 900);
  private world = new THREE.Group();
  private sun = new THREE.DirectionalLight(0xffffff, 2);
  private hemi = new THREE.HemisphereLight(0xffffff, 0x999999, 1);
  private curve: THREE.CatmullRomCurve3;
  private main: THREE.Vector3[];
  private metas: BMeta[] = [];
  private byMesh = new Map<THREE.Object3D, BMeta>();
  private walkers: Walker[] = [];
  private walkerHits: THREE.Mesh[] = [];
  private spinners: THREE.Object3D[] = [];
  private cranes: THREE.Object3D[] = [];
  private beacon: THREE.Group | null = null;
  private here: string | null = null;
  private cam = { theta: 0.55, phi: 1.0, radius: 138, tx: 0, ty: 0, tz: 4 };
  private goal = { theta: 0.55, phi: 1.0, radius: 138, tx: 0, ty: 0, tz: 4 };
  private home = { theta: 0.55, phi: 1.0, radius: 138, tx: 0, ty: 0, tz: 4 };
  private auto = true;
  private idleAt = 0;
  private tween: null | { t: number; dur: number; a: CamState; b: CamState; lift: number; raise: number; done: () => void } = null;
  private orbitSlow = false;
  /** pastdan ochilgan karta balandligi (px): shahar markazi shu kartaning ustidagi bo'sh joyga suriladi */
  private sheet = 0;
  private sheetNow = 0;
  private fly: null | { t: number; dur: number; from: THREE.Vector3; fromLook: THREE.Vector3; p1: THREE.Vector3; l1: THREE.Vector3; p2: THREE.Vector3; l2: THREE.Vector3; done: () => void } = null;
  private raf = 0;
  private clock = new THREE.Clock();
  private visible = true;
  /* ---- moslashuvchan sifat (kuchsiz qurilmalar uchun) ---- */
  private q = 0; // joriy sifat darajasi (QUALITY indeksi)
  private qAcc = 0; // o'lchash oynasidagi kadrlar vaqti yig'indisi (ms)
  private qN = 0;
  private qFrom = 0; // o'lchash qachondan boshlanadi (yuklanishdagi sakrashlarni hisobga olmaymiz)
  private qSkip = 0;
  private qHeld = 0; // kadr cheklash (30 fps rejimi) uchun hisoblagich
  private shadowTick = 0;
  private vw = 1; // o'lcham keshi: har kadrda DOM'dan o'qimaymiz (majburiy reflow bo'lmasin)
  private vh = 1;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private ptrs = new Map<number, { x: number; y: number }>();
  private moved = 0;
  private pinch = 0;
  private hover: BMeta | null = null;
  private hoverWalker: Walker | null = null;
  private tmp = V();
  private gatePos = V();
  private plazaPos: THREE.Vector3[] = [];
  private plazaMain: number[] = [];
  private plazaRoad: number[] = [];
  private plazaAccess: THREE.Vector3[][] = [];
  private lookNow = V();
  private fit = 1;
  private portrait = false;
  private started = false;
  private aniso = 8;
  private unbind = () => {};
  private cancelHover = () => {};

  constructor(private canvas: HTMLCanvasElement, private wrap: HTMLElement, opts: SceneOpts) {
    this.o = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    // Boshlang'ich sifat: telefon yoki kam yadroli/kam xotirali kompyuter — bir pog'ona past
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    this.q = opts.mobile || weak ? 1 : 0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    // soyalar har kadrda emas, sifat darajasiga qarab qayta hisoblanadi (quyosh va binolar qo'zg'almaydi)
    this.renderer.shadowMap.autoUpdate = false;
    this.aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    this.curve = new THREE.CatmullRomCurve3(CURVE.map(([x, z]) => V(x, 0, z)), false, "centripetal");
    this.main = this.curve.getSpacedPoints(SAMPLES);
    this.gatePos.copy(this.main[0]);
    this.layoutDistricts();

    this.scene.background = col(C.bg);
    this.scene.fog = new THREE.Fog(C.bg, 280, 560);
    this.scene.add(this.world, this.hemi, this.sun, this.sun.target);
    this.hemi.color.set(C.sky);
    this.hemi.groundColor.set(C.groundLight);
    this.hemi.intensity = 1.2;
    this.sun.color.set(C.sun);
    this.sun.intensity = 2.3;
    const sh = this.sun.shadow;
    sh.camera.left = sh.camera.bottom = -BOARD - 8;
    sh.camera.right = sh.camera.top = BOARD + 8;
    sh.camera.near = 20;
    sh.camera.far = 360;
    sh.bias = -0.0004;
    sh.normalBias = 0.35;
    sh.radius = 3;
    this.sun.position.set(-80, 130, 70);
    this.sun.castShadow = true;
    this.applyQuality();

    if (opts.mobile) {
      this.home.radius = this.goal.radius = this.cam.radius = 150;
      this.home.phi = this.goal.phi = this.cam.phi = 0.8;
    }
    if (opts.reduced) this.auto = false;
    this.build();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(wrap);
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting), { threshold: 0.02 });
    this.io.observe(wrap);
    this.resize();
    this.bindInput();
    this.loop();
  }

  /* ---------------- mavzelar joyi ---------------- */
  private layoutDistricts() {
    this.plazaPos = STAGE_T.map((t) => this.main[Math.round(t * SAMPLES)].clone());
    this.plazaMain = STAGE_T.map((t) => Math.round(t * SAMPLES));
    this.plazaRoad = STAGE_T.map((t) => {
      const tg = this.curve.getTangentAt(t);
      return Math.atan2(tg.x, tg.z);
    });
    this.plazaAccess = STAGE_T.map(() => []);
    // amaliyot mavzesi: ko'ndalang ko'chalardan birida, boshqa mavzelardan eng uzoq joyda
    let best = { score: -1e9, t: CROSS_T[0], c: V(), nrm: V() };
    for (const t of CROSS_T)
      for (const sgn of [1, -1]) {
        const p = this.curve.getPointAt(t), tg = this.curve.getTangentAt(t);
        const nrm = V(-tg.z, 0, tg.x).normalize().multiplyScalar(sgn);
        const c = p.clone().addScaledVector(nrm, PRACTICE_D);
        const score = Math.min(...this.plazaPos.map((q) => q.distanceTo(c))) - Math.max(0, Math.hypot(c.x / RING.rx, c.z / RING.rz) - 0.62) * 200;
        if (score > best.score) best = { score, t, c, nrm };
      }
    const pIdx = Math.round(best.t * SAMPLES);
    const acc: THREE.Vector3[] = [];
    for (let k = 3; k < PRACTICE_D; k += 3) acc.push(this.main[pIdx].clone().addScaledVector(best.nrm, k));
    acc.push(best.c.clone());
    this.plazaPos[PRACTICE] = best.c;
    this.plazaMain[PRACTICE] = pIdx;
    this.plazaRoad[PRACTICE] = Math.atan2(best.nrm.x, best.nrm.z);
    this.plazaAccess[PRACTICE] = acc;
  }

  /* ---------------- qurish ---------------- */
  private build() {
    const R = rng(20261219);
    const W = this.world;
    const mob = this.o.mobile;

    // taxta (maket asosi) — qirrasi bilan
    const board = new THREE.Mesh(new THREE.BoxGeometry(BOARD * 2 + 10, 6, BOARD * 2 + 10), std(C.board));
    board.position.y = -3.02;
    board.receiveShadow = true;
    W.add(board);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(BOARD * 2 + 3, 0.4, BOARD * 2 + 3), std(C.boardEdge));
    lip.position.y = -0.21;
    W.add(lip);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(BOARD * 2, BOARD * 2), std(C.ground));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    W.add(ground);

    // ---- yo'llar: piyodalar yo'lagi → bordyur → yo'l ----
    const roadMat = std(C.road, { roughness: 0.96 });
    const curbMat = std(C.curb, { roughness: 0.96 });
    const walkMat = std(C.walk, { roughness: 0.96 });
    const roads: { p: THREE.Vector3[]; w: number }[] = [];
    const addRoad = (p: THREE.Vector3[], w: number, closed = false, sidewalk = true) => {
      if (sidewalk) W.add(ribbon(p, w + 3.4, 0.018, walkMat, closed));
      W.add(ribbon(p, w + 0.8, 0.03, curbMat, closed));
      W.add(ribbon(p, w, 0.045, roadMat, closed));
      roads.push({ p, w: w + (sidewalk ? 3.4 : 0.8) });
    };
    addRoad([V(0, 0, 92), ...this.main], MAIN_W);
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * Math.PI * 2;
      ring.push(V(Math.sin(a) * RING.rx, 0, Math.cos(a) * RING.rz));
    }
    addRoad(ring, 4.6, true);
    // yon ko'chalar: amaliyot mavzesiga boradigani shart, qolganlari — binolarga tegmasa chiziladi (pastda)
    const spurs: THREE.Vector3[][] = [];
    for (const t of CROSS_T) {
      const p = this.curve.getPointAt(t), tg = this.curve.getTangentAt(t);
      const nrm = V(-tg.z, 0, tg.x).normalize();
      for (const sgn of [1, -1]) {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k < 140; k += 2) {
          const q = p.clone().addScaledVector(nrm, sgn * k);
          pts.push(q);
          if ((q.x / RING.rx) ** 2 + (q.z / RING.rz) ** 2 > 1) break;
        }
        const c = this.plazaPos[PRACTICE];
        if (pts.some((q) => (q.x - c.x) ** 2 + (q.z - c.z) ** 2 < 4)) addRoad(pts, 3.6);
        else spurs.push(pts);
      }
    }
    // piyodalar o'tish joyi (zebra): har maydoncha oldi va ortida
    {
      const stripes: THREE.Matrix4[] = [];
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0);
      for (const idx of this.plazaMain.slice(0, 3)) {
        for (const off of [-22, 22]) {
          const i = THREE.MathUtils.clamp(idx + off, 2, SAMPLES - 2);
          const p = this.main[i], tg = this.main[i + 1].clone().sub(this.main[i - 1]).normalize();
          Q.setFromAxisAngle(up, Math.atan2(tg.x, tg.z));
          for (let k = -2; k <= 2; k++) {
            const q = p.clone().add(V(-tg.z, 0, tg.x).multiplyScalar(k * 1.2));
            M.compose(V(q.x, 0.055, q.z), Q, V(0.7, 1, 2.6));
            stripes.push(M.clone());
          }
        }
      }
      const z = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), std(0xfbf7f0), stripes.length);
      stripes.forEach((m, i) => z.setMatrixAt(i, m));
      z.receiveShadow = true;
      W.add(z);
    }

    // ---- maydonchalar: plitka, gulzor halqasi, markazda obelisk ----
    const plazaMat = std(C.plaza);
    const benches: THREE.Matrix4[] = [];
    const lamps: THREE.Vector3[] = [];
    const bushes: { x: number; z: number; s: number }[] = [];
    this.plazaPos.forEach((p, i) => {
      const lc = new THREE.Color(STAGES[i]?.color ?? "#999");
      const disc = new THREE.Mesh(new THREE.CircleGeometry(8, 56), plazaMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(p.x, 0.055, p.z);
      disc.receiveShadow = true;
      W.add(disc);
      const rim = new THREE.Mesh(new THREE.RingGeometry(8, 8.55, 56), std(lc.clone().lerp(col(C.plaza), 1 - C.accent * 0.7)));
      rim.rotation.x = -Math.PI / 2;
      rim.position.set(p.x, 0.065, p.z);
      W.add(rim);
      const inner = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.7, 40), std(C.curb));
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(p.x, 0.066, p.z);
      W.add(inner);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 0.7, 28), std(C.trim));
      base.position.set(p.x, 0.35, p.z);
      base.castShadow = base.receiveShadow = true;
      W.add(base);
      const hh = 3.4 + Math.min(i, 2) * 1.2;
      const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.6, hh, 10), std(C.trim));
      ob.position.set(p.x, 0.7 + hh / 2, p.z);
      ob.castShadow = true;
      W.add(ob);
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 2), std(lc, { emissive: lc, emissiveIntensity: 0.25, roughness: 0.5 }));
      orb.position.set(p.x, 0.7 + hh + 0.7, p.z);
      orb.castShadow = true;
      W.add(orb);
      this.spinners.push(orb);
      // skameykalar va fonarlar — maydoncha chetida, yo'llarga to'sqinlik qilmasdan
      const road = this.plazaRoad[i];
      for (let k = 0; k < 8; k++) {
        const a = road + Math.PI / 8 + (k * Math.PI) / 4;
        const nearRoad = Math.abs(Math.sin(a - road)) < 0.42;
        if (nearRoad) continue;
        const q = V(p.x + Math.sin(a) * 6.6, 0, p.z + Math.cos(a) * 6.6);
        if (k % 2 === 0) {
          const Mx = new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a), V(1, 1, 1));
          benches.push(Mx);
        } else lamps.push(q);
      }
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        if (Math.abs(Math.sin(a - road)) < 0.35) continue;
        bushes.push({ x: p.x + Math.sin(a) * 9.6, z: p.z + Math.cos(a) * 9.6, s: 0.7 + R() * 0.35 });
      }
    });
    if (benches.length) {
      const seat = new THREE.BoxGeometry(2.2, 0.16, 0.7).translate(0, 0.62, 0);
      const back = new THREE.BoxGeometry(2.2, 0.6, 0.14).translate(0, 1.0, -0.3);
      const legs = new THREE.BoxGeometry(0.16, 0.62, 0.6).translate(-0.9, 0.31, 0);
      const legs2 = new THREE.BoxGeometry(0.16, 0.62, 0.6).translate(0.9, 0.31, 0);
      const geo = mergeGeometries([seat, back, legs, legs2].map((g) => g.toNonIndexed()), false)!;
      const inst = new THREE.InstancedMesh(geo, std(C.trim), benches.length);
      benches.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.castShadow = inst.receiveShadow = true;
      W.add(inst);
    }

    // darvoza (boshlanish)
    {
      const g = new THREE.Group();
      const m = std(C.trim);
      for (const s of [-1, 1]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7, 1.4), m);
        pil.position.set(s * 4.6, 3.5, 0);
        pil.castShadow = true;
        g.add(pil);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.8), m);
        cap.position.set(s * 4.6, 7.2, 0);
        g.add(cap);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(11, 1.2, 1.6), std(new THREE.Color(STAGES[0]?.color ?? "#f59e0b").lerp(col(C.trim), 1 - C.accent)));
      beam.position.y = 7.9;
      beam.castShadow = true;
      g.add(beam);
      const tg = this.curve.getTangentAt(0);
      g.rotation.y = Math.atan2(tg.x, tg.z);
      g.position.copy(this.main[0]).add(V(0, 0, 3));
      W.add(g);
    }

    // ---- interaktiv binolar ----
    // avval hammasi quriladi, keyin haqiqiy o'lchamiga qarab joylashtiriladi (bir-biriga kirib qolmasin)
    const blocked: { p: THREE.Vector3; r: number }[] = [];
    const districtR: { p: THREE.Vector3; r: number }[] = [];
    const built = this.o.buildings.filter((b) => this.plazaPos[b.stage]).map((b) => ({ b, ...this.makeBuilding(b) }));
    const lay = layoutCity(
      built.map((x) => ({ id: x.b.slug, stage: x.b.stage, foot: x.foot })),
      this.plazaPos,
      roads.map((r) => ({ p: r.p, half: r.w / 2 })),
      BOARD - 2,
    );
    const at = new Map(lay.placed.map((p) => [p.id, p]));
    for (const x of built) {
      const p = at.get(x.b.slug);
      if (!p) continue;
      const si = x.b.stage;
      const meta = x.place(V(p.x, 0, p.z), this.plazaPos[si], this.plazaMain[si], this.plazaAccess[si] ?? [], lay.scale);
      blocked.push({ p: meta.pos, r: meta.radius + 2 });
    }
    for (const pts of spurs) {
      const tail = pts.slice(3);
      const clash = (p: THREE.Vector3, d: number) => tail.some((q) => (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < d * d);
      if (this.metas.some((m) => clash(m.pos, m.radius + 3.5) || clash(m.front, 5)) || this.plazaPos.some((p) => clash(p, 13))) continue;
      if (tail.some((q) => this.main.some((m, i) => i % 6 === 0 && (q.x - m.x) ** 2 + (q.z - m.z) ** 2 < 25))) continue; // asosiy yo'lni qayta kesmasin
      addRoad(pts, 3.6);
    }
    this.plazaPos.forEach((p) => districtR.push({ p: p.clone(), r: 25 }));

    // ---- bo'sh joyni tekshirish ----
    const roadPts: { p: THREE.Vector3; r: number }[] = [];
    roads.forEach((r) => r.p.forEach((p, i) => i % 2 === 0 && roadPts.push({ p, r: r.w / 2 })));
    this.metas.forEach((m) => {
      const n = Math.max(2, Math.ceil(m.edge.distanceTo(m.front) / 2.5));
      for (let i = 0; i <= n; i++) roadPts.push({ p: m.edge.clone().lerp(m.front, i / n), r: 2.5 });
    });
    this.plazaPos.forEach((p) => blocked.push({ p, r: 10.4 }));
    const free = (x: number, z: number, rad: number, roadPad: number) => {
      if (Math.abs(x) > BOARD - rad - 2 || Math.abs(z) > BOARD - rad - 2) return false;
      for (const b of blocked) if ((b.p.x - x) ** 2 + (b.p.z - z) ** 2 < (b.r + rad) ** 2) return false;
      for (const r of roadPts) if ((r.p.x - x) ** 2 + (r.p.z - z) ** 2 < (r.r + rad + roadPad) ** 2) return false;
      return true;
    };
    const nearestRoadAngle = (x: number, z: number) => {
      let best = 1e9, bi = 0;
      for (let i = 0; i < roadPts.length; i++) {
        const d = (roadPts[i].p.x - x) ** 2 + (roadPts[i].p.z - z) ** 2;
        if (d < best) {
          best = d;
          bi = i;
        }
      }
      const p = roadPts[bi].p;
      return Math.atan2(p.x - x, p.z - z);
    };

    // maysazorlar (sport maydonchalari) — oq chiziqlari bilan
    const lawnMat = std(C.lawn);
    const lineMat = std(0xfbf7f0);
    let lawns = 0;
    for (let k = 0; k < 400 && lawns < 7; k++) {
      const x = (R() * 2 - 1) * (BOARD - 14), z = (R() * 2 - 1) * (BOARD - 14);
      if (!free(x, z, 9, 1)) continue;
      const w = 12 + R() * 8, d = 8 + R() * 6;
      const g = new THREE.Group();
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lawnMat);
      lawn.rotation.x = -Math.PI / 2;
      lawn.receiveShadow = true;
      g.add(lawn);
      if (lawns % 2 === 0) {
        const mid = new THREE.Mesh(new THREE.PlaneGeometry(0.18, d - 1), lineMat);
        mid.rotation.x = -Math.PI / 2;
        mid.position.y = 0.01;
        const circ = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.68, 32), lineMat);
        circ.rotation.x = -Math.PI / 2;
        circ.position.y = 0.01;
        g.add(mid, circ);
      }
      g.rotation.y = nearestRoadAngle(x, z);
      g.position.set(x, 0.035, z);
      W.add(g);
      blocked.push({ p: V(x, 0, z), r: Math.max(w, d) / 2 });
      lawns++;
    }

    // ---- to'ldiruvchi uylar (instanced): poydevor, devor, tom, mo'ri ----
    const fillCount = Math.round(80 * (mob ? 0.6 : 1));
    const fills: { x: number; z: number; w: number; d: number; h: number; a: number; c: number; rc: number; ch: boolean }[] = [];
    for (let k = 0; k < 6000 && fills.length < fillCount; k++) {
      const x = (R() * 2 - 1) * (BOARD - 6), z = (R() * 2 - 1) * (BOARD - 6);
      const w = 5 + R() * 5, d = 4 + R() * 3;
      const rad = Math.max(w, d) / 2 + 0.6;
      if (districtR.some((q) => (q.p.x - x) ** 2 + (q.p.z - z) ** 2 < (q.r + rad) ** 2)) continue;
      if (!free(x, z, rad, 1.2)) continue;
      fills.push({ x, z, w, d, h: 2.6 + R() * 2.2, a: nearestRoadAngle(x, z), c: C.walls[Math.floor(R() * C.walls.length)], rc: C.roofs[Math.floor(R() * C.roofs.length)], ch: R() < 0.45 });
      blocked.push({ p: V(x, 0, z), r: rad });
    }
    if (fills.length) {
      const wallTex = winTexture(0xffffff, this.aniso);
      wallTex.repeat.set(2, 1.5);
      const bodyGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
      const bodies = new THREE.InstancedMesh(bodyGeo, new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 }), fills.length);
      const roofs = new THREE.InstancedMesh(gableX(1, 1, 1), std(0xffffff), fills.length);
      const plinths = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), std(C.plinth), fills.length);
      const chims = fills.filter((f) => f.ch);
      const chimneys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 1.6, 0.7).translate(0, 0.8, 0), std(C.trim), Math.max(1, chims.length));
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), P = V(), up = V(0, 1, 0), off = V();
      let ci = 0;
      fills.forEach((f, i) => {
        Q.setFromAxisAngle(up, f.a);
        M.compose(P.set(f.x, 0, f.z), Q, S.set(f.w, f.h, f.d));
        bodies.setMatrixAt(i, M);
        bodies.setColorAt(i, col(f.c).multiplyScalar(0.94));
        M.compose(P.set(f.x, 0, f.z), Q, S.set(f.w + 0.3, 0.35, f.d + 0.3));
        plinths.setMatrixAt(i, M);
        M.compose(P.set(f.x, f.h, f.z), Q, S.set(f.w + 0.6, Math.min(f.w, f.d) * 0.42, f.d + 0.6));
        roofs.setMatrixAt(i, M);
        roofs.setColorAt(i, col(f.rc));
        if (f.ch) {
          off.set(f.w * 0.26, 0, -f.d * 0.12).applyQuaternion(Q);
          M.compose(P.set(f.x + off.x, f.h + 0.2, f.z + off.z), Q, S.set(1, 1, 1));
          chimneys.setMatrixAt(ci++, M);
        }
      });
      chimneys.count = ci;
      for (const m of [bodies, roofs, plinths, chimneys]) {
        m.castShadow = m.receiveShadow = true;
        W.add(m);
      }
    }

    // ---- daraxtlar va butalar (instanced) ----
    const trees: { x: number; z: number; s: number; c: number; r: number }[] = [];
    const want = Math.round(380 * (mob ? 0.55 : 1));
    for (let i = 6; i < this.main.length - 4; i += 9) {
      const p = this.main[i], tg = this.curve.getTangentAt(i / SAMPLES);
      const nrm = V(-tg.z, 0, tg.x);
      for (const s of [1, -1]) {
        const x = p.x + nrm.x * 6.4 * s, z = p.z + nrm.z * 6.4 * s;
        if (free(x, z, 0.8, -4)) trees.push({ x, z, s: 0.82 + R() * 0.25, c: C.trees[Math.floor(R() * C.trees.length)], r: R() * 6 });
      }
    }
    for (let k = 0; k < 12000 && trees.length < want; k++) {
      const x = (R() * 2 - 1) * (BOARD - 3), z = (R() * 2 - 1) * (BOARD - 3);
      if (!free(x, z, 1.2, 0.8)) continue;
      trees.push({ x, z, s: 0.7 + R() * 0.7, c: C.trees[Math.floor(R() * C.trees.length)], r: R() * 6 });
    }
    if (trees.length) {
      const trunkGeo = new THREE.CylinderGeometry(0.15, 0.24, 2.1, 7).translate(0, 1.05, 0);
      const crownGeo = new THREE.SphereGeometry(1, 14, 10).scale(0.95, 1.75, 0.95).translate(0, 3.45, 0);
      const trunks = new THREE.InstancedMesh(trunkGeo, std(C.trunk), trees.length);
      const crowns = new THREE.InstancedMesh(crownGeo, std(0xffffff, { roughness: 0.85 }), trees.length);
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0);
      trees.forEach((t, i) => {
        Q.setFromAxisAngle(up, t.r);
        M.compose(V(t.x, 0, t.z), Q, V(t.s, t.s * (0.88 + (i % 5) * 0.07), t.s));
        trunks.setMatrixAt(i, M);
        crowns.setMatrixAt(i, M);
        crowns.setColorAt(i, col(t.c));
      });
      trunks.castShadow = crowns.castShadow = true;
      crowns.receiveShadow = true;
      W.add(trunks, crowns);
    }
    if (bushes.length) {
      const bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.75, 1).scale(1, 0.75, 1).translate(0, 0.45, 0), std(0xffffff), bushes.length);
      const M = new THREE.Matrix4();
      bushes.forEach((b, i) => {
        M.makeScale(b.s, b.s, b.s).setPosition(b.x, 0, b.z);
        bush.setMatrixAt(i, M);
        bush.setColorAt(i, col(C.trees[i % C.trees.length]));
      });
      bush.castShadow = true;
      W.add(bush);
    }

    // ---- fonarlar: asosiy yo'l bo'ylab va maydonchalarda ----
    for (let i = 10; i < this.main.length - 6; i += 24) {
      const p = this.main[i], tg = this.curve.getTangentAt(i / SAMPLES);
      const nrm = V(-tg.z, 0, tg.x);
      const s = (i / 24) % 2 === 0 ? 1 : -1;
      lamps.push(p.clone().addScaledVector(nrm, s * (MAIN_W / 2 + 1.1)));
    }
    if (lamps.length) {
      const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 6).translate(0, 1.8, 0), std(C.trim), lamps.length);
      const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 12, 8).translate(0, 3.75, 0), std(0xfffaf0, { emissive: col(0xfff1d6), emissiveIntensity: 0.35 }), lamps.length);
      const M = new THREE.Matrix4();
      lamps.forEach((p, i) => {
        M.makeTranslation(p.x, 0, p.z);
        poles.setMatrixAt(i, M);
        heads.setMatrixAt(i, M);
      });
      poles.castShadow = true;
      W.add(poles, heads);
    }

    this.makeWalkers();
    this.applyMarks();
  }

  /* ---------------- bitta interaktiv bino ---------------- */
  private makeBuilding(b: CityBuilding): { foot: Foot; place: (pos: THREE.Vector3, plaza: THREE.Vector3, plazaIdx: number, access: THREE.Vector3[], k: number) => BMeta } {
    // bo'lim binolari oq-bej uylardan ajralib tursin: tom — to'q mavze rangi, devor — shu rangning och tusi.
    // Qo'shni binolar ham bir-biridan farqlansin deb rang har binoda ozgina siljiydi.
    const tone = (b.n % 3) - 1;
    const lvl = new THREE.Color(b.color).offsetHSL(tone * 0.018, 0, tone * 0.035);
    const accentC = lvl.clone().lerp(col(C.trim), 1 - C.buildAccent);
    const wallC = col(C.walls[b.n % C.walls.length]).lerp(lvl, C.buildWall).getHex();
    const roofC = col(C.roofs[b.n % C.roofs.length]).lerp(lvl, C.buildRoof);
    const S = [1.25, 1.38, 1.5, 1.3][b.stage] ?? 1.3;

    const wallMat = new THREE.MeshStandardMaterial({ map: winTexture(wallC, this.aniso), roughness: 0.9 });
    const wallGeo = (w: number, h: number, d: number) => {
      const geo = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      const sizes: ([number, number] | null)[] = [[d, h], [d, h], null, null, [w, h], [w, h]];
      sizes.forEach((sz, f) => {
        for (let v = 0; v < 4; v++) {
          const i = f * 4 + v;
          if (!sz) uv.setXY(i, 0.04, 0.5);
          else uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(sz[0] / 2.4)), uv.getY(i) * Math.max(1, Math.round(sz[1] / 2.7)));
        }
      });
      return geo;
    };
    const plain = std(wallC, { roughness: 0.9 });
    const roofMat = std(roofC, { roughness: 0.85 });
    const trim = std(C.trim, { roughness: 0.85 });
    const plinthMat = std(col(C.plinth).lerp(lvl, C.buildWall));
    const accent = std(accentC, { roughness: 0.6, emissive: lvl, emissiveIntensity: 0.05 });
    const glass = std(0xd7e3ee, { roughness: 0.12, metalness: 0.35 });
    const doorMat = std(C.door, { roughness: 0.7, emissive: lvl, emissiveIntensity: 0 });

    const g = new THREE.Group();
    const add = (m: THREE.Mesh) => {
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const solid = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const m = add(new THREE.Mesh(geo, mat));
      m.position.set(x, y, z);
      return m;
    };
    /** devor (derazali) + yerda turgan bo'lsa — poydevor */
    const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
      const m = add(new THREE.Mesh(wallGeo(w, h, d), wallMat));
      m.position.set(x, y, z);
      if (y === 0) solid(new THREE.BoxGeometry(w + 0.35, 0.5, d + 0.35).translate(0, 0.25, 0), plinthMat, x, 0, z);
      return m;
    };
    /** uchburchak tom + bo'g'ot (eaves) */
    const roof = (w: number, d: number, y: number, x = 0, z = 0, k = 0.42) => {
      solid(new THREE.BoxGeometry(w + 0.5, 0.22, d + 0.5), trim, x, y + 0.11, z);
      solid(gableX(w + 0.7, d + 0.7, Math.min(w, d) * k), roofMat, x, y + 0.2, z);
      return y + 0.2 + Math.min(w, d) * k;
    };
    const flatTop = (w: number, d: number, y: number, x = 0, z = 0) => {
      solid(new THREE.BoxGeometry(w + 0.3, 0.45, d + 0.3), trim, x, y + 0.22, z);
      return y + 0.45;
    };
    const cone = (r: number, h: number, seg: number, x: number, y: number, z: number, mat: THREE.Material = roofMat, rot = Math.PI / 4) => {
      const m = solid(new THREE.ConeGeometry(r, h, seg), mat, x, y + h / 2, z);
      m.rotation.y = rot;
      return m;
    };

    let w = 8, d = 6, top = 6, frontZ = 3;
    // lavha joyi: eni, old devor balandligi, z (yoki aniq y)
    let signW = 5, frontH = 5, signZ: number | null = null, signY: number | null = null;
    const arch: Arch = b.arch;
    if (arch === "house") {
      w = 7.5 * S; d = 6 * S;
      const h = 4.6 * S;
      box(w, h, d);
      top = roof(w, d, h);
      solid(new THREE.BoxGeometry(0.8, 2, 0.8), trim, w * 0.28, h + 0.4, -d * 0.1);
      frontZ = d / 2;
      signW = w * 0.72;
      frontH = h;
    } else if (arch === "school") {
      w = 11 * S; d = 6.5 * S;
      const h = 5 * S;
      box(w, h, d);
      top = roof(w, d, h);
      const tw = 2.6 * S, tz = d / 2 - tw / 2 + 0.4;
      box(tw, h + 3.6 * S, tw, 0, 0, tz);
      solid(new THREE.BoxGeometry(tw + 0.4, 0.3, tw + 0.4), trim, 0, h + 3.6 * S, tz);
      cone(tw * 0.85, 3 * S, 4, 0, h + 3.6 * S + 0.3, tz);
      solid(new THREE.CylinderGeometry(0.78 * S, 0.78 * S, 0.12, 28).rotateX(Math.PI / 2), std(0xfffdf8, { roughness: 0.5 }), 0, h + 1.9 * S, d / 2 + 0.47);
      solid(new THREE.BoxGeometry(0.08, 0.6 * S, 0.06), std(0x6b5b4a), 0, h + 1.9 * S + 0.25 * S, d / 2 + 0.55);
      top = Math.max(top, h + 3.6 * S + 3.3 * S);
      frontZ = d / 2 + 0.4;
      signW = Math.min(w * 0.62, 7 * S);
      frontH = h;
    } else if (arch === "hall" || arch === "library") {
      w = 12.5 * S; d = 7 * S;
      const h = 4.8 * S;
      box(w, h, d);
      top = roof(w, d, h);
      const cols = arch === "library" ? 6 : 4;
      const pw = w * 0.56, pz = d / 2 + 1.5;
      for (let i = 0; i < cols; i++) {
        const x = -pw / 2 + (pw / (cols - 1)) * i;
        solid(new THREE.CylinderGeometry(0.26, 0.32, h - 0.9, 12), trim, x, (h - 0.9) / 2 + 0.4, pz);
        solid(new THREE.BoxGeometry(0.8, 0.25, 0.8), trim, x, h - 0.55, pz);
      }
      solid(new THREE.BoxGeometry(pw + 1.6, 0.4, 3.4), trim, 0, 0.2, d / 2 + 1.3);
      solid(new THREE.BoxGeometry(pw + 1.2, 0.2, 3.8), trim, 0, 0.5, d / 2 + 1.1);
      solid(new THREE.BoxGeometry(pw + 1.2, 0.55, 3.2), trim, 0, h - 0.28, d / 2 + 1.3);
      solid(gableZ(pw + 1.4, 3.2, 1.6 * S), roofMat, 0, h, d / 2 + 1.3);
      if (arch === "library") {
        solid(new THREE.CylinderGeometry(1.6 * S, 1.6 * S, 1.2, 24), trim, 0, top - 0.2, -0.5);
        solid(new THREE.SphereGeometry(1.6 * S, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), accent, 0, top + 0.4, -0.5);
        top += 2.2 * S;
      }
      frontZ = d / 2 + 2.9;
      // lavha — ustunlar ustidagi to'sinda
      signW = pw * 0.92;
      signZ = d / 2 + 2.96;
      signY = h + 0.1;
    } else if (arch === "factory") {
      w = 12 * S; d = 7.5 * S;
      const h = 4.6 * S;
      box(w, h, d);
      const teeth = 4;
      for (let i = 0; i < teeth; i++) {
        const tw = w / teeth;
        const s = new THREE.Shape();
        s.moveTo(-d / 2, 0);
        s.lineTo(d / 2, 0);
        s.lineTo(d / 2, 1.8 * S);
        s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: tw - 0.1, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-w / 2 + tw * i + 0.05, 0, 0);
        solid(geo, i % 2 ? roofMat : glass, 0, h, 0);
      }
      solid(new THREE.CylinderGeometry(0.55, 0.7, 6 * S, 14), trim, w * 0.34, h, -d * 0.3);
      solid(new THREE.CylinderGeometry(0.45, 0.6, 4.6 * S, 14), trim, w * 0.18, h, -d * 0.32);
      top = h + 6 * S;
      frontZ = d / 2;
      signW = w * 0.58;
      frontH = h;
    } else if (arch === "office") {
      w = 8 * S; d = 7 * S;
      const h = 10 * S;
      box(w, h, d);
      for (let y = 2.7; y < h - 0.5; y += 2.7) solid(new THREE.BoxGeometry(w + 0.12, 0.3, d + 0.12), accent, 0, y, 0);
      top = flatTop(w, d, h);
      solid(new THREE.BoxGeometry(w - 0.3, 0.12, d - 0.3), roofMat, 0, top + 0.04, 0); // tom usti — mavze rangida
      solid(new THREE.BoxGeometry(w * 0.3, 1.1, d * 0.3), trim, w * 0.15, top + 0.55, -d * 0.12);
      top += 1.1;
      frontZ = d / 2;
      signW = w * 0.8;
      frontH = 2.7;
      signY = 2.7 + 0.15;
    } else if (arch === "modern") {
      w = 11 * S; d = 7.5 * S;
      const h1 = 4.8 * S, h2 = 4.2 * S, h3 = 3.4 * S;
      box(w, h1, d);
      solid(new THREE.BoxGeometry(w + 0.2, 0.35, d + 0.2), accent, 0, h1, 0);
      box(w * 0.7, h2, d * 0.8, w * 0.1, h1 + 0.35, -d * 0.05);
      solid(new THREE.BoxGeometry(w * 0.7 + 0.2, 0.35, d * 0.8 + 0.2), accent, w * 0.1, h1 + 0.35 + h2, -d * 0.05);
      box(w * 0.38, h3, d * 0.5, -w * 0.05, h1 + h2 + 0.7, -d * 0.1);
      solid(new THREE.BoxGeometry(w * 0.38 + 0.3, 0.45, d * 0.5 + 0.3), accent, -w * 0.05, h1 + h2 + 0.92 + h3, -d * 0.1);
      solid(new THREE.BoxGeometry(w * 0.32, h1 * 0.62, 0.25), glass, -w * 0.28, 0.5, d / 2 + 0.05);
      top = h1 + h2 + h3 + 1.2;
      frontZ = d / 2 + 0.2;
      signW = w * 0.45;
      frontH = h1;
    } else if (arch === "tower") {
      w = 9 * S; d = 6.5 * S;
      const h = 4.6 * S;
      box(w, h, d);
      roof(w, d, h);
      const tw = 3 * S, th = 11 * S, tz = -d / 2 + tw / 2 - 0.4;
      box(tw, th, tw, 0, 0, tz);
      solid(new THREE.BoxGeometry(tw + 0.5, 0.5, tw + 0.5), accent, 0, th, tz);
      solid(new THREE.CylinderGeometry(0.08, 0.12, 5 * S, 6), trim, 0, th + 0.5 + 2.5 * S, tz);
      const tip = solid(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: lvl }), 0, th + 0.5 + 5 * S, tz);
      tip.userData.keep = true;
      top = th + 6 * S;
      frontZ = d / 2;
      signW = w * 0.6;
      frontH = h;
    } else if (arch === "castle") {
      w = 10 * S; d = 8 * S;
      const h = 6 * S;
      box(w, h, d);
      for (let i = -2; i <= 2; i++) {
        solid(new THREE.BoxGeometry(0.9, 0.9, 0.9), plain, (i * w) / 5, h + 0.45, d / 2 - 0.45);
        solid(new THREE.BoxGeometry(0.9, 0.9, 0.9), plain, (i * w) / 5, h + 0.45, -d / 2 + 0.45);
      }
      const th = h + 3 * S;
      for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]] as [number, number][]) {
        solid(new THREE.CylinderGeometry(1.4 * S, 1.5 * S, th, 16), plain, x, th / 2, z);
        solid(new THREE.CylinderGeometry(1.6 * S, 1.6 * S, 0.3, 16), trim, x, th + 0.15, z);
        cone(1.8 * S, 3 * S, 14, x, th + 0.3, z, roofMat, 0);
      }
      top = th + 3.3 * S;
      frontZ = d / 2;
      signW = w * 0.5;
      frontH = h;
    } else if (arch === "dome") {
      const r = 4.8 * S;
      w = r * 2; d = r * 2;
      const h = 4.4 * S;
      solid(new THREE.CylinderGeometry(r, r, h, 36), plain, 0, h / 2, 0);
      solid(new THREE.CylinderGeometry(r + 0.25, r + 0.25, 0.3, 36), trim, 0, h, 0);
      solid(new THREE.SphereGeometry(r + 0.1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), std(roofC, { roughness: 0.5, metalness: 0.1 }), 0, h + 0.15, 0);
      const slit = solid(new THREE.BoxGeometry(1.3, r * 0.95, 0.4), accent, 0, h + r * 0.45, r * 0.55);
      slit.rotation.x = -0.6;
      const az = r - 0.2;
      box(5.8 * S, 3.8 * S, 3.4 * S, 0, 0, az);
      flatTop(5.8 * S, 3.4 * S, 3.8 * S, 0, az);
      top = h + r + 1;
      frontZ = az + 1.7 * S;
      signW = 5.8 * S * 0.82;
      frontH = 3.8 * S;
    } else if (arch === "lab") {
      w = 10.5 * S; d = 7 * S;
      const h = 4.2 * S;
      box(w, h, d);
      solid(new THREE.BoxGeometry(w + 0.5, 0.22, d + 0.5), trim, 0, h + 0.11, 0);
      solid(gableX(w + 0.3, d + 0.3, Math.min(w, d) * 0.5), std(roofC, { roughness: 0.6 }), 0, h + 0.2, 0);
      for (const x of [-w * 0.33, w * 0.33]) {
        solid(new THREE.CylinderGeometry(0.3, 0.3, 3.4 * S, 12), accent, x, h - 0.4, -d * 0.36);
        solid(new THREE.SphereGeometry(0.55, 16, 10), glass, x, h + 3.2 * S, -d * 0.36);
      }
      top = h + Math.max(Math.min(w, d) * 0.5, 3.8 * S);
      frontZ = d / 2;
      signW = w * 0.62;
      frontH = h;
    } else if (arch === "gym") {
      w = 13 * S; d = 8 * S;
      const h = 4.8 * S;
      box(w, h, d);
      const r = d / 2 + 0.35;
      solid(new THREE.CylinderGeometry(r, r, w + 0.4, 32, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), roofMat, 0, h, 0);
      // gumbaz tomning old va orqa yoqlari
      for (const sx of [-1, 1]) solid(new THREE.CircleGeometry(r, 32, 0, Math.PI).rotateY((sx * Math.PI) / 2), roofMat, (sx * (w + 0.4)) / 2, h, 0);
      top = h + r;
      frontZ = d / 2;
      signW = w * 0.62;
      frontH = h;
    } else if (arch === "workshop") {
      w = 12.5 * S; d = 8 * S;
      const h = 5 * S;
      box(w, h, d);
      top = roof(w, d, h, 0, 0, 0.32);
      const gate = std(0xb7aa98, { roughness: 0.6, metalness: 0.2 });
      for (const x of [-w * 0.32, w * 0.32]) {
        solid(new THREE.BoxGeometry(3.2 * S, 3.2 * S, 0.2), gate, x, 0, d / 2 + 0.06);
        for (let y = 0.5; y < 3.2 * S; y += 0.55) solid(new THREE.BoxGeometry(3.2 * S, 0.06, 0.24), trim, x, y, d / 2 + 0.06);
      }
      solid(new THREE.BoxGeometry(0.5, 5 * S, 0.5), accent, -w * 0.42, top - 1, -d * 0.2);
      solid(new THREE.BoxGeometry(7 * S, 0.45, 0.45), accent, -w * 0.42 + 3 * S, top - 1 + 5 * S, -d * 0.2);
      solid(new THREE.CylinderGeometry(0.5, 0.65, 4 * S, 14), trim, w * 0.34, h, -d * 0.3);
      top = Math.max(top, top - 1 + 5 * S + 0.5);
      frontZ = d / 2;
      signW = w * 0.3;
      frontH = h;
    }

    if (arch === "construction") {
      // qurilish maydoni: tayyor 1-qavat, karkas, havozalar, to'siq va aylanuvchi minorali kran
      w = 11 * S; d = 8 * S;
      const h1 = 3.4 * S, h2 = 3.2 * S;
      solid(new THREE.BoxGeometry(w + 3, 0.3, d + 3).translate(0, 0.15, 0), std(0xe2d6c4), 0, 0, 0);
      box(w, h1, d);
      const slab = std(0xd8cdbd);
      solid(new THREE.BoxGeometry(w + 0.4, 0.35, d + 0.4), slab, 0, h1 + 0.17, 0);
      // 2-qavat karkasi (ustunlar va to'sinlar)
      const col = std(0xcfc3b1);
      for (let i = 0; i <= 4; i++)
        for (const z of [-d / 2, d / 2]) solid(new THREE.BoxGeometry(0.45, h2, 0.45).translate(0, h2 / 2, 0), col, -w / 2 + (i * w) / 4, h1 + 0.35, z);
      for (const z of [-d / 2, d / 2]) solid(new THREE.BoxGeometry(w + 0.45, 0.4, 0.45), col, 0, h1 + 0.35 + h2, z);
      for (const x of [-w / 2, w / 2]) solid(new THREE.BoxGeometry(0.45, 0.4, d + 0.45), col, x, h1 + 0.35 + h2, 0);
      // orqa devorning yarmi terilgan
      solid(new THREE.BoxGeometry(w * 0.55, h2 * 0.6, 0.35).translate(0, h2 * 0.3, 0), plain, -w * 0.22, h1 + 0.35, -d / 2);
      // havozalar: old tomonda ustunlar va taxtalar
      const scaf = std(0xc9a46c, { roughness: 0.7 });
      for (let i = 0; i <= 5; i++) solid(new THREE.CylinderGeometry(0.07, 0.07, h1 + h2 + 1.2, 6).translate(0, (h1 + h2 + 1.2) / 2, 0), scaf, -w / 2 + (i * w) / 5, 0, d / 2 + 1.1);
      for (const y of [h1 * 0.5, h1 + 0.2, h1 + h2 * 0.6]) solid(new THREE.BoxGeometry(w + 0.3, 0.12, 0.9), scaf, 0, y, d / 2 + 0.75);
      // to'siq (old tomonda kirish ochiq)
      const fence = std(0xe9dfd0);
      const fw = w + 3.4, fd = d + 4.4;
      for (const [x, z, lw, ld] of [[0, -fd / 2, fw, 0.15], [-fw / 2, 0, 0.15, fd], [fw / 2, 0, 0.15, fd], [-fw / 3.2, fd / 2, fw * 0.36, 0.15], [fw / 3.2, fd / 2, fw * 0.36, 0.15]] as number[][])
        solid(new THREE.BoxGeometry(lw, 1.5, ld).translate(0, 0.75, 0), fence, x, 0, z);
      // g'isht va material uyumlari
      solid(new THREE.BoxGeometry(2.2, 0.9, 1.4).translate(0, 0.45, 0), std(0xd9b38c), w / 2 + 1.2, 0, -d * 0.2);
      solid(new THREE.CylinderGeometry(0.35, 0.35, 3, 10).rotateZ(Math.PI / 2).translate(0, 0.35, 0), std(0xbfb2a0), -w / 2 - 1.2, 0, -d * 0.1);
      // minorali kran: ustun, aylanuvchi strela (alohida — harakatlanadi)
      const craneC = std(0xf2c14e, { roughness: 0.55 });
      const mh = h1 + h2 + 9 * S;
      const cx = -w * 0.38, cz = -d * 0.15;
      solid(new THREE.BoxGeometry(0.9, mh, 0.9).translate(0, mh / 2, 0), craneC, cx, 0, cz);
      for (let y = 1.2; y < mh; y += 1.6) solid(new THREE.BoxGeometry(1.0, 0.08, 1.0), std(0xd9a93a), cx, y, cz);
      const jib = new THREE.Group();
      jib.position.set(cx, mh, cz);
      const jm = new THREE.Mesh(new THREE.BoxGeometry(14 * S, 0.6, 0.6).translate(4.5 * S, 0.3, 0), craneC);
      const cw = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.2).translate(-2.4 * S, 0.1, 0), std(0xbfb2a0));
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1).translate(0.6, -0.5, 0.9), std(0xfffaf0));
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6, 4).translate(9 * S, -2.7, 0), std(0x6b5b4a));
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9).translate(9 * S, -6, 0), std(0xd9b38c));
      for (const m of [jm, cw, cab, cable, hook]) {
        m.castShadow = true;
        jib.add(m);
      }
      jib.userData.keep = true;
      jib.userData.crane = true;
      g.add(jib);
      this.cranes.push(jib);
      top = h1 + h2 + 2.5; // belgi va kamera binoning o'ziga qaraydi (kran uchi emas)
      frontZ = fd / 2 - 0.2;
      signW = fw * 0.3;
      signZ = fd / 2 + 0.05;
      signY = 1.55;
    }

    // eshik: rom, eshik, zinapoya
    const doorH = Math.min(2.7, 2.1 * S + 0.2), doorW = 1.7 * S;
    if (arch !== "construction") {
      solid(new THREE.BoxGeometry(doorW + 0.45, doorH + 0.3, 0.2), trim, 0, (doorH + 0.3) / 2, frontZ + 0.02);
      solid(new THREE.BoxGeometry(doorW, doorH, 0.25), doorMat, 0, doorH / 2, frontZ + 0.06).userData.keep = true;
      solid(new THREE.BoxGeometry(doorW + 1.6, 0.25, 1.0), plinthMat, 0, 0.125, frontZ + 0.65);
      solid(new THREE.BoxGeometry(doorW + 1.0, 0.25, 0.7), plinthMat, 0, 0.37, frontZ + 0.45);
    }

    // lavha: binoning old tomoni enidan oshmaydi, yaqinlashtirsa tiniq o'qiladi
    {
      const sw = Math.min(signW, 8.5);
      const sh = Math.min(sw / 4, 1.5 * S);
      const realW = sh * 4;
      const y = signY != null ? signY + sh / 2 : Math.max(doorH + 0.45 + sh / 2, Math.min(frontH - sh / 2 - 0.3, doorH + 0.55 + sh / 2));
      const z = (signZ ?? frontZ) + 0.13;
      const tex = signTexture(SIGN[b.slug] ?? b.title, b.emoji, b.color, this.aniso);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(realW, sh), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: col(0xffffff), emissiveMap: tex, emissiveIntensity: 0.18 }));
      plate.position.set(0, y, z);
      plate.userData.keep = true;
      g.add(plate);
      const back = solid(new THREE.BoxGeometry(realW + 0.16, sh + 0.16, 0.1), arch === "construction" ? std(0xf2c14e) : trim, 0, y, z - 0.07);
      back.castShadow = false;
    }

    // bir xil materialli bo'laklarni bitta geometriyaga birlashtiramiz (draw call kam)
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    for (const ch of [...g.children]) {
      const m = ch as THREE.Mesh;
      if (!m.isMesh || m.userData.keep || Array.isArray(m.material)) continue;
      if (!m.visible) {
        g.remove(m);
        m.geometry.dispose();
        continue;
      }
      m.updateMatrix();
      let geo = m.geometry.clone().applyMatrix4(m.matrix);
      if (geo.index) geo = geo.toNonIndexed();
      for (const k of Object.keys(geo.attributes)) if (!["position", "normal", "uv"].includes(k)) geo.deleteAttribute(k);
      const list = byMat.get(m.material as THREE.Material) ?? [];
      list.push(geo);
      byMat.set(m.material as THREE.Material, list);
      g.remove(m);
      m.geometry.dispose();
    }
    byMat.forEach((geos, mat) => {
      const merged = mergeGeometries(geos, false);
      geos.forEach((x) => x.dispose());
      if (!merged) return;
      const mm = new THREE.Mesh(merged, mat);
      mm.castShadow = mm.receiveShadow = true;
      g.add(mm);
    });

    // yerdagi haqiqiy o'lcham (aylanadigan kran strelasi hisobga olinmaydi)
    const bb = new THREE.Box3();
    for (const ch of g.children) if (!ch.userData.crane) bb.expandByObject(ch);
    const foot: Foot = { x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z };

    // yerga tegib turgan yumshoq soya (bino "qog'ozda turgandek" ko'rinadi)
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, d * 1.5), new THREE.MeshBasicMaterial({ map: blobTexture(0.22), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.07;
    g.add(blob);

    // joylashtirish: old tomon (+Z) maydonchaga qaraydi
    const place = (pos: THREE.Vector3, plaza: THREE.Vector3, plazaIdx: number, access: THREE.Vector3[], k: number): BMeta => {
      const dir = V(plaza.x - pos.x, 0, plaza.z - pos.z).normalize();
      g.rotation.y = Math.atan2(dir.x, dir.z);
      g.position.copy(pos);
      g.scale.setScalar(k);
      this.world.add(g);

      const door = pos.clone().addScaledVector(dir, frontZ * k);
      const inside = pos.clone().addScaledVector(dir, frontZ * k - 1.6);
      const front = pos.clone().addScaledVector(dir, frontZ * k + 2.4);
      const edge = plaza.clone().addScaledVector(dir, -8.6);
      // maydonchadan eshikkacha yo'lak (bordyuri bilan)
      this.world.add(ribbon([edge, front.clone().addScaledVector(dir, -1.4)], 3.9, 0.035, std(C.curb)));
      this.world.add(ribbon([edge, front.clone().addScaledVector(dir, -1.4)], 3.2, 0.05, std(C.road)));

      const meta: BMeta = { b, group: g, pos, normal: dir, door, inside, front, edge, top: top * k, plaza: plazaIdx, access, doorMat, radius: (Math.max(foot.x1 - foot.x0, foot.z1 - foot.z0) / 2) * k + 0.6 };
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) this.byMesh.set(o, meta);
      });
      this.metas.push(meta);
      return meta;
    };
    return { foot, place }; 
  }

  /* ---------------- odamchalar ---------------- */
  private makeWalkers() {
    const per = this.o.mobile ? 1 : 2;
    const R = rng(77);
    const skins = [0xf1c27d, 0xe0ac69, 0xc68642, 0xffdbac, 0x8d5524];
    const hairs = [0x2b2118, 0x3b2a1a, 0x111111, 0x6b4423, 0xb08d57];
    const legGeo = new THREE.CapsuleGeometry(0.11, 0.6, 3, 8).translate(0, -0.4, 0);
    const shoeGeo = new THREE.BoxGeometry(0.22, 0.12, 0.34).translate(0, -0.8, 0.06);
    const armGeo = new THREE.CapsuleGeometry(0.085, 0.5, 3, 8).translate(0, -0.32, 0);
    const torsoGeo = new THREE.CapsuleGeometry(0.33, 0.55, 4, 12);
    const headGeo = new THREE.SphereGeometry(0.3, 18, 14);
    const hairGeo = new THREE.SphereGeometry(0.32, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2.1);
    const shadowMat = new THREE.MeshBasicMaterial({ map: blobTexture(0.38), transparent: true, depthWrite: false });
    const shadowGeo = new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2);
    const slugs = new Set(this.metas.map((m) => m.b.slug));

    ROLES.forEach((role) => {
      for (let k = 0; k < per; k++) {
        const g = new THREE.Group();
        const mats: THREE.MeshStandardMaterial[] = [];
        const M = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
          const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
          mats.push(m);
          return m;
        };
        const body = new THREE.Group();
        body.position.y = 0.95;
        g.add(body);
        const shirt = M(role.color);
        const torso = new THREE.Mesh(torsoGeo, shirt);
        torso.position.y = 0.42;
        const head = new THREE.Group();
        head.position.y = 1.2;
        const face = new THREE.Mesh(headGeo, M(skins[Math.floor(R() * skins.length)]));
        const hair = new THREE.Mesh(hairGeo, M(hairs[Math.floor(R() * hairs.length)]));
        hair.position.y = 0.04;
        hair.rotation.x = -0.28;
        head.add(face, hair);
        body.add(torso, head);
        const pants = M(0x475569);
        const shoe = M(0x3f3a35);
        const legs: THREE.Object3D[] = [];
        for (const s of [-1, 1]) {
          const hip = new THREE.Group();
          hip.position.set(0.15 * s, 0.86, 0);
          hip.add(new THREE.Mesh(legGeo, pants), new THREE.Mesh(shoeGeo, shoe));
          g.add(hip);
          legs.push(hip);
        }
        const arms: THREE.Object3D[] = [];
        for (const s of [-1, 1]) {
          const sh = new THREE.Group();
          sh.position.set(0.42 * s, 0.7, 0);
          sh.rotation.z = s * 0.08;
          sh.add(new THREE.Mesh(armGeo, shirt));
          body.add(sh);
          arms.push(sh);
        }
        const tool = role.tool;
        if (tool === "bag") {
          const bag = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.26), M(0x92400e));
          bag.position.set(0, 0.48, -0.38);
          body.add(bag);
        } else if (tool === "laptop" || tool === "chart") {
          // daftar/noutbukni qo'ltiqda ko'tarib yuradi
          const lap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.66), M(tool === "chart" ? 0xf8fafc : 0x374151));
          lap.position.set(0.5, 0.28, 0.04);
          body.add(lap);
        } else if (tool === "shield") {
          const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12).rotateX(Math.PI / 2), M(0xfacc15, { metalness: 0.5, roughness: 0.3 }));
          badge.position.set(0.15, 0.62, 0.32);
          body.add(badge);
        } else if (tool === "headset") {
          const hs = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 6, 18, Math.PI), M(0x111827));
          hs.rotation.y = Math.PI / 2;
          head.add(hs);
        } else if (tool === "cap") {
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.16, 16), M(0xfacc15));
          cap.position.y = 0.22;
          const brim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.32), M(0xfacc15));
          brim.position.set(0, 0.16, 0.32);
          head.add(cap, brim);
        }
        g.scale.setScalar(1.25);
        const hits: THREE.Mesh[] = [];
        g.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = !this.o.mobile;
            hits.push(m);
          }
        });
        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        this.world.add(g, shadow);
        const targets = role.targets.filter((s) => slugs.has(s));
        const w: Walker = {
          role,
          g,
          body,
          legs: legs as [THREE.Object3D, THREE.Object3D],
          arms: arms as [THREE.Object3D, THREE.Object3D],
          head,
          mats,
          hits,
          shadow,
          path: [],
          pauseAt: -1,
          seg: 0,
          segT: 0,
          v: 0,
          vmax: 2.6 + R() * 1.1,
          lane: 0,
          laneGoal: (R() * 2 - 1) * 1.8,
          state: "walk",
          timer: 0,
          at: "gate",
          to: targets[Math.floor(R() * targets.length)] ?? this.metas[0]?.b.slug ?? "gate",
          phase: R() * 6,
          look: 0,
        };
        hits.forEach((m) => (m.userData.walker = w));
        this.walkerHits.push(...hits);
        // boshlang'ich holat: yo'lning turli joylarida
        w.at = R() < 0.4 ? "gate" : (targets[Math.floor(R() * targets.length)] ?? "gate");
        this.setRoute(w, w.at, w.to);
        const total = w.path.length - 1;
        w.seg = Math.floor(R() * Math.max(1, total * 0.8));
        w.segT = R();
        w.lane = w.laneGoal;
        w.v = w.vmax;
        this.walkers.push(w);
      }
    });
  }

  private metaOf(slug: string) {
    return this.metas.find((m) => m.b.slug === slug) ?? null;
  }

  /** Yo'l: ichkari → eshik → maydoncha → (yon ko'cha) → asosiy yo'l → … → eshik → ichkari */
  private setRoute(w: Walker, from: string, to: string) {
    const a = from === "gate" ? null : this.metaOf(from);
    const b = to === "gate" ? null : this.metaOf(to);
    const pts: THREE.Vector3[] = [];
    if (a) {
      pts.push(a.inside.clone(), a.door.clone(), a.front.clone(), a.edge.clone());
      for (let i = a.access.length - 1; i >= 0; i--) pts.push(a.access[i].clone());
    }
    const ia = a ? a.plaza : 0, ib = b ? b.plaza : 0;
    const step = ia <= ib ? 3 : -3;
    for (let i = ia; step > 0 ? i <= ib : i >= ib; i += step) pts.push(this.main[i].clone());
    pts.push(this.main[ib].clone());
    // maydonchada biroz to'xtab, atrofga qaraydi (har doim emas)
    const pauseAt = Math.random() < 0.45 ? pts.length - 1 : -1;
    if (b) {
      for (const q of b.access) pts.push(q.clone());
      pts.push(b.edge.clone(), b.front.clone(), b.door.clone(), b.inside.clone());
    }
    w.path = pts.filter((p, i) => i === 0 || p.distanceToSquared(pts[i - 1]) > 0.01);
    w.pauseAt = Math.min(pauseAt, w.path.length - 2);
    w.seg = 0;
    w.segT = 0;
  }

  private nextTarget(w: Walker) {
    const slugs = w.role.targets.filter((s) => this.metaOf(s) && s !== w.at);
    if (Math.random() < 0.12 || !slugs.length) return w.at === "gate" ? (slugs[0] ?? this.metas[0].b.slug) : "gate";
    return slugs[Math.floor(Math.random() * slugs.length)];
  }

  private stepWalkers(dt: number) {
    for (const w of this.walkers) {
      if (w.state === "inside") {
        w.timer -= dt;
        if (w.timer <= 0) {
          w.to = this.nextTarget(w);
          this.setRoute(w, w.at, w.to);
          w.state = "walk";
          w.v = 0;
          w.g.visible = w.shadow.visible = true;
        }
        continue;
      }
      if (w.state === "pause") {
        w.timer -= dt;
        // to'xtab, boshini u yoq-bu yoqqa buradi; qo'l-oyoq asta joyiga qaytadi
        w.look += dt;
        w.head.rotation.y = Math.sin(w.look * 1.6) * 0.6;
        for (const l of [...w.legs, ...w.arms]) l.rotation.x *= 1 - Math.min(1, dt * 8);
        w.body.position.y = 0.95 + Math.sin(w.look * 2) * 0.01;
        if (w.timer <= 0) {
          w.state = "walk";
          w.pauseAt = -1;
          w.head.rotation.y = 0;
        }
        continue;
      }
      const p = w.path;
      if (w.seg >= p.length - 1) {
        // binoga kirdi (devor orqasida qoldi) yoki darvozadan chiqdi
        w.at = w.to;
        w.state = "inside";
        w.timer = w.to === "gate" ? 1 + Math.random() * 3 : 3 + Math.random() * 7;
        w.g.visible = w.shadow.visible = false;
        continue;
      }
      // tezlik: asta tezlashadi, manzilga yaqinlashganda sekinlashadi
      const left = (p.length - 1 - w.seg - w.segT) * 1;
      const slowNear = w.pauseAt > w.seg ? Math.min(1, (w.pauseAt - w.seg - w.segT) / 1.5 + 0.35) : 1;
      const target = w.vmax * Math.min(1, slowNear, left / 2 + 0.5);
      w.v += (target - w.v) * Math.min(1, dt * 2.5);
      const a = p[w.seg], b = p[w.seg + 1];
      const len = Math.max(0.001, a.distanceTo(b));
      w.segT += (dt * w.v) / len;
      while (w.segT >= 1 && w.seg < p.length - 1) {
        w.segT -= 1;
        w.seg++;
        if (w.seg === w.pauseAt) {
          w.state = "pause";
          w.timer = 1.2 + Math.random() * 2.2;
          w.look = 0;
          w.segT = 0;
          break;
        }
        // vaqti-vaqti bilan yo'lning boshqa chetiga o'tadi
        if (Math.random() < 0.02) w.laneGoal = (Math.random() * 2 - 1) * 1.8;
      }
      if (w.seg >= p.length - 1 || w.state === "pause") continue;
      const A = p[w.seg], B = p[w.seg + 1];
      const dx = B.x - A.x, dz = B.z - A.z;
      const dl = Math.hypot(dx, dz) || 1;
      w.lane += (w.laneGoal - w.lane) * Math.min(1, dt * 0.8);
      // bino va maydoncha yonida yo'lak markaziga yaqinlashadi
      const nearEnd = Math.min(1, (p.length - 1 - w.seg - w.segT) / 4, (w.seg + w.segT) / 4);
      const lane = w.lane * nearEnd;
      w.g.position.set(A.x + dx * w.segT + (-dz / dl) * lane, 0, A.z + dz * w.segT + (dx / dl) * lane);
      const yaw = Math.atan2(dx, dz);
      let dy = yaw - w.g.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      w.g.rotation.y += dy * Math.min(1, dt * 6);
      // qadam: chastotasi tezlikka bog'liq; oyoq, qarama-qarshi qo'l, tana tebranishi
      const k = w.v / w.vmax;
      w.phase += dt * w.v * 2.3;
      const sw = Math.sin(w.phase) * 0.55 * k;
      w.legs[0].rotation.x = sw;
      w.legs[1].rotation.x = -sw;
      w.arms[0].rotation.x = -sw * 0.8;
      w.arms[1].rotation.x = sw * 0.8;
      w.body.position.y = 0.95 + Math.abs(Math.cos(w.phase)) * 0.05 * k;
      w.body.rotation.x = 0.06 * k;
      w.body.rotation.z = Math.sin(w.phase) * 0.03 * k;
      w.shadow.position.set(w.g.position.x, 0.08, w.g.position.z);
    }
  }

  /* ---------------- belgilar: tavsiya etilgan bino, rol ajratish ---------------- */
  setMarks(here: string | null) {
    this.here = here;
    this.applyMarks();
  }
  private applyMarks() {
    if (this.beacon) {
      this.world.remove(this.beacon);
      this.beacon.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }
      });
      this.beacon = null;
    }
    const m = this.here ? this.metaOf(this.here) : null;
    if (!m) return;
    const g = new THREE.Group();
    const c = new THREE.Color(m.b.color);
    const ring = new THREE.Mesh(new THREE.RingGeometry(m.radius + 0.6, m.radius + 1.4, 64), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.1;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.9, 34, 16, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = m.top + 2 + 17;
    g.add(ring, beam);
    g.position.copy(m.pos);
    g.userData.ring = ring;
    g.userData.beam = beam;
    this.world.add(g);
    this.beacon = g;
  }

  highlightRole(id: string | null) {
    for (const w of this.walkers) {
      const on = !id || w.role.id === id;
      w.mats.forEach((m) => {
        m.transparent = !on;
        m.opacity = on ? 1 : 0.18;
        m.needsUpdate = true;
      });
      w.g.scale.setScalar(on && id ? 1.6 : 1.25);
    }
  }

  /* ---------------- kamera ---------------- */
  /** Kamerani silliq uchirish: masofa uzoq bo'lsa — avval uzoqlashib yuqoriga ko'tariladi, so'ng yaqinlashadi */
  private flyTo(to: CamState, slow = false): Promise<void> {
    this.tween?.done();
    const a = { ...this.cam };
    const b = { ...to, theta: a.theta + Math.atan2(Math.sin(to.theta - a.theta), Math.cos(to.theta - a.theta)) };
    const dist = Math.hypot(b.tx - a.tx, b.tz - a.tz);
    this.auto = false;
    Object.assign(this.goal, b);
    if (this.o.reduced) {
      Object.assign(this.cam, b);
      return Promise.resolve();
    }
    const dur = slow ? THREE.MathUtils.clamp(2.2 + dist / 38, 2.6, 4.6) : THREE.MathUtils.clamp(1.1 + dist / 70, 1.2, 2.4);
    const lift = THREE.MathUtils.clamp(dist * (slow ? 0.95 : 0.55), slow ? 18 : 6, slow ? 95 : 55);
    return new Promise((res) => {
      this.tween = { t: 0, dur, a, b, lift, raise: slow ? 0.16 : 0.08, done: () => {
        this.tween = null;
        res();
      } };
    });
  }
  private targetOf(m: BMeta): CamState {
    return { tx: m.pos.x, tz: m.pos.z, ty: m.top * 0.8 + 3, radius: 58 + m.top * 1.3, phi: 1.0, theta: Math.atan2(m.normal.x, m.normal.z) };
  }
  focus(slug: string) {
    const m = this.metaOf(slug);
    if (!m) return Promise.resolve();
    this.orbitSlow = false;
    return this.flyTo(this.targetOf(m));
  }
  /** Sayohat rejimi: sekinroq va kengroq yoy bilan uchadi */
  tourTo(slug: string) {
    const m = this.metaOf(slug);
    if (!m) return Promise.resolve();
    this.orbitSlow = false;
    return this.flyTo(this.targetOf(m), true);
  }
  /** Bino oldida turganda kamera uni asta aylanib ko'rsatadi */
  setOrbit(on: boolean) {
    this.orbitSlow = on;
  }
  /** Telefon: ekran pastini yopgan karta balandligi — tanlangan bino uning orqasida qolmaydi */
  setSheet(px: number) {
    this.sheet = px;
  }
  focusStage(si: number) {
    const p = this.plazaPos[si];
    if (!p) return;
    this.orbitSlow = false;
    void this.flyTo({ tx: p.x, tz: p.z, ty: 0, radius: 92, phi: 0.9, theta: this.goal.theta });
  }
  reset() {
    this.orbitSlow = false;
    void this.flyTo({ ...this.home }).then(() => (this.auto = !this.o.reduced));
  }
  zoom(k: number) {
    this.tween?.done();
    this.goal.radius = THREE.MathUtils.clamp(this.goal.radius * k, 12, 260);
    this.auto = false;
    this.idleAt = performance.now();
  }
  private nearAngle(a: number) {
    const c = this.goal.theta;
    let d = a - c;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return c + d;
  }

  /** Binoga "kirish": kamera eshik oldiga uchib boradi va ichkariga kiradi */
  enter(slug: string): Promise<void> {
    const m = this.metaOf(slug);
    if (!m) return Promise.resolve();
    this.tween?.done();
    this.orbitSlow = false;
    m.doorMat.emissiveIntensity = 1.2;
    if (this.o.reduced) return Promise.resolve();
    const look = V();
    this.camera.getWorldDirection(look);
    const fromLook = this.camera.position.clone().addScaledVector(look, 30);
    const n = m.normal;
    const p1 = m.door.clone().addScaledVector(n, 9).add(V(0, 3.4, 0));
    const l1 = m.door.clone().add(V(0, 1.6, 0));
    const p2 = m.door.clone().addScaledVector(n, -1.2).add(V(0, 1.3, 0));
    const l2 = m.door.clone().addScaledVector(n, -8).add(V(0, 1.3, 0));
    return new Promise((res) => {
      this.fly = { t: 0, dur: 1.7, from: this.camera.position.clone(), fromLook, p1, l1, p2, l2, done: res };
    });
  }

  /* ---------------- kiritish ---------------- */
  private bindInput() {
    const cv = this.canvas;
    const pick = (e: PointerEvent | MouseEvent) => {
      const r = cv.getBoundingClientRect();
      this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(this.ndc, this.camera);
    };
    const pickBuilding = () => {
      const hits = this.ray.intersectObjects(this.metas.map((m) => m.group), true);
      for (const h of hits) {
        const m = this.byMesh.get(h.object);
        if (m) return m;
      }
      return null;
    };
    const pickWalker = () => {
      const hits = this.ray.intersectObjects(this.walkerHits, false);
      for (const h of hits) if (h.object.visible && (h.object.userData.walker as Walker).g.visible) return h.object.userData.walker as Walker;
      return null;
    };
    const down = (e: PointerEvent) => {
      if (this.fly) return;
      if (this.tween) {
        Object.assign(this.goal, this.cam);
        this.tween.done();
      }
      this.orbitSlow = false;
      cv.setPointerCapture(e.pointerId);
      this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.moved = 0;
      this.auto = false;
      this.o.onInteract();
    };
    // Kursor ostidagi binoni aniqlash (raycast) kadrda ko'pi bilan bir marta — sichqoncha
    // sekundiga 100+ marta harakat xabarini yuborsa ham protsessor ortiqcha yuklanmaydi.
    let hoverEv: PointerEvent | null = null;
    let hoverRaf = 0;
    const hoverNow = () => {
      hoverRaf = 0;
      const e = hoverEv;
      hoverEv = null;
      if (!e || this.ptrs.size) return;
      pick(e);
      const m = pickBuilding();
      const w = m ? null : pickWalker();
      if (m !== this.hover) {
        this.hover = m;
        this.o.onHover(m?.b.slug ?? null);
      }
      this.hoverWalker = w;
      cv.style.cursor = m || w ? "pointer" : "grab";
    };
    this.cancelHover = () => cancelAnimationFrame(hoverRaf);
    const move = (e: PointerEvent) => {
      const p = this.ptrs.get(e.pointerId);
      if (!p) {
        if (e.pointerType !== "mouse") return;
        hoverEv = e;
        if (!hoverRaf) hoverRaf = requestAnimationFrame(hoverNow);
        return;
      }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      this.moved += Math.abs(dx) + Math.abs(dy);
      if (this.ptrs.size === 1) {
        if (e.shiftKey || e.buttons === 2 || e.buttons === 4) this.pan(dx, dy);
        else {
          this.goal.theta -= dx * 0.006;
          if (e.pointerType === "mouse") this.goal.phi = THREE.MathUtils.clamp(this.goal.phi - dy * 0.004, 0.42, 1.3);
        }
      } else if (this.ptrs.size === 2) {
        const pts = [...this.ptrs.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.pinch) this.goal.radius = THREE.MathUtils.clamp(this.goal.radius * (this.pinch / d), 12, 260);
        this.pinch = d;
        this.pan(dx / 2, dy / 2);
      }
      this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      const had = this.ptrs.delete(e.pointerId);
      this.pinch = 0;
      this.idleAt = performance.now();
      if (had && this.moved < 6 && !this.fly) {
        pick(e);
        const m = pickBuilding();
        if (m) {
          this.o.onPick(m.b.slug);
          return;
        }
        const w = pickWalker();
        if (w) {
          this.hoverWalker = w;
          return;
        }
        this.o.onPick(null);
      }
    };
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return; // oddiy g'ildirak — sahifani aylantiradi
      e.preventDefault();
      this.zoom(1 + Math.sign(e.deltaY) * 0.1);
    };
    const leave = () => {
      hoverEv = null;
      if (this.hover) this.o.onHover(null);
      this.hover = null;
      this.hoverWalker = null;
    };
    const ctx = (e: Event) => e.preventDefault();
    // ikki marta bosish: bino ustida — unga yaqinlashib lavhani o'qish; bo'sh joyda — boshlang'ich ko'rinish
    const dbl = (e: MouseEvent) => {
      pick(e);
      const m = pickBuilding();
      if (!m) return this.reset();
      // karta lavhani to'sib qo'ymasin: yaqindan o'qishda kartani yopamiz
      this.o.onPick(null);
      void this.flyTo({ tx: m.door.x, tz: m.door.z, ty: 3, radius: 20, phi: 1.18, theta: Math.atan2(m.normal.x, m.normal.z) });
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("wheel", wheel, { passive: false });
    cv.addEventListener("contextmenu", ctx);
    cv.addEventListener("dblclick", dbl);
    this.unbind = () => {
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("pointerleave", leave);
      cv.removeEventListener("wheel", wheel);
      cv.removeEventListener("contextmenu", ctx);
      cv.removeEventListener("dblclick", dbl);
    };
  }

  private pan(dx: number, dy: number) {
    const k = this.goal.radius * 0.0016;
    const th = this.cam.theta;
    const rx = Math.cos(th), rz = -Math.sin(th);
    const fx = -Math.sin(th), fz = -Math.cos(th);
    this.goal.tx = THREE.MathUtils.clamp(this.goal.tx - (dx * rx - dy * fx) * k, -BOARD + 10, BOARD - 10);
    this.goal.tz = THREE.MathUtils.clamp(this.goal.tz - (dx * rz - dy * fz) * k, -BOARD + 10, BOARD - 10);
  }

  /** Sifat darajasini qo'llash: piksel zichligi, soya xaritasi o'lchami va turi */
  private applyQuality() {
    const Q = QUALITY[this.q];
    this.renderer.setPixelRatio(Math.min(Q.dpr, window.devicePixelRatio || 1));
    const type = Q.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    if (this.renderer.shadowMap.type !== type) this.renderer.shadowMap.type = type;
    const sh = this.sun.shadow;
    if (sh.mapSize.x !== Q.map) {
      sh.mapSize.set(Q.map, Q.map);
      sh.map?.dispose();
      (sh as { map: THREE.WebGLRenderTarget | null }).map = null;
    }
    this.renderer.shadowMap.needsUpdate = true;
    this.qAcc = this.qN = 0;
    this.qFrom = performance.now() + 2500;
  }

  /** Kadrlar sekin bo'lsa sifatni bir pog'ona pasaytiradi (faqat pastga — sakrab turmasin) */
  private measure(ms: number, now: number) {
    if (now < this.qFrom || ms > 250 || this.q >= QUALITY.length - 1) return;
    this.qAcc += ms;
    this.qN++;
    if (this.qAcc < 2500) return;
    const avg = this.qAcc / this.qN;
    this.qAcc = this.qN = 0;
    if (avg > 26) {
      this.q++;
      this.applyQuality();
    }
  }

  private applySheet() {
    if (this.sheetNow > 0.5) this.camera.setViewOffset(this.vw, this.vh, 0, this.sheetNow / 2, this.vw, this.vh);
    else if (this.camera.view) this.camera.clearViewOffset();
  }

  private resize() {
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight;
    if (!w || !h) return;
    this.vw = w;
    this.vh = h;
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.needsUpdate = true;
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.camera.aspect = w / h;
    this.fit = THREE.MathUtils.clamp(1.2 / this.camera.aspect, 1, 1.55);
    // tik ekran (planshet/telefon): kamera teparoqdan qaraydi — osmon o'rniga shahar ko'rinadi
    const portrait = this.camera.aspect < 0.95;
    if (portrait !== this.portrait) {
      this.portrait = portrait;
      this.home.phi = portrait ? 0.74 : this.o.mobile ? 0.8 : 1.0;
      if (this.auto) {
        this.goal.phi = this.home.phi;
        if (!this.started) this.cam.phi = this.home.phi;
      }
    }
    this.started = true;
    this.applySheet();
    this.camera.updateProjectionMatrix();
  }

  /* ---------------- kadr ---------------- */
  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visible || document.hidden) {
      this.clock.getDelta();
      return;
    }
    const raw = this.clock.getDelta();
    const now = performance.now();
    const Q = QUALITY[this.q];
    // eng past darajada 30 kadr/s: har ikkinchi rAF'da chizamiz (vaqt baribir to'planadi)
    if (Q.half && (this.qSkip = (this.qSkip + 1) % 2) === 1) {
      this.qHeld += raw;
      return;
    }
    const full = raw + this.qHeld;
    this.qHeld = 0;
    this.measure(full * 1000 / (Q.half ? 2 : 1), now);
    const dt = Math.min(0.05, full);
    const t = this.clock.elapsedTime;

    if (!this.o.reduced) this.stepWalkers(dt);
    for (const f of this.spinners) f.rotation.y += dt * 0.6;
    // kran strelasi asta u yoqdan-bu yoqqa buriladi
    this.cranes.forEach((c, i) => (c.rotation.y = Math.sin(t * 0.18 + i * 2) * 1.3));
    if (this.beacon) {
      const ring = this.beacon.userData.ring as THREE.Mesh;
      const s = 1 + 0.06 * Math.sin(t * 3);
      ring.scale.set(s, s, 1);
      (this.beacon.userData.beam as THREE.Mesh).visible = this.cam.radius > 95;
    }
    if (this.hover) this.hover.group.position.y += (0.3 - this.hover.group.position.y) * Math.min(1, dt * 10);
    for (const m of this.metas) if (m !== this.hover && m.group.position.y > 0) m.group.position.y += (0 - m.group.position.y) * Math.min(1, dt * 10);

    if (this.sheetNow !== this.sheet) {
      this.sheetNow += (this.sheet - this.sheetNow) * Math.min(1, dt * 5);
      if (Math.abs(this.sheet - this.sheetNow) < 0.5) this.sheetNow = this.sheet;
      this.applySheet();
    }
    if (this.fly) {
      const f = this.fly;
      f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const a = Math.min(1, e / 0.62), b = Math.max(0, (e - 0.62) / 0.38);
      const pos = f.from.clone().lerp(f.p1, a).lerp(f.p2, b);
      const look = f.fromLook.clone().lerp(f.l1, a).lerp(f.l2, b);
      this.camera.position.copy(pos);
      this.camera.lookAt(look);
      this.camera.fov = 38 + 22 * b;
      this.camera.updateProjectionMatrix();
      if (k >= 1) {
        const done = f.done;
        this.fly = null;
        done();
      }
    } else {
      const c = this.cam, g = this.goal;
      if (this.tween) {
        const tw = this.tween;
        tw.t += dt;
        const k = Math.min(1, tw.t / tw.dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; // easeInOutCubic
        const arc = Math.sin(Math.PI * e); // o'rtada eng baland/uzoq
        const L = (x: number, y: number) => x + (y - x) * e;
        c.tx = L(tw.a.tx, tw.b.tx);
        c.tz = L(tw.a.tz, tw.b.tz);
        c.ty = L(tw.a.ty, tw.b.ty);
        c.theta = L(tw.a.theta, tw.b.theta);
        c.radius = L(tw.a.radius, tw.b.radius) + tw.lift * arc;
        c.phi = L(tw.a.phi, tw.b.phi) - tw.raise * arc;
        if (k >= 1) {
          Object.assign(g, tw.b);
          tw.done();
        }
      }
      if (!this.auto && !this.ptrs.size && this.idleAt && now - this.idleAt > 9000 && !this.o.reduced && !this.orbitSlow) this.auto = true;
      if (!this.tween) {
        if (this.auto) g.theta += dt * 0.035;
        if (this.orbitSlow) g.theta += dt * 0.07;
      }
      const s = this.tween ? 0 : Math.min(1, dt * 4);
      c.theta += (g.theta - c.theta) * s;
      c.phi += (g.phi - c.phi) * s;
      c.radius += (g.radius - c.radius) * s;
      c.tx += (g.tx - c.tx) * s;
      c.ty += (g.ty - c.ty) * s;
      c.tz += (g.tz - c.tz) * s;
      const r = c.radius * this.fit;
      this.camera.position.set(c.tx + r * Math.sin(c.phi) * Math.sin(c.theta), c.ty + r * Math.cos(c.phi), c.tz + r * Math.sin(c.phi) * Math.cos(c.theta));
      this.lookNow.set(c.tx, c.ty, c.tz);
      this.camera.lookAt(this.lookNow);
      if (this.camera.fov !== 38) {
        this.camera.fov = 38;
        this.camera.updateProjectionMatrix();
      }
    }
    if (++this.shadowTick >= Q.shadowEvery) {
      this.shadowTick = 0;
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
    this.emitFrame();
  };

  private emitFrame() {
    const w = this.vw, h = this.vh;
    const P = this.tmp;
    const proj = (x: number, y: number, z: number) => {
      P.set(x, y, z).project(this.camera);
      return { x: ((P.x + 1) / 2) * w, y: ((1 - P.y) / 2) * h, z: P.z, on: P.z < 1 && P.x > -1.15 && P.x < 1.15 && P.y > -1.2 && P.y < 1.2 };
    };
    const pins: Pin[] = this.metas.map((m) => {
      const q = proj(m.pos.x, m.top + 2.4, m.pos.z);
      return { slug: m.b.slug, x: q.x, y: q.y, z: q.z, on: q.on && !this.fly };
    });
    this.o.onFrame(pins);
    const hw = this.hoverWalker;
    if (hw && hw.g.visible) {
      const q = proj(hw.g.position.x, 3.6, hw.g.position.z);
      const to = hw.to === "gate" ? "Darvoza" : (this.metaOf(hw.to)?.b.title ?? "");
      this.o.onWalker({ x: q.x, y: q.y, name: hw.role.name, color: hw.role.css, to });
    } else this.o.onWalker(null);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.cancelHover();
    this.unbind();
    this.ro.disconnect();
    this.io.disconnect();
    this.world.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mt) => {
        const s = mt as THREE.MeshStandardMaterial;
        s.map?.dispose();
        s.emissiveMap?.dispose();
        mt.dispose();
      });
    });
    this.renderer.dispose();
  }
}
