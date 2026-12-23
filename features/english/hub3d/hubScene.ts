// "Ingliz tili markazi" — 3D zal (three.js). Zalning yorug'ligi oldindan hisoblangan (Blender'da pishirilgan),
// shuning uchun brauzer soya va nur hisoblamaydi: telefonda ham yengil. React bu faylga aralashmaydi —
// u faqat goTo(), say…() kabi buyruqlarni beradi va onPick/onPins orqali xabar oladi.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ZoneId } from "@/lib/english/hub";
import type { Book } from "@/lib/english/library";

const V3 = THREE.Vector3;
type View = { p: [number, number, number]; t: [number, number, number]; fov: number };
/** Zal o'lchamlari: markaz (0,0), kirish +z tomonda, devor radiusi ~10. Kamera: joyi, qarash nuqtasi, burchak */
const HOME: View = { p: [0, 2.95, 12.9], t: [0, 2.0, -1.2], fov: 48 };
/** Tik ekran (telefon): ustozga yaqinroq, yon zonalar surib ko'riladi */
const HOME_TALL: View = { p: [0, 2.5, 9.0], t: [0, 2.05, 0], fov: 46 };
const DOOR: View = { p: [0, 2.1, 21.2], t: [0, 2.2, 0], fov: 52 };
const VIEWS: Record<ZoneId, View> = {
  teacher: { p: [0, 2.3, 4.1], t: [0, 1.92, 0.3], fov: 36 },
  library: { p: [-3.6, 2.0, 0.4], t: [-8.7, 1.65, -1.3], fov: 58 },
  speaking: { p: [-3.1, 2.0, -1.2], t: [-4.8, 1.75, -5.4], fov: 55 },
  listening: { p: [2.6, 2.1, -1.4], t: [6.2, 1.75, -4.3], fov: 55 },
  writing: { p: [4.2, 2.0, 0.2], t: [8.0, 1.8, -0.6], fov: 55 },
  reading: { p: [3.3, 2.1, 1.7], t: [7.2, 1.45, 3.4], fov: 58 },
  course: { p: [-2.9, 2.4, 8.2], t: [-6.2, 1.3, 5.1], fov: 52 },
  plan: { p: [2.3, 2.3, 9.4], t: [4.9, 1.25, 6.1], fov: 50 },
};
/** Bosiladigan joylar (ko'rinmas quti) va belgi o'rni */
const SPOTS: Record<ZoneId, { c: [number, number, number]; s: [number, number, number]; pin: [number, number, number] }> = {
  teacher: { c: [0, 1.5, 0.3], s: [1.6, 2.7, 1.6], pin: [0, 0.1, 1.9] },
  library: { c: [-8.3, 1.8, -0.6], s: [2.2, 3.6, 7.6], pin: [-7.4, 2.9, -0.4] },
  speaking: { c: [-4.6, 1.5, -5.4], s: [3.2, 3.0, 2.2], pin: [-4.6, 2.5, -4.6] },
  listening: { c: [6.1, 1.5, -4.3], s: [3.2, 3.0, 2.6], pin: [6.0, 2.5, -3.7] },
  writing: { c: [7.9, 1.5, -0.5], s: [2.0, 3.0, 3.2], pin: [7.4, 2.5, -0.4] },
  reading: { c: [6.6, 1.2, 3.2], s: [2.6, 2.6, 2.6], pin: [6.3, 2.2, 3.1] },
  course: { c: [-5.8, 1.1, 5.0], s: [2.6, 2.4, 2.4], pin: [-5.6, 2.1, 5.0] },
  plan: { c: [4.9, 1.0, 6.2], s: [2.2, 2.0, 1.8], pin: [4.9, 1.9, 6.1] },
};
export type PinPos = Record<ZoneId, { x: number; y: number; on: boolean }>;
export type HubEvents = {
  onProgress?: (k: number) => void;
  onReady?: () => void;
  onFail?: () => void;
  onPick?: (z: ZoneId, book?: string) => void;
  onPins?: (p: PinPos) => void;
};
type Dyn = { o: THREE.Object3D; base: THREE.Vector3; r: number; k: "plane" | "cloud"; ph: number };
export const HUB_VER = "2";

/* ───────── lab harakati: harf → og'iz shakli ───────── */
const VIS: [RegExp, string][] = [
  [/^(th)/, "v_TH"], [/^(sh|ch|j)/, "v_CH"], [/^(oo|ou|ow|u|w)/, "v_U"], [/^(ee|ea|i|y)/, "v_I"],
  [/^[pbm]/, "v_PP"], [/^[fv]/, "v_FF"], [/^[td]/, "v_DD"], [/^[kgcqxh]/, "v_KK"], [/^[sz]/, "v_SS"], [/^[nl]/, "v_nn"], [/^r/, "v_RR"], [/^a/, "v_aa"], [/^e/, "v_E"], [/^o/, "v_O"],
];
const POWER: Record<string, number> = { v_aa: 0.75, v_O: 0.8, v_U: 0.75, v_E: 0.65, v_I: 0.6, v_PP: 0.95, v_FF: 0.9, v_TH: 0.7, v_CH: 0.7 };
function visemes(text: string): { at: number; v: string }[] {
  const s = text.toLowerCase();
  const out: { at: number; v: string }[] = [];
  for (let i = 0; i < s.length; ) {
    const m = VIS.map(([re, v]) => ({ m: re.exec(s.slice(i, i + 2)), v })).find((x) => x.m);
    out.push({ at: i, v: m ? m.v : "" });
    i += m?.m?.[0].length || 1;
  }
  return out;
}

export class HubScene {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(46, 1, 0.1, 90);
  private raf = 0;
  private last = 0;
  private stopped = false;
  private visible = true;
  private onScreen = true;
  private paused = false;
  private io?: IntersectionObserver;
  private ro?: ResizeObserver;
  private W = 1;
  private H = 1;
  private dpr = 1;
  private slow = 0;
  private fast: number;
  // kamera
  private from = { p: new V3(...DOOR.p), t: new V3(...DOOR.t), fov: DOOR.fov };
  private cur = { p: new V3(...DOOR.p), t: new V3(...DOOR.t), fov: DOOR.fov };
  private to = { p: new V3(...HOME.p), t: new V3(...HOME.t), fov: HOME.fov };
  private tw = 1;
  private twDur = 1;
  private zone: ZoneId | null = null;
  private yaw = 0;
  private pitch = 0;
  private yawT = 0;
  private pitchT = 0;
  private inset = { r: 0, b: 0, rT: 0, bT: 0 };
  // ustoz
  private mixer?: THREE.AnimationMixer;
  private acts: Record<string, THREE.AnimationAction> = {};
  private act = "";
  private actUntil = 0;
  private morphs: { inf: number[]; dic: Record<string, number> }[] = [];
  private head?: THREE.Object3D;
  private neck?: THREE.Object3D;
  private fwd = { head: new V3(0, 0, 1), neck: new V3(0, 0, 1) }; // suyakning o'z o'qlarida "oldinga" yo'nalishi
  private aim = new V3(0, 0, 1);
  private blinkAt = 2;
  private vis: { at: number; v: string }[] = [];
  private talkT = -1;
  private talkCi = 0;
  private mw: Record<string, number> = {};
  private listening = false;
  private smile = 0.5;
  private dyn: Dyn[] = [];
  private spots: THREE.Mesh[] = [];
  private covers?: THREE.Mesh;
  private books: Book[] = [];
  private hot = -1;
  private hotMesh?: THREE.Mesh;
  private ray = new THREE.Raycaster();
  private t = 0;
  private off: (() => void)[] = [];
  private calm: boolean;

  constructor(private host: HTMLElement, books: Book[], private ev: HubEvents) {
    this.calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(pointer: coarse)").matches;
    this.fast = small ? 1.5 : 1.75;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.fast);
    this.r = new THREE.WebGLRenderer({ antialias: this.dpr < 2, powerPreference: "high-performance", alpha: false });
    this.r.setPixelRatio(this.dpr);
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.toneMapping = THREE.NoToneMapping;
    this.scene.background = new THREE.Color("#dfe9f7");
    const el = this.r.domElement;
    el.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;outline:none";
    host.appendChild(el);
    // zal nur talab qilmaydi; bu chiroqlar faqat ustozga tushadi
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#d9cbbb", 2.1));
    const key = new THREE.DirectionalLight("#fff3e2", 2.2);
    key.position.set(2.5, 5, 6);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight("#cfe2ff", 0.9);
    rim.position.set(-4, 4, -5);
    this.scene.add(rim);
    this.input(el);
    this.watch();
    this.resize();
    this.load(books).catch((e) => {
      if (this.stopped) return;
      console.error("[hub3d]", e);
      ev.onFail?.();
    });
  }

  /* ───────── yuklash ───────── */
  private async load(books: Book[]) {
    const part: Record<string, number> = { hall: 0, ustoz: 0 };
    const w = { hall: 0.55, ustoz: 0.45 } as Record<string, number>;
    const report = () => this.ev.onProgress?.(part.hall * w.hall + part.ustoz * w.ustoz);
    const gl = new GLTFLoader();
    // rasmlar <img> orqali ochiladi: saytning CSP'si fetch(blob:) ni taqiqlaydi (standart ImageBitmapLoader shunday ishlaydi)
    gl.register((parser: any) => { parser.textureLoader = new THREE.TextureLoader(parser.options.manager); return { name: "ub-img" }; });
    const glb = (n: string) =>
      new Promise<any>((ok, no) =>
        gl.load(`/en-hub/${n}.glb?v=${HUB_VER}`, (g) => { part[n] = 1; report(); ok(g); }, (e) => { if (e.total) { part[n] = Math.min(0.98, e.loaded / e.total); report(); } }, no),
      );
    const tl = new THREE.TextureLoader();
    const tex = (n: string, srgb: boolean) => tl.loadAsync(`/en-hub/${n}?v=${HUB_VER}`).then((t) => { t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; });
    const [hall, ustoz, meta, lmA, lmB, lmC] = await Promise.all([glb("hall"), glb("ustoz"), fetch(`/en-hub/hall.json?v=${HUB_VER}`).then((r) => r.json()), tex("lmA.jpg", true), tex("lmB.jpg", true), tex("lmC.jpg", true)]);
    if (this.stopped) return;
    const lm: Record<string, THREE.Texture> = { A: lmA, B: lmB, C: lmC };
    for (const t of [lmA, lmB, lmC]) { t.channel = 1; t.anisotropy = 2; }
    const float = new Map<string, THREE.Group>(), moved: [THREE.Object3D, THREE.Group][] = [];
    hall.scene.traverse((o: any) => {
      if (!o.isMesh) return;
      const [g, m] = String(o.name).split("__"); // "A__floor", "V__plain", "dyn_plane__plain", "S__sky"
      const map = (o.material as THREE.MeshStandardMaterial).map ?? null;
      if (map) map.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
      const mat = new THREE.MeshBasicMaterial({ map, vertexColors: !!o.geometry.attributes.color, side: THREE.DoubleSide });
      if (lm[g]) { mat.lightMap = lm[g]; mat.lightMapIntensity = Math.PI * Number(meta.lm[g]); }
      (o.material as THREE.Material).dispose();
      o.material = mat;
      o.matrixAutoUpdate = false;
      o.updateMatrix();
      if (g.startsWith("dyn_")) {
        const id = g.slice(4), d = meta.dyn[id] as { p: [number, number, number]; r: number };
        let q = float.get(id);
        if (!q) {
          q = new THREE.Group();
          q.position.set(...d.p);
          q.rotation.y = d.r;
          float.set(id, q);
          this.dyn.push({ o: q, base: q.position.clone(), r: d.r, k: id.includes("plane") ? "plane" : "cloud", ph: this.dyn.length * 2.1 });
        }
        moved.push([o, q]);
      }
    });
    moved.forEach(([o, q]) => q.add(o)); // suzuvchi narsalar o'z guruhida harakatlanadi
    float.forEach((q) => this.scene.add(q));
    this.scene.add(hall.scene);
    this.teacher(ustoz);
    for (const [z, s] of Object.entries(SPOTS)) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(...s.s), new THREE.MeshBasicMaterial());
      b.position.set(...s.c);
      b.visible = false;
      b.userData.z = z;
      b.updateMatrixWorld();
      this.spots.push(b);
    }
    this.shelves(books, meta.slots);
    this.ev.onReady?.();
    this.start(this.calm ? 0.01 : 3.4);
    this.play("wave", 4.6);
  }

  private teacher(g: any) {
    const root = g.scene as THREE.Object3D;
    root.position.set(0, 0.3, 0.35);
    root.scale.setScalar(1.28); // zaldagi buyumlar ham kattalashtirilgan — ustoz markazda yaqqol ko'rinsin
    root.traverse((o: any) => {
      if (/head$/i.test(o.name) && o.isBone) this.head = o;
      if (/neck$/i.test(o.name) && o.isBone) this.neck = o;
      if (o.isSkinnedMesh)
        o.skeleton.bones.forEach((b: THREE.Bone, i: number) => {
          const k = /head$/i.test(b.name) ? "head" : /neck$/i.test(b.name) ? "neck" : null;
          if (k) this.fwd[k].set(0, 0, 1).transformDirection(o.skeleton.boneInverses[i]);
        });
      if (!o.isMesh) return;
      o.frustumCulled = false;
      const m = o.material as THREE.MeshStandardMaterial;
      m.metalness = 0;
      m.roughness = /hair/i.test(m.name) ? 0.55 : 0.8;
      if (m.map) m.map.anisotropy = 4;
      if (o.morphTargetDictionary) this.morphs.push({ inf: o.morphTargetInfluences, dic: o.morphTargetDictionary });
    });
    this.scene.add(root);
    // oyoq ostidagi yumshoq soya
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, "rgba(20,25,45,.5)");
    gr.addColorStop(0.5, "rgba(20,25,45,.2)");
    gr.addColorStop(1, "rgba(20,25,45,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(0, 0.312, 0.35);
    this.scene.add(sh);
    this.mixer = new THREE.AnimationMixer(root);
    for (const cl of g.animations as THREE.AnimationClip[]) this.acts[cl.name] = this.mixer.clipAction(cl);
    this.play("idle", 0);
    this.mixer.update(0.01);
  }

  /** Javondagi kitoblar: hamma muqova bitta rasmga chiziladi — bitta chaqiruv bilan ko'rsatiladi */
  private async shelves(books: Book[], slots: number[][]) {
    const n = Math.min(books.length, slots.length);
    this.books = books.slice(0, n);
    const cw = 200, chh = 290, cols = 6, rows = Math.ceil(n / cols);
    const c = document.createElement("canvas");
    c.width = cw * cols;
    c.height = chh * rows;
    const x = c.getContext("2d")!;
    const imgs = await Promise.all(this.books.map((b) => (b.cover ? loadImg(`/en-books/${b.id}/cover.webp`) : null)));
    if (this.stopped) return;
    this.books.forEach((b, i) => drawCover(x, (i % cols) * cw, Math.floor(i / cols) * chh, cw, chh, b, imgs[i]));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const w = 0.38, h = w * (chh / cw), m = new THREE.Matrix4(), v = new V3();
    this.books.forEach((_, i) => {
      m.fromArray(slots[i]);
      const a = i * 4, u0 = (i % cols) / cols, u1 = u0 + 1 / cols, v1 = 1 - Math.floor(i / cols) / rows, v0 = v1 - 1 / rows;
      // javonga biroz suyangan: tepasi orqaroqda
      for (const [px, py] of [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]) { v.set(px, py, 0.05 - py * 0.12).applyMatrix4(m); pos.push(v.x, v.y, v.z); }
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.covers = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: "#f1ece6", side: THREE.DoubleSide }));
    this.scene.add(this.covers);
    // tanlangan kitob ramkasi
    const hg = new THREE.BufferGeometry();
    hg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    hg.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(8), 2));
    hg.setIndex([0, 1, 2, 0, 2, 3]);
    this.hotMesh = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    this.hotMesh.visible = false;
    this.hotMesh.frustumCulled = false;
    this.scene.add(this.hotMesh);
  }
  private setHot(i: number) {
    if (i === this.hot || !this.covers || !this.hotMesh) return;
    this.hot = i;
    this.hotMesh.visible = i >= 0;
    if (i < 0) return;
    const p = this.covers.geometry.attributes.position, u = this.covers.geometry.attributes.uv;
    const q = [0, 1, 2, 3].map((k) => new V3().fromBufferAttribute(p, i * 4 + k));
    const mid = q[0].clone().add(q[2]).multiplyScalar(0.5);
    const nr = q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize().multiplyScalar(0.12);
    q.forEach((v, k) => {
      v.sub(mid).multiplyScalar(1.22).add(mid).add(nr);
      this.hotMesh!.geometry.attributes.position.setXYZ(k, v.x, v.y, v.z);
      this.hotMesh!.geometry.attributes.uv.setXY(k, u.getX(i * 4 + k), u.getY(i * 4 + k));
    });
    this.hotMesh.geometry.attributes.position.needsUpdate = true;
    this.hotMesh.geometry.attributes.uv.needsUpdate = true;
  }

  /* ───────── buyruqlar ───────── */
  private home = () => (this.W / this.H < 0.95 ? HOME_TALL : HOME);
  goTo(z: ZoneId | null, quick = false) {
    if (z === this.zone && this.tw < 1) return;
    this.zone = z;
    const v = z ? VIEWS[z] : this.home();
    this.from = { p: this.cur.p.clone(), t: this.cur.t.clone(), fov: this.cur.fov };
    this.to = { p: new V3(...v.p), t: new V3(...v.t), fov: v.fov };
    this.tw = 0;
    this.twDur = quick || this.calm ? 0.01 : Math.min(2, 0.9 + this.from.p.distanceTo(this.to.p) * 0.06);
    this.yawT = this.pitchT = 0;
    this.setHot(-1);
    this.wake();
  }
  /** Panel ochilganda sahnaning ochiq qismi markaziga suriladi (piksel) */
  setInset(right: number, bottom: number) {
    this.inset.rT = right;
    this.inset.bT = bottom;
    this.wake();
  }
  pause(p: boolean) {
    this.paused = p;
    this.wake();
  }
  /** Ustoz gapiryapti: lablar matnga mos qimirlaydi. sayAt — ovoz qaysi harfga yetganini aytadi */
  sayStart(text: string) {
    this.vis = visemes(text);
    this.talkT = 0;
    this.talkCi = 0;
    this.play(`talk${1 + Math.floor(Math.random() * 4)}`, 5);
  }
  sayAt(ci: number) {
    if (this.talkT >= 0) this.talkCi = ci;
  }
  sayEnd() {
    this.talkT = -1;
    if (this.act.startsWith("talk")) this.play("idle", 0);
  }
  setListening(on: boolean) {
    this.listening = on;
    this.play(on && this.acts.listen ? "listen" : "idle", 0);
  }
  cheer() {
    this.smile = 1;
    this.play("clap", 3.2);
  }
  wave() {
    this.play("wave", 4.6);
  }
  private play(n: string, sec: number) {
    const a = this.acts[n] ?? this.acts.idle;
    if (!a) return;
    this.actUntil = sec ? this.t + sec : 0;
    if (this.act === n) return;
    const old = this.acts[this.act];
    this.act = n;
    a.reset().setEffectiveWeight(1).play();
    if (old && old !== a) a.crossFadeFrom(old, 0.45, false);
  }

  /* ───────── kadr ───────── */
  private start(dur: number) {
    if (this.zone) return this.wake(); // havola bilan to'g'ridan-to'g'ri zonaga kirilgan
    const h = this.home();
    this.to = { p: new V3(...h.p), t: new V3(...h.t), fov: h.fov };
    this.tw = 0;
    this.twDur = dur;
    this.wake();
  }
  private wake() {
    if (this.raf || this.stopped || !this.visible || !this.onScreen || this.paused) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  private frame = (now: number) => {
    this.raf = 0;
    if (this.stopped || !this.visible || !this.onScreen || this.paused) return;
    const ms = now - this.last;
    this.raf = requestAnimationFrame(this.frame);
    if (ms < 14) return;
    this.last = now;
    this.step(Math.min(0.05, ms / 1000));
    this.r.render(this.scene, this.cam);
    this.tune(ms);
  };
  /** Kompyuter ulgurmasa — tasvir aniqligi bosqichma-bosqich pasayadi */
  private tune(ms: number) {
    if (this.t < 4) return;
    this.slow = this.slow * 0.96 + (ms > 30 ? 0.04 : 0);
    if (this.slow > 0.6 && this.dpr > 0.75) {
      this.dpr = Math.max(0.75, this.dpr * 0.8);
      this.r.setPixelRatio(this.dpr);
      this.slow = 0;
      this.resize();
    }
  }
  /** Sinov uchun: bitta kadr */
  shot(dt = 0.016) {
    this.step(dt);
    this.r.render(this.scene, this.cam);
  }

  private step(dt: number) {
    this.t += dt;
    const t = this.t;
    if (this.tw < 1) this.tw = Math.min(1, this.tw + dt / this.twDur);
    const k = this.tw < 0.5 ? 4 * this.tw ** 3 : 1 - (-2 * this.tw + 2) ** 3 / 2;
    this.cur.p.lerpVectors(this.from.p, this.to.p, k);
    this.cur.t.lerpVectors(this.from.t, this.to.t, k);
    this.cur.fov = this.from.fov + (this.to.fov - this.from.fov) * k;
    // markaz ustidan o'tayotganda ustozning ichidan o'tib ketmasin
    const rad = Math.hypot(this.cur.p.x, this.cur.p.z);
    if (rad < 2.4 && this.tw < 1) this.cur.p.y += (2.4 - rad) * 0.9;
    const e = 1 - Math.exp(-dt * 7);
    this.yaw += (this.yawT - this.yaw) * e;
    this.pitch += (this.pitchT - this.pitch) * e;
    this.inset.r += (this.inset.rT - this.inset.r) * e;
    this.inset.b += (this.inset.bT - this.inset.b) * e;
    const freeW = Math.max(200, this.W - this.inset.r), freeH = Math.max(160, this.H - this.inset.b);
    const asp = freeW / freeH;
    // tik ekranda ko'rish burchagi kattalashadi, ustozga yaqinda — kamroq
    let fov = this.cur.fov;
    if (asp < 1.35) fov = Math.min(this.zone === "teacher" ? 50 : 74, fov * (1 + (1.35 - asp) * (this.zone === "teacher" ? 0.28 : 0.6)));
    const full = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (this.H / freeH));
    this.cam.fov = Math.min(110, THREE.MathUtils.radToDeg(full));
    this.cam.aspect = this.W / this.H;
    this.cam.position.copy(this.cur.p);
    this.cam.lookAt(this.cur.t);
    this.cam.rotateOnWorldAxis(UP, this.yaw + (this.calm ? 0 : Math.sin(t * 0.18) * 0.012));
    this.cam.rotateX(this.pitch);
    if (this.inset.r > 1 || this.inset.b > 1) this.cam.setViewOffset(this.W, this.H, this.inset.r / 2, this.inset.b / 2, this.W, this.H);
    else if (this.cam.view) this.cam.clearViewOffset();
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();

    for (const d of this.dyn) {
      if (this.calm) break;
      if (d.k === "cloud") d.o.position.set(d.base.x + Math.sin(t * 0.22 + d.ph) * 0.35, d.base.y + Math.sin(t * 0.5 + d.ph) * 0.07, d.base.z);
      else {
        // samolyot zal shiftida sekin aylanadi
        const a = Math.atan2(d.base.z, d.base.x) - Math.sin(t * 0.16) * 0.3, R = Math.hypot(d.base.x, d.base.z);
        d.o.position.set(Math.cos(a) * R, d.base.y + Math.sin(t * 0.7) * 0.08, Math.sin(a) * R);
        d.o.rotation.y = d.r + Math.sin(t * 0.16) * 0.3;
        d.o.rotation.z = Math.sin(t * 0.6) * 0.04;
      }
    }
    this.animTeacher(dt);
    if (this.ev.onPins) this.pins();
  }

  private animTeacher(dt: number) {
    if (!this.mixer) return;
    const t = this.t;
    if (this.actUntil && t > this.actUntil) {
      if (this.talkT >= 0) { this.act = ""; this.play(`talk${1 + Math.floor(Math.random() * 4)}`, 5); }
      else this.play(this.listening ? "listen" : "idle", 0);
    } else if (!this.actUntil && this.act === "idle" && Math.random() < dt / 14) this.play("idle2", 5);
    this.mixer.update(dt);
    // boshini kameraga buradi
    if (this.head) {
      const hp = this.head.getWorldPosition(tmp);
      const dx = this.cam.position.x - hp.x, dz = this.cam.position.z - hp.z, dy = this.cam.position.y - hp.y;
      const y = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.8, 0.8), x = THREE.MathUtils.clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.25, 0.25);
      this.aim.lerp(tmp2.set(Math.sin(y) * Math.cos(x), Math.sin(x), Math.cos(y) * Math.cos(x)), 1 - Math.exp(-dt * 4)).normalize();
      const k = this.zone === "teacher" || !this.zone ? 1 : 0.6;
      this.turn(this.neck, this.fwd.neck, 0.35 * k);
      this.turn(this.head, this.fwd.head, 0.85 * k);
    }
    // yuz: lab, ko'z yumish, tabassum
    const want: Record<string, number> = {};
    if (this.talkT >= 0) {
      this.talkT += dt;
      this.talkCi = Math.max(this.talkCi, 0) + dt * 13; // ovozdan xabar kelmasa ham taxminiy tezlikda
      let j = 0;
      while (j + 1 < this.vis.length && this.vis[j + 1].at <= this.talkCi) j++;
      const v = this.vis[j]?.v;
      if (v && j < this.vis.length - 1) want[v] = POWER[v] ?? 0.55;
    }
    const e2 = 1 - Math.exp(-dt * 20);
    for (const [, v] of VIS) this.mw[v] = (this.mw[v] ?? 0) + ((want[v] ?? 0) - (this.mw[v] ?? 0)) * e2;
    this.smile += ((this.talkT >= 0 ? 0.45 : 1) - this.smile) * Math.min(1, dt * 1.5);
    if (t > this.blinkAt + 0.16) this.blinkAt = t + 1.8 + Math.random() * 3.6;
    const bl = t > this.blinkAt ? Math.sin(Math.min(1, (t - this.blinkAt) / 0.16) * Math.PI) : 0;
    const brow = this.listening ? 0.35 : this.talkT >= 0 ? 0.3 + 0.18 * Math.sin(t * 2.3) : 0.3;
    for (const m of this.morphs) {
      const set = (n: string, v: number) => { const i = m.dic[n]; if (i !== undefined) m.inf[i] = v; };
      for (const n of Object.keys(this.mw)) set(n, this.mw[n]);
      set("EyeBlinkLeft", bl); set("EyeBlinkRight", bl);
      set("MouthSmileLeft", this.smile); set("MouthSmileRight", this.smile);
      set("BrowInnerUp", brow);
      set("EyeSquintLeft", 0.22); set("EyeSquintRight", 0.22); // iliq nigoh
    }
  }
  /** Suyakni animatsiya holatidan qarash yo'nalishiga k ulushda buradi */
  private turn(b: THREE.Object3D | undefined, f: THREE.Vector3, k: number) {
    if (!b?.parent) return;
    b.updateWorldMatrix(true, false);
    b.getWorldQuaternion(qa);
    qb.setFromUnitVectors(tmp.copy(f).applyQuaternion(qa).normalize(), this.aim);
    qc.identity().slerp(qb, k).multiply(qa); // yangi dunyo burilishi
    b.parent.getWorldQuaternion(qa);
    b.quaternion.copy(qa.invert().multiply(qc));
    b.updateMatrixWorld(true);
  }

  private pins() {
    const out = {} as PinPos;
    for (const [z, s] of Object.entries(SPOTS) as [ZoneId, (typeof SPOTS)[ZoneId]][]) {
      tmp.set(...s.pin).project(this.cam);
      const x = ((tmp.x + 1) / 2) * this.W, y = ((1 - tmp.y) / 2) * this.H;
      out[z] = { x, y, on: !this.zone && this.tw >= 1 && tmp.z < 1 && x > 60 && x < this.W - 60 && y > 60 && y < this.H - 70 };
    }
    this.ev.onPins!(out);
  }

  /* ───────── bosish va surish ───────── */
  private input(el: HTMLCanvasElement) {
    let down: { x: number; y: number; yaw: number; pitch: number; id: number; moved: boolean } | null = null;
    const lim = () => (this.zone ? 0.35 : this.W < this.H ? 1.35 : 1.0);
    const hit = (cx: number, cy: number): { z?: ZoneId; book?: number } => {
      const b = el.getBoundingClientRect();
      ndc.set(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1);
      this.ray.setFromCamera(ndc, this.cam);
      if (this.zone === "library" && this.covers) {
        const h = this.ray.intersectObject(this.covers)[0];
        if (h?.faceIndex != null) return { z: "library", book: Math.floor(h.faceIndex / 2) };
      }
      const s = this.spots.map((m) => { m.visible = true; const h = this.ray.intersectObject(m)[0]; m.visible = false; return h; }).filter(Boolean).sort((a, c) => a.distance - c.distance)[0];
      return s ? { z: s.object.userData.z as ZoneId } : {};
    };
    const on = <K extends keyof HTMLElementEventMap>(n: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => { el.addEventListener(n, f as EventListener, o); this.off.push(() => el.removeEventListener(n, f as EventListener)); };
    on("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, yaw: this.yawT, pitch: this.pitchT, id: e.pointerId, moved: false }; });
    on("pointermove", (e) => {
      if (!down) {
        if (e.pointerType === "mouse") {
          const h = hit(e.clientX, e.clientY);
          this.setHot(h.book ?? -1);
          el.style.cursor = h.z && (h.z !== this.zone || h.book != null) ? "pointer" : "grab";
        }
        return;
      }
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved && Math.hypot(dx, dy) > 7) { down.moved = true; try { el.setPointerCapture(down.id); } catch { /* */ } }
      if (!down.moved) return;
      this.yawT = THREE.MathUtils.clamp(down.yaw + dx * 0.0032, -lim(), lim());
      this.pitchT = THREE.MathUtils.clamp(down.pitch + dy * 0.0018, -0.16, 0.2);
    });
    const up = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || d.moved || e.type === "pointercancel" || this.tw < 0.6) return;
      const h = hit(e.clientX, e.clientY);
      if (h.book != null && this.books[h.book]) this.ev.onPick?.("library", this.books[h.book].id);
      else if (h.z) this.ev.onPick?.(h.z);
    };
    on("pointerup", up);
    on("pointercancel", up);
    on("pointerleave", () => this.setHot(-1));
  }

  private watch() {
    const vis = () => { this.visible = document.visibilityState !== "hidden"; this.wake(); };
    document.addEventListener("visibilitychange", vis);
    this.off.push(() => document.removeEventListener("visibilitychange", vis));
    this.io = new IntersectionObserver(([e]) => { this.onScreen = e.isIntersecting; this.wake(); });
    this.io.observe(this.host);
    this.ro = new ResizeObserver(() => { this.resize(); if (!this.raf && this.mixer) this.r.render(this.scene, this.cam); });
    this.ro.observe(this.host);
    const lost = (e: Event) => { e.preventDefault(); this.ev.onFail?.(); };
    this.r.domElement.addEventListener("webglcontextlost", lost);
    this.off.push(() => this.r.domElement.removeEventListener("webglcontextlost", lost));
  }
  private resize() {
    this.W = Math.max(1, this.host.clientWidth);
    this.H = Math.max(1, this.host.clientHeight);
    this.r.setSize(this.W, this.H, false);
    this.cam.aspect = this.W / this.H;
    this.cam.updateProjectionMatrix();
  }
  dispose() {
    this.stopped = true;
    cancelAnimationFrame(this.raf);
    this.off.forEach((f) => f());
    this.io?.disconnect();
    this.ro?.disconnect();
    this.mixer?.stopAllAction();
    this.scene.traverse((o: any) => {
      o.geometry?.dispose?.();
      for (const m of [o.material].flat()) { if (!m) continue; m.map?.dispose?.(); m.lightMap?.dispose?.(); m.dispose?.(); }
    });
    this.r.dispose();
    this.r.forceContextLoss();
    this.r.domElement.remove();
  }
}

const UP = new V3(0, 1, 0), tmp = new V3(), tmp2 = new V3(), ndc = new THREE.Vector2();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion();

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** Muqova: tayyor rasm bo'lsa — o'sha; aks holda rangli fon, belgi va nom */
function drawCover(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, b: Book, img: HTMLImageElement | null) {
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  x.fillStyle = b.color;
  x.fillRect(X, Y, w, h);
  x.textAlign = "center";
  if (img) {
    const k = Math.max(w / img.width, h / img.height);
    x.drawImage(img, X + (w - img.width * k) / 2, Y + (h - img.height * k) / 2, img.width * k, img.height * k);
    // klassik rasm ustiga nom yozilgan tasma
    x.fillStyle = b.color;
    x.fillRect(X, Y + h * 0.74, w, h * 0.26);
    x.fillStyle = "#fff";
    title(x, b.title, X + w / 2, Y + h * 0.86, w);
  } else {
    x.fillStyle = "rgba(255,255,255,.2)";
    x.beginPath();
    x.arc(X + w / 2, Y + h * 0.36, w * 0.36, 0, 7);
    x.fill();
    x.font = `${Math.round(w * 0.42)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`;
    x.fillStyle = "#fff";
    x.textBaseline = "middle";
    x.fillText(b.emoji, X + w / 2, Y + h * 0.37);
    title(x, b.title, X + w / 2, Y + h * 0.8, w);
  }
  // daraja yorlig'i va muqova qirrasi
  x.fillStyle = "rgba(11,18,32,.82)";
  x.fillRect(X + w - 52, Y + 8, 44, 25);
  x.fillStyle = "#fff";
  x.font = "800 17px system-ui, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(b.level, X + w - 30, Y + 21);
  const g = x.createLinearGradient(X, 0, X + 14, 0);
  g.addColorStop(0, "rgba(0,0,0,.32)");
  g.addColorStop(0.6, "rgba(255,255,255,.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(X, Y, 14, h);
  x.restore();
}

/** Nom: eni sig'guncha qatorlarga bo'linadi, (cx, cy) atrofida markazlanadi */
function title(x: CanvasRenderingContext2D, t: string, cx: number, cy: number, w: number) {
  const fs = Math.round(w * 0.112), ln: string[] = [];
  x.font = `800 ${fs}px system-ui, sans-serif`;
  x.textBaseline = "middle";
  for (const wd of t.split(" ")) {
    const l = ln[ln.length - 1];
    if (l && x.measureText(`${l} ${wd}`).width < w * 0.86) ln[ln.length - 1] = `${l} ${wd}`;
    else ln.push(wd);
  }
  const n = ln.slice(0, 3);
  n.forEach((l, i) => x.fillText(l, cx, cy + (i - (n.length - 1) / 2) * fs * 1.18));
}
