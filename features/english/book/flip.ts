// Varaqlash: egiluvchan qog'oz varag'i (three.js). Varaq faqat harakat paytida chiziladi —
// tinch turganda ekranda oddiy, tiniq sahifa turadi va hech narsa hisoblanmaydi.
import * as THREE from "three";

const NX = 40, NY = 10;
type Leaf = { front: HTMLCanvasElement; back: HTMLCanvasElement | null; paper: string };
export type Geo = { sw: number; sh: number; spine: number; top: number; w: number; h: number; single: boolean };

export class Flipper {
  readonly el: HTMLCanvasElement;
  private r: THREE.WebGLRenderer;
  private sc = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(30, 1, 10, 20000);
  private geo = new THREE.BufferGeometry();
  private a: THREE.Mesh;
  private b: THREE.Mesh;
  private sh: THREE.Mesh;
  private tex = new Map<HTMLCanvasElement, THREE.CanvasTexture>();
  private used = false;
  private g: Geo = { sw: 1, sh: 1, spine: 0, top: 0, w: 1, h: 1, single: false };
  constructor() {
    this.r = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; // ranglar sahifadagi bilan aynan bir xil bo'lsin
    this.r.setClearColor(0, 0);
    this.el = this.r.domElement;
    this.el.className = "bk-gl";
    const n = (NX + 1) * (NY + 1), uv = new Float32Array(n * 2), idx: number[] = [];
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { uv[k * 2] = i / NX; uv[k * 2 + 1] = 1 - j / NY; }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const p = j * (NX + 1) + i, q = p + NX + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    this.geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    this.geo.setIndex(idx);
    const mat = (side: THREE.Side) => new THREE.MeshBasicMaterial({ side, vertexColors: true });
    this.a = new THREE.Mesh(this.geo, mat(THREE.FrontSide));
    this.b = new THREE.Mesh(this.geo, mat(THREE.BackSide));
    this.sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { ex: { value: 0 }, s: { value: 0 }, one: { value: 0 } },
        vertexShader: "varying vec2 p; void main(){ p=vec2(uv.x*2.-1.,uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        // varaq ostidagi yumshoq soya: chetiga qarab so'nadi
        fragmentShader: "varying vec2 p; uniform float ex,s,one; void main(){ if(one>.5&&p.x<0.)discard; float x=p.x*sign(ex+1e-4), e=abs(ex); float a= x<0.? .16*exp(x*9.) : x<e? .30*(1.-.45*x/max(e,.001)) : .30*.55*exp(-(x-e)*8.); a*=s*smoothstep(0.,.02,p.y)*smoothstep(0.,.02,1.-p.y); gl_FragColor=vec4(0.03,0.02,0.05,a); }",
      }),
    );
    for (const m of [this.a, this.b, this.sh]) { m.frustumCulled = false; this.sc.add(m); }
    this.sh.renderOrder = -1;
  }
  size(g: Geo) {
    this.g = g;
    this.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.r.setSize(g.sw, g.sh, false);
    // z=0 tekisligi ekran piksellariga aynan mos keladi
    const d = Math.max(g.h, g.w) * 3.2;
    this.cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(g.sh / 2 / d));
    this.cam.aspect = g.sw / g.sh;
    this.cam.position.set(0, 0, d);
    this.cam.far = d * 2;
    this.cam.updateProjectionMatrix();
    this.sh.position.set(g.spine - g.sw / 2, g.sh / 2 - g.top - g.h / 2, -1);
    this.sh.scale.set(g.w * 2, g.h, 1);
    ((this.sh.material as THREE.ShaderMaterial).uniforms.one as { value: number }).value = g.single ? 1 : 0;
  }
  private texture(c: HTMLCanvasElement) {
    let t = this.tex.get(c);
    if (!t) { t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; this.tex.set(c, t); }
    return t;
  }
  /** Qo'shni betlarni oldindan videoxotiraga joylash — varaqlash birinchi kadrdanoq silliq boshlanadi */
  warm(cs: HTMLCanvasElement[]) {
    const keep = new Set(cs);
    for (const [c, t] of this.tex) if (!keep.has(c)) { t.dispose(); this.tex.delete(c); }
    for (const c of cs) this.r.initTexture(this.texture(c));
  }
  leaf(l: Leaf) {
    const A = this.a.material as THREE.MeshBasicMaterial, B = this.b.material as THREE.MeshBasicMaterial, had = !!B.map;
    A.map = this.texture(l.front);
    A.map.repeat.x = 1;
    // orqa tomoni ko'zgudagidek chiqmasligi uchun rasm gorizontal o'giriladi
    B.map = l.back ? this.texture(l.back) : null;
    if (B.map) { B.map.repeat.x = -1; B.color.set(0xffffff); } else B.color.setStyle(l.paper, THREE.LinearSRGBColorSpace);
    if (had !== !!B.map || !this.used) A.needsUpdate = B.needsUpdate = true;
    this.used = true;
  }
  /** t: 0 — varaq o'ngda, 1 — chapda. gy: qayeridan ushlangan (-1 tepa … 1 past) */
  draw(t: number, gy: number) {
    const { w, h, sw, sh, spine, top } = this.g, P = this.geo.attributes.position as THREE.BufferAttribute, C = this.geo.attributes.color as THREE.BufferAttribute;
    const X = spine - sw / 2, Y = sh / 2 - top, ds = w / NX;
    let ex = 0;
    for (let j = 0, k = 0; j <= NY; j++) {
      const v = (j / NY) * 2 - 1;
      // ushlangan burchak biroz oldinda yuradi — varaq qiyshayib ochiladi
      const tv = Math.min(1, Math.max(0, t + 0.075 * Math.sin(Math.PI * t) * v * gy)), s = Math.sin(Math.PI * tv), th = Math.PI * tv;
      let x = 0, z = 0;
      for (let i = 0; i <= NX; i++, k++) {
        // chetidan tortilgan qog'oz: muqova yonida yotiq, chetiga qarab ko'tariladi
        const u = i / NX, f = Math.min(Math.PI, Math.max(0, th + s * (1.25 * (u - 0.5) + 0.35 * Math.sin(u * Math.PI) * (0.5 - tv))));
        if (i) { x += Math.cos(f) * ds; z += Math.sin(f) * ds; }
        P.setXYZ(k, X + x, Y - (j / NY) * h, z + 0.5);
        const d = Math.sin(f), l = 1 - d * (f < Math.PI / 2 ? 0.15 : 0.2) + 0.05 * d * Math.max(0, Math.cos(f * 2 - 1));
        C.setXYZ(k, l, l, l * (1 - d * 0.015));
      }
      ex += x / (NY + 1);
    }
    P.needsUpdate = C.needsUpdate = true;
    const U = (this.sh.material as THREE.ShaderMaterial).uniforms;
    U.ex.value = ex / w;
    U.s.value = Math.sin(Math.PI * t) ** 0.8;
    this.r.render(this.sc, this.cam);
  }
  clear() { this.r.clear(); }
  dispose() {
    this.tex.forEach((t) => t.dispose());
    this.geo.dispose();
    this.sh.geometry.dispose();
    for (const m of [this.a, this.b, this.sh]) (m.material as THREE.Material).dispose();
    this.r.dispose();
    this.r.forceContextLoss();
    this.el.remove();
  }
}

/* ───────── qog'oz shitirlashi: tovush fayli yo'q, shu yerda hosil qilinadi ───────── */
let ac: AudioContext | null = null;
export function rustle(vol = 0.12) {
  try {
    ac ??= new AudioContext();
    if (ac.state === "suspended") void ac.resume();
    const n = Math.floor(ac.sampleRate * 0.42), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let y = 0;
    for (let i = 0; i < n; i++) { const t = i / n, env = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 2 * (0.65 + 0.35 * Math.sin(t * 38 + Math.sin(t * 90))); y += 0.45 * (Math.random() * 2 - 1 - y); d[i] = y * env; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; s.playbackRate.value = 0.9 + Math.random() * 0.25;
    f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = 0.5;
    g.gain.value = vol;
    s.connect(f).connect(g).connect(ac.destination);
    s.start();
  } catch { /* ovoz yopiq */ }
}
