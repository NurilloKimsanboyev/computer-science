import * as THREE from "three";
import { box, cyl, fan, label } from "./geo";
import type { Vec3 } from "./types";

/* =====================================================================
   "Kompyuter qismlari" sahifalari uchun 3D modellar.
   Har bir model: nomlangan ichki qismlar (sahifadagi "Qismlari" ro'yxati bilan bir xil nom),
   ajratish (exploded view) yo'nalishi va "ishlash jarayoni" animatsiyasi.
   O'lchamlar shartli birlikda, model taxminan 12×8×12 hajmga sig'adi, y — yuqoriga.
   ===================================================================== */

export type PartNode = { name: string; obj: THREE.Object3D | THREE.Object3D[]; dir: Vec3; desc?: string; href?: string };
export type Model = {
  root: THREE.Group;
  parts: PartNode[];
  /** kameraning boshlang'ich holati */
  view?: { radius: number; phi: number; theta: number; y?: number; x?: number };
  /** o'zi aylanmasin (sahna old tomondan ko'rinishi kerak bo'lsa) */
  autoRotate?: boolean;
  /** hozir qaysi qismlar yorlig'i ko'rinsin (indekslar) */
  labelIdx?: () => number[];
  /** ishlash jarayoni: t — soniya, on — "▶ Ishlash" yoqilganmi */
  tick?: (t: number, dt: number, on: boolean) => void;
  story: string[];
  /** qadamli rejim (umumiy sxema): har qadamda boshqa oqim ko'rsatiladi */
  steps?: { title: string; text: string }[];
  setStep?: (i: number) => void;
  /** qism yorliqlari doim ko'rinsin */
  labelsAlways?: boolean;
};

const glowMat = (c: number, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
const glowBox = (w: number, h: number, d: number, c: number, p: Vec3, i = 1.2) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glowMat(c, i)); m.position.set(...p); return m; };
const G = (...c: THREE.Object3D[]) => { const g = new THREE.Group(); c.forEach((x) => g.add(x)); return g; };
const at = <T extends THREE.Object3D>(o: T, p: Vec3, r?: Vec3): T => { o.position.set(...p); if (r) o.rotation.set(...r); return o; };
const dot = (c: number, r = 0.12) => new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), glowMat(c, 2.2));
const tube = (pts: Vec3[], r: number, color: number, rough = 0.35, metal = 0.8) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 10, false), new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
};
/** egri bo'ylab harakatlanuvchi nurli nuqtalar */
function packets(path: Vec3[], color: number, n: number, r = 0.11) {
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.Group();
  const ds = Array.from({ length: n }, () => { const d = dot(color, r); g.add(d); return d; });
  g.visible = false;
  return {
    g,
    update(t: number, speed = 0.35, on = true) {
      g.visible = on;
      if (!on) return;
      ds.forEach((d, i) => { const u = (t * speed + i / n) % 1; d.position.copy(curve.getPointAt(u)); });
    },
  };
}
const flat = (o: THREE.Object3D) => { o.rotation.x = -Math.PI / 2; return o; };

/* ───────────── CPU ───────────── */
function cpu(): Model {
  const root = new THREE.Group();
  const substrate = G(box(6, 0.3, 6, 0x1f6b3a, [0, 0.15, 0]));
  // LGA kontaktlari (pastki tomon)
  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.04, 0.12), new THREE.MeshStandardMaterial({ color: 0xd9b44a, metalness: 0.9, roughness: 0.3 }), 24 * 24);
  const m4 = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { m4.makeTranslation(-2.76 + i * 0.24, -0.01, -2.76 + j * 0.24); pins.setMatrixAt(k++, m4); }
  substrate.add(pins);
  root.add(substrate);

  const die = new THREE.Group();
  die.add(box(3.6, 0.12, 3.0, 0x1c2230, [0, 0.36, 0], 0.3, 0.6));
  const cores = new THREE.Group(), alus = new THREE.Group(), cus = new THREE.Group(), regs = new THREE.Group(), threads = new THREE.Group();
  const coreMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const x = -1.3 + (i % 4) * 0.87, z = i < 4 ? -0.95 : 0.95;
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.95), new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.25, roughness: 0.4 }));
    c.position.set(x, 0.46, z);
    cores.add(c); coreMeshes.push(c);
    alus.add(box(0.32, 0.06, 0.28, 0xf59e0b, [x - 0.17, 0.53, z - 0.22]));
    cus.add(box(0.32, 0.06, 0.28, 0xa855f7, [x + 0.17, 0.53, z - 0.22]));
    regs.add(box(0.66, 0.06, 0.16, 0x22c55e, [x, 0.53, z + 0.05]));
    threads.add(glowBox(0.06, 0.03, 0.5, 0x67e8f9, [x - 0.18, 0.55, z + 0.3], 0.9), glowBox(0.06, 0.03, 0.5, 0x67e8f9, [x + 0.18, 0.55, z + 0.3], 0.9));
  }
  const cache = G(box(3.3, 0.07, 0.6, 0x64748b, [0, 0.45, 0], 0.35, 0.5), label("L3 KESH", 1.6, 0.36, [0, 0.49, 0], "#e2e8f0", null, 60, [-Math.PI / 2, 0, 0]));
  const clock = G(box(0.4, 0.1, 0.4, 0xef4444, [1.55, 0.47, 1.25]));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 32), glowMat(0xef4444, 2));
  ring.rotation.x = Math.PI / 2; ring.position.set(1.55, 0.53, 1.25); clock.add(ring);
  die.add(cores, alus, cus, regs, threads, cache, clock);
  root.add(die);

  const ihs = G(box(5, 0.35, 5, 0xcfd5de, [0, 0.62, 0], 0.3, 0.9), label("AKADEMIYA  i7", 3.2, 0.7, [0, 0.81, -0.4], "#1b2433", null, 70, [-Math.PI / 2, 0, 0]), label("8 yadro · 4.8 GHz", 3, 0.5, [0, 0.81, 0.6], "#334155", null, 56, [-Math.PI / 2, 0, 0]));
  root.add(ihs);

  const flow = packets([[0, 0.6, 0], [-1.3, 0.62, -0.95], [0.4, 0.62, -0.95], [1.3, 0.62, 0.95], [-0.4, 0.62, 0.95], [0, 0.6, 0]], 0xfde047, 6, 0.07);
  root.add(flow.g);

  return {
    root,
    view: { radius: 13, phi: 0.95, theta: 0.6, y: 0.5 },
    parts: [
      { name: "Yadro (Core)", obj: cores, dir: [0, 2.6, 0] },
      { name: "Oqim (Thread)", obj: threads, dir: [0, 3.4, 0] },
      { name: "ALU", obj: alus, dir: [0, 3.0, 0] },
      { name: "Boshqaruv bloki (CU)", obj: cus, dir: [0, 3.0, 0] },
      { name: "Registrlar", obj: regs, dir: [0, 2.9, 0] },
      { name: "Kesh (L1, L2, L3)", obj: cache, dir: [0, 2.2, 0] },
      { name: "Soat generatori", obj: clock, dir: [0.6, 2.2, 0.6] },
      { name: "Qopqoq (IHS)", obj: ihs, dir: [0, 5, 0], desc: "Kristallni himoya qiladi va issiqlikni sovutgichga uzatadi. Ostida termopasta yoki kavsharlangan metall bor." },
      { name: "Asos (substrat) va kontaktlar", obj: substrate, dir: [0, -1.4, 0], desc: "Kristallni asosiy plata soketiga ulaydigan plata. Pastida 1700 ga yaqin oltin kontakt (LGA) bor." },
    ],
    tick(t, _dt, on) {
      flow.update(t, 0.45, on);
      coreMeshes.forEach((c, i) => { (c.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? 0.2 + Math.max(0, Math.sin(t * 6 - i * 0.8)) * 1.4 : 0.25; });
      const s = on ? 1 + ((t * 2) % 1) * 1.8 : 1;
      ring.scale.set(s, s, s);
    },
    story: [
      "Soat generatori soniyasiga milliardlab impuls beradi — har impulsda protsessor bir qadam yuradi.",
      "Buyruqlar L3 keshdan yadrolarga oqib keladi (sariq nuqtalar).",
      "Boshqaruv bloki (binafsha) buyruqni tushunadi, ALU (to'q sariq) hisoblaydi, natija registrlarga (yashil) yoziladi.",
      "8 ta yadro bir vaqtda ishlaydi — yonib-o'chayotgan ko'k bloklar.",
    ],
  };
}

/* ───────────── RAM ───────────── */
function ram(): Model {
  const root = new THREE.Group();
  const pcb = G(box(13.3, 3.1, 0.12, 0x166534, [0, 1.55, 0], 0.6, 0.1));
  const chips = new THREE.Group();
  const chipMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.0, 0.14), new THREE.MeshStandardMaterial({ color: 0x1f2937, emissive: 0x38bdf8, emissiveIntensity: 0, roughness: 0.5 }));
    c.position.set(-5.4 + i * 1.5 + (i >= 4 ? 0.35 : 0), 1.85, 0.13);
    chips.add(c); chipMeshes.push(c);
  }
  const contacts = new THREE.Group();
  for (let i = 0; i < 60; i++) { const x = -6.4 + i * 0.215 + (i >= 28 ? 0.35 : 0); contacts.add(box(0.13, 0.5, 0.02, 0xd9b44a, [x, 0.27, 0.07], 0.35, 0.9)); }
  const notch = G(glowBox(0.3, 0.55, 0.16, 0xef4444, [-0.28, 0.28, 0], 0.5));
  const spd = G(box(0.45, 0.32, 0.1, 0x111827, [5.9, 0.85, 0.11]));
  const sink = G(
    box(13.4, 2.6, 0.12, 0x1e293b, [0, 1.95, 0.32], 0.35, 0.7),
    box(13.4, 2.6, 0.12, 0x1e293b, [0, 1.95, -0.32], 0.35, 0.7),
    glowBox(13.4, 0.12, 0.6, 0xa855f7, [0, 3.3, 0], 0.8),
    label("DDR5  16GB  6000", 6, 0.9, [0, 2.0, 0.39], "#e2e8f0", null, 60),
  );
  root.add(pcb, chips, contacts, notch, spd, sink);
  const bits = packets([[-6, 0.3, 0.22], [-3, 1.2, 0.22], [0, 1.85, 0.25], [3, 1.2, 0.22], [6, 0.3, 0.22]], 0x38bdf8, 10, 0.08);
  root.add(bits.g);
  return {
    root,
    view: { radius: 17, phi: 1.2, theta: 0.35, y: 1.6 },
    parts: [
      { name: "DRAM chiplari", obj: chips, dir: [0, 0.6, 2.2] },
      { name: "PCB plata", obj: pcb, dir: [0, 0, 0] },
      { name: "Oltin kontaktlar", obj: contacts, dir: [0, -1.6, 0.8] },
      { name: "Kalit (Notch)", obj: notch, dir: [0, -1.6, 1.8] },
      { name: "SPD chip", obj: spd, dir: [1.2, -1.0, 1.8] },
      { name: "Radiator", obj: sink, dir: [0, 2.6, -2.4] },
    ],
    tick(t, _dt, on) {
      bits.update(t, 0.3, on);
      chipMeshes.forEach((c, i) => { (c.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? Math.max(0, Math.sin(t * 7 + i)) * 0.9 : 0; });
    },
    story: [
      "Ma'lumot oltin kontaktlar orqali asosiy platadan RAM ga kiradi.",
      "Har bir DRAM chipida milliardlab kichik kondensator bor: zaryad bor — 1, yo'q — 0.",
      "Kondensatorlar zaryadini sekundiga minglab marta yangilab turish kerak — tok o'chsa hammasi yo'qoladi.",
      "Kalit (notch) RAM ni teskari yoki boshqa avlod slotiga qo'yishga yo'l qo'ymaydi.",
    ],
  };
}

/* ───────────── Asosiy plata ───────────── */
function motherboard(): Model {
  const root = new THREE.Group();
  root.add(box(12, 0.15, 10, 0x0f5f38, [0, 0, 0], 0.55, 0.1));
  const socket = G(box(2.4, 0.2, 2.4, 0x23272e, [-1.2, 0.17, -1.6]), box(2.0, 0.08, 2.0, 0xb9c0cc, [-1.2, 0.3, -1.6], 0.35, 0.85));
  const slots = new THREE.Group();
  [1.4, 1.9, 2.4, 2.9].forEach((x, i) => slots.add(box(0.25, 0.35, 5.6, i % 2 ? 0x1b1d23 : 0x475569, [x, 0.25, -1.4])));
  const chipset = G(box(1.8, 0.45, 1.8, 0x3b3f4a, [2.2, 0.3, 3.0], 0.4, 0.6), label("B760", 1.2, 0.4, [2.2, 0.54, 3.0], "#cbd5e1", null, 60, [-Math.PI / 2, 0, 0]));
  const vrm = G(box(3.4, 0.7, 0.6, 0x2a2d35, [-1.4, 0.42, -3.6], 0.4, 0.6), box(0.6, 0.7, 2.6, 0x2a2d35, [-3.4, 0.42, -1.6], 0.4, 0.6));
  const pcie = G(box(4.8, 0.3, 0.32, 0x1b1d23, [-2.8, 0.22, 1.2]), box(1.6, 0.3, 0.32, 0x2c2f38, [-3.0, 0.22, 2.6]), box(4.8, 0.3, 0.32, 0x1b1d23, [-2.8, 0.22, 4.0]));
  const m2 = G(box(0.4, 0.15, 2.8, 0x1b1d23, [0.6, 0.15, 2.2]), box(0.25, 0.12, 0.25, 0xd9b44a, [0.6, 0.15, 3.7], 0.4, 0.8));
  [-0.2, 0.3].forEach((x) => m2.add(box(0.4, 0.4, 0.6, 0x111827, [5.4, 0.28, 2.6 + x * 3])));
  const bios = G(box(0.4, 0.1, 0.4, 0x111827, [3.8, 0.12, 0.8]), cyl(0.5, 0.5, 0.12, 0xc0c6cf, [4.6, 0.14, 1.9], "y", 0.3, 0.9));
  const io = G(box(0.6, 1.3, 4.6, 0x8d949f, [-5.6, 0.72, -2.1], 0.4, 0.7));
  [-3.8, -2.9, -2.0, -1.1].forEach((z, i) => io.add(box(0.2, 0.4, 0.7, i === 0 ? 0x15171c : 0x2f6fe0, [-5.92, 0.72 + (i % 2) * 0.2, z])));
  root.add(socket, slots, chipset, vrm, pcie, m2, bios, io);
  const lanes = [
    packets([[-1.2, 0.3, -1.6], [0.4, 0.2, -1.6], [2.2, 0.3, -1.4]], 0x38bdf8, 5),
    packets([[-1.2, 0.3, -1.6], [-2.0, 0.2, 0], [-2.8, 0.3, 1.2]], 0x22c55e, 5),
    packets([[-1.2, 0.3, -1.6], [0.6, 0.2, 0.6], [2.2, 0.4, 3.0], [0.6, 0.2, 3.4]], 0xfacc15, 5),
    packets([[2.2, 0.4, 3.0], [-1.0, 0.25, 0.6], [-5.6, 0.8, -2.1]], 0xf472b6, 5),
  ];
  lanes.forEach((l) => root.add(l.g));
  return {
    root,
    view: { radius: 18, phi: 0.75, theta: 0.5, y: 0 },
    parts: [
      { name: "CPU soketi", obj: socket, dir: [0, 2.4, 0] },
      { name: "RAM slotlari", obj: slots, dir: [0, 2.0, 0] },
      { name: "Chipset", obj: chipset, dir: [0, 2.4, 0] },
      { name: "VRM", obj: vrm, dir: [0, 2.8, -0.6] },
      { name: "PCIe slotlari", obj: pcie, dir: [-0.6, 1.8, 0.4] },
      { name: "M.2 va SATA", obj: m2, dir: [0.6, 2.2, 0.6] },
      { name: "BIOS/UEFI chipi va CMOS batareya", obj: bios, dir: [0.8, 2.6, 0] },
      { name: "I/O panel", obj: io, dir: [-2.2, 1.2, 0] },
    ],
    tick(t, _dt, on) { lanes.forEach((l, i) => l.update(t + i * 0.2, 0.4, on)); },
    story: [
      "Asosiy plata — hamma qismni bog'lovchi «shahar yo'llari»: mis izlar bo'ylab signal yuguradi.",
      "CPU RAM bilan (ko'k) va videokarta bilan (yashil) to'g'ridan-to'g'ri bog'langan — eng tez yo'llar.",
      "Chipset (sariq) disklar, USB va boshqa qurilmalarni CPU ga ulaydi.",
      "Orqa I/O panelidagi portlar (pushti) tashqi dunyo bilan aloqa qiladi.",
    ],
  };
}

/* ───────────── GPU ───────────── */
function gpu(): Model {
  const root = new THREE.Group();
  root.add(box(14, 0.12, 5.2, 0x14532d, [0, 0, 0], 0.6, 0.1));
  const chip = G(box(1.9, 0.18, 1.9, 0x111827, [0.8, 0.15, 0], 0.4, 0.5), box(1.3, 0.05, 1.3, 0x94a3b8, [0.8, 0.26, 0], 0.3, 0.9));
  const vram = new THREE.Group();
  const vramMeshes: THREE.Mesh[] = [];
  [[-1, -1.5], [0.8, -1.7], [2.6, -1.5], [-1, 1.5], [0.8, 1.7], [2.6, 1.5], [2.9, 0], [-1.3, 0]].forEach(([x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.65), new THREE.MeshStandardMaterial({ color: 0x1f2937, emissive: 0x22c55e, emissiveIntensity: 0, roughness: 0.5 }));
    m.position.set(x, 0.12, z); vram.add(m); vramMeshes.push(m);
  });
  const fans: THREE.Object3D[] = [];
  const cooler = G(box(13.6, 0.9, 5.0, 0x1f2430, [0.1, 1.0, 0], 0.5, 0.3), box(13.0, 0.6, 4.6, 0x9ca3af, [0.1, 0.45, 0], 0.4, 0.7));
  [-3.2, 3.4].forEach((x) => { const f = fan(2.0, 0.5, 0x13161d, 0x384058, 0x22d3ee); f.rotation.x = -Math.PI / 2; f.position.set(x, 1.5, 0); cooler.add(f); fans.push(f.children[1]); });
  cooler.add(label("RTX  AKADEMIYA", 4, 0.6, [0, 1.47, 2.2], "#e6f0ff", null, 60, [-Math.PI / 2, 0, 0]));
  const pcie = G(box(5.2, 0.04, 0.7, 0xd9b44a, [-3.2, 0, 2.85], 0.35, 0.9));
  const power = G(box(1.2, 0.6, 0.5, 0x0b0d12, [4.6, 0.4, -2.75]));
  const bracket = G(box(0.12, 2.2, 5.2, 0xc2c8d2, [-7.05, 0.6, 0], 0.4, 0.8));
  [-1.6, -0.5, 0.6, 1.7].forEach((z, i) => bracket.add(box(0.3, 0.45, 0.8, i === 3 ? 0x2c2f38 : 0x14161b, [-7.2, 0.3, z])));
  root.add(chip, vram, cooler, pcie, power, bracket);
  const pix = packets([[0.8, 0.4, 0], [-3, 0.4, 0.5], [-7.4, 0.4, 0.6], [-10, 0.8, 0.6]], 0xf472b6, 8, 0.1);
  root.add(pix.g);
  return {
    root,
    view: { radius: 18, phi: 0.85, theta: 0.7, y: 0.5 },
    parts: [
      { name: "GPU chip", obj: chip, dir: [0, 3.0, 0] },
      { name: "VRAM", obj: vram, dir: [0, 2.2, 0] },
      { name: "Sovutish tizimi", obj: cooler, dir: [0, 4.6, 0] },
      { name: "PCIe x16 kontakt", obj: pcie, dir: [0, -1.0, 1.8] },
      { name: "Qo'shimcha quvvat ulagichi", obj: power, dir: [0, 1.6, -1.6] },
      { name: "Video chiqishlar", obj: bracket, dir: [-2.2, 0, 0] },
    ],
    tick(t, dt, on) {
      fans.forEach((f) => { f.rotation.z += dt * (on ? 14 : 1.5); });
      vramMeshes.forEach((m, i) => { (m.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? Math.max(0, Math.sin(t * 9 + i)) * 0.8 : 0; });
      pix.update(t, 0.5, on);
    },
    story: [
      "GPU chipida minglab kichik yadro bor — ular millionlab pikselni bir vaqtda hisoblaydi.",
      "VRAM chiplari (yashil chaqnash) teksturalar va kadrlarni saqlaydi.",
      "Tayyor kadr video chiqish orqali monitorga ketadi (pushti nuqtalar) — sekundiga 60–240 marta.",
      "Ventilyatorlar kuchli yuklamada tezroq aylanadi: kuchli GPU 200–575 W gacha issiqlik chiqaradi.",
    ],
  };
}

/* ───────────── HDD + SSD ───────────── */
function storage(): Model {
  const root = new THREE.Group();
  const hdd = new THREE.Group();
  hdd.position.set(-3.5, 0, 0);
  hdd.add(box(6, 0.5, 8.2, 0xc4cad3, [0, 0.25, 0], 0.35, 0.8));
  const platters = new THREE.Group();
  platters.position.set(0, 0, -1.2);
  [0.62, 0.82, 1.02].forEach((y) => platters.add(cyl(2.6, 2.6, 0.06, 0xe5e7eb, [0, y, 0], "y", 0.12, 1, 48)));
  platters.add(box(0.15, 0.08, 2.5, 0x64748b, [0, 1.06, -1.2]), cyl(0.45, 0.45, 0.6, 0x9ca3af, [0, 0.85, 0], "y", 0.3, 0.9));
  const arm = new THREE.Group();
  arm.position.set(2.1, 1.12, 2.2);
  arm.add(cyl(0.5, 0.5, 0.5, 0x6b7280, [0, -0.2, 0], "y", 0.3, 0.9), at(box(0.3, 0.06, 3.6, 0x9ca3af, [0, 0, -1.8], 0.3, 0.9), [0, 0, -1.8]), glowBox(0.22, 0.08, 0.22, 0xef4444, [0, -0.05, -3.55], 1));
  const head = G(arm);
  const iface = G(box(2.4, 0.4, 0.2, 0x111827, [-1.2, 0.3, 4.15]), box(1.2, 0.4, 0.2, 0x111827, [1.2, 0.3, 4.15]));
  hdd.add(platters, head, iface);
  root.add(hdd);

  const ssd = new THREE.Group();
  ssd.position.set(4.5, 0, 0);
  ssd.add(box(2.2, 0.08, 8, 0x111827, [0, 0.04, 0], 0.5, 0.2));
  const nand = new THREE.Group(); const nandMeshes: THREE.Mesh[] = [];
  [0, 1.55, 3.1].forEach((z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 1.35), new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0x22d3ee, emissiveIntensity: 0, roughness: 0.4 })); m.position.set(0, 0.14, z); nand.add(m); nandMeshes.push(m); });
  const ctrl = G(box(1.3, 0.14, 1.3, 0x1f2937, [0, 0.15, -2.7], 0.4, 0.5), label("CTRL", 1, 0.35, [0, 0.23, -2.7], "#94a3b8", null, 60, [-Math.PI / 2, 0, 0]));
  const dram = G(box(1.0, 0.12, 0.7, 0x475569, [0, 0.14, -1.3], 0.4, 0.5));
  const gold = G(box(1.8, 0.03, 0.6, 0xd9b44a, [0, 0.06, -3.75], 0.35, 0.9));
  ssd.add(nand, ctrl, dram, gold);
  root.add(ssd);
  const elec = packets([[4.5, 0.3, -3.8], [4.5, 0.32, -2.7], [4.5, 0.32, -1.3], [4.5, 0.32, 0], [4.5, 0.32, 1.55], [4.5, 0.32, 3.1]], 0x22d3ee, 6, 0.08);
  root.add(elec.g);
  return {
    root,
    view: { radius: 19, phi: 0.82, theta: 0.25, y: 0.4 },
    parts: [
      { name: "HDD plastinalari", obj: platters, dir: [0, 2.4, 0] },
      { name: "O'qish-yozish boshi", obj: head, dir: [1.2, 3.6, 0] },
      { name: "NAND flesh chiplari", obj: nand, dir: [0, 1.8, 0] },
      { name: "Kontroller", obj: ctrl, dir: [0, 2.4, -0.4] },
      { name: "DRAM keshi", obj: dram, dir: [0, 2.0, 0] },
      { name: "Interfeys", obj: [iface, gold], dir: [0, 0, 1.6] },
    ],
    tick(t, dt, on) {
      platters.rotation.y += dt * (on ? 12 : 0.6);
      arm.rotation.y = on ? -0.25 + Math.sin(t * 2.2) * 0.3 : -0.1;
      nandMeshes.forEach((m, i) => { (m.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? Math.max(0, Math.sin(t * 8 - i * 1.2)) * 1.1 : 0; });
      elec.update(t, 0.6, on);
    },
    story: [
      "HDD: magnit plastinalar daqiqasiga 7200 marta aylanadi — chapdagi disk.",
      "O'qish-yozish boshi plastina ustida soch tolasidan ham ingichka masofada «suzadi» (qizil nuqta).",
      "SSD da harakatlanuvchi qism yo'q: kontroller ma'lumotni NAND chiplariga elektr zaryadi sifatida yozadi.",
      "Shuning uchun SSD HDD dan 5–50 baravar tez, zarbaga chidamli va ovozsiz.",
    ],
  };
}

/* ───────────── PSU ───────────── */
function psu(): Model {
  const root = new THREE.Group();
  root.add(box(8, 0.12, 7, 0x20242c, [0, 0.06, 0], 0.5, 0.3), box(0.12, 4, 7, 0x20242c, [-4, 2, 0], 0.5, 0.3), box(8, 4, 0.12, 0x20242c, [0, 2, -3.5], 0.5, 0.3));
  const inlet = G(box(0.3, 1.0, 1.5, 0x0b0d12, [-4.1, 2.6, -2.2]));
  const filter = G(at(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.2, 10, 24), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 })), [-2.8, 1.0, -2.2], [Math.PI / 2, 0, 0]), box(0.8, 0.5, 0.4, 0xfacc15, [-2.8, 0.4, -1.2]));
  const rect = G(cyl(0.55, 0.55, 1.8, 0x1e3a8a, [-1.0, 1.0, -2.2], "y", 0.4, 0.3), cyl(0.45, 0.45, 1.4, 0x1e3a8a, [-1.0, 0.8, -0.8], "y", 0.4, 0.3), box(1.0, 1.1, 0.25, 0x111827, [-1.0, 0.65, 0.5]));
  const trans = G(box(1.6, 1.4, 1.6, 0xfde047, [1.0, 0.8, -1.5], 0.6, 0.1), box(1.1, 1.6, 0.5, 0x475569, [1.0, 0.85, -1.5], 0.4, 0.7));
  const lid = G(box(8, 0.12, 7, 0x2a2f3a, [0, 4.06, 0], 0.5, 0.3), label("850W  80+ GOLD", 4.4, 1.2, [-1, 4.14, 2.3], "#fde68a", null, 60, [-Math.PI / 2, 0, 0]));
  const fanG = fan(2.4, 0.5, 0x0e1015, 0x2e3547);
  fanG.rotation.x = -Math.PI / 2; fanG.position.set(1.2, 4.0, 0.5);
  const fanPart = G(fanG);
  const atx = G(tube([[4, 1.5, 0.8], [6, 1.6, 1.0], [8, 1.0, 1.2]], 0.32, 0x111111, 0.7, 0.1), box(1.2, 0.6, 2.2, 0x111111, [8.4, 1.0, 1.2], 0.7, 0.1));
  const cables = G(tube([[4, 1.2, -1.2], [6, 0.8, -1.6], [7.6, 0.4, -2.6]], 0.2, 0x111111, 0.7, 0.1), box(0.8, 0.5, 1.0, 0x111111, [8, 0.4, -2.8], 0.7, 0.1), tube([[4, 0.7, 2.6], [5.8, 0.5, 3.2], [7.2, 0.3, 4.2]], 0.15, 0x111111, 0.7, 0.1));
  const badge = G(label("80 PLUS GOLD", 2, 2, [3.2, 2.2, 3.52], "#78350f", "#fbbf24", 44));
  root.add(inlet, filter, rect, trans, lid, fanPart, atx, cables, badge);
  const ac = packets([[-4.3, 2.6, -2.2], [-2.8, 1.2, -2.2], [-1.0, 1.4, -2.2], [1.0, 1.6, -1.5]], 0xf97316, 6);
  const dc = packets([[1.0, 1.6, -1.5], [3.0, 1.5, 0], [6, 1.6, 1.0], [8.4, 1.2, 1.2]], 0x22d3ee, 6);
  root.add(ac.g, dc.g);
  return {
    root,
    view: { radius: 20, phi: 0.8, theta: 0.75, y: 1.5 },
    parts: [
      { name: "Kirish filtri", obj: [inlet, filter], dir: [-1.6, 2.0, 0] },
      { name: "Rektifikator + kondensatorlar", obj: rect, dir: [0, 3.2, 0] },
      { name: "Transformator", obj: trans, dir: [0, 3.0, 0.4] },
      { name: "Fan", obj: fanPart, dir: [0, 6.0, 0] },
      { name: "24-pin ATX kabeli", obj: atx, dir: [1.6, 0, 0.6] },
      { name: "CPU 4/8-pin, PCIe, SATA kabellari", obj: cables, dir: [1.6, 0, -0.6] },
      { name: "80 PLUS sertifikat", obj: badge, dir: [0, 0, 1.8] },
      { name: "Qopqoq", obj: lid, dir: [0, 5.2, 0], desc: "Metall korpus elektromagnit shovqinni ushlab qoladi. Ichida kuchli kondensatorlar bo'lgani uchun PSU ni hech qachon ochmang." },
    ],
    tick(t, dt, on) {
      fanG.children[1].rotation.z += dt * (on ? 10 : 1);
      ac.update(t, 0.45, on);
      dc.update(t, 0.45, on);
    },
    story: [
      "Rozetkadan 220 V o'zgaruvchan tok (AC, to'q sariq) kiradi va filtrdan o'tadi.",
      "Rektifikator uni to'g'ri tokka aylantiradi, katta kondensatorlar silliqlaydi.",
      "Kalitli tranzistorlar tokni yuqori chastotali impulsga aylantiradi; kichik transformator uni 12 V, 5 V va 3.3 V ga tushiradi, chiqishda yana to'g'rilanadi (DC, ko'k).",
      "Kabellar quvvatni asosiy plata, protsessor, videokarta va disklarga yetkazadi.",
    ],
  };
}

/* ───────────── Sovutish ───────────── */
function cooling(): Model {
  const root = new THREE.Group();
  root.add(box(6, 0.15, 6, 0x0f5f38, [0, 0, 0], 0.55, 0.1));
  const chip = G(box(2.4, 0.25, 2.4, 0xcfd5de, [0, 0.2, 0], 0.3, 0.9));
  const paste = G(cyl(1.0, 1.0, 0.05, 0x9ca3af, [0, 0.36, 0], "y", 0.9, 0.1, 32));
  const base = G(box(2.6, 0.3, 2.6, 0xb87333, [0, 0.55, 0], 0.3, 0.9));
  const pipes = new THREE.Group();
  [-0.7, 0, 0.7].forEach((x) => pipes.add(tube([[x, 0.6, -1], [x, 0.6, 0], [x, 0.6, 1.0], [x, 2.0, 1.6], [x, 5.4, 1.6]], 0.14, 0xb87333)));
  const fins = new THREE.Group();
  for (let i = 0; i < 18; i++) fins.add(box(3.4, 0.05, 3.0, 0xc7ced8, [0, 2.2 + i * 0.18, 0.4], 0.35, 0.85));
  const fanG = fan(1.6, 0.4, 0x1b1f2a, 0x2e3547, 0x38bdf8);
  fanG.position.set(0, 3.7, 2.2);
  const fanPart = G(fanG);
  const aio = new THREE.Group();
  aio.position.set(5.5, 0, 0);
  aio.add(cyl(1.0, 1.0, 0.7, 0x111827, [0, 0.5, 0], "y", 0.4, 0.4), glowBox(1.4, 0.08, 1.4, 0xa855f7, [0, 0.9, 0], 0.8), box(1.2, 5, 0.5, 0x1f2937, [2.4, 2.8, -2.2], 0.4, 0.6), tube([[0.4, 0.6, 0], [1.6, 1.4, -1.4], [2.4, 2.0, -2.2]], 0.15, 0x111111, 0.7, 0.1), tube([[-0.4, 0.6, 0], [1.2, 3.0, -1.6], [2.4, 4.6, -2.2]], 0.15, 0x111111, 0.7, 0.1));
  root.add(chip, paste, base, pipes, fins, fanPart, aio);
  const heat = packets([[0, 0.6, 0], [0, 0.6, 1.0], [0, 2.0, 1.6], [0, 5.0, 1.6]], 0xef4444, 7, 0.1);
  const air = packets([[0, 3.7, 3.4], [0, 3.6, 1.2], [0, 3.6, -1.2], [0, 3.8, -3.6]], 0x38bdf8, 7, 0.1);
  root.add(heat.g, air.g);
  return {
    root,
    view: { radius: 17, phi: 1.0, theta: 0.9, y: 2.2 },
    parts: [
      { name: "Termopasta", obj: paste, dir: [0, 1.4, 0] },
      { name: "Radiator (heatsink)", obj: fins, dir: [0, 3.0, 0] },
      { name: "Issiqlik quvurlari", obj: [base, pipes], dir: [0, 2.0, 0] },
      { name: "Fan", obj: fanPart, dir: [0, 3.0, 2.0] },
      { name: "Suyuq sovutish (AIO)", obj: aio, dir: [2.0, 0, 0] },
      { name: "Protsessor", obj: chip, dir: [0, 0, 0], desc: "Issiqlik manbai: ishlaganda 65–250 W issiqlik chiqaradi." },
    ],
    tick(t, dt, on) {
      fanG.children[1].rotation.z += dt * (on ? 12 : 1);
      heat.update(t, 0.35, on);
      air.update(t, 0.5, on);
    },
    story: [
      "Protsessor qiziydi; termopasta mikroskopik notekisliklarni to'ldirib, issiqlikni misga uzatadi.",
      "Issiqlik quvurlari ichidagi suyuqlik bug'lanadi, yuqoriga ko'tariladi (qizil) va qovurg'alarda soviydi.",
      "Fan sovuq havoni qovurg'alar orasidan haydaydi (ko'k) — issiqlik korpusdan chiqib ketadi.",
      "AIO suyuq sovutishda nasos suyuqlikni radiatorgacha aylantiradi.",
    ],
  };
}

/* ───────────── Monitor ───────────── */
function monitor(): Model {
  const root = new THREE.Group();
  const stand = G(box(3, 0.2, 2.2, 0x1f2937, [0, 0.1, 0], 0.4, 0.5), box(0.5, 3.4, 0.3, 0x1f2937, [0, 1.8, -0.6], 0.4, 0.5));
  const back = G(box(10, 6, 0.4, 0x111827, [0, 4.6, -0.5], 0.5, 0.3));
  const backlight = G(glowBox(9.6, 5.6, 0.08, 0xf8fafc, [0, 4.6, -0.2], 0.9));
  for (let i = 0; i < 12; i++) backlight.add(glowBox(0.3, 0.12, 0.1, 0xfff7ed, [-4.4 + i * 0.8, 1.9, -0.18], 2));
  const lc = G(new THREE.Mesh(new THREE.BoxGeometry(9.6, 5.6, 0.05), new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35, roughness: 0.2 })));
  lc.children[0].position.set(0, 4.6, 0);
  // rang filtri: RGB chiziqlar teksturasi
  const c = document.createElement("canvas"); c.width = 96; c.height = 32;
  const x = c.getContext("2d")!;
  for (let i = 0; i < 96; i++) { x.fillStyle = ["#ef4444", "#22c55e", "#3b82f6"][i % 3]; x.fillRect(i, 0, 1, 32); }
  const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.NearestFilter; tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(4, 1);
  const filter = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 5.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.75 }));
  filter.position.set(0, 4.6, 0.15);
  const panel = G(lc, filter);
  // ekran tasviri
  const sc = document.createElement("canvas"); sc.width = 256; sc.height = 150;
  const sx = sc.getContext("2d")!;
  const screenTex = new THREE.CanvasTexture(sc); screenTex.colorSpace = THREE.SRGBColorSpace;
  const drawScreen = (t: number) => {
    const g = sx.createLinearGradient(0, 0, 256, 150);
    g.addColorStop(0, `hsl(${(t * 30) % 360}, 70%, 55%)`); g.addColorStop(1, `hsl(${(t * 30 + 140) % 360}, 70%, 45%)`);
    sx.fillStyle = g; sx.fillRect(0, 0, 256, 150);
    sx.fillStyle = "rgba(255,255,255,.9)"; sx.font = "700 26px system-ui"; sx.textAlign = "center"; sx.fillText("UniBilim", 128, 82);
    screenTex.needsUpdate = true;
  };
  drawScreen(0);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 5.6), new THREE.MeshBasicMaterial({ map: screenTex }));
  glass.position.set(0, 4.6, 0.3);
  const front = G(glass, box(10, 0.25, 0.3, 0x0b0d12, [0, 1.65, 0.25]));
  // kattalashtirilgan piksel
  const pixel = new THREE.Group();
  pixel.position.set(6.6, 6.8, 0.4);
  const subs = [0xef4444, 0x22c55e, 0x3b82f6].map((cl, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.3, 0.1), glowMat(cl, 1.2)); m.position.set(-0.46 + i * 0.46, 0, 0); pixel.add(m); return m; });
  pixel.add(box(1.5, 1.5, 0.05, 0x0f172a, [0, 0, -0.08]));
  const scaler = G(box(2.4, 1.6, 0.1, 0x166534, [2.5, 4.2, -0.76], 0.6, 0.1), box(0.7, 0.7, 0.12, 0x111827, [2.5, 4.2, -0.83]));
  const inputs = G(box(0.9, 0.35, 0.3, 0x111827, [-1.2, 2.1, -0.85]), box(0.8, 0.3, 0.3, 0x111827, [0, 2.1, -0.85]), box(0.5, 0.3, 0.3, 0x2f6fe0, [1.0, 2.1, -0.85]));
  root.add(stand, back, backlight, panel, front, pixel, scaler, inputs);
  return {
    root,
    view: { radius: 19, phi: 1.3, theta: 0.6, y: 4.2 },
    parts: [
      { name: "Panel", obj: [panel, front], dir: [0, 0, 3.2] },
      { name: "Piksel / subpiksel", obj: pixel, dir: [1.4, 0.4, 3.4] },
      { name: "Backlight", obj: backlight, dir: [0, 0, 1.2] },
      { name: "Skaler (kontroller)", obj: scaler, dir: [0, 0, -1.6] },
      { name: "Kirishlar", obj: inputs, dir: [0, -0.4, -2.4] },
    ],
    tick(t, _dt, on) {
      if (on) drawScreen(t);
      subs.forEach((m, i) => { (m.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? 0.3 + Math.max(0, Math.sin(t * 2 + i * 2.1)) * 2 : 1.2; });
      filter.material.opacity = on ? 0.6 + Math.sin(t * 2) * 0.1 : 0.75;
    },
    story: [
      "Orqa yorug'lik (backlight) — oq LED nur doim yonib turadi.",
      "Suyuq kristallar har bir subpiksel uchun nurni qancha o'tkazishni boshqaradi.",
      "Rang filtri nurni qizil, yashil va ko'k subpiksellarga ajratadi — ular aralashib istalgan rangni beradi.",
      "Skaler kirishdan (HDMI/DP) kelgan signalni panel tushunadigan buyruqqa aylantiradi.",
    ],
  };
}

/* ───────────── Periferiya ───────────── */
function peripherals(): Model {
  const root = new THREE.Group();
  root.add(box(18, 0.2, 9, 0x8b5a2b, [0, -0.1, 0], 0.8, 0.05));
  const kb = new THREE.Group();
  kb.add(box(8, 0.35, 2.8, 0x1f2937, [-3.5, 0.18, 2], 0.5, 0.3));
  const keys: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.48), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, emissive: 0x38bdf8, emissiveIntensity: 0, roughness: 0.6 })); k.position.set(-6.85 + i * 0.56, 0.44, 1.05 + r * 0.6); kb.add(k); keys.push(k); }
  const mouse = G(new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })), cyl(0.1, 0.1, 0.25, 0x94a3b8, [0, 0.55, -0.35], "x"));
  mouse.children[0].scale.set(0.8, 0.45, 1.25);
  mouse.position.set(2.2, 0.3, 2.4);
  const printer = G(box(4, 1.6, 2.8, 0xe5e7eb, [5.8, 0.8, -2.2], 0.6, 0.1), box(3.4, 0.08, 2.4, 0x111827, [5.8, 1.62, -2.2]));
  const paper = box(2.6, 0.02, 1.6, 0xffffff, [5.8, 0.65, -0.6], 0.9, 0);
  printer.add(paper);
  const cam = G(box(1.6, 0.6, 0.6, 0x111827, [-3.5, 5.0, -3.2]), cyl(0.2, 0.2, 0.1, 0x38bdf8, [-3.5, 5.0, -2.88], "z", 0.2, 0.6), cyl(0.3, 0.4, 3.2, 0x374151, [-6.8, 1.6, -2.4], "y", 0.4, 0.4), new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.6, roughness: 0.4 })));
  cam.children[3].position.set(-6.8, 3.4, -2.4);
  const monitorBack = box(7, 4, 0.3, 0x111827, [-3.5, 2.8, -3.2], 0.5, 0.3);
  root.add(monitorBack);
  const cones: THREE.Mesh[] = [];
  const speakers = G(...[-9, 2.4].map((x) => { const g = G(box(1.4, 2.4, 1.4, 0x1f2937, [x, 1.2, -2.6], 0.6, 0.2)); const cone = cyl(0.45, 0.3, 0.15, 0x0f172a, [x, 1.1, -1.88], "z", 0.7, 0.1); g.add(cone); cones.push(cone); return g; }));
  const flash = G(box(1.2, 0.25, 0.45, 0x2563eb, [7.2, 0.15, 2.6], 0.4, 0.3), box(0.45, 0.16, 0.38, 0xc0c6cf, [6.4, 0.15, 2.6], 0.3, 0.9));
  root.add(kb, mouse, printer, cam, speakers, flash);
  return {
    root,
    view: { radius: 22, phi: 0.95, theta: 0.15, y: 1.5 },
    parts: [
      { name: "Klaviatura", obj: kb, dir: [0, 1.6, 1.2] },
      { name: "Sichqoncha", obj: mouse, dir: [0, 1.8, 1.0] },
      { name: "Printer / Skaner", obj: printer, dir: [1.2, 1.6, 0] },
      { name: "Mikrofon / Veb-kamera", obj: cam, dir: [0, 1.6, 0.6] },
      { name: "Karnay / Quloqchin", obj: speakers, dir: [0, 1.4, 0.8] },
      { name: "Tashqi disk / Flesh", obj: flash, dir: [0.6, 1.8, 0.8] },
    ],
    tick(t, _dt, on) {
      keys.forEach((k, i) => { const p = on ? Math.max(0, Math.sin(t * 9 + i * 1.7)) : 0; const press = p > 0.93; k.position.y = 0.44 - (press ? 0.1 : 0); (k.material as THREE.MeshStandardMaterial).emissiveIntensity = press ? 0.9 : 0; });
      mouse.position.x = 2.2 + (on ? Math.sin(t * 1.3) * 0.6 : 0);
      paper.position.z = on ? -0.6 + ((t * 0.5) % 1) * 1.6 : -0.6;
      cones.forEach((c, i) => { const s = on ? 1 + Math.abs(Math.sin(t * 12 + i)) * 0.25 : 1; c.scale.set(s, 1, s); });
    },
    story: [
      "Kiritish qurilmalari: klaviatura bosilgan tugma kodini, sichqoncha harakat yo'nalishini yuboradi.",
      "Chiqarish qurilmalari: monitor, karnay va printer natijani ko'rsatadi, eshittiradi va qog'ozga chiqaradi.",
      "Veb-kamera va mikrofon tasvir va ovozni raqamga aylantiradi.",
      "Flesh va tashqi disk — ma'lumotni olib yurish uchun saqlash qurilmalari.",
    ],
  };
}

/* ───────────── Portlar ───────────── */
function ports(): Model {
  const root = new THREE.Group();
  root.add(box(14, 4.2, 0.3, 0x8d949f, [0, 2.1, 0], 0.4, 0.7));
  type P = { name: string; port: THREE.Object3D; plug: THREE.Object3D };
  const mk = (name: string, x: number, y: number, w: number, h: number, col: number, plugCol: number, extra?: (g: THREE.Group) => void): P => {
    const port = G(box(w + 0.15, h + 0.15, 0.2, 0x0b0d12, [x, y, 0.12]), box(w * 0.7, h * 0.35, 0.22, col, [x, y, 0.13]));
    const plug = G(box(w, h, 0.9, 0xc0c6cf, [0, 0, 0.45], 0.3, 0.9), box(w + 0.3, h + 0.4, 1.4, plugCol, [0, 0, 1.6], 0.6, 0.1), tube([[0, 0, 2.3], [0, -0.2, 3.4], [0, -1.6, 4.6]], 0.16, plugCol, 0.7, 0.1));
    if (extra) extra(plug);
    plug.position.set(x, y, 0.2);
    plug.userData.home = 0.2;
    return { name, port, plug };
  };
  const list: P[] = [
    mk("USB-A", -5.6, 2.9, 1.2, 0.45, 0x2563eb, 0x1f2937),
    mk("USB-C", -5.6, 1.4, 0.85, 0.3, 0x111827, 0x111827),
    mk("HDMI", -3.0, 2.9, 1.4, 0.5, 0x111827, 0x111827),
    mk("DisplayPort", -3.0, 1.4, 1.5, 0.5, 0x111827, 0x111827),
    mk("Ethernet (RJ45)", 0.2, 2.2, 1.1, 0.95, 0x111827, 0x60a5fa),
    mk("Audio 3.5 mm", 3.0, 2.2, 0.38, 0.38, 0x22c55e, 0x22c55e),
  ];
  [0xec4899, 0x3b82f6].forEach((c, i) => root.add(box(0.5, 0.5, 0.2, c, [3.8 + i * 0.8, 2.2, 0.12])));
  root.add(label("USB  ·  VIDEO  ·  TARMOQ  ·  AUDIO", 9, 0.8, [0, 3.85, 0.17], "#111827", null, 52));
  list.forEach((p) => root.add(p.port, p.plug));
  const parts: PartNode[] = list.map((p) => ({ name: p.name, obj: [p.port, p.plug], dir: [0, 0, 0.8] }));
  return {
    root,
    view: { radius: 17, phi: 1.25, theta: 0.55, y: 2.2 },
    parts,
    tick(t, _dt, on) {
      list.forEach((p, i) => {
        const phase = (t * 0.35 + i * 0.16) % 1;
        const z = on ? (phase < 0.5 ? 2.4 - phase * 4.4 : 0.2 + (phase - 0.5) * 4.4) : 2.4;
        p.plug.position.z = Math.max(0.2, Math.min(2.4, z));
      });
    },
    story: [
      "Har bir port faqat o'z vilkasiga mos: shakli tasodifiy ulanishning oldini oladi.",
      "USB-C ni ikki tomoni bilan ham ulash mumkin; u quvvat, ma'lumot va videoni bitta kabelda o'tkaza oladi.",
      "HDMI va DisplayPort tasvir va ovozni monitorga uzatadi.",
      "RJ45 — simli internet, 3.5 mm — quloqchin (yashil) va mikrofon (pushti).",
    ],
  };
}

/* ───────────── Umumiy sxema: zamonaviy PC — ichida ma'lumot qanday oqadi ───────────── */
function overview(): Model {
  const root = new THREE.Group();
  const phys = (c: number, rough: number, metal: number, extra: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: metal, ...extra });
  const pbox = (w: number, h: number, d: number, m: THREE.Material, p: Vec3) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.position.set(...p); return x; };
  const rgb = (c: number, i = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.3 });

  // stol
  root.add(pbox(30, 0.4, 13, phys(0x3b2a1f, 0.55, 0.05, { clearcoat: 0.4 }), [0, -0.2, 0]));

  /* ── PC korpusi (chapda): x −11…−3, y 0…9, z −2.4…2.4; shisha yon panel kameraga (+z) qaragan ── */
  const caseG = new THREE.Group();
  const dark = phys(0x16181d, 0.35, 0.6);
  caseG.add(pbox(8, 0.25, 4.8, dark, [-7, 0.125, 0]), pbox(8, 0.25, 4.8, dark, [-7, 8.875, 0]), pbox(0.25, 9, 4.8, dark, [-10.875, 4.5, 0]), pbox(0.25, 9, 4.8, dark, [-3.125, 4.5, 0]), pbox(8, 9, 0.2, phys(0x0f1115, 0.5, 0.4), [-7, 4.5, -2.3]));
  const glass = pbox(7.6, 8.6, 0.06, phys(0x9fb7d8, 0.05, 0, { transparent: true, opacity: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), [-7, 4.5, 2.37]);
  glass.renderOrder = 10;
  caseG.add(glass);
  // old fanlar (o'ng devorda) RGB halqa bilan
  const caseFans: THREE.Object3D[] = [];
  [6.8, 4.4, 2.0].forEach((y) => { const f = fan(0.95, 0.3, 0x0b0d12, 0x1f2430, 0x22d3ee); f.rotation.y = -Math.PI / 2; f.position.set(-3.35, y, 0); caseG.add(f); caseFans.push(f.children[1]); });
  // ichki LED chiziq
  caseG.add(pbox(7.4, 0.06, 0.06, rgb(0x8b5cf6, 2.4), [-7, 8.7, 2.2]));
  root.add(caseG);

  // asosiy plata (orqa devorda)
  const mb = new THREE.Group();
  mb.add(pbox(5.6, 6.4, 0.12, phys(0x1b1f27, 0.5, 0.3), [-7.4, 5.0, -2.12]));
  mb.add(pbox(1.4, 2.0, 0.35, phys(0x2a2f38, 0.35, 0.7), [-9.4, 7.0, -2.0]), pbox(2.4, 0.5, 0.35, phys(0x2a2f38, 0.35, 0.7), [-7.6, 7.75, -2.0]));
  root.add(mb);

  // protsessor + minora kuller
  const cpuG = new THREE.Group();
  cpuG.add(pbox(1.0, 1.0, 0.12, phys(0xc8ced8, 0.25, 0.9), [-7.6, 6.2, -2.0]));
  const finsM = phys(0xc9d1dc, 0.3, 0.9);
  for (let i = 0; i < 14; i++) cpuG.add(pbox(2.2, 0.05, 2.1, finsM, [-7.6, 5.2 + i * 0.15, -0.9]));
  [-0.35, 0, 0.35].forEach((x) => cpuG.add(tube([[-7.6 + x, 6.2, -1.95], [-7.6 + x, 6.0, -1.5], [-7.6 + x, 5.1, -1.2], [-7.6 + x, 7.3, -0.9]], 0.07, 0xb87333)));
  const cpuFan = fan(1.0, 0.35, 0x0b0d12, 0x1f2430, 0xec4899); cpuFan.position.set(-7.6, 6.2, 0.35); cpuG.add(cpuFan);
  root.add(cpuG);

  // RAM (RGB yuzali)
  const ramG = new THREE.Group();
  const ramRgb: THREE.Mesh[] = [];
  [-5.75, -5.4].forEach((x) => {
    ramG.add(pbox(0.14, 2.6, 0.9, phys(0x111318, 0.35, 0.7), [x, 6.2, -1.6]));
    const m = pbox(0.16, 2.6, 0.12, rgb(0xa855f7, 2), [x, 6.2, -1.1]); ramRgb.push(m);
    ramG.add(m);
  });
  root.add(ramG);

  // videokarta (gorizontal, katta)
  const gpuG = new THREE.Group();
  gpuG.add(pbox(6.2, 1.25, 2.9, phys(0x1c1f26, 0.35, 0.55), [-7.2, 3.3, -0.65]));
  gpuG.add(pbox(6.2, 0.08, 2.9, phys(0x9ca3af, 0.25, 0.85), [-7.2, 3.96, -0.65]));
  gpuG.add(pbox(6.2, 0.06, 0.06, rgb(0x22c55e, 2.2), [-7.2, 3.96, 0.82]));
  const gfans = [-8.9, -7.2, -5.5].map((x) => { const f = fan(0.7, 0.25, 0x0b0d12, 0x2a2f3a); f.rotation.x = Math.PI / 2; f.position.set(x, 2.62, -0.65); gpuG.add(f); return f.children[1]; });
  gpuG.add(label("RTX", 0.9, 0.35, [-5.0, 3.3, 0.83], "#e5e7eb", null, 70));
  root.add(gpuG);

  // M.2 SSD (asosiy platada, RAM ostida)
  const ssdG = new THREE.Group();
  ssdG.add(pbox(1.9, 0.5, 0.08, phys(0x111827, 0.4, 0.3), [-6.0, 4.4, -2.02]), pbox(1.6, 0.36, 0.1, phys(0x6b7280, 0.3, 0.85), [-6.0, 4.4, -1.95]));
  root.add(ssdG);

  // PSU qopqog'i (pastda) va PSU
  const psuG = new THREE.Group();
  psuG.add(pbox(7.6, 1.8, 4.4, phys(0x0f1115, 0.45, 0.5), [-7, 1.15, 0]));
  psuG.add(label("PSU 850W", 2.2, 0.5, [-6.4, 1.2, 2.21], "#fde68a", null, 64));
  root.add(psuG);

  /* ── Monitor (o'ngda) ── */
  const monG = new THREE.Group();
  monG.add(pbox(11, 6.4, 0.35, phys(0x0b0d12, 0.3, 0.4), [6.5, 5.6, -2.6]));
  monG.add(pbox(0.6, 2.6, 0.4, phys(0x2a2f38, 0.3, 0.8), [6.5, 1.5, -3.0]), pbox(3.6, 0.15, 2.0, phys(0x2a2f38, 0.3, 0.8), [6.5, 0.08, -2.7]));
  const scr = document.createElement("canvas"); scr.width = 512; scr.height = 288;
  const sc = scr.getContext("2d")!;
  const stex = new THREE.CanvasTexture(scr); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 4;
  const paint = (step: number, t: number) => {
    const g = sc.createLinearGradient(0, 0, 512, 288);
    g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#1e3a8a");
    sc.fillStyle = g; sc.fillRect(0, 0, 512, 288);
    // ish stoli belgilari
    ["📄", "📁", "🌐"].forEach((e, i) => { sc.font = "34px system-ui"; sc.fillText(e, 24, 56 + i * 64); });
    sc.fillStyle = "rgba(255,255,255,.08)"; sc.fillRect(0, 264, 512, 24);
    if (step >= 5) {
      const k = Math.min(1, (t % 6) / 0.6);
      sc.globalAlpha = k;
      sc.fillStyle = "#ffffff"; sc.fillRect(110, 34, 360, 210);
      sc.fillStyle = "#2563eb"; sc.fillRect(110, 34, 360, 26);
      sc.fillStyle = "#fff"; sc.font = "700 15px system-ui"; sc.fillText("Hisobot.docx", 122, 53);
      sc.fillStyle = "#94a3b8"; [80, 100, 120, 140, 160, 180].forEach((y, i) => sc.fillRect(130, y, 300 - (i % 3) * 50, 8));
      sc.globalAlpha = 1;
    }
    stex.needsUpdate = true;
  };
  paint(0, 0);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 5.9), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false }));
  screen.position.set(6.5, 5.6, -2.41);
  monG.add(screen);
  root.add(monG);

  /* ── Klaviatura va sichqoncha ── */
  const kbG = new THREE.Group();
  kbG.add(pbox(7.2, 0.35, 2.4, phys(0x1c1f26, 0.4, 0.4), [5.6, 0.18, 3.4]));
  const keyM = phys(0x2a2f38, 0.5, 0.1);
  const keyLed = pbox(7.0, 0.04, 0.05, rgb(0x38bdf8, 0.6), [5.6, 0.36, 4.62]);
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.18, 0.42), keyM, 5 * 14);
  const mtx = new THREE.Matrix4(); let ki = 0;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) { mtx.makeTranslation(2.45 + i * 0.485, 0.44, 2.45 + r * 0.47); keys.setMatrixAt(ki++, mtx); }
  kbG.add(keys, keyLed);
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), phys(0x1c1f26, 0.3, 0.3));
  mouse.scale.set(0.8, 0.42, 1.25); mouse.position.set(10.6, 0.22, 3.5);
  kbG.add(mouse);
  root.add(kbG);

  // kabellar: GPU → monitor, klaviatura → korpus, PSU → rozetka
  root.add(tube([[-10.9, 3.3, -1.0], [-11.6, 2.6, -3.2], [0, 0.2, -4.2], [6.5, 1.2, -3.3], [6.5, 4.0, -2.8]], 0.07, 0x0b0d12, 0.6, 0.1));
  root.add(tube([[2.1, 0.25, 3.0], [0, 0.1, 2.6], [-2.8, 0.3, 1.8], [-3.2, 1.0, 1.4]], 0.06, 0x0b0d12, 0.6, 0.1));

  /* ── Faol qismlar uchun "hologramma" ramka ── */
  const frame = (o: THREE.Object3D, color = 0x38bdf8) => {
    const b = new THREE.Box3().setFromObject(o);
    const s = b.getSize(new THREE.Vector3()).addScalar(0.25), c = b.getCenter(new THREE.Vector3());
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.x, s.y, s.z)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false }));
    l.position.copy(c); root.add(l); return l;
  };
  const frames = { psu: frame(psuG, 0xfacc15), cpu: frame(cpuG), ram: frame(ramG), gpu: frame(gpuG), ssd: frame(ssdG), mon: frame(monG), kb: frame(kbG, 0xfb923c) };

  /* ── Oqimlar: nurli yo'l + impulslar ── */
  type Flow = { line: THREE.Mesh; p: ReturnType<typeof packets> };
  const flow = (pts: Vec3[], color: number, n = 7): Flow => {
    const curve = new THREE.CatmullRomCurve3(pts.map((x) => new THREE.Vector3(...x)));
    const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.045, 8, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    root.add(line);
    const p = packets(pts, color, n, 0.16);
    root.add(p.g);
    return { line, p };
  };
  const flows: Flow[][] = [
    [flow([[-5.0, 1.6, 1.2], [-4.4, 3.0, 1.2], [-6.4, 6.6, -1.6], [-7.4, 6.4, -1.9]], 0xfacc15, 6), flow([[-5.0, 1.6, 1.2], [-5.6, 2.4, 0.4], [-7.2, 3.3, 0.8]], 0xfacc15, 5), flow([[-6.0, 1.6, 1.0], [-6.0, 3.0, -1.6], [-6.0, 4.4, -1.9]], 0xfacc15, 5)],
    [flow([[5.6, 0.6, 3.4], [2.0, 0.4, 2.8], [-2.8, 0.6, 1.8], [-4.0, 3.0, 0.6], [-7.6, 6.2, -1.6]], 0xfb923c, 8)],
    [flow([[-6.0, 4.4, -1.85], [-5.9, 5.2, -1.6], [-5.6, 6.2, -1.3]], 0x22d3ee, 6)],
    [flow([[-5.6, 6.6, -1.3], [-6.6, 6.9, -1.3], [-7.5, 6.4, -1.7]], 0x22d3ee, 5), flow([[-7.5, 6.0, -1.7], [-6.6, 5.7, -1.2], [-5.6, 5.8, -1.3]], 0xfde047, 5)],
    [flow([[-7.6, 6.0, -1.8], [-8.4, 5.0, -1.4], [-8.0, 4.0, -0.6], [-7.2, 3.4, 0.2]], 0x4ade80, 6)],
    [flow([[-10.9, 3.3, -1.0], [-11.6, 2.6, -3.2], [0, 0.4, -4.2], [6.5, 1.4, -3.3], [6.5, 4.0, -2.8], [6.5, 5.6, -2.3]], 0xf472b6, 10)],
  ];
  const active: (keyof typeof frames)[][] = [["psu"], ["kb", "cpu"], ["ssd", "ram"], ["cpu", "ram"], ["cpu", "gpu"], ["gpu", "mon"]];
  let step = 0;
  return {
    root,
    autoRotate: false,
    view: { radius: 25, phi: 1.2, theta: 0.1, y: 3.9, x: -1.2 },
    labelIdx: () => {
      const map: Record<string, number> = { psu: 0, cpu: 1, ram: 2, gpu: 3, ssd: 4, mon: 6, kb: 7 };
      return active[step].map((k) => map[k]);
    },
    parts: [
      { name: "Quvvat bloki (PSU)", obj: psuG, dir: [0, 0, 0], desc: "Rozetkadagi 220 V ni 12/5/3.3 V ga aylantirib, hamma qismga quvvat beradi.", href: "/hardware/psu" },
      { name: "Protsessor (CPU)", obj: cpuG, dir: [0, 0, 0], desc: "Buyruqlarni bajaradi va boshqa qismlarni boshqaradi. Ustidagi minora kuller uni sovutadi.", href: "/hardware/cpu" },
      { name: "RAM", obj: ramG, dir: [0, 0, 0], desc: "Hozir ochiq dastur va fayllar shu yerda turadi.", href: "/hardware/ram" },
      { name: "Videokarta (GPU)", obj: gpuG, dir: [0, 0, 0], desc: "Ekrandagi tasvirni chizadi.", href: "/hardware/gpu" },
      { name: "SSD (M.2)", obj: ssdG, dir: [0, 0, 0], desc: "Fayl va dasturlar doimiy saqlanadi — tok o'chsa ham yo'qolmaydi.", href: "/hardware/storage" },
      { name: "Asosiy plata", obj: mb, dir: [0, 0, 0], desc: "Hamma qismni bog'laydigan asosiy plata.", href: "/hardware/motherboard" },
      { name: "Monitor", obj: monG, dir: [0, 0, 0], desc: "Natijani ko'rsatadi.", href: "/hardware/monitor" },
      { name: "Klaviatura", obj: kbG, dir: [0, 0, 0], desc: "Buyruqlarni kiritadi.", href: "/hardware/peripherals" },
    ],
    setStep(i) { step = i; },
    tick(t, dt) {
      flows.forEach((fs, i) => fs.forEach((f) => {
        const on = i === step;
        f.p.update(t, 0.38, on);
        const mm = f.line.material as THREE.MeshBasicMaterial;
        mm.opacity += ((on ? 0.55 : 0) - mm.opacity) * Math.min(1, dt * 6);
        f.line.visible = mm.opacity > 0.01;
      }));
      Object.entries(frames).forEach(([k, l]) => {
        const on = active[step].includes(k as keyof typeof frames);
        const mm = l.material as THREE.LineBasicMaterial;
        mm.opacity += ((on ? 0.65 + Math.sin(t * 5) * 0.3 : 0) - mm.opacity) * Math.min(1, dt * 6);
        l.visible = mm.opacity > 0.01;
      });
      caseFans.forEach((f) => { f.rotation.z += dt * 6; });
      gfans.forEach((f) => { f.rotation.z += dt * (step >= 4 ? 14 : 3); });
      cpuFan.children[1].rotation.z += dt * (step >= 3 ? 14 : 5);
      ramRgb.forEach((r, i) => { const m = r.material as THREE.MeshStandardMaterial; m.color.setHSL((t * 0.08 + i * 0.1) % 1, 0.8, 0.55); m.emissive.copy(m.color); });
      (keyLed.material as THREE.MeshStandardMaterial).emissiveIntensity = step === 1 ? 1.6 + Math.sin(t * 10) * 0.6 : 0.5;
      paint(step, t);
    },
    story: [],
    steps: [
      { title: "⚡ Quvvat", text: "Quvvat bloki (PSU) asosiy plata, protsessor va videokartaga tok beradi. Usiz hech narsa ishlamaydi." },
      { title: "⌨️ Buyruq", text: "Siz faylni ochish uchun Enter ni bosdingiz — klaviatura signalni kabel orqali protsessorga yuboradi." },
      { title: "💾 Yuklash", text: "Fayl SSD da saqlanadi. U ochilishi uchun avval tezkor xotiraga (RAM) yuklanadi." },
      { title: "🧠 Hisoblash", text: "Protsessor RAM dan ma'lumotni oladi, ishlov beradi va natijani qaytarib yozadi — sekundiga milliardlab marta." },
      { title: "🎮 Chizish", text: "Protsessor videokartaga «nimani chizish kerak» buyrug'ini beradi. GPU kadrni piksellardan yig'adi — fanlar tezlashadi." },
      { title: "🖥️ Ko'rsatish", text: "Tayyor kadr kabel orqali monitorga boradi — fayl ekranda ochildi! Butun jarayon soniyaning bir qismida bo'ladi." },
    ],
  };
}

/* ───────────── Sahna yordamchilari (noutbuk, kvant kompyuter) ───────────── */
type KFlow = { line: THREE.Mesh; p: ReturnType<typeof packets> };
function kit(root: THREE.Group) {
  const phys = (c: number, rough: number, metal: number, extra: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: metal, ...extra });
  const pbox = (w: number, h: number, d: number, m: THREE.Material, p: Vec3) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.position.set(...p); return x; };
  const rgb = (c: number, i = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.3 });
  const frame = (o: THREE.Object3D, color = 0x38bdf8) => {
    root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o);
    const s = b.getSize(new THREE.Vector3()).addScalar(0.25), c = b.getCenter(new THREE.Vector3());
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.x, s.y, s.z)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false }));
    l.position.copy(c); l.visible = false; root.add(l); return l;
  };
  const flow = (pts: Vec3[], color: number, n = 7, r = 0.14): KFlow => {
    const curve = new THREE.CatmullRomCurve3(pts.map((x) => new THREE.Vector3(...x)));
    const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, r * 0.3, 8, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    line.visible = false;
    root.add(line);
    const p = packets(pts, color, n, r);
    root.add(p.g);
    return { line, p };
  };
  const ease = (dt: number) => Math.min(1, dt * 6);
  const runFlows = (flows: KFlow[][], step: number, t: number, dt: number, speed = 0.38) => flows.forEach((fs, i) => fs.forEach((f) => {
    const on = i === step;
    f.p.update(t, speed, on);
    const m = f.line.material as THREE.MeshBasicMaterial;
    m.opacity += ((on ? 0.5 : 0) - m.opacity) * ease(dt);
    f.line.visible = m.opacity > 0.01;
  }));
  const runFrames = (frames: Record<string, THREE.LineSegments>, act: string[], t: number, dt: number) => Object.entries(frames).forEach(([k, l]) => {
    const on = act.includes(k);
    const m = l.material as THREE.LineBasicMaterial;
    m.opacity += ((on ? 0.65 + Math.sin(t * 5) * 0.3 : 0) - m.opacity) * ease(dt);
    l.visible = m.opacity > 0.01;
  });
  const screen = (w: number, h: number, cw: number, ch: number) => {
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const ctx = cv.getContext("2d")!;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    return { mesh, ctx, tex };
  };
  return { phys, pbox, rgb, frame, flow, runFlows, runFrames, screen };
}

/* ───────────── Noutbuk: ichida nima bor (klaviatura qismi shaffof) ───────────── */
function laptop(): Model {
  const root = new THREE.Group();
  const K = kit(root);
  const { phys, pbox, rgb } = K;
  const alu = phys(0xc3c9d2, 0.32, 0.85);
  root.add(pbox(26, 0.4, 15, phys(0x3b2a1f, 0.55, 0.05, { clearcoat: 0.4 }), [0, -0.2, 0]));

  // korpus (alyuminiy)
  const chassis = new THREE.Group();
  chassis.add(pbox(12.4, 0.12, 8.4, alu, [0, 0.06, 0]), pbox(12.4, 0.5, 0.1, alu, [0, 0.31, 4.15]), pbox(12.4, 0.5, 0.1, alu, [0, 0.31, -4.15]), pbox(0.1, 0.5, 8.4, alu, [-6.15, 0.31, 0]), pbox(0.1, 0.5, 8.4, alu, [6.15, 0.31, 0]));
  const ventM = phys(0x0b0d12, 0.6, 0.2);
  [-1, 1].forEach((sx) => { for (let i = 0; i < 8; i++) chassis.add(pbox(0.1, 0.25, 0.12, ventM, [sx * (4.0 + i * 0.2), 0.32, -4.17])); });
  [-1, 1].forEach((sx) => chassis.add(pbox(0.5, 0.2, 2.6, phys(0x1f2430, 0.6, 0.2), [sx * 5.7, 0.22, 0.2])));
  root.add(chassis);

  // asosiy plata
  const board = new THREE.Group();
  board.add(pbox(7.4, 0.05, 3.4, phys(0x0f3d2a, 0.5, 0.2), [0, 0.18, -2.0]));
  [[-2.8, -3.2], [-2.2, -1.0], [2.0, -3.3], [3.1, -2.6], [-3.2, -2.2], [1.0, -0.6]].forEach(([x, z]) => board.add(pbox(0.35, 0.06, 0.25, phys(0x2a2f38, 0.4, 0.5), [x, 0.23, z])));
  board.add(pbox(0.8, 0.05, 0.6, phys(0x9ca3af, 0.3, 0.8), [-2.5, 0.23, -0.8]));
  root.add(board);

  const soc = new THREE.Group();
  soc.add(pbox(1.5, 0.06, 1.5, phys(0x14532d, 0.5, 0.2), [0, 0.23, -2.0]), pbox(1.2, 0.1, 1.2, phys(0xc8ced8, 0.25, 0.9), [0, 0.3, -2.0]));
  soc.add(label("SoC", 0.9, 0.35, [0, 0.36, -2.0], "#111827", null, 64, [-Math.PI / 2, 0, 0]));
  root.add(soc);

  const ram = new THREE.Group();
  [[-1.2, -2.45], [-1.2, -1.55], [1.2, -2.45], [1.2, -1.55]].forEach(([x, z]) => ram.add(pbox(0.6, 0.08, 0.75, phys(0x111318, 0.35, 0.5), [x, 0.25, z])));
  root.add(ram);

  const ssd = new THREE.Group();
  ssd.add(pbox(2.0, 0.05, 0.6, phys(0x111827, 0.4, 0.3), [2.5, 0.23, -0.75]), pbox(0.6, 0.06, 0.45, phys(0x6b7280, 0.3, 0.85), [2.0, 0.27, -0.75]), pbox(0.9, 0.06, 0.45, phys(0x1f2937, 0.4, 0.4), [2.9, 0.27, -0.75]));
  root.add(ssd);

  // sovutish: mis issiqlik quvuri + 2 ta fan + radiator
  const cool = new THREE.Group();
  const fans: THREE.Object3D[] = [];
  const copper = phys(0xb87333, 0.3, 0.9);
  [-1, 1].forEach((sx) => {
    const f = fan(0.8, 0.2, 0x1b1f2a, 0x3b4252); f.rotation.x = -Math.PI / 2; f.position.set(sx * 4.7, 0.3, -2.4); cool.add(f); fans.push(f.children[1]);
    cool.add(tube([[sx * 0.4, 0.38, -2.0], [sx * 1.8, 0.4, -3.0], [sx * 3.6, 0.38, -3.2], [sx * 4.7, 0.38, -3.45]], 0.09, 0xb87333, 0.3, 0.9));
    for (let i = 0; i < 9; i++) cool.add(pbox(0.06, 0.32, 0.45, copper, [sx * (4.0 + i * 0.17), 0.3, -3.75]));
  });
  root.add(cool);

  const bat = new THREE.Group();
  [-3.7, 0, 3.7].forEach((x) => bat.add(pbox(3.4, 0.26, 3.0, phys(0x1e293b, 0.45, 0.3), [x, 0.26, 2.15])));
  bat.add(label("Batareya · 72 Wh", 3.4, 0.5, [0, 0.4, 2.15], "#fde68a", null, 60, [-Math.PI / 2, 0, 0]));
  root.add(bat);

  const ports = new THREE.Group();
  const portM = phys(0x0b0d12, 0.5, 0.3);
  [-2.2, -1.3].forEach((z) => ports.add(pbox(0.12, 0.13, 0.5, portM, [-6.2, 0.3, z])));
  ports.add(pbox(0.12, 0.13, 0.5, portM, [6.2, 0.3, -1.8]));
  root.add(ports);

  // klaviatura qismi — ichini ko'rsatish uchun shaffof
  const kb = new THREE.Group();
  const deck = pbox(12.4, 0.05, 8.4, phys(0xdfe5ee, 0.1, 0.1, { transparent: true, opacity: 0.1, depthWrite: false }), [0, 0.6, 0]);
  deck.raycast = () => {};
  kb.add(deck);
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.08, 0.55), phys(0x334155, 0.5, 0.1, { transparent: true, opacity: 0.3, depthWrite: false }), 5 * 14);
  const mtx = new THREE.Matrix4(); let ki = 0;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) { mtx.makeTranslation(-4.68 + i * 0.72, 0.67, -3.3 + r * 0.64); keys.setMatrixAt(ki++, mtx); }
  const pad = pbox(4.4, 0.03, 2.5, phys(0xe2e8f0, 0.2, 0.2, { transparent: true, opacity: 0.25, depthWrite: false }), [0, 0.64, 2.3]);
  const kbLed = pbox(10.2, 0.02, 0.04, rgb(0x38bdf8, 0.8), [0, 0.66, -0.35]);
  kb.add(keys, pad, kbLed);
  root.add(kb);

  // qopqoq + ekran
  const lid = new THREE.Group();
  lid.position.set(0, 0.45, -4.2); lid.rotation.x = -0.22;
  lid.add(pbox(12.4, 8.0, 0.18, alu, [0, 4.0, -0.1]), pbox(12.2, 7.8, 0.02, phys(0x0b0d12, 0.2, 0.1), [0, 4.0, 0.0]));
  const S = K.screen(11.6, 7.2, 640, 400);
  S.mesh.position.set(0, 4.1, 0.02);
  lid.add(S.mesh, pbox(0.12, 0.12, 0.02, phys(0x111827, 0.2, 0.2), [0, 7.85, 0.02]));
  root.add(lid);
  root.add(pbox(9.0, 0.3, 0.3, phys(0x2a2f38, 0.3, 0.8), [0, 0.45, -4.2]));
  root.add(tube([[0.5, 0.32, -2.2], [0.5, 0.36, -3.6], [0, 0.5, -4.2], [0, 1.6, -4.45]], 0.05, 0x9ca3af, 0.4, 0.3));

  const paint = (step: number, k: number) => {
    const c = S.ctx, W = 640, H = 400;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1e1b4b"); g.addColorStop(1, "#0e7490");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, 0, W, 26);
    c.fillStyle = "#e5e7eb"; c.font = "600 15px system-ui";
    c.fillText(step === 0 ? "🔌 Zaryadlanmoqda · 87%" : "🔋 87%", W - 200, 18);
    if (step === 4) { c.fillStyle = "#fdba74"; c.fillText("🌡 SoC 78 °C · fan 4200 rpm", 14, 18); }
    ["📄", "📁", "🌐"].forEach((e, i) => { c.font = "40px system-ui"; c.fillText(e, 26, 84 + i * 76); });
    if (step >= 5) {
      c.globalAlpha = k;
      c.fillStyle = "#ffffff"; c.fillRect(140, 50, 440, 300);
      c.fillStyle = "#2563eb"; c.fillRect(140, 50, 440, 32);
      c.fillStyle = "#fff"; c.font = "700 17px system-ui"; c.fillText("Hisobot.docx", 154, 72);
      c.fillStyle = "#94a3b8"; [110, 136, 162, 188, 214, 240, 266].forEach((y, i) => c.fillRect(164, y, 380 - (i % 3) * 60, 10));
      c.globalAlpha = 1;
    }
    S.tex.needsUpdate = true;
  };

  const frames = { bat: K.frame(bat, 0xfacc15), board: K.frame(board), soc: K.frame(soc), ram: K.frame(ram), ssd: K.frame(ssd), cool: K.frame(cool, 0xf97316), scr: K.frame(S.mesh), kb: K.frame(keys, 0xfb923c) };
  const F = K.flow;
  const flows = [
    [F([[-3.7, 0.45, 2.2], [-2.2, 0.4, 0.4], [-0.7, 0.36, -1.5]], 0xfacc15, 6), F([[0, 0.45, 2.2], [0, 0.4, 0.3], [0, 0.38, -1.3]], 0xfacc15, 6), F([[3.7, 0.45, 2.2], [2.2, 0.4, 0.4], [0.7, 0.36, -1.5]], 0xfacc15, 6)],
    [F([[0, 0.7, 2.3], [0, 0.55, 0.4], [0, 0.42, -1.4]], 0xfb923c, 7), F([[2.8, 0.72, -1.4], [1.6, 0.5, -1.8], [0.6, 0.4, -2.0]], 0xfb923c, 5)],
    [F([[3.2, 0.32, -0.75], [2.2, 0.34, -1.2], [1.3, 0.34, -1.55]], 0x22d3ee, 6)],
    [F([[1.2, 0.34, -2.45], [0.8, 0.4, -2.3], [0.3, 0.4, -2.1]], 0x22d3ee, 5), F([[-0.3, 0.4, -1.9], [-0.8, 0.4, -1.7], [-1.2, 0.34, -1.55]], 0xfde047, 5)],
    [F([[-0.3, 0.45, -2.0], [-1.8, 0.48, -3.0], [-3.6, 0.46, -3.2], [-4.7, 0.44, -3.5], [-4.9, 0.4, -4.4]], 0xef4444, 7), F([[0.3, 0.45, -2.0], [1.8, 0.48, -3.0], [3.6, 0.46, -3.2], [4.7, 0.44, -3.5], [4.9, 0.4, -4.4]], 0xef4444, 7)],
    [F([[0.5, 0.4, -2.0], [0.5, 0.42, -3.6], [0, 0.55, -4.0], [0, 1.46, -4.27], [0, 2.92, -4.6], [0, 4.48, -4.95]], 0xf472b6, 9)],
  ];
  const active = [["bat", "board"], ["kb", "soc"], ["ssd", "ram"], ["soc", "ram"], ["cool", "soc"], ["soc", "scr"]];
  const lmap: Record<string, number> = { bat: 0, soc: 1, ram: 2, ssd: 3, cool: 4, scr: 5, kb: 6, board: 7 };
  let step = 0, stepT = -1, painted = -1;
  return {
    root,
    autoRotate: false,
    view: { radius: 25, phi: 1.1, theta: 0.3, y: 3.0, x: 0 },
    labelIdx: () => active[step].map((k) => lmap[k]),
    parts: [
      { name: "Batareya", obj: bat, dir: [0, 0, 0], desc: "Noutbukning «quvvat bloki» — litiy-ion batareya. Zaryadlovchi ulanganda u platani ta'minlaydi va o'zi ham to'ladi." },
      { name: "SoC (CPU + GPU bitta chipda)", obj: soc, dir: [0, 0, 0], desc: "«Tizim bitta chipda»: protsessor, videoyadro va xotira boshqaruvchisi bitta kristallda. Kam quvvat sarflaydi, batareya uzoqroq yetadi.", href: "/hardware/cpu" },
      { name: "RAM (platga kavsharlangan)", obj: ram, dir: [0, 0, 0], desc: "LPDDR xotira chiplari platga kavsharlangan — tez va tejamkor, lekin keyin qo'shib yoki almashtirib bo'lmaydi.", href: "/hardware/ram" },
      { name: "SSD (M.2)", obj: ssd, dir: [0, 0, 0], desc: "M.2 NVMe disk — fayl va dasturlar shu yerda doimiy saqlanadi.", href: "/hardware/storage" },
      { name: "Sovutish", obj: cool, dir: [0, 0, 0], desc: "Mis issiqlik quvuri chipdan issiqlikni olib ketadi, kichik fanlar uni orqadagi tirqishlardan chiqarib yuboradi.", href: "/hardware/cooling" },
      { name: "Ekran", obj: lid, dir: [0, 0, 0], desc: "Ekran qopqoqqa o'rnatilgan va tasvirni sharnir ichidagi ingichka kabel orqali oladi.", href: "/hardware/monitor" },
      { name: "Klaviatura va sensorli panel", obj: kb, dir: [0, 0, 0], desc: "Ichi ko'rinishi uchun shaffof qilib ko'rsatilgan. Bosishlar plata orqali SoC ga boradi.", href: "/hardware/peripherals" },
      { name: "Asosiy plata", obj: board, dir: [0, 0, 0], desc: "Noutbukda kichik va zich: deyarli barcha chiplar bitta platada.", href: "/hardware/motherboard" },
      { name: "Portlar (USB-C)", obj: ports, dir: [0, 0, 0], desc: "Zaryadlash, monitor ulash va ma'lumot uzatish — hammasi USB-C orqali.", href: "/hardware/ports" },
    ],
    setStep(i) { step = i; stepT = -1; },
    tick(t, dt) {
      if (stepT < 0) stepT = t;
      K.runFlows(flows, step, t, dt);
      K.runFrames(frames, active[step], t, dt);
      fans.forEach((f) => { f.rotation.z += dt * (step === 4 ? 16 : step >= 3 ? 7 : 3); });
      (kbLed.material as THREE.MeshStandardMaterial).emissiveIntensity = step === 1 ? 1.6 + Math.sin(t * 10) * 0.6 : 0.6;
      if (painted !== step || t - stepT < 0.8) { paint(step, Math.min(1, (t - stepT) / 0.6)); painted = step; }
    },
    story: [],
    steps: [
      { title: "⚡ Quvvat", text: "Noutbukda alohida quvvat bloki yo'q — tokni batareya beradi. Zaryadlovchi ulanganda u platani ta'minlaydi va batareyani to'ldiradi." },
      { title: "⌨️ Buyruq", text: "Siz sensorli panelda faylni ikki marta bosdingiz — signal plata orqali SoC ga boradi." },
      { title: "💾 Yuklash", text: "Fayl SSD dan RAM ga yuklanadi. Noutbukda RAM ko'pincha platga kavsharlangan — keyin almashtirib bo'lmaydi." },
      { title: "🧠 Hisoblash", text: "SoC — protsessor va videoyadro bitta chipda. Ma'lumot RAM bilan SoC orasida aylanadi; joy va energiya tejaladi." },
      { title: "🌀 Sovutish", text: "Chip qizib ketmasligi uchun issiqlik mis quvur orqali fanlarga boradi va orqadagi tirqishlardan chiqariladi. Fanlar tezlashadi." },
      { title: "🖥️ Ko'rsatish", text: "Videoyadro kadrni chizadi, u sharnir ichidagi kabel orqali ekranga boradi — fayl ochildi!" },
    ],
  };
}

/* ───────────── Kvant kompyuter: kriostat («qandil»), kubitlar, natija ───────────── */
function quantum(): Model {
  const root = new THREE.Group();
  const K = kit(root);
  const { phys, pbox, rgb } = K;
  const gold = phys(0xd4a017, 0.22, 1, { clearcoat: 0.3 });
  const darkM = phys(0x1f2937, 0.5, 0.5);
  const disc = (r: number, h: number, m: THREE.Material, p: Vec3) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48), m); x.position.set(...p); return x; };
  root.add(pbox(30, 0.3, 14, phys(0x111827, 0.75, 0.15), [1.5, -0.15, 0]));
  const cx = -4;

  const rig = new THREE.Group();
  rig.add(pbox(0.4, 11.2, 0.4, darkM, [cx - 3.8, 5.6, -3]), pbox(0.4, 11.2, 0.4, darkM, [cx + 3.8, 5.6, -3]), pbox(8.0, 0.45, 0.45, darkM, [cx, 11.0, -3]), pbox(0.5, 0.45, 3.0, darkM, [cx, 11.0, -1.5]));
  root.add(rig);

  const cryo = new THREE.Group();
  cryo.add(disc(3.4, 0.4, gold, [cx, 10.6, 0]));
  const ys = [9.6, 8.0, 6.5, 5.0, 3.6], rs = [3.0, 2.6, 2.2, 1.8, 1.4];
  const temps = ["50 K", "4 K", "0.8 K", "100 mK", "15 mK"];
  let prevY = 10.6, prevR = 3.4;
  ys.forEach((y, i) => {
    cryo.add(disc(rs[i], 0.18, gold, [cx, y, 0]));
    const rr = Math.min(prevR, rs[i]) * 0.78;
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.3; cryo.add(disc(0.07, prevY - y, gold, [cx + Math.cos(a) * rr, (prevY + y) / 2, Math.sin(a) * rr])); }
    if (i < 4) cryo.add(disc(0.3, 0.6, gold, [cx - rs[i] * 0.45, y - 0.4, -rs[i] * 0.3]));
    cryo.add(label(temps[i], 1.5, 0.42, [cx + rs[i] + 0.95, y, 0.3], "#fde68a", null, 56));
    prevY = y; prevR = rs[i];
  });
  cryo.add(disc(0.22, 1.2, gold, [cx, 3.0, 0]));
  root.add(cryo);

  const chip = new THREE.Group();
  chip.add(pbox(1.8, 1.6, 0.5, gold, [cx, 1.6, 0]), pbox(1.3, 1.1, 0.05, phys(0x0f172a, 0.3, 0.4), [cx, 1.6, 0.27]));
  const qubits: THREE.Mesh[] = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const d = dot(0x22d3ee, 0.08); d.position.set(cx - 0.45 + i * 0.3, 1.8 - r * 0.4, 0.31); chip.add(d); qubits.push(d); }
  chip.add(label("QPU", 0.7, 0.25, [cx, 2.25, 0.27], "#fde68a", null, 56));
  root.add(chip);

  const coax = new THREE.Group();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2;
    const pts: Vec3[] = [[cx + Math.cos(a) * 2.6, 10.8, Math.sin(a) * 2.6]];
    ys.forEach((y, i) => pts.push([cx + Math.cos(a) * rs[i] * 0.55, y, Math.sin(a) * rs[i] * 0.55]));
    pts.push([cx + Math.cos(a) * 0.35, 2.4, Math.sin(a) * 0.2]);
    coax.add(tube(pts, 0.035, k % 2 ? 0xd1d5db : 0xb87333, 0.3, 0.9));
  }
  root.add(coax);

  // Bloch sferalari — kubit holatining ko'rgazmali sxemasi
  const bloch = new THREE.Group();
  const B: Vec3[] = [[0.8, 6.9, 0.6], [3.4, 6.9, 0.6]];
  const arrows: THREE.Group[] = [];
  B.forEach((p, i) => {
    const g = new THREE.Group(); g.position.set(...p);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.16, toneMapped: false, depthWrite: false })));
    const eq = new THREE.Mesh(new THREE.TorusGeometry(1, 0.015, 8, 72), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, toneMapped: false })); eq.rotation.x = Math.PI / 2; g.add(eq);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.3, 6), new THREE.MeshBasicMaterial({ color: 0x94a3b8, toneMapped: false })));
    const arr = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.82, 12), rgb(0xf472b6, 1.6)); shaft.position.y = 0.41;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 16), rgb(0xf472b6, 1.6)); head.position.y = 0.92;
    arr.add(shaft, head); g.add(arr); arrows.push(arr);
    g.add(label("|0⟩", 0.7, 0.35, [0, 1.35, 0], "#e0f2fe", null, 64), label("|1⟩", 0.7, 0.35, [0, -1.35, 0], "#e0f2fe", null, 64), label(`q${i}`, 0.6, 0.3, [1.15, -0.9, 0], "#94a3b8", null, 56));
    bloch.add(g);
  });
  root.add(bloch);
  const up = new THREE.Vector3(0, 1, 0), dirV = new THREE.Vector3();
  const th = [0, 0];
  const setArrow = (i: number, theta: number, phi: number) => { dirV.set(Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)).normalize(); arrows[i].quaternion.setFromUnitVectors(up, dirV); };

  // boshqaruv elektronikasi (klassik kompyuter)
  const rack = new THREE.Group();
  rack.add(pbox(2.4, 6.2, 2.0, phys(0x0f172a, 0.4, 0.5), [6.4, 3.1, -0.4]));
  const leds: THREE.Mesh[] = [];
  for (let r = 0; r < 9; r++) { const m = pbox(1.9, 0.08, 0.04, rgb(r % 3 === 0 ? 0x22c55e : 0x38bdf8, 1.2), [6.4, 0.9 + r * 0.58, 0.62]); rack.add(m); leds.push(m); }
  rack.add(label("Boshqaruv", 2.0, 0.34, [6.4, 6.0, 0.62], "#cbd5e1", null, 52));
  root.add(rack);
  [-0.3, 0, 0.3].forEach((dz) => root.add(tube([[6.2, 6.2, -0.6 + dz], [5.0, 9.6, -1.0 + dz], [1.5, 11.5, -1.0 + dz], [cx + 2.6, 10.9, -0.4 + dz]], 0.06, 0x334155, 0.5, 0.3)));

  // monitor
  const mon = new THREE.Group();
  mon.add(pbox(4.8, 0.2, 2.6, phys(0x3b2a1f, 0.55, 0.05), [10.5, 2.6, 0.4]));
  [[-2.2, -1.1], [2.2, -1.1], [-2.2, 1.1], [2.2, 1.1]].forEach(([dx, dz]) => mon.add(pbox(0.14, 2.5, 0.14, darkM, [10.5 + dx, 1.25, 0.4 + dz])));
  mon.add(pbox(4.6, 2.9, 0.16, phys(0x0b0d12, 0.3, 0.4), [10.5, 4.6, 0.0]), pbox(0.3, 1.1, 0.25, phys(0x2a2f38, 0.3, 0.8), [10.5, 3.2, -0.05]));
  const S = K.screen(4.4, 2.7, 512, 314);
  S.mesh.position.set(10.5, 4.6, 0.09);
  mon.add(S.mesh);
  root.add(mon);

  const paint = (step: number, k: number) => {
    const c = S.ctx, W = 512, H = 314;
    c.fillStyle = "#0b1120"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#e2e8f0"; c.font = "700 20px system-ui";
    if (step < 5) {
      c.fillText("Kvant dastur (2 kubit)", 18, 34);
      c.strokeStyle = "#64748b"; c.lineWidth = 3;
      [120, 210].forEach((y, i) => { c.beginPath(); c.moveTo(70, y); c.lineTo(470, y); c.stroke(); c.fillStyle = "#94a3b8"; c.font = "600 18px system-ui"; c.fillText(`q${i}`, 22, y + 6); });
      const hl = (on: boolean) => (on ? "#f472b6" : "#38bdf8");
      c.fillStyle = hl(step === 2); c.fillRect(120, 95, 50, 50); c.fillStyle = "#0b1120"; c.font = "800 26px system-ui"; c.fillText("H", 136, 130);
      c.fillStyle = hl(step === 3); c.strokeStyle = hl(step === 3); c.lineWidth = 3;
      c.beginPath(); c.arc(260, 120, 9, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(260, 120); c.lineTo(260, 228); c.stroke();
      c.beginPath(); c.arc(260, 210, 18, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(242, 210); c.lineTo(278, 210); c.stroke();
      [120, 210].forEach((y) => { c.fillStyle = hl(step === 4); c.fillRect(370, y - 25, 50, 50); c.fillStyle = "#0b1120"; c.font = "800 22px system-ui"; c.fillText("M", 383, y + 8); });
      c.fillStyle = "#94a3b8"; c.font = "500 16px system-ui";
      c.fillText(["Kriostat sovumoqda… 15 mK", "Impulslar yuborilmoqda…", "H: superpozitsiya (0 va 1 bir vaqtda)", "CNOT: kubitlar chigallashdi", "O'lchash: har kubit 0 yoki 1 bo'ladi"][step], 18, 290);
    } else {
      c.fillText("Natija: 1000 marta o'lchash", 18, 34);
      const vals = [0.49, 0.01, 0.01, 0.49], labs = ["00", "01", "10", "11"];
      vals.forEach((v, i) => {
        const x = 60 + i * 110, h = 400 * v * k;
        c.fillStyle = v > 0.1 ? "#22d3ee" : "#475569"; c.fillRect(x, 260 - h, 70, Math.max(2, h));
        c.fillStyle = "#e2e8f0"; c.font = "600 17px system-ui"; c.fillText(labs[i], x + 20, 285); c.fillText(Math.round(v * 100 * k) + "%", x + 18, 252 - h);
      });
    }
    S.tex.needsUpdate = true;
  };

  const frames = { cryo: K.frame(cryo, 0x60a5fa), chip: K.frame(chip), coax: K.frame(coax, 0xfb923c), bloch: K.frame(bloch, 0xe879f9), rack: K.frame(rack, 0x4ade80), mon: K.frame(mon, 0xf472b6) };
  const F = K.flow;
  const ctrl: Vec3[] = [[6.2, 6.3, -0.6], [5.0, 9.6, -1.0], [1.5, 11.5, -1.0], [cx + 2.6, 10.9, -0.4], [cx + 1.6, 9.8, 0.8], [cx + 1.25, 8.1, 0.7], [cx + 1.0, 6.6, 0.6], [cx + 0.8, 5.1, 0.5], [cx + 0.55, 3.7, 0.45], [cx, 2.4, 0.45]];
  const flows = [
    [F([[cx, 11.2, 3.3], [cx, 9.8, 3.15], [cx, 8.2, 2.75], [cx, 6.7, 2.35], [cx, 5.2, 1.95], [cx, 3.8, 1.55], [cx, 2.4, 0.6]], 0x60a5fa, 9, 0.16)],
    [F(ctrl, 0xfb923c, 10)],
    [F([[cx + 0.6, 1.8, 0.4], [-1.6, 4.2, 1.0], [0.8, 6.9, 0.6]], 0x22d3ee, 6), F([[cx + 0.6, 1.4, 0.4], [0.5, 3.6, 1.2], [3.4, 6.9, 0.6]], 0x22d3ee, 6)],
    [F([[0.8, 6.9, 0.6], [2.1, 7.6, 1.1], [3.4, 6.9, 0.6]], 0xe879f9, 6), F([[3.4, 6.9, 0.6], [2.1, 6.2, 1.1], [0.8, 6.9, 0.6]], 0xe879f9, 6)],
    [F([...ctrl].reverse(), 0x4ade80, 10)],
    [F([[7.6, 4.6, 0.2], [8.6, 4.3, 0.4], [9.4, 4.6, 0.3]], 0xf472b6, 5)],
  ];
  const active = [["cryo"], ["rack", "coax"], ["chip", "bloch"], ["bloch"], ["chip", "rack"], ["mon"]];
  const lmap: Record<string, number> = { cryo: 0, chip: 1, coax: 2, bloch: 3, rack: 4, mon: 5 };
  let step = 0, stepT = -1, painted = -1;
  return {
    root,
    autoRotate: false,
    view: { radius: 25, phi: 1.22, theta: 0.1, y: 5.4, x: 3 },
    labelIdx: () => active[step].map((k) => lmap[k]),
    parts: [
      { name: "Kriostat (sovutgich)", obj: [cryo, rig], dir: [0, 0, 0], desc: "Oltin qoplangan pog'onalar («qandil») chipni bosqichma-bosqich sovutadi: 50 K → 4 K → … → 15 mK (−273,14 °C). Bu koinot bo'shlig'idan ham sovuqroq." },
      { name: "Kvant protsessor (QPU)", obj: chip, dir: [0, 0, 0], desc: "Eng pastdagi o'ta o'tkazgich chip. Undagi har bir nuqta — kubit." },
      { name: "Koaksial kabellar", obj: coax, dir: [0, 0, 0], desc: "Mikroto'lqin impulslarini chipga olib boradi va o'lchash signallarini yuqoriga qaytaradi." },
      { name: "Kubit holati (Bloch sferasi)", obj: bloch, dir: [0, 0, 0], desc: "Kubit holatining sxemasi: strelka tepada — 0, pastda — 1, ekvatorda — superpozitsiya (0 va 1 aralash)." },
      { name: "Boshqaruv elektronikasi", obj: rack, dir: [0, 0, 0], desc: "Oddiy (klassik) kompyuter va generatorlar: dasturni impulslarga aylantiradi, natijani o'qiydi." },
      { name: "Monitor", obj: mon, dir: [0, 0, 0], desc: "Kvant dastur sxemasi va natijalar gistogrammasi.", href: "/hardware/monitor" },
    ],
    setStep(i) { step = i; stepT = -1; },
    tick(t, dt) {
      if (stepT < 0) stepT = t;
      K.runFlows(flows, step, t, dt, 0.3);
      K.runFrames(frames, active[step], t, dt);
      const e = Math.min(1, dt * 4);
      const outcome = Math.sin(Math.floor(t / 2.5) * 12.9898) > 0 ? 0 : Math.PI;
      for (let i = 0; i < 2; i++) {
        let target = 0, phi = 0;
        if (step === 2) { target = Math.PI / 2; phi = t * 1.6 + i * 1.3; }
        else if (step === 3) { target = Math.PI / 2; phi = t * 1.6; }
        else if (step >= 4) target = outcome;
        th[i] += (target - th[i]) * e;
        setArrow(i, th[i], phi);
      }
      qubits.forEach((q, i) => { (q.material as THREE.MeshStandardMaterial).emissiveIntensity = step >= 2 && step <= 4 ? 1.4 + Math.sin(t * 6 + i) : 1.2; });
      leds.forEach((l, i) => { (l.material as THREE.MeshStandardMaterial).emissiveIntensity = step === 1 || step === 4 ? (Math.sin(t * 12 + i * 1.7) > 0 ? 2.2 : 0.3) : 1.0; });
      if (painted !== step || t - stepT < 1.2) { paint(step, Math.min(1, (t - stepT) / 1.0)); painted = step; }
    },
    story: [],
    steps: [
      { title: "❄️ Sovutish", text: "Kriostat chipni −273,14 °C gacha (15 mK) sovutadi — koinot bo'shlig'idan ham sovuq. Shunda kubitlar tashqi shovqindan himoyalanadi." },
      { title: "🎛️ Boshqaruv", text: "Oddiy (klassik) kompyuter kvant dasturni mikroto'lqin impulslariga aylantirib, koaksial kabellar orqali chipga yuboradi." },
      { title: "⚛️ Superpozitsiya", text: "H amali kubitni bir vaqtda 0 va 1 holatiga keltiradi. Bloch sferasida strelka ekvatorda aylanadi." },
      { title: "🔗 Chigallik", text: "CNOT amali kubitlarni bog'laydi: endi birining natijasi ikkinchisiniki bilan doim mos keladi." },
      { title: "📏 O'lchash", text: "O'lchanganda superpozitsiya yo'qoladi: har kubit 0 yoki 1 bo'lib qoladi. Signal yuqoriga, klassik kompyuterga qaytadi." },
      { title: "📊 Natija", text: "Dastur minglab marta takrorlanadi va natija ehtimollik gistogrammasi bo'ladi: 00 va 11 ~50% dan. Kvant kompyuter oddiy kompyuterni almashtirmaydi — u molekulalarni modellash, optimallash kabi maxsus masalalar uchun." },
    ],
  };
}

export const MODELS: Record<string, () => Model> = { cpu, ram, motherboard, gpu, storage, psu, cooling, monitor, peripherals, ports, overview, "overview-laptop": laptop, "overview-quantum": quantum };
