import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { BootReport, Feature, PartDef, Scenario, SlotDef, Vec3 } from "./types";

export type PartView = {
  id: string;
  name: string;
  emoji: string;
  group: string;
  state: "tray" | "placed" | "drag";
  locked: boolean;
  why?: string;
};
export type SimState = {
  parts: PartView[];
  placed: number;
  total: number;
  explode: number;
  mode: "demo" | "build";
  busy: boolean;
  hint: string | null;
  hintsOn: boolean;
  powered: boolean;
  view: string;
};
export type BootResult = BootReport & { stars?: number; seconds?: number; mistakes?: number };
export type Callbacks = {
  onState: (s: SimState) => void;
  onToast: (msg: string, kind: "ok" | "warn" | "err" | "info") => void;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null, x: number, y: number, feature?: Feature | null) => void;
  onBoot: (r: BootResult) => void;
  /** bosilgan element (platadagi slot va h.k.) yoki null */
  onFeature?: (f: Feature | null) => void;
  /** "0 dan yig'ish" demo holati; null — demo tugadi */
  onDemo?: (d: DemoState | null) => void;
  /** brauzer WebGL kontekstini yo'qotdi (GPU qayta ishga tushdi, kontekstlar ko'payib ketdi) */
  onLost?: () => void;
};
export type DemoState = { i: number; total: number; id: string; paused: boolean; speed: number; phase: "focus" | "install" | "done" };

type PartRt = { def: PartDef; obj: THREE.Object3D; state: "tray" | "placed" | "drag"; slot: string | null; cable: THREE.Mesh | null; cableKey: string };
type SlotRt = { def: SlotDef; marker: THREE.Group; fill: THREE.Mesh; lines: THREE.LineSegments; occupant: string | null; ref: string };
type Tween = { start: number; dur: number; update: (k: number) => void; done?: () => void };

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const v3 = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class Simulator {
  private sc: Scenario;
  private cb: Callbacks;
  private el: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private root = new THREE.Group();
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private parts = new Map<string, PartRt>();
  private slots = new Map<string, SlotRt>();
  private tweens: Tween[] = [];
  private spinners: THREE.Object3D[] = [];
  private led?: THREE.Mesh;
  private raf = 0;
  private disposed = false;
  private last = performance.now();
  private ro: ResizeObserver;

  // kamera
  private cam = { theta: 0, phi: 1, radius: 80, target: new THREE.Vector3() };
  private viewId = "";
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch = 0;

  // holat
  private explodeF = 0;
  private mode: "demo" | "build" = "demo";
  private busy = false;
  private powered = false;
  private hintsOn = false;
  private hintId: string | null = null;
  private hintCount = 0;
  private mistakes = 0;
  private startedAt = 0;
  private bootToken = 0;
  private drag: { id: string; plane: THREE.Plane; snap: string | null; from: string | null } | null = null;
  private down: { id: string | null; x: number; y: number; moved: boolean; mode: "orbit" | "pan" | "part" } | null = null;
  private hoverBox: THREE.BoxHelper;
  private featBox: THREE.BoxHelper;
  private envTex: THREE.Texture | null = null;
  private bgTex: THREE.Texture | null = null;
  private demoSt: { paused: boolean; skip: boolean; stop: boolean; speed: number } | null = null;
  private selected: string | null = null;
  private highlighted: string | null = null;
  private screenCanvas: HTMLCanvasElement;
  private screenTex: THREE.CanvasTexture;
  private audio?: AudioContext;

  constructor(el: HTMLElement, scenario: Scenario, cb: Callbacks) {
    this.el = el;
    this.sc = scenario;
    this.cb = cb;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x2a3654);
    el.appendChild(this.renderer.domElement);
    const cv = this.renderer.domElement;
    cv.style.display = "block";
    cv.style.width = "100%";
    cv.style.height = "100%";
    cv.style.touchAction = "none";
    // kontekst yo'qolsa — chizishni to'xtatamiz (aks holda three.js shader xatosida "split" bilan yiqiladi)
    cv.addEventListener("webglcontextlost", this.onCtxLost, false);

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    // fon: yorug' studiya gradienti (tepada och, pastda to'qroq)
    {
      const c = document.createElement("canvas");
      c.width = 4;
      c.height = 256;
      const x = c.getContext("2d")!;
      const gr = x.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "#5b6c96");
      gr.addColorStop(0.55, "#36446a");
      gr.addColorStop(1, "#222c46");
      x.fillStyle = gr;
      x.fillRect(0, 0, 4, 256);
      const bg = new THREE.CanvasTexture(c);
      bg.colorSpace = THREE.SRGBColorSpace;
      this.scene.background = bg;
      this.bgTex = bg;
    }
    this.scene.fog = new THREE.Fog(0x2c3858, 260, 620);
    this.scene.add(this.root);
    this.scene.add(new THREE.HemisphereLight(0xe6eeff, 0x3a4566, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(40, 80, 90);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x7aa2ff, 0.9);
    fill.position.set(-60, 30, 40);
    this.scene.add(fill);
    // orqadan kontur nuri — qora korpus fonda ajralib tursin
    const rim = new THREE.DirectionalLight(0xbfd4ff, 1.6);
    rim.position.set(-30, 70, -120);
    this.scene.add(rim);
    const front = new THREE.DirectionalLight(0xffffff, 0.8);
    front.position.set(60, 40, 160);
    this.scene.add(front);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.5, 900);

    const st = scenario.buildStatic(this.root);
    this.led = st.led;
    this.root.traverse((o) => {
      if (o.userData.spin) this.spinners.push(o);
    });

    // ekran
    this.screenCanvas = document.createElement("canvas");
    this.screenCanvas.width = scenario.screenSize[0];
    this.screenCanvas.height = scenario.screenSize[1];
    this.screenTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;

    // qismlar
    for (const def of scenario.parts) {
      const obj = def.build();
      obj.userData.partId = def.id;
      obj.traverse((o) => {
        o.userData.partId = def.id;
        if (o.userData.spin) this.spinners.push(o);
        if (o.userData.screen && def.id === scenario.screenPart) {
          (o as THREE.Mesh).material = new THREE.MeshBasicMaterial({ map: this.screenTex });
        }
      });
      this.parts.set(def.id, { def, obj, state: "tray", slot: null, cable: null, cableKey: "" });
    }

    // slot markerlari
    for (const sd of scenario.slots) {
      const ref = scenario.parts.find((p) => p.slot === sd.id) ?? scenario.parts.find((p) => p.type === sd.type)!;
      const o = this.parts.get(ref.id)!.obj;
      const bb = new THREE.Box3().setFromObject(o);
      const size = bb.getSize(new THREE.Vector3()).addScalar(0.5);
      const ctr = bb.getCenter(new THREE.Vector3());
      const marker = new THREE.Group();
      const g = new THREE.BoxGeometry(size.x, size.y, size.z);
      const fillMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x34e0a1, transparent: true, opacity: 0.2, depthWrite: false }));
      const lines = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x34e0a1, transparent: true, opacity: 0.9 }));
      fillMesh.position.copy(ctr);
      lines.position.copy(ctr);
      marker.add(fillMesh, lines);
      marker.visible = false;
      this.placeAt(marker, sd, 0);
      this.root.add(marker);
      this.slots.set(sd.id, { def: sd, marker, fill: fillMesh, lines, occupant: null, ref: ref.id });
    }

    this.hoverBox = new THREE.BoxHelper(new THREE.Object3D(), 0x34e0a1);
    this.hoverBox.visible = false;
    this.scene.add(this.hoverBox);
    this.featBox = new THREE.BoxHelper(new THREE.Object3D(), 0x38bdf8);
    this.featBox.visible = false;
    this.scene.add(this.featBox);

    // boshlang'ich holat: hammasi o'rnatilgan
    for (const id of scenario.order) this.placeInstant(id, this.parts.get(id)!.def.slot);
    this.setViewInstant(scenario.startView);

    cv.addEventListener("pointerdown", this.onDown);
    cv.addEventListener("pointermove", this.onMoveCanvas);
    cv.addEventListener("pointerup", this.onUpCanvas);
    cv.addEventListener("pointercancel", this.onUpCanvas);
    cv.addEventListener("pointerleave", this.onLeave);
    cv.addEventListener("wheel", this.onWheel, { passive: false });
    cv.addEventListener("contextmenu", (e) => e.preventDefault());

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(el);
    this.resize();
    this.drawScreen("off");
    this.emit();
    this.loop();
  }

  /* ---------- yordamchi ---------- */
  private placeAt(obj: THREE.Object3D, sd: SlotDef, f: number) {
    obj.position.set(sd.pos[0] + sd.explode[0] * f, sd.pos[1] + sd.explode[1] * f, sd.pos[2] + sd.explode[2] * f);
    const r = sd.rot ?? [0, 0, 0];
    obj.rotation.set(r[0], r[1], r[2]);
  }
  private slotPos(sd: SlotDef, f = this.explodeF) {
    return new THREE.Vector3(sd.pos[0] + sd.explode[0] * f, sd.pos[1] + sd.explode[1] * f, sd.pos[2] + sd.explode[2] * f);
  }
  private resize() {
    const w = this.el.clientWidth || 800;
    const h = this.el.clientHeight || 500;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  private tween(dur: number, update: (k: number) => void, done?: () => void) {
    this.tweens.push({ start: performance.now(), dur, update, done });
  }
  private requirementsMet(p: PartRt) {
    const miss = (p.def.requires ?? []).filter((r) => this.parts.get(r)?.state !== "placed");
    return miss.length === 0;
  }
  private dependents(id: string) {
    return [...this.parts.values()].filter((p) => p.state === "placed" && (p.def.requires ?? []).includes(id));
  }
  private placedSet() {
    return new Set([...this.parts.values()].filter((p) => p.state === "placed").map((p) => p.def.id));
  }
  private toast(m: string, k: "ok" | "warn" | "err" | "info" = "info") {
    this.cb.onToast(m, k);
  }

  private computeHint() {
    for (const id of this.sc.order) {
      const p = this.parts.get(id)!;
      if (p.state === "tray" && this.requirementsMet(p)) return id;
    }
    return null;
  }

  private emit() {
    this.hintId = this.mode === "build" ? this.computeHint() : null;
    const parts: PartView[] = this.sc.order.map((id) => {
      const p = this.parts.get(id)!;
      const locked = p.state === "tray" && !this.requirementsMet(p);
      return { id, name: p.def.name, emoji: p.def.emoji, group: p.def.group, state: p.state, locked, why: locked ? p.def.why : undefined };
    });
    this.updateMarkers();
    this.cb.onState({
      parts,
      placed: parts.filter((p) => p.state === "placed").length,
      total: parts.length,
      explode: this.explodeF,
      mode: this.mode,
      busy: this.busy,
      hint: this.hintId,
      hintsOn: this.hintsOn,
      powered: this.powered,
      view: this.viewId,
    });
  }

  /* ---------- markerlar ---------- */
  private markerLevel = new Map<string, number>(); // 0 yashirin, 1 xira, 2 yorqin
  private updateMarkers() {
    this.markerLevel.clear();
    const dragId = this.drag?.id ?? this.highlighted;
    if (dragId) {
      const p = this.parts.get(dragId)!;
      for (const s of this.slots.values()) if (s.def.type === p.def.type && (!s.occupant || s.occupant === dragId)) this.markerLevel.set(s.def.id, 1);
      if (this.drag?.snap) this.markerLevel.set(this.drag.snap, 2);
    }
    if (this.hintsOn && this.hintId && !this.drag) {
      const hp = this.parts.get(this.hintId)!;
      const slot = this.slots.get(hp.def.slot);
      if (slot) this.markerLevel.set(slot.def.id, 2);
    }
  }

  /* ---------- joylash / olish ---------- */
  private updateCable(p: PartRt, force = false) {
    const c = p.def.cable;
    if (!c) return;
    const showing = p.state === "placed" || p.state === "drag";
    if (!showing) {
      if (p.cable) {
        this.root.remove(p.cable);
        p.cable.geometry.dispose();
        p.cable = null;
      }
      return;
    }
    const pos = p.obj.position;
    const key = `${pos.x.toFixed(2)},${pos.y.toFixed(2)},${pos.z.toFixed(2)},${p.obj.scale.x.toFixed(2)}`;
    if (!force && key === p.cableKey) return;
    p.cableKey = key;
    const end = new THREE.Vector3(pos.x, pos.y, pos.z).add(new THREE.Vector3(0, 0, 0.9));
    const pts = [v3(c.from), ...c.via.map(v3), end];
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.3);
    const geo = new THREE.TubeGeometry(curve, 48, c.radius ?? 0.45, 8, false);
    if (p.cable) {
      p.cable.geometry.dispose();
      p.cable.geometry = geo;
    } else {
      p.cable = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.7, metalness: 0.05 }));
      p.cable.userData.partId = p.def.id;
      this.root.add(p.cable);
    }
  }

  private placeInstant(partId: string, slotId: string) {
    const p = this.parts.get(partId)!;
    const s = this.slots.get(slotId)!;
    this.placeAt(p.obj, s.def, this.explodeF);
    p.obj.scale.setScalar(1);
    this.root.add(p.obj);
    p.obj.visible = true;
    p.state = "placed";
    p.slot = slotId;
    s.occupant = partId;
    this.updateCable(p, true);
  }

  private release(partId: string) {
    const p = this.parts.get(partId)!;
    if (p.slot) {
      const s = this.slots.get(p.slot);
      if (s && s.occupant === partId) s.occupant = null;
    }
    p.slot = null;
  }

  private removeToTray(partId: string) {
    const p = this.parts.get(partId)!;
    this.release(partId);
    p.state = "tray";
    this.root.remove(p.obj);
    p.obj.scale.setScalar(1);
    this.updateCable(p);
  }

  private powerOffQuiet() {
    if (!this.powered) return;
    this.powered = false;
    this.bootToken++;
    this.drawScreen("off");
    this.setLed(0);
  }

  /* ---------- tortish ---------- */
  beginDrag(id: string, ev: PointerEvent) {
    if (this.busy) return;
    const p = this.parts.get(id);
    if (!p || p.state === "drag") return;
    if (p.state === "tray" && !this.requirementsMet(p)) {
      this.mistakes++;
      this.toast(p.def.why ?? "Avval boshqa qismlarni o'rnating.", "warn");
      return;
    }
    this.powerOffQuiet();
    if (!this.startedAt) this.startedAt = performance.now();
    if (p.def.view && p.def.view !== this.viewId) this.setView(p.def.view);
    const from = p.slot;
    if (p.state === "placed") this.release(id);
    else {
      p.obj.scale.setScalar(1);
      this.root.add(p.obj);
      p.obj.visible = true;
    }
    p.state = "drag";
    const dsl = this.slots.get(p.def.slot)!.def;
    const normal = new THREE.Vector3();
    this.camera.getWorldDirection(normal);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, this.slotPos(dsl, 0));
    this.drag = { id, plane, snap: null, from };
    this.selected = id;
    this.cb.onSelect(id);
    this.moveDrag(ev.clientX, ev.clientY, true);
    window.addEventListener("pointermove", this.onDragMove);
    window.addEventListener("pointerup", this.onDragUp);
    window.addEventListener("pointercancel", this.onDragUp);
    this.emit();
  }

  private rayFrom(clientX: number, clientY: number) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    return { ray: this.raycaster.ray, rect: r };
  }
  private toScreen(v: THREE.Vector3, rect: DOMRect) {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * rect.width + rect.left, y: ((-p.y + 1) / 2) * rect.height + rect.top };
  }

  private moveDrag(cx: number, cy: number, jump = false) {
    const d = this.drag;
    if (!d) return;
    const p = this.parts.get(d.id)!;
    const { ray, rect } = this.rayFrom(cx, cy);
    const hit = new THREE.Vector3();
    if (!ray.intersectPlane(d.plane, hit)) return;
    const snapPx = Math.max(46, rect.height * 0.075);
    let best: string | null = null;
    let bd = snapPx;
    for (const s of this.slots.values()) {
      if (s.def.type !== p.def.type || (s.occupant && s.occupant !== d.id)) continue;
      const sp = this.toScreen(this.slotPos(s.def), rect);
      const dist = Math.hypot(sp.x - cx, sp.y - cy);
      if (dist < bd) {
        bd = dist;
        best = s.def.id;
      }
    }
    if (best !== d.snap) {
      d.snap = best;
      this.emit();
    }
    const target = best ? this.slotPos(this.slots.get(best)!.def) : hit;
    if (jump) p.obj.position.copy(target);
    else p.obj.position.lerp(target, best ? 0.45 : 0.6);
    const rot = best ? this.slots.get(best)!.def.rot ?? [0, 0, 0] : this.slots.get(p.def.slot)!.def.rot ?? [0, 0, 0];
    p.obj.rotation.set(rot[0], rot[1], rot[2]);
    this.dragPointer = { x: cx, y: cy };
  }
  private dragPointer = { x: 0, y: 0 };

  private onDragMove = (e: PointerEvent) => this.moveDrag(e.clientX, e.clientY);

  private onDragUp = (e: PointerEvent) => {
    window.removeEventListener("pointermove", this.onDragMove);
    window.removeEventListener("pointerup", this.onDragUp);
    window.removeEventListener("pointercancel", this.onDragUp);
    const d = this.drag;
    if (!d) return;
    const p = this.parts.get(d.id)!;
    this.drag = null;
    if (d.snap) {
      this.commitPlace(p, d.snap);
      return;
    }
    // noto'g'ri slot yaqinida qo'yildimi?
    const { rect } = this.rayFrom(e.clientX, e.clientY);
    const near = Math.max(52, rect.height * 0.085);
    let wrong: SlotRt | null = null;
    let bd = near;
    for (const s of this.slots.values()) {
      const sp = this.toScreen(this.slotPos(s.def), rect);
      const dist = Math.hypot(sp.x - e.clientX, sp.y - e.clientY);
      if (dist < bd) {
        bd = dist;
        wrong = s;
      }
    }
    if (wrong) {
      this.mistakes++;
      if (wrong.def.type !== p.def.type) this.toast(`❌ ${p.def.name} bu yerga mos kelmaydi: bu — «${wrong.def.label}». ${wrong.def.hint}`, "err");
      else this.toast(`⚠️ «${wrong.def.label}» band. Boshqa bo'sh slotni tanlang.`, "warn");
    } else if (d.from) {
      this.toast("Qism olib tashlandi — uni qayta o'rnatishingiz mumkin.", "info");
    }
    this.shrinkToTray(p);
  };

  private shrinkToTray(p: PartRt) {
    p.state = "tray";
    const s0 = p.obj.scale.x;
    this.tween(180, (k) => p.obj.scale.setScalar(Math.max(0.001, s0 * (1 - ease(k)))), () => {
      this.root.remove(p.obj);
      p.obj.scale.setScalar(1);
      this.updateCable(p);
    });
    this.updateCable(p);
    this.emit();
  }

  private commitPlace(p: PartRt, slotId: string) {
    const s = this.slots.get(slotId)!;
    this.release(p.def.id);
    s.occupant = p.def.id;
    p.slot = slotId;
    const from = p.obj.position.clone();
    const to = this.slotPos(s.def);
    p.state = "placed";
    this.tween(160, (k) => {
      p.obj.position.lerpVectors(from, to, ease(k));
      this.updateCable(p);
    }, () => {
      this.placeAt(p.obj, s.def, this.explodeF);
      this.updateCable(p, true);
    });
    this.click();
    const remaining = this.sc.order.filter((id) => this.parts.get(id)!.state !== "placed").length;
    this.toast(`✅ ${p.def.name} to'g'ri o'rnatildi!${remaining === 0 ? " Hammasi tayyor — ⏻ tugmasini bosib sinab ko'ring." : ""}`, "ok");
    this.emit();
  }

  /* ---------- kanvas pointer ---------- */
  private pickPart(cx: number, cy: number): string | null {
    return this.pick(cx, cy).id;
  }
  /** qism id si va (bo'lsa) uning ichidagi element */
  private pick(cx: number, cy: number): { id: string | null; feature: Feature | null; fobj: THREE.Object3D | null } {
    const { ray } = this.rayFrom(cx, cy);
    this.raycaster.ray.copy(ray);
    const objs: THREE.Object3D[] = [];
    for (const p of this.parts.values()) {
      if (p.state === "placed") {
        objs.push(p.obj);
        if (p.cable) objs.push(p.cable);
      }
    }
    const hits = this.raycaster.intersectObjects(objs, true);
    let panel: string | null = null;
    for (const h of hits) {
      const id = h.object.userData.partId as string | undefined;
      if (!id) continue;
      if (id === "panel" || id === "deck") {
        panel ??= id;
        continue;
      }
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.feature && o.userData.partId === id && o.parent) o = o.parent;
      const fobj = o && o.userData.feature ? o : null;
      return { id, feature: fobj ? (fobj.userData.feature as Feature) : null, fobj };
    }
    return { id: panel, feature: null, fobj: null };
  }

  private onDown = (e: PointerEvent) => {
    if (this.drag) return;
    const cv = this.renderer.domElement;
    cv.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinch = Math.hypot(a.x - b.x, a.y - b.y);
      this.down = { id: null, x: e.clientX, y: e.clientY, moved: true, mode: "orbit" };
      return;
    }
    const id = e.button === 0 && !e.shiftKey ? this.pickPart(e.clientX, e.clientY) : null;
    this.down = { id, x: e.clientX, y: e.clientY, moved: false, mode: id ? "part" : e.button === 2 || e.shiftKey ? "pan" : "orbit" };
  };

  private onMoveCanvas = (e: PointerEvent) => {
    if (this.drag) return;
    const prev = this.pointers.get(e.pointerId);
    if (this.down && prev) {
      if (this.pointers.size === 2) {
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = [...this.pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pinch > 0) this.cam.radius = THREE.MathUtils.clamp(this.cam.radius * (this.pinch / dist), 18, 300);
        this.pinch = dist;
        return;
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6) this.down.moved = true;
      if (this.down.mode === "part") {
        if (this.down.moved && this.down.id) {
          const id = this.down.id;
          if (id === "panel" || id === "deck" || !this.dependents(id).length) {
            this.down = null;
            this.pointers.clear();
            this.beginDrag(id, e);
          } else {
            const names = this.dependents(id).map((d) => d.def.name).join(", ");
            this.toast(`Bu qismni olishdan oldin ustidagilarni oling: ${names}.`, "warn");
            this.down = null;
          }
        }
      } else if (this.down.mode === "orbit") {
        this.cam.theta -= dx * 0.0065;
        this.cam.phi = THREE.MathUtils.clamp(this.cam.phi - dy * 0.0055, 0.12, 1.55);
        this.viewId = "";
      } else {
        const right = new THREE.Vector3();
        const up = new THREE.Vector3();
        this.camera.matrixWorld.extractBasis(right, up, new THREE.Vector3());
        const k = this.cam.radius * 0.0016;
        this.cam.target.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
      }
      return;
    }
    // hover
    const pk = this.pick(e.clientX, e.clientY);
    this.setHover(pk.id, e.clientX, e.clientY, pk.feature, pk.fobj);
  };

  private onUpCanvas = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    const d = this.down;
    if (this.pointers.size < 2) this.pinch = 0;
    if (d && d.mode === "part" && !d.moved && d.id) {
      this.selected = d.id;
      this.cb.onSelect(d.id);
      this.showBox(d.id);
      this.cb.onFeature?.(this.pick(e.clientX, e.clientY).feature);
    } else if (d && !d.moved && d.mode === "orbit") {
      this.selected = null;
      this.cb.onSelect(null);
      this.cb.onFeature?.(null);
      this.hoverBox.visible = false;
    }
    this.down = null;
  };
  private onLeave = () => {
    if (!this.down) this.setHover(null, 0, 0);
    this.featBox.visible = false;
  };
  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.cam.radius = THREE.MathUtils.clamp(this.cam.radius * Math.exp(e.deltaY * 0.0012), 18, 300);
  };

  private setHover(id: string | null, x: number, y: number, feature: Feature | null = null, fobj: THREE.Object3D | null = null) {
    this.cb.onHover(id, x, y, feature);
    if (fobj) {
      this.featBox.setFromObject(fobj);
      this.featBox.visible = true;
    } else this.featBox.visible = false;
    this.renderer.domElement.style.cursor = id ? "grab" : "default";
    if (id) this.showBox(id);
    else if (this.selected) this.showBox(this.selected);
    else this.hoverBox.visible = false;
  }
  private showBox(id: string) {
    const p = this.parts.get(id);
    if (!p || p.state !== "placed" || id === "panel") {
      this.hoverBox.visible = false;
      return;
    }
    this.hoverBox.setFromObject(p.obj);
    this.hoverBox.visible = true;
  }

  /* ---------- tashqi API ---------- */
  highlightPart(id: string | null) {
    this.highlighted = id;
    this.emit();
  }

  setHints(on: boolean) {
    this.hintsOn = on;
    if (on) this.hintCount++;
    this.emit();
  }

  setExplode(f: number) {
    if (this.busy) return;
    this.explodeF = f;
    for (const p of this.parts.values()) {
      if (p.state === "placed" && p.slot) {
        this.placeAt(p.obj, this.slots.get(p.slot)!.def, f);
        this.updateCable(p);
      }
    }
    for (const s of this.slots.values()) this.placeAt(s.marker, s.def, f);
    this.showBox(this.selected ?? "");
    this.emit();
  }

  private camTargetFor(id: string) {
    const v = this.sc.views.find((x) => x.id === id) ?? this.sc.views[0];
    const pos = v3(v.pos);
    const target = v3(v.target);
    const off = pos.clone().sub(target);
    const radius = off.length();
    return { target, radius, theta: Math.atan2(off.x, off.z), phi: Math.acos(THREE.MathUtils.clamp(off.y / radius, -1, 1)) , id: v.id };
  }
  private setViewInstant(id: string) {
    const t = this.camTargetFor(id);
    this.cam = { theta: t.theta, phi: t.phi, radius: t.radius, target: t.target.clone() };
    this.viewId = t.id;
  }
  setView(id: string) {
    const t = this.camTargetFor(id);
    const a = { ...this.cam, target: this.cam.target.clone() };
    let dth = t.theta - a.theta;
    dth = Math.atan2(Math.sin(dth), Math.cos(dth));
    this.viewId = id;
    this.tween(650, (k) => {
      const e = ease(k);
      this.cam.theta = a.theta + dth * e;
      this.cam.phi = a.phi + (t.phi - a.phi) * e;
      this.cam.radius = a.radius + (t.radius - a.radius) * e;
      this.cam.target.lerpVectors(a.target, t.target, e);
    });
    this.emit();
  }

  /** Yig'ilgan holatdan qismlarga ajratish (animatsiya bilan) */
  async disassemble() {
    if (this.busy) return;
    this.busy = true;
    this.powerOffQuiet();
    this.emit();
    const ids = [...this.sc.order].reverse().filter((id) => this.parts.get(id)!.state === "placed");
    for (const id of ids) {
      const p = this.parts.get(id)!;
      const s = this.slots.get(p.slot!)!;
      const from = p.obj.position.clone();
      const out = this.slotPos(s.def, 1.5);
      this.tween(420, (k) => {
        p.obj.position.lerpVectors(from, out, ease(k));
        this.updateCable(p);
      }, () => {
        this.tween(200, (k) => {
          p.obj.scale.setScalar(Math.max(0.001, 1 - ease(k)));
          this.updateCable(p);
        }, () => {
          this.removeToTray(id);
          this.emit();
        });
      });
      await sleep(260);
    }
    await sleep(800);
    this.explodeF = 0;
    this.mode = "build";
    this.busy = false;
    this.mistakes = 0;
    this.hintCount = this.hintsOn ? 1 : 0;
    this.startedAt = 0;
    this.toast("Qismlar ajratildi. Endi pastdagi ro'yxatdan sichqoncha bilan ushlab, kerakli joyga olib boring.", "info");
    this.emit();
  }

  /** Avtomatik yig'ish — to'g'ri tartibni namoyish qiladi */
  async autoAssemble() {
    if (this.busy) return;
    this.busy = true;
    this.powerOffQuiet();
    for (const p of [...this.parts.values()]) if (p.state !== "tray") this.removeToTray(p.def.id);
    this.explodeF = 0;
    this.emit();
    for (const id of this.sc.order) {
      const p = this.parts.get(id)!;
      const s = this.slots.get(p.def.slot)!;
      const start = this.slotPos(s.def, 1.5);
      const end = this.slotPos(s.def, 0);
      this.root.add(p.obj);
      p.obj.visible = true;
      this.placeAt(p.obj, s.def, 1.5);
      p.obj.scale.setScalar(0.001);
      p.state = "placed";
      p.slot = s.def.id;
      s.occupant = id;
      this.tween(520, (k) => {
        const e = ease(k);
        p.obj.position.lerpVectors(start, end, e);
        p.obj.scale.setScalar(Math.max(0.001, Math.min(1, e * 1.6)));
        this.updateCable(p);
      }, () => {
        this.placeAt(p.obj, s.def, 0);
        p.obj.scale.setScalar(1);
        this.updateCable(p, true);
      });
      this.cb.onToast(`${p.def.emoji} ${p.def.name} — ${p.def.where}`, "info");
      this.emit();
      await sleep(620);
    }
    await sleep(500);
    this.mode = "demo";
    this.busy = false;
    this.toast("Yig'ish tugadi. «Qismlarga ajratish» tugmasi bilan o'zingiz urinib ko'ring!", "ok");
    this.emit();
  }

  /* ---------- "0 dan yig'ish" demo: kamera har bir qismga yaqinlashadi, qism sekin o'rnatiladi ---------- */
  private async dwait(ms: number) {
    const st = this.demoSt;
    if (!st) return;
    let left = ms;
    while (left > 0) {
      if (st.stop || st.skip) return;
      await sleep(50);
      if (!st.paused) left -= 50 * st.speed;
    }
  }
  private focusOn(target: THREE.Vector3, radius: number, dur = 900) {
    const a = { ...this.cam, target: this.cam.target.clone() };
    const iv = this.camTargetFor(this.sc.startView);
    let dth = iv.theta - a.theta;
    dth = Math.atan2(Math.sin(dth), Math.cos(dth));
    const phi = Math.min(iv.phi, 1.25);
    this.viewId = "";
    this.tween(dur, (k) => {
      const e = ease(k);
      this.cam.theta = a.theta + dth * e;
      this.cam.phi = a.phi + (phi - a.phi) * e;
      this.cam.radius = a.radius + (radius - a.radius) * e;
      this.cam.target.lerpVectors(a.target, target, e);
    });
  }
  demoControl(c: { pause?: boolean; next?: boolean; stop?: boolean; speed?: number }) {
    const st = this.demoSt;
    if (!st) return;
    if (c.pause !== undefined) st.paused = c.pause;
    if (c.next) st.skip = true;
    if (c.stop) st.stop = true;
    if (c.speed) st.speed = c.speed;
  }
  async demoAssemble() {
    if (this.busy) return;
    this.busy = true;
    this.powerOffQuiet();
    for (const p of [...this.parts.values()]) if (p.state !== "tray") this.removeToTray(p.def.id);
    this.explodeF = 0;
    const st = (this.demoSt = { paused: false, skip: false, stop: false, speed: 1 });
    this.emit();
    const order = this.sc.order;
    const deskView = this.camTargetFor(this.sc.views.find((v) => v.id === "desk")?.id ?? this.sc.startView);
    for (let i = 0; i < order.length && !st.stop; i++) {
      st.skip = false;
      const id = order[i];
      const p = this.parts.get(id)!;
      const s = this.slots.get(p.def.slot)!;
      const info = (phase: DemoState["phase"]) => this.cb.onDemo?.({ i, total: order.length, id, paused: st.paused, speed: st.speed, phase });
      // 1) kamera o'rnatish joyiga
      const bb = new THREE.Box3().setFromObject(s.marker);
      const ctr = bb.getCenter(new THREE.Vector3());
      const size = bb.getSize(new THREE.Vector3()).length();
      if (p.def.view === "desk") this.focusOn(deskView.target, deskView.radius, 900 / st.speed);
      else this.focusOn(ctr, THREE.MathUtils.clamp(size * 2.3, 36, 110), 900 / st.speed);
      s.marker.visible = true;
      (s.fill.material as THREE.MeshBasicMaterial).opacity = 0.32;
      this.selected = id;
      this.cb.onSelect(id);
      info("focus");
      await this.dwait(1100);
      // 2) qism yuqorida paydo bo'ladi va sekin joyiga tushadi
      const start = this.slotPos(s.def, 1.6);
      const end = this.slotPos(s.def, 0);
      this.root.add(p.obj);
      p.obj.visible = true;
      this.placeAt(p.obj, s.def, 1.6);
      p.obj.scale.setScalar(0.001);
      p.state = "placed";
      p.slot = s.def.id;
      s.occupant = id;
      info("install");
      const dur = (st.skip ? 300 : 1700) / st.speed;
      this.tween(dur, (k) => {
        const e = ease(k);
        p.obj.position.lerpVectors(start, end, e);
        p.obj.scale.setScalar(Math.max(0.001, Math.min(1, k * 3)));
        this.updateCable(p);
      }, () => {
        this.placeAt(p.obj, s.def, 0);
        p.obj.scale.setScalar(1);
        this.updateCable(p, true);
        s.marker.visible = false;
        this.showBox(id);
      });
      this.emit();
      await sleep(dur + 60);
      info("done");
      // 3) o'qish uchun vaqt (bosqichlar soniga qarab)
      await this.dwait(2600 + (p.def.steps?.length ?? 0) * 900);
    }
    // to'xtatilgan bo'lsa — qolgan qismlar darhol o'rnatiladi
    for (const id of order) if (this.parts.get(id)!.state !== "placed") this.placeInstant(id, this.parts.get(id)!.def.slot);
    for (const s of this.slots.values()) s.marker.visible = false;
    this.demoSt = null;
    this.cb.onDemo?.(null);
    this.setView(this.sc.startView);
    this.mode = "demo";
    this.busy = false;
    this.toast("Demo tugadi. Endi «Qismlarga ajratish» bilan o'zingiz yig'ib ko'ring!", "ok");
    this.emit();
  }

  /** Hammasini ajratilgan holatga (tepsi) qaytarish — boshidan */
  reset() {
    if (this.busy) return;
    this.powerOffQuiet();
    for (const p of [...this.parts.values()]) if (p.state !== "tray") this.removeToTray(p.def.id);
    this.explodeF = 0;
    this.mode = "build";
    this.mistakes = 0;
    this.hintCount = this.hintsOn ? 1 : 0;
    this.startedAt = 0;
    this.selected = null;
    this.cb.onSelect(null);
    this.hoverBox.visible = false;
    this.emit();
  }

  /* ---------- yoqish va test ---------- */
  boot() {
    if (this.busy || this.drag) return;
    if (this.powered) {
      this.powerOffQuiet();
      this.emit();
      return;
    }
    this.initAudio();
    const report = this.sc.bootCheck(this.placedSet());
    const token = ++this.bootToken;
    const seconds = this.startedAt ? Math.round((performance.now() - this.startedAt) / 1000) : 0;
    const finish = (r: BootResult) => this.cb.onBoot(r);
    if (report.screen === "off") {
      this.beep(report.beeps);
      this.setLed(2);
      setTimeout(() => token === this.bootToken && this.setLed(0), 1400);
      this.mistakes += this.mode === "build" ? 1 : 0;
      finish({ ...report, mistakes: this.mistakes, seconds });
      return;
    }
    this.powered = true;
    this.setLed(1);
    this.emit();
    if (report.screen === "nodisplay") {
      this.beep(report.beeps);
      this.drawScreen("off");
      this.mistakes += this.mode === "build" ? 1 : 0;
      if (report.title !== "Tasvir yo'q") {
        setTimeout(() => {
          if (token !== this.bootToken) return;
          this.powered = false;
          this.setLed(2);
          this.emit();
        }, 2200);
      }
      finish({ ...report, mistakes: this.mistakes, seconds });
      return;
    }
    // POST ekrani
    this.beep(report.beeps);
    this.runPost(report, token, seconds);
  }

  private async runPost(report: BootReport, token: number, seconds: number) {
    const lines: string[] = [];
    for (const l of report.lines) {
      if (token !== this.bootToken) return;
      lines.push(l);
      this.drawScreen("post", lines);
      await sleep(430);
    }
    if (!report.ok) {
      this.drawScreen("post", lines, true);
      this.mistakes += this.mode === "build" ? 1 : 0;
      this.cb.onBoot({ ...report, mistakes: this.mistakes, seconds });
      return;
    }
    for (let i = 0; i <= 20; i++) {
      if (token !== this.bootToken) return;
      this.drawScreen("boot", [], false, i / 20);
      await sleep(90);
    }
    if (token !== this.bootToken) return;
    this.drawScreen("desktop");
    const mistakes = this.mistakes;
    const secs = this.startedAt ? Math.round((performance.now() - this.startedAt) / 1000) : seconds;
    const stars = this.mode === "build" ? (mistakes <= 2 && this.hintCount === 0 ? 3 : mistakes <= 6 ? 2 : 1) : undefined;
    this.cb.onBoot({ ...report, stars, mistakes, seconds: secs });
  }

  private setLed(state: 0 | 1 | 2) {
    if (!this.led) return;
    const m = this.led.material as THREE.MeshStandardMaterial;
    m.emissive.setHex(state === 1 ? 0x22ff88 : state === 2 ? 0xff3344 : 0x000000);
    m.color.setHex(state === 1 ? 0x22ff88 : state === 2 ? 0xff3344 : 0x331111);
    m.emissiveIntensity = state ? 1.6 : 0;
  }

  /* ---------- ekran ---------- */
  private drawScreen(kind: "off" | "post" | "boot" | "desktop", lines: string[] = [], error = false, progress = 0) {
    const c = this.screenCanvas;
    const x = c.getContext("2d")!;
    const w = c.width;
    const h = c.height;
    x.fillStyle = "#000";
    x.fillRect(0, 0, w, h);
    if (kind === "post") {
      x.font = `${Math.round(h / 20)}px ui-monospace, Menlo, Consolas, monospace`;
      x.textBaseline = "top";
      lines.forEach((l, i) => {
        x.fillStyle = l.includes("topilmadi") || l.includes("No bootable") ? "#ff6b6b" : i === 0 ? "#ffffff" : "#b8f7c8";
        x.fillText(l, 18, 16 + i * (h / 16));
      });
      if (error) {
        x.fillStyle = "#ff6b6b";
        x.fillText("_ Tizim to'xtatildi", 18, 16 + lines.length * (h / 16));
      }
    } else if (kind === "boot") {
      x.fillStyle = "#0b1220";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#5eead4";
      x.font = `800 ${Math.round(h / 8)}px system-ui, sans-serif`;
      x.textAlign = "center";
      x.fillText("🖥️ Akademiya OS", w / 2, h * 0.42);
      x.fillStyle = "#1f2a44";
      x.fillRect(w * 0.3, h * 0.6, w * 0.4, 10);
      x.fillStyle = "#34d399";
      x.fillRect(w * 0.3, h * 0.6, w * 0.4 * progress, 10);
    } else if (kind === "desktop") {
      const g = x.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#1d4ed8");
      g.addColorStop(1, "#7c3aed");
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.fillStyle = "rgba(255,255,255,.95)";
      x.fillRect(w * 0.2, h * 0.16, w * 0.6, h * 0.5);
      x.fillStyle = "#e5e7eb";
      x.fillRect(w * 0.2, h * 0.16, w * 0.6, h * 0.09);
      x.fillStyle = "#111827";
      x.textAlign = "center";
      x.font = `800 ${Math.round(h / 12)}px system-ui, sans-serif`;
      x.fillText("Tabriklaymiz! 🎉", w / 2, h * 0.4);
      x.font = `${Math.round(h / 20)}px system-ui, sans-serif`;
      x.fillText("Kompyuter muvaffaqiyatli yig'ildi va ishlayapti", w / 2, h * 0.52);
      x.fillStyle = "rgba(15,23,42,.9)";
      x.fillRect(0, h * 0.92, w, h * 0.08);
      x.fillStyle = "#fff";
      x.textAlign = "left";
      x.font = `${Math.round(h / 24)}px system-ui, sans-serif`;
      x.fillText("⊞  Akademiya", 12, h * 0.955);
    }
    this.screenTex.needsUpdate = true;
  }

  /* ---------- ovoz ---------- */
  private initAudio() {
    try {
      this.audio ??= new AudioContext();
      if (this.audio.state === "suspended") void this.audio.resume();
    } catch {
      /* ovoz yo'q */
    }
  }
  private beep(n: number, freq = 880) {
    if (!this.audio || n <= 0) return;
    const a = this.audio;
    for (let i = 0; i < n; i++) {
      const o = a.createOscillator();
      const g = a.createGain();
      o.frequency.value = freq;
      g.gain.value = 0.04;
      o.connect(g).connect(a.destination);
      const t = a.currentTime + i * 0.3;
      o.start(t);
      o.stop(t + 0.14);
    }
  }
  private click() {
    this.initAudio();
    this.beep(1, 520);
  }

  /* ---------- tsikl ---------- */
  private ctxLost = false;
  private onCtxLost = (e: Event) => {
    e.preventDefault();
    this.ctxLost = true;
    cancelAnimationFrame(this.raf);
    if (!this.disposed) this.cb.onLost?.();
  };

  private loop = () => {
    if (this.disposed || this.ctxLost) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;

    // tweenlar
    if (this.tweens.length) {
      const list = this.tweens;
      this.tweens = [];
      for (const t of list) {
        const k = Math.min(1, (now - t.start) / t.dur);
        t.update(k);
        if (k >= 1) t.done?.();
        else this.tweens.push(t);
      }
    }

    // kabel va tortilayotgan qism
    for (const p of this.parts.values()) if (p.def.cable && (p.state === "drag" || this.explodeF > 0)) this.updateCable(p);
    if (this.hoverBox.visible && this.selected) {
      const p = this.parts.get(this.selected);
      if (p && p.state === "placed") this.hoverBox.update();
    }

    // aylanuvchi ventilyatorlar
    if (this.powered) for (const s of this.spinners) s.rotation.z += (s.userData.spin as number) * dt * 3;

    // markerlar
    const t = now / 1000;
    for (const s of this.slots.values()) {
      const lv = this.markerLevel.get(s.def.id) ?? 0;
      s.marker.visible = lv > 0;
      if (lv > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 5);
        (s.fill.material as THREE.MeshBasicMaterial).opacity = lv === 2 ? 0.28 + 0.2 * pulse : 0.1 + 0.07 * pulse;
        (s.lines.material as THREE.LineBasicMaterial).opacity = lv === 2 ? 1 : 0.55;
        (s.fill.material as THREE.MeshBasicMaterial).color.setHex(lv === 2 ? 0xfacc15 : 0x34e0a1);
        (s.lines.material as THREE.LineBasicMaterial).color.setHex(lv === 2 ? 0xfacc15 : 0x34e0a1);
      }
    }

    // kamera
    const c = this.cam;
    const rr = c.radius * Math.max(1, 1.5 / Math.max(0.3, this.camera.aspect));
    this.camera.position.set(
      c.target.x + rr * Math.sin(c.phi) * Math.sin(c.theta),
      c.target.y + rr * Math.cos(c.phi),
      c.target.z + rr * Math.sin(c.phi) * Math.cos(c.theta),
    );
    this.camera.lookAt(c.target);
    this.camera.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    if (this.demoSt) this.demoSt.stop = true;
    this.envTex?.dispose();
    this.bgTex?.dispose();
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    const cv = this.renderer.domElement;
    cv.removeEventListener("pointerdown", this.onDown);
    cv.removeEventListener("pointermove", this.onMoveCanvas);
    cv.removeEventListener("pointerup", this.onUpCanvas);
    cv.removeEventListener("pointercancel", this.onUpCanvas);
    cv.removeEventListener("pointerleave", this.onLeave);
    cv.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("pointermove", this.onDragMove);
    window.removeEventListener("pointerup", this.onDragUp);
    this.bootToken++;
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    cv.removeEventListener("webglcontextlost", this.onCtxLost);
    this.renderer.dispose();
    // WebGL kontekstini darhol bo'shatish: brauzer bir vaqtda ~16 tadan ortiq kontekstga ruxsat bermaydi
    try { this.renderer.forceContextLoss(); } catch { /* allaqachon yo'qolgan */ }
    cv.remove();
    void this.audio?.close();
  }
}
