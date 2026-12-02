import * as THREE from "three";
import type { Vec3 } from "./types";

const mats = new Map<string, THREE.MeshStandardMaterial>();
export function mat(color: number, rough = 0.6, metal = 0.15, extra: THREE.MeshStandardMaterialParameters = {}) {
  const k = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
    mats.set(k, m);
  }
  return m;
}

export function box(w: number, h: number, d: number, color: number, pos: Vec3 = [0, 0, 0], rough = 0.6, metal = 0.15, extra: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough, metal, extra));
  m.position.set(pos[0], pos[1], pos[2]);
  return m;
}

export function cyl(rt: number, rb: number, h: number, color: number, pos: Vec3 = [0, 0, 0], axis: "x" | "y" | "z" = "y", rough = 0.5, metal = 0.3, seg = 28, extra: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, rough, metal, extra));
  m.position.set(pos[0], pos[1], pos[2]);
  if (axis === "z") m.rotation.x = Math.PI / 2;
  if (axis === "x") m.rotation.z = Math.PI / 2;
  return m;
}

export function grp(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  children.forEach((c) => g.add(c));
  return g;
}

export function textTex(text: string, w: number, h: number, fg = "#ffffff", bg: string | null = "#111827", font = 64) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  if (bg) {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
  }
  x.fillStyle = fg;
  // yozuv plastinaga sig'sin: kerak bo'lsa shrift kichrayadi
  let f = Math.min(font, Math.round(h * 0.82));
  x.font = `800 ${f}px system-ui, sans-serif`;
  if (typeof x.measureText === "function") {
    while (f > 10 && (x.measureText(text)?.width ?? 0) > w * 0.92) { f -= 2; x.font = `800 ${f}px system-ui, sans-serif`; }
  }
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Yozuvli tekis plastina (+z ga qaragan)
export function label(text: string, w: number, h: number, pos: Vec3, fg = "#ffffff", bg: string | null = "#111827", font = 64, rot: Vec3 = [0, 0, 0]) {
  const px = 512;
  const tex = textTex(text, px, Math.max(64, Math.round((px * h) / w)), fg, bg, font * 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !bg }));
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  return m;
}

// Ventilyator (o'qi +z). rotor.userData.spin — aylanish tezligi (rad/s)
export function fan(r: number, depth: number, frame = 0x1b1f2a, blade = 0x2e3547, glow: number | null = null) {
  const g = new THREE.Group();
  const s = r * 2 + 0.6;
  // ochiq ramka: 4 qirra + aylana qobiq (ichi ko'rinadi)
  const bw = 0.45;
  g.add(box(s, bw, depth, frame, [0, s / 2 - bw / 2, 0]), box(s, bw, depth, frame, [0, -s / 2 + bw / 2, 0]));
  g.add(box(bw, s, depth, frame, [s / 2 - bw / 2, 0, 0]), box(bw, s, depth, frame, [-s / 2 + bw / 2, 0, 0]));
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.05, r + 0.05, depth, 36, 1, true), mat(frame, 0.6, 0.15, { side: THREE.DoubleSide }));
  shell.rotation.x = Math.PI / 2;
  g.add(shell);
  for (let i = 0; i < 4; i++) {
    const sp = box(r, 0.12, 0.12, frame, [r / 2, 0, -depth * 0.45]);
    const h = new THREE.Group();
    h.rotation.z = (i / 4) * Math.PI * 2 + Math.PI / 4;
    h.add(sp);
    g.add(h);
  }
  const rotor = new THREE.Group();
  rotor.userData.spin = 9;
  rotor.add(cyl(r * 0.28, r * 0.28, depth * 0.7, 0x0d0f14, [0, 0, 0], "z"));
  for (let i = 0; i < 9; i++) {
    const b = box(r * 0.78, r * 0.3, 0.07, blade, [r * 0.62, 0, 0]);
    b.rotation.x = 0.45;
    const holder = new THREE.Group();
    holder.rotation.z = (i / 9) * Math.PI * 2;
    holder.add(b);
    rotor.add(holder);
  }
  rotor.position.z = depth * 0.1;
  g.add(rotor);
  if (glow !== null) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.12, 8, 40), new THREE.MeshStandardMaterial({ color: glow, emissive: glow, emissiveIntensity: 1.4 }));
    ring.position.z = depth * 0.2;
    g.add(ring);
  }
  return g;
}

export function plug(w: number, h: number, d: number, color = 0x15171c) {
  const g = new THREE.Group();
  g.add(box(w, h, d, color, [0, 0, 0], 0.7, 0.05));
  g.add(box(w * 0.9, h * 0.35, 0.05, 0xd9b44a, [0, 0, d / 2 + 0.01], 0.4, 0.8));
  return g;
}
