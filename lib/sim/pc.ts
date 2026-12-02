import * as THREE from "three";
import { box, cyl, fan, grp, label, mat, plug } from "./geo";
import type { BootReport, PartDef, Scenario, SlotDef, Vec3 } from "./types";

/* Koordinatalar (sm). Korpusning ochiq tomoni +z (kameraga qaragan).
   x: orqa (-) → old (+). y: pastdan yuqoriga. z: asosiy plata tekisligi (-8) → yon panel (+10.5). */

const BOARD_C: Vec3 = [-6.25, 26.2, -8.0];

/* Element (feature) — hover/bosilganda alohida ma'lumot beradigan qism ichidagi bo'lak */
function feat(name: string, desc: string, ...kids: THREE.Object3D[]) {
  const g = grp(...kids);
  g.userData.feature = { name, desc };
  return g;
}
const glowM = (c: number, i = 1.2) => ({ emissive: c, emissiveIntensity: i });

/* Zamonaviy ATX asosiy plata (Z890 / LGA1851 uslubida) */
function motherboard() {
  const g = new THREE.Group();
  const PCB = 0x15181f;
  g.add(box(30.5, 24.4, 0.4, PCB, [0, 0, 0], 0.75, 0.15));
  // bezak chiziqlar (silkscreen)
  [[-3.6, -4.2], [5.2, -11.6], [-2, 7.6]].forEach(([x, y]) => g.add(box(9, 0.05, 0.02, 0x2c3442, [x, y, 0.21])));

  // CPU soketi: kontaktlar maydoni, ramka, richag
  g.add(feat("CPU soketi — LGA1851",
    "Protsessor shu yerga qo'yiladi. Ichida 1851 ta mayda prujinali kontakt bor — ularga barmoq tegizmang! Richag ko'tariladi, ramka ochiladi, protsessor burchagidagi uchburchak belgini soketdagi belgiga moslab qo'yiladi.",
    box(3.6, 3.6, 0.03, 0xb08a3c, [1.25, 2.8, 0.22], 0.35, 0.85),
    box(5.4, 0.75, 0.32, 0xc9ced6, [1.25, 5.13, 0.36], 0.25, 0.9),
    box(5.4, 0.75, 0.32, 0xc9ced6, [1.25, 0.47, 0.36], 0.25, 0.9),
    box(0.75, 3.9, 0.32, 0xc9ced6, [-1.33, 2.8, 0.36], 0.25, 0.9),
    box(0.75, 3.9, 0.32, 0xc9ced6, [3.83, 2.8, 0.36], 0.25, 0.9),
    cyl(0.09, 0.09, 5.6, 0xdfe3ea, [4.45, 2.8, 0.42], "y", 0.25, 0.9, 10),
    box(0.25, 0.7, 0.25, 0xdfe3ea, [4.45, -0.15, 0.55], 0.3, 0.9),
  ));

  // VRM radiatorlari (qovurg'ali)
  const vrm = (w: number, h: number, x: number, y: number, horiz: boolean) => {
    const k = grp(box(w, h, 1.4, 0x2b3039, [x, y, 0.9], 0.35, 0.8));
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = -0.5 + (i + 0.5) / n;
      k.add(horiz ? box(w, 0.12, 0.35, 0x3d4350, [x, y + t * h * 0.9, 1.75], 0.3, 0.85) : box(0.12, h, 0.35, 0x3d4350, [x + t * w * 0.9, y, 1.75], 0.3, 0.85));
    }
    return k;
  };
  g.add(feat("VRM radiatorlari (quvvat bosqichlari)",
    "VRM — protsessorga keladigan 12 V ni ~1.2 V ga aylantiruvchi quvvat bosqichlari. Kuchli protsessorlar ko'p tok tortadi, shuning uchun bu yer qiziydi — ustida alyumin radiator bor.",
    vrm(9.6, 2.0, 0.9, 9.3, false), vrm(2.2, 7.6, -5.6, 3.8, true)));

  // orqa I/O qopqog'i (RGB) va portlar
  const io = grp(
    box(3.0, 12.6, 2.6, 0x1d2129, [-13.65, 5.6, 1.4], 0.4, 0.6),
    box(0.12, 11.6, 0.5, 0x7c5cff, [-12.1, 5.6, 2.2], 0.3, 0.1, glowM(0x7c5cff, 1.6)),
    label("AKADEMIYA", 10, 1.2, [-13.65, 5.6, 2.72], "#cbd5ff", null, 70, [0, 0, Math.PI / 2]),
  );
  [[10.6, 0x15171c, 1.6], [8.6, 0x2f6fe0, 1.0], [7.0, 0xd23c3c, 1.0], [5.4, 0x2f6fe0, 1.0], [3.6, 0x15171c, 1.3], [1.6, 0xd9b44a, 0.7]].forEach(([y, c, h]) =>
    io.add(box(0.7, h, 1.6, c, [-15.4, y, 1.2], 0.4, c === 0xd9b44a ? 0.9 : 0.2)));
  g.add(feat("Orqa I/O panel",
    "Korpus orqasidan ko'rinadigan portlar: USB 3.2 va USB-C (20–40 Gbit/s), 2.5G Ethernet, Wi-Fi 7 antenna ulagichlari, HDMI/DisplayPort (protsessor grafikasi uchun), audio.", io));

  // 4 ta DDR5 slot (A1 A2 B1 B2) — A2 va B2 tavsiya etiladi
  ["A1", "A2", "B1", "B2"].forEach((n, i) => {
    const x = [7.65, 9.05, 10.45, 11.85][i];
    const rec = i % 2 === 1;
    g.add(feat(`DDR5 slot ${n}${rec ? " (tavsiya etilgan)" : ""}`,
      rec ? "Ikki modul bo'lsa avval A2 va B2 slotlarga qo'yiladi — shunda dual-channel (ikki kanalli) rejim yoqiladi va xotira tezligi deyarli 2 baravar oshadi. Slot tagidagi kesik modul kesigiga mos bo'lishi kerak."
          : "Qo'shimcha DDR5 slot: 4 ta modul qo'yilganda ishlatiladi. DDR5 slotga DDR4 modul tushmaydi — kesik joyi boshqacha.",
      box(0.55, 13.6, 0.8, rec ? 0x2a2e36 : 0x1a1c22, [x, 2.8, 0.6], 0.5, rec ? 0.5 : 0.1),
      box(0.7, 0.7, 1.1, 0xd5d9e0, [x, 9.85, 0.75], 0.5, 0.1),
      box(0.7, 0.7, 1.1, 0xd5d9e0, [x, -4.25, 0.75], 0.5, 0.1),
      label(n, 1.2, 0.6, [x, -5.05, 0.23], "#9aa6bd", null, 70),
    ));
  });

  // PCIe 5.0 x16 (metall bilan kuchaytirilgan) va pastki PCIe x16 (x4)
  g.add(feat("PCIe 5.0 x16 slot (metall qobiqli)",
    "Videokarta uchun eng uzun va tez slot: 16 liniya, PCIe 5.0 da ~64 GB/s. Og'ir videokarta sindirmasligi uchun metall qobiq bilan kuchaytirilgan. Uchidagi qulf (latch) karta to'liq kirganda chiqillab yopiladi.",
    box(9.2, 0.9, 0.8, 0x1b1d23, [-10.8, -6.2, 0.6]),
    box(9.6, 1.25, 0.6, 0xb8bfca, [-10.8, -6.2, 0.55], 0.22, 0.95),
    box(0.6, 1.1, 1.0, 0xd5d9e0, [-5.9, -6.2, 0.7], 0.5, 0.1),
  ));
  g.add(feat("PCIe x16 slot (x4 rejimida)",
    "Ikkinchi uzun slot: tarmoq kartasi, capture karta yoki M.2 adapter uchun. Ko'rinishi x16, lekin chipset orqali 4 liniyada ishlaydi.",
    box(9.2, 0.9, 0.8, 0x2c2f38, [-10.8, -10.4, 0.6]),
    box(0.6, 1.1, 1.0, 0xd5d9e0, [-5.9, -10.4, 0.7], 0.5, 0.1),
  ));

  // M.2 slotlari
  g.add(feat("M.2_1 slot (PCIe 5.0 x4, protsessorga ulangan)",
    "Eng tez NVMe SSD uchun slot (~14 GB/s gacha). SSD 30° burchak ostida ulagichga kiritiladi, so'ng bosib, uchidagi vint yoki tez-qulf (Q-latch) bilan mahkamlanadi.",
    box(1.0, 2.2, 0.6, 0x1b1d23, [-12.6, -1.7, 0.5]),
    cyl(0.32, 0.32, 0.45, 0xd9b44a, [-4.4, -1.7, 0.42], "z", 0.35, 0.85, 14),
    label("M.2_1", 2.2, 0.6, [-8.4, -3.25, 0.23], "#9aa6bd", null, 70),
  ));
  const m2b = grp(box(8.4, 2.3, 0.7, 0x2b3039, [-9.8, -8.3, 0.6], 0.35, 0.8));
  for (let i = 0; i < 9; i++) m2b.add(box(0.14, 2.3, 0.25, 0x3d4350, [-13.6 + i * 0.95, -8.3, 1.05], 0.3, 0.85));
  m2b.add(label("M.2_2", 2.4, 0.7, [-9.8, -8.3, 1.2], "#c9d3e6", null, 70));
  g.add(feat("M.2_2 slot (radiator ostida)",
    "Ikkinchi NVMe SSD uchun slot. Ustida alyumin radiator bor — u termoprokladka orqali SSD issiqligini oladi. SSD o'rnatishdan oldin radiator vintlari bo'shatiladi va plyonka olib tashlanadi.", m2b));

  // chipset radiatori
  g.add(feat("Chipset (Z890) radiatori",
    "Chipset — asosiy plataning \"dispetcheri\": USB, SATA, qo'shimcha M.2 va tarmoqni protsessor bilan bog'laydi. Ustidagi radiator uni sovutadi.",
    box(6, 4.8, 0.9, 0x23272f, [8.5, -6.8, 0.65], 0.3, 0.8),
    box(5.4, 0.12, 0.1, 0x7c5cff, [8.5, -4.45, 1.12], 0.3, 0.1, glowM(0x7c5cff, 1.6)),
    label("Z890", 3, 1.1, [8.5, -6.8, 1.11], "#d8e0f0", null, 80),
  ));

  // quvvat ulagichlari
  g.add(feat("24-pin ATX quvvat ulagichi",
    "Quvvat blokidan asosiy plataga asosiy tok shu yerdan keladi. Ulagichning bir tomonida qulf-ilmoq bor: kabel faqat bitta yo'nalishda, \"chiq\" etguncha kiritiladi.",
    box(1.2, 5.3, 1.5, 0xe8e6df, [14.35, 0.8, 0.95], 0.7, 0.05)));
  g.add(feat("EPS 12V — 2 × 8-pin CPU quvvati",
    "Protsessor uchun alohida quvvat. Asosiy ulagich (8-pin) majburiy, ikkinchisi kuchli protsessorni overclock qilishda kerak bo'ladi.",
    box(4.1, 1.4, 1.5, 0xe8e6df, [-1.75, 11.35, 0.95], 0.7, 0.05),
    box(4.1, 1.4, 1.5, 0xe8e6df, [-6.3, 11.35, 0.95], 0.7, 0.05)));

  // SATA portlari
  const sata = grp();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    sata.add(box(1.0, 1.05, 0.75, 0x1b1d23, [14.55 - c * 1.15, -7.2 - r * 1.25, 0.6]));
    sata.add(box(0.12, 0.7, 0.4, 0xd9b44a, [14.95 - c * 1.15, -7.2 - r * 1.25, 0.75], 0.4, 0.8));
  }
  g.add(feat("SATA 6 Gbit/s portlari (4 ta)",
    "HDD va 2.5\" SATA SSD ning ma'lumot kabeli shu portlarga ulanadi (L-shaklidagi ulagich — teskari ulab bo'lmaydi). Tezligi 600 MB/s gacha — NVMe dan ancha sekin.", sata));

  // mayda ulagichlar
  g.add(feat("Ventilyator va pompa ulagichlari (4-pin)",
    "CPU_FAN, CPU_OPT/AIO_PUMP va SYS_FAN ulagichlari. 4-pin PWM — asosiy plata harorat oshganda ventilyator tezligini o'zi oshiradi.",
    box(1.0, 0.45, 0.6, 0xe8e6df, [4.8, 11.55, 0.5], 0.7, 0.05),
    box(1.0, 0.45, 0.6, 0xe8e6df, [6.2, 11.55, 0.5], 0.7, 0.05),
    box(0.45, 1.0, 0.6, 0xe8e6df, [14.75, 7.4, 0.5], 0.7, 0.05)));
  g.add(feat("Old panel va USB ulagichlari",
    "Korpusdagi yoqish tugmasi, LED chiroqlar (F_PANEL), old USB 3.2 va USB-C (Type-E) kabellari shu yerga ulanadi.",
    box(2.6, 0.8, 0.6, 0x1b1d23, [12.3, -11.4, 0.5]),
    box(0.8, 2.2, 0.7, 0x2f6fe0, [14.6, -3.3, 0.55]),
    box(0.8, 1.1, 0.6, 0x1b1d23, [14.6, -1.2, 0.5])));
  g.add(feat("CMOS batareyasi (CR2032)",
    "BIOS sozlamalari va soatni kompyuter o'chiq paytda saqlaydi. Uni 1 daqiqaga chiqarib qo'yish BIOS ni zavod holatiga qaytaradi.",
    cyl(0.95, 0.95, 0.3, 0xc4cad3, [-1.8, -9.6, 0.38], "z", 0.25, 0.9),
    cyl(1.05, 1.05, 0.2, 0x1b1d23, [-1.8, -9.6, 0.25], "z")));

  g.add(label("AKADEMIYA Z890 · WIFI 7", 9, 0.9, [4.6, -11.55, 0.22], "#e8f0ff", null, 60));
  return g;
}

function cpu() {
  const g = new THREE.Group();
  g.add(box(3.7, 3.7, 0.12, 0x1f6b3a, [0, 0, -0.14]));
  g.add(box(3.0, 3.25, 0.2, 0xd3d8df, [0, 0, 0.0], 0.22, 0.92));
  g.add(box(0.5, 0.35, 0.2, 0xd3d8df, [-1.75, 0.6, 0], 0.22, 0.92));
  g.add(box(0.5, 0.35, 0.2, 0xd3d8df, [1.75, -0.6, 0], 0.22, 0.92));
  g.add(label("CORE ULTRA 7", 2.7, 0.62, [0, 0.45, 0.105], "#1b2433", null, 70));
  g.add(label("20 yadro · 5.5 GHz", 2.7, 0.45, [0, -0.35, 0.105], "#3a4557", null, 60));
  g.add(box(0.35, 0.35, 0.02, 0xd9b44a, [-1.55, -1.55, -0.07], 0.4, 0.8));
  return g;
}

/* Ikki minorali havo sovutgichi: mis asos, 6 ta issiqlik trubkasi, 2 ta ventilyator */
function cooler() {
  const g = new THREE.Group();
  g.add(box(4.2, 4.2, 0.5, 0xb87333, [0, 0, 0.25], 0.28, 0.95));
  g.add(box(5.2, 5.2, 0.7, 0x22252c, [0, 0, 0.85], 0.4, 0.6));
  for (const sx of [-2.6, 2.6]) {
    for (const yy of [-1.7, 0, 1.7]) g.add(cyl(0.28, 0.28, 11.4, 0xc27c40, [sx * 0.55 + (yy * 0.1), yy, 6.5], "z", 0.28, 0.95, 12));
    for (let i = 0; i < 20; i++) g.add(box(3.4, 11.6, 0.07, 0x2b2f38, [sx, 0, 3.4 + i * 0.44], 0.35, 0.75));
    for (const yy of [-1.7, 0, 1.7]) g.add(cyl(0.3, 0.3, 0.3, 0xc27c40, [sx, yy, 12.25], "z", 0.28, 0.95, 12));
  }
  g.add(box(9.0, 12.0, 0.45, 0x14161b, [0, 0, 12.6], 0.4, 0.4));
  g.add(box(8.6, 0.18, 0.2, 0x35ffb0, [0, 5.9, 12.75], 0.3, 0.1, glowM(0x35ffb0, 1.5)));
  g.add(label("AKADEMIYA FROST 2", 7, 1.2, [0, 0, 12.84], "#cfe7ff", null, 70));
  for (const fx of [0, 4.9]) {
    const f = fan(4.8, 1.8, 0x15171c, 0x2c3245, fx === 0 ? 0x35ffb0 : null);
    f.rotation.y = Math.PI / 2;
    f.position.set(fx, 0, 7.4);
    g.add(f);
  }
  return g;
}

function dimm(accent: number) {
  const g = new THREE.Group();
  g.add(box(0.16, 13.3, 3.1, 0x1c5a2d, [0, 0, 0]));
  g.add(box(0.22, 13.0, 2.6, 0x1b1e25, [0.19, 0, 0.25], 0.3, 0.7));
  g.add(box(0.22, 13.0, 2.6, 0x1b1e25, [-0.19, 0, 0.25], 0.3, 0.7));
  g.add(box(0.12, 12.4, 0.5, 0x8a93a3, [0.31, 0, 0.9], 0.25, 0.9));
  g.add(box(0.5, 12.8, 0.55, accent, [0, 0, 1.82], 0.3, 0.2, { emissive: accent, emissiveIntensity: 0.9, transparent: true, opacity: 0.92 }));
  g.add(box(0.1, 12.8, 0.3, 0xd9b44a, [0, 0, -1.4], 0.4, 0.8));
  g.add(label("DDR5-6000 · 16GB", 5.2, 0.75, [0.38, 0, 0.0], "#ffffff", null, 60, [0, Math.PI / 2, Math.PI / 2]));
  return g;
}

/* Zamonaviy 3 ventilyatorli videokarta: backplate, RGB, 12V-2x6 ulagich */
function gpu() {
  const g = new THREE.Group();
  g.add(box(27.6, 0.18, 11.2, 0x1b1d23, [0, 1.7, 0]));
  g.add(feat("Backplate (orqa metall plastina)",
    "Plata orqasini himoya qiladi, qattiqlik beradi va xotira chiplari issiqligini tarqatadi.",
    box(28.2, 0.3, 11.6, 0x2a2d34, [0, 2.0, 0], 0.3, 0.85),
    box(9, 0.05, 6, 0x3a3f4b, [6, 2.17, -1], 0.3, 0.8),
    label("16GB GDDR7", 7, 1.6, [-6, 2.18, 0], "#aeb8cc", null, 60, [-Math.PI / 2, 0, 0])));
  g.add(box(27.6, 3.3, 11.2, 0x1a1d24, [0.2, -0.1, 0.1], 0.45, 0.55));
  g.add(box(27.6, 0.25, 0.35, 0xaeb6c2, [0.2, -1.75, 5.6], 0.25, 0.9));
  g.add(box(27.6, 0.25, 0.35, 0xaeb6c2, [0.2, -1.75, -5.4], 0.25, 0.9));
  g.add(box(16, 0.35, 0.1, 0x7c5cff, [1.5, 0.9, 5.72], 0.3, 0.1, glowM(0x7c5cff, 1.8)));
  g.add(label("AKADEMIYA RTX · 16GB", 13, 1.3, [1.5, -0.4, 5.72], "#e6f0ff", null, 64));
  // radiator qovurg'alari ko'rinadigan uchlari
  for (let i = 0; i < 14; i++) g.add(box(0.08, 2.6, 0.6, 0x5a6170, [12.2 + (i % 2) * 0.1, -0.1, -5 + i * 0.75], 0.3, 0.85));
  const fans = grp();
  [-8.6, 0.2, 9.0].forEach((x) => {
    const f = fan(4.1, 1.0, 0x13161d, 0x384058, null);
    f.rotation.x = Math.PI / 2;
    f.position.set(x, -1.85, 0);
    fans.add(f);
  });
  g.add(feat("3 ta ventilyator",
    "Pastdan havo olib, ichidagi mis plastina va issiqlik trubkalari orqali radiatorni sovutadi. Yuklama kam bo'lsa to'xtab turadi (0 dB rejim).", fans));
  g.add(feat("12V-2x6 (16-pin) quvvat ulagichi",
    "Yangi avlod videokartalari uchun bitta kabel orqali 600 Vt gacha quvvat. Kabel oxirigacha, ilmoq \"chiq\" etguncha kiritilishi shart — yarim kirgan ulagich qizib ketishi mumkin.",
    box(4.2, 1.4, 0.35, 0x0d0f13, [11, 0, 5.85]),
    box(3.8, 1.0, 0.05, 0xd9b44a, [11, 0, 6.03], 0.4, 0.8)));
  const br = grp(box(0.2, 4.2, 11.5, 0xc2c8d2, [-14.1, 0, 0], 0.35, 0.85));
  [-3.8, -1.4, 1.0, 3.6].forEach((z, i) => br.add(box(0.5, 0.9, 1.9, i === 3 ? 0x2c2f38 : 0x14161b, [-14.4, 0.3, z])));
  g.add(feat("Video chiqishlar (bracket)",
    "3 × DisplayPort 2.1 va 1 × HDMI 2.1 — monitor kabeli shu yerga, ya'ni videokartaga ulanadi (asosiy plataga emas!). Bracket korpusga vint bilan mahkamlanadi.", br));
  g.add(feat("PCIe 5.0 x16 kontaktlari",
    "Oltin kontaktlar asosiy platadagi PCIe x16 slotga kiradi. Kontaktlarni ushlamang — qo'l yog'i aloqani yomonlashtiradi.",
    box(8.9, 0.1, 1.0, 0xd9b44a, [-9.05, 1.7, -6.2], 0.4, 0.8)));
  return g;
}

function ssd() {
  const g = new THREE.Group();
  g.add(box(8, 2.2, 0.14, 0x101216));
  g.add(feat("Kontroller", "SSD ning \"miyasi\": ma'lumotni NAND chiplarga taqsimlaydi, eskirishni tenglashtiradi va xatolarni tuzatadi.",
    box(1.5, 1.5, 0.12, 0x2b2f3a, [-2.3, 0, 0.13], 0.35, 0.6)));
  g.add(feat("3D TLC NAND xotira chiplari", "Ma'lumot saqlanadigan chiplar: hujayralar 200+ qavat bo'lib ustma-ust joylashgan. Tok o'chsa ham ma'lumot saqlanib qoladi.",
    box(1.9, 1.6, 0.12, 0x2b2f3a, [0.2, 0, 0.13], 0.35, 0.6), box(1.9, 1.6, 0.12, 0x2b2f3a, [2.5, 0, 0.13], 0.35, 0.6)));
  g.add(box(6.6, 1.9, 0.02, 0x0b0d12, [0.3, 0, 0.2], 0.6, 0.1));
  g.add(label("NVMe Gen5 · 2 TB · 14 GB/s", 6.2, 0.6, [0.3, 0.45, 0.215], "#9fe6ff", null, 60));
  g.add(label("M.2 2280", 3, 0.5, [0.3, -0.45, 0.215], "#6b7a96", null, 60));
  g.add(feat("M-key kontaktlari", "Kesikli oltin kontaktlar (M-key) — faqat NVMe M.2 slotga mos keladi. Slotga 30° burchakda kiritiladi.",
    box(1.4, 2.0, 0.1, 0xd9b44a, [-3.9, 0, -0.04], 0.4, 0.8)));
  g.add(cyl(0.32, 0.32, 0.16, 0xd9b44a, [4.0, 0, 0], "z", 0.4, 0.8, 14));
  return g;
}

function hdd() {
  const g = new THREE.Group();
  g.add(box(14.7, 2.6, 10.2, 0xb9c0ca, [0, 0, 0], 0.3, 0.85));
  g.add(box(14.7, 0.15, 10.2, 0x1b1d23, [0, -1.35, 0]));
  g.add(label("HDD 8TB · 7200 rpm · 256MB", 8.5, 4.8, [-1.5, 1.32, 0], "#0b1730", "#e4e9f1", 34, [-Math.PI / 2, 0, 0]));
  [[-6.8, -4.6], [-6.8, 4.6], [6.8, -4.6], [6.8, 4.6]].forEach(([x, z]) => g.add(cyl(0.25, 0.25, 0.1, 0x5d6573, [x, 1.33, z], "y", 0.3, 0.9, 10)));
  g.add(feat("SATA quvvat ulagichi (15-pin)", "Quvvat blokidan keladigan keng SATA kabel. L-shakl tufayli faqat to'g'ri tomoni bilan kiradi.",
    box(0.35, 0.9, 2.4, 0x15171c, [7.45, 0, 3])));
  g.add(feat("SATA ma'lumot ulagichi (7-pin)", "Diskni asosiy platadagi SATA portga bog'laydigan ingichka kabel shu yerga ulanadi.",
    box(0.35, 0.9, 1.3, 0x15171c, [7.45, 0, 0.6])));
  g.add(box(0.35, 0.6, 1.2, 0x2a2e36, [7.45, 0, -2.2]));
  return g;
}

function psu() {
  const g = new THREE.Group();
  g.add(box(15, 8.6, 14, 0x1d2027, [0, 0, 0], 0.45, 0.35));
  g.add(label("1000W · 80+ GOLD · ATX 3.1", 12, 3.2, [0, 4.32, 0], "#ffe08a", "#1d2027", 52, [-Math.PI / 2, 0, 0]));
  const f = fan(5.6, 1.2, 0x15171c, 0x2c3245, null);
  f.rotation.x = Math.PI / 2;
  f.position.set(0, -4.4, 0);
  g.add(feat("135 mm ventilyator (pastga qaragan)", "Korpus tagidagi filtr orqali sovuq havo oladi. Kam yuklamada umuman aylanmaydi (gibrid rejim).", f));
  g.add(box(12, 6.4, 0.15, 0x0e1015, [0, 0, 7.02]));
  const portRow = (label_: string, desc: string, pts: [number, number, number, number][]) =>
    feat(label_, desc, ...pts.map(([x, y, w, h]) => box(w, h, 0.25, 0x050608, [x, y, 7.12])));
  g.add(portRow("12V-2x6 GPU porti", "Videokarta uchun 600 Vt gacha bitta kabel (ATX 3.1 standarti).", [[-4.2, 1.6, 2.6, 1.1]]));
  g.add(portRow("24-pin va EPS CPU portlari", "Asosiy plata (24-pin) va protsessor (8-pin EPS) kabellari ulanadigan modul portlar.", [[-0.8, 1.6, 2.6, 1.4], [2.4, 1.6, 2.0, 1.1], [5.0, 1.6, 2.0, 1.1]]));
  g.add(portRow("SATA / Peripheral portlari", "Disklar va qo'shimcha qurilmalar kabellari uchun.", [[-4.2, -1.2, 2.0, 1.1], [-1.6, -1.2, 2.0, 1.1], [1.0, -1.2, 2.0, 1.1]]));
  g.add(label("MODULAR", 3.4, 0.8, [3.6, -2.6, 7.13], "#aab3c5", null, 60));
  return g;
}

function sidePanel() {
  const g = new THREE.Group();
  g.add(box(46, 48, 0.35, 0x8fb4ff, [0, 0, 0], 0.1, 0.3, { transparent: true, opacity: 0.13, depthWrite: false }));
  g.add(box(46.4, 1.2, 0.8, 0x14161b, [0, 24, 0]));
  g.add(box(46.4, 1.2, 0.8, 0x14161b, [0, -24, 0]));
  g.add(box(1.2, 48.4, 0.8, 0x14161b, [-23, 0, 0]));
  g.add(box(1.2, 48.4, 0.8, 0x14161b, [23, 0, 0]));
  return g;
}

function frontFan() {
  const g = new THREE.Group();
  const f = fan(6.6, 2.5, 0x14161b, 0x2c3245, 0xff4fd8);
  f.rotation.y = Math.PI / 2;
  g.add(f);
  return g;
}
function topFan() {
  const g = new THREE.Group();
  const f = fan(6.6, 2.5, 0x14161b, 0x2c3245);
  f.rotation.x = -Math.PI / 2;
  g.add(f);
  return g;
}

function monitor() {
  const g = new THREE.Group();
  g.add(box(22, 1.2, 14, 0x20242c, [0, 0.6, 0], 0.4, 0.4));
  g.add(box(4, 14, 1.6, 0x20242c, [0, 8, -1.2], 0.4, 0.4));
  g.add(box(52, 30, 2.4, 0x14161b, [0, 24, 0], 0.4, 0.3));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(49, 27.2), new THREE.MeshBasicMaterial({ color: 0x05070d }));
  scr.position.set(0, 24, 1.22);
  scr.userData.screen = true;
  g.add(scr);
  return g;
}

function keyboard() {
  const g = new THREE.Group();
  g.add(box(44, 2.0, 14, 0x20242c, [0, 0, 0], 0.5, 0.2));
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) g.add(box(2.4, 0.5, 2.1, 0x343a48, [-19.5 + c * 2.78, 1.1, -5.2 + r * 2.6], 0.5, 0.1));
  g.add(box(14, 0.5, 2.1, 0x343a48, [0, 1.1, 5.2]));
  return g;
}

function mouse() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), mat(0x20242c, 0.4, 0.2));
  body.scale.set(0.9, 0.55, 1.5);
  g.add(body);
  g.add(box(0.15, 0.1, 3.0, 0x0e1015, [0, 1.65, -1.6]));
  g.add(cyl(0.4, 0.4, 0.8, 0x4a5164, [0, 1.6, -1.6], "x"));
  return g;
}

const mk = (id: string, p: Omit<PartDef, "id" | "build"> & { build: () => THREE.Object3D }): PartDef => ({ id, ...p });

export const pcParts: PartDef[] = [
  mk("psu", {
    type: "psu", name: "Quvvat bloki (PSU)", emoji: "🔋", group: "Asosiy",
    desc: "Devor rozetkasidagi 220 V o'zgaruvchan tokni kompyuter uchun 12 V, 5 V va 3.3 V o'zgarmas tokka aylantiradi va kabellar orqali barcha qismlarga tarqatadi.",
    fact: "Quvvati qismlar yig'indisidan ~30% katta bo'lishi kerak. 80+ Gold sertifikati — 90% atrofida foydali ish koeffitsiyenti.",
    where: "Korpus pastidagi alohida bo'lim (podval).", slot: "psu", build: psu,
  }),
  mk("motherboard", {
    type: "motherboard", name: "Asosiy plata", emoji: "🟩", group: "Asosiy",
    desc: "Barcha qismlarni bog'lovchi asosiy plata: protsessor soketi, RAM slotlari, PCIe slotlari va portlar shu yerda.",
    fact: "ATX asosiy plata 30.5 × 24.4 sm. Korpusga 9 ta tayanch (standoff) vintlar bilan mahkamlanadi.",
    where: "Korpusning orqa devoriga (motherboard tray).", slot: "mb", build: motherboard,
  }),
  mk("cpu", {
    type: "cpu", name: "Protsessor (CPU)", emoji: "🧠", group: "Asosiy",
    desc: "Kompyuterning \"miyasi\": dasturlar buyruqlarini bajaradi. Eng ko'p issiqlik chiqaradigan qism.",
    fact: "Oyoqchalari yoki kontaktlari tufayli faqat bir xil burchak bilan tushadi — burchagidagi uchburchak belgiga e'tibor bering.",
    where: "Asosiy platadagi CPU soketi (markazda).", slot: "cpu", requires: ["motherboard"], why: "Protsessor asosiy plataga o'rnatiladi — avval asosiy platani qo'ying.", build: cpu,
  }),
  mk("cooler", {
    type: "cooler", name: "Protsessor sovutgichi", emoji: "❄️", group: "Asosiy",
    desc: "Radiator va ventilyator protsessor issiqligini havoga uzatadi. Sovutgich bo'lmasa protsessor soniyalarda qizib ketadi.",
    fact: "Protsessor va radiator orasiga yupqa termopasta surtiladi — u havo bo'shliqlarini to'ldirib issiqlik o'tkazuvchanligini oshiradi.",
    where: "Protsessor ustiga, asosiy platadagi mahkamlagichlarga.", slot: "cooler", requires: ["cpu"], why: "Sovutgich protsessor ustiga o'rnatiladi — avval protsessorni qo'ying.", build: cooler,
  }),
  mk("ram_a", {
    type: "ram", name: "Tezkor xotira #1 (RAM)", emoji: "💾", group: "Xotira",
    desc: "Protsessor hozir ishlatayotgan dastur va ma'lumotlar vaqtinchalik saqlanadigan tez xotira. Kompyuter o'chsa, RAM tozalanadi.",
    fact: "Ikki xotira bir xil kanallarda (A2 va B2 slotlar) ishlasa — dual-channel rejimida tezlik ~2 baravar oshadi.",
    where: "Asosiy platadagi RAM slotlari (CPU o'ng tomonida).", slot: "ram_a", requires: ["motherboard"], why: "RAM asosiy plata slotiga o'rnatiladi — avval asosiy platani qo'ying.", build: () => dimm(0x35d0ff),
  }),
  mk("ram_b", {
    type: "ram", name: "Tezkor xotira #2 (RAM)", emoji: "💾", group: "Xotira",
    desc: "Ikkinchi xotira moduli: umumiy hajm oshadi (masalan 8 + 8 = 16 GB) va dual-channel rejimi yoqiladi.",
    fact: "Slotga ikki chekkasidagi qisqichlar \"klik\" qilguncha bosiladi.",
    where: "Asosiy platadagi ikkinchi RAM slot.", slot: "ram_b", requires: ["motherboard"], why: "RAM asosiy plata slotiga o'rnatiladi — avval asosiy platani qo'ying.", build: () => dimm(0xff5ad1),
  }),
  mk("gpu", {
    type: "gpu", name: "Videokarta (GPU)", emoji: "🎮", group: "Qo'shimcha",
    desc: "Grafikani (o'yinlar, video, 3D) hisoblaydi va monitorga tasvir yuboradi. O'zining protsessori (GPU), xotirasi va sovutgichi bor.",
    fact: "Kuchli videokartalar 300 Vt dan ortiq quvvat oladi — PCIe slot faqat 75 Vt beradi, qolganini 12V-2x6 kabel keltiradi.",
    where: "Asosiy platadagi PCIe x16 slot (eng uzun slot).", slot: "gpu", requires: ["motherboard"], why: "Videokarta PCIe slotga o'rnatiladi — avval asosiy platani qo'ying.", build: gpu,
  }),
  mk("ssd", {
    type: "ssd", name: "M.2 NVMe SSD", emoji: "⚡", group: "Xotira",
    desc: "Operatsion tizim va fayllar saqlanadigan juda tez doimiy xotira. Harakatlanuvchi qismi yo'q, shovqinsiz.",
    fact: "NVMe SSD odatdagi HDD dan 20–50 baravar tezroq o'qiydi: Windows 10–15 soniyada yuklanadi.",
    where: "Asosiy platadagi M.2 slot (videokarta ustida).", slot: "ssd", requires: ["motherboard"], why: "M.2 SSD asosiy plataga o'rnatiladi — avval asosiy platani qo'ying.", build: ssd,
  }),
  mk("hdd", {
    type: "hdd", name: "Qattiq disk (HDD)", emoji: "💿", group: "Xotira",
    desc: "Ichida aylanuvchi magnit plastinalar bor. Arzon va hajmi katta — fayl arxivi uchun qulay, lekin SSD dan sekin.",
    fact: "Ishlayotgan HDD ni urmang: bosh plastina ustida mikron masofada uchib turadi.",
    where: "Korpusning old tomonidagi 3.5\" disk savati.", slot: "hdd", build: hdd,
  }),
  mk("fan_front", {
    type: "fan", name: "Korpus ventilyatori #1", emoji: "🌀", group: "Qo'shimcha",
    desc: "Korpus ichiga sovuq havo kiritadi (old) yoki issiq havoni chiqaradi (orqa/tepa). To'g'ri havo oqimi — barcha qismlar salqin turadi.",
    fact: "Qoida: old tomondan havo kiradi, orqa va tepadan chiqadi (musbat bosim).",
    where: "Old panel yoki tepa/orqa panel.", slot: "fan_f", build: frontFan,
  }),
  mk("fan_top", {
    type: "fan", name: "Korpus ventilyatori #2", emoji: "🌀", group: "Qo'shimcha",
    desc: "Issiq havo tepaga ko'tarilgani uchun tepadagi ventilyator uni tashqariga chiqaradi.",
    fact: "Katta (140 mm) ventilyatorlar sekin aylanib ham ko'p havo haydaydi — shuning uchun tinch ishlaydi.",
    where: "Korpus tepa paneli.", slot: "fan_t", build: topFan,
  }),
  mk("atx24", {
    type: "atx24", name: "24-pin ATX kabeli", emoji: "🔌", group: "Kabellar",
    desc: "Quvvat blokidan asosiy plataga asosiy elektr quvvatini beradi. Eng keng kabel.",
    fact: "Ulagich faqat bir tomonlama kirishi uchun qulfli (ushlagich) bilan jihozlangan.",
    where: "Asosiy plataning o'ng chetidagi katta ulagich.", slot: "atx24", requires: ["psu", "motherboard"], why: "24-pin kabel quvvat bloki va asosiy plata orasida ulanadi — ikkalasini avval o'rnating.", build: () => plug(1.2, 5.3, 1.5),
    cable: { from: [-14.5, 6.2, 6.3], via: [[-9, 11, 8.5], [3, 20, 6.5]], color: 0x2a2e38, radius: 0.55 },
  }),
  mk("cpu8", {
    type: "cpu8", name: "CPU 8-pin kabeli", emoji: "🔌", group: "Kabellar",
    desc: "Protsessorga alohida qo'shimcha quvvat beradi (VRM orqali). Bu kabelsiz kompyuter yoqilmaydi.",
    fact: "U ko'pincha asosiy plataning yuqori chap burchagida joylashadi.",
    where: "Asosiy plataning yuqori chap qismidagi 8-pin ulagich.", slot: "cpu8", requires: ["psu", "motherboard"], why: "CPU kabeli quvvat bloki va asosiy plata orasida ulanadi — avval ularni o'rnating.", build: () => plug(4.1, 1.4, 1.5),
    cable: { from: [-11.5, 6.2, 6.3], via: [[-12, 9, 8.5], [-21, 14, 6.8], [-21, 36, 6.2], [-11, 38, 1]], color: 0x2a2e38, radius: 0.5 },
  }),
  mk("pcie8", {
    type: "pcie8", name: "GPU quvvat kabeli (12V-2x6)", emoji: "🔌", group: "Kabellar",
    desc: "Videokartaga qo'shimcha quvvat beradi. PCIe slot o'zi faqat 75 Vt bera oladi.",
    fact: "Bu ulagich videokartaning yuqori chetida, yon oyna tomonda bo'ladi.",
    where: "Videokartaning yuqori cheti.", slot: "pcie8", requires: ["psu", "gpu"], why: "PCIe kabeli quvvat bloki va videokarta orasida ulanadi — avval ularni o'rnating.", build: () => plug(4.2, 1.4, 1.2),
    cable: { from: [-8, 6.2, 6.3], via: [[-3, 11, 8.5], [3.5, 15, 7.8]], color: 0x2a2e38, radius: 0.5 },
  }),
  mk("sata", {
    type: "sata", name: "SATA quvvat kabeli", emoji: "🔌", group: "Kabellar",
    desc: "Qattiq diskka (HDD) elektr quvvati beradi. SATA ma'lumot kabeli esa diskni asosiy plata bilan bog'laydi.",
    fact: "SATA ulagichi G-shaklida — noto'g'ri ulab bo'lmaydi.",
    where: "Qattiq diskning orqa uchi.", slot: "sata", requires: ["psu", "hdd"], why: "SATA kabeli quvvat bloki va disk orasida ulanadi — avval ularni o'rnating.", build: () => plug(1.3, 0.9, 2.4),
    cable: { from: [-5, 3, 6.3], via: [[2, 2.5, 8.6], [15, 2.2, 8.0]], color: 0x2a2e38, radius: 0.4 },
  }),
  mk("panel", {
    type: "panel", name: "Yon panel (oyna)", emoji: "🪟", group: "Yakuniy",
    desc: "Korpusni yopadi: changdan, shovqindan himoya qiladi va havo oqimini to'g'ri yo'naltiradi. Shisha panel ichki qismni ko'rsatadi.",
    fact: "Panelni yopishdan oldin barcha kabellarni tartibga keltiring — bu havo oqimini yaxshilaydi.",
    where: "Korpusning ochiq (chap) tomoni.", slot: "panel", requires: ["motherboard", "psu"], why: "Panelni yopishdan oldin asosiy qismlarni (asosiy plata, quvvat bloki) o'rnating.", build: sidePanel,
  }),
  mk("monitor", {
    type: "monitor", name: "Monitor", emoji: "🖥️", group: "Tashqi qurilmalar",
    desc: "Tasvirni ko'rsatadi. Videokartadagi HDMI/DisplayPort kabeli orqali ulanadi (videokarta bo'lmasa — asosiy platadan).",
    fact: "Yangilanish chastotasi (Hz) — soniyasiga necha kadr: 60 Hz oddiy, 144 Hz o'yinlar uchun.",
    where: "Stol ustiga.", slot: "monitor", view: "desk", build: monitor,
  }),
  mk("keyboard", {
    type: "keyboard", name: "Klaviatura", emoji: "⌨️", group: "Tashqi qurilmalar",
    desc: "Matn va buyruqlarni kiritish qurilmasi. USB orqali ulanadi.",
    fact: "QWERTY tartibi 1873-yilda yozuv mashinkalarida paydo bo'lgan.",
    where: "Stol ustiga, monitor oldiga.", slot: "keyboard", view: "desk", build: keyboard,
  }),
  mk("mouse", {
    type: "mouse", name: "Sichqoncha", emoji: "🖱️", group: "Tashqi qurilmalar",
    desc: "Ko'rsatkichni boshqaradi. Optik sensor stol sirtidagi harakatni sekundiga minglab suratga olib kuzatadi.",
    fact: "Birinchi sichqonchani 1964-yilda Duglas Engelbart yog'ochdan yasagan.",
    where: "Klaviatura yoniga.", slot: "mouse", view: "desk", build: mouse,
  }),
];

/* Xususiyatlar va o'rnatish bosqichlari (hover kartochkasi, ma'lumot paneli va demo uchun) */
const EXTRA: Record<string, Pick<PartDef, "specs" | "steps">> = {
  psu: {
    specs: [["Quvvat", "1000 Vt"], ["Standart", "ATX 3.1 · PCIe 5.1"], ["Sertifikat", "80+ Gold (~90% FIK)"], ["Kabellar", "To'liq modulli"], ["GPU ulagichi", "12V-2x6 (600 Vt)"]],
    steps: ["Korpus pastidagi bo'limga ventilyatorini pastga (filtr tomonga) qaratib kiriting.", "Orqa panel tomondan 4 ta vint bilan mahkamlang.", "Kerakli modul kabellarni (24-pin, EPS, 12V-2x6, SATA) oldindan ulab qo'ying.", "Orqadagi kalit hozircha 0 (o'chiq) holatda tursin."],
  },
  motherboard: {
    specs: [["Format", "ATX · 30.5 × 24.4 sm"], ["Soket", "LGA1851"], ["Xotira", "4 × DDR5, 192 GB gacha"], ["Kengaytirish", "PCIe 5.0 x16 + PCIe x16 (x4)"], ["Saqlash", "2 × M.2 NVMe + 4 × SATA"], ["Tarmoq", "Wi-Fi 7 · 2.5G LAN"]],
    steps: ["Antistatik: ishni boshlashdan oldin korpus metaliga tegib, statik zaryadni yo'qoting.", "Korpusdagi tayanch vintlar (standoff) plata teshiklariga mos kelishini tekshiring.", "Platani orqa I/O tomoni bilan korpus orqasidagi teshikka biroz qiya qilib kiriting.", "9 ta vintni xochsimon tartibda, ortiqcha qattiq tortmasdan burang.", "Maslahat: CPU, RAM va M.2 ni plata korpusdan tashqarida turganda o'rnatish ancha qulay."],
  },
  cpu: {
    specs: [["Yadro", "20 (8P + 12E)"], ["Chastota", "5.5 GHz gacha"], ["Kesh", "30 MB"], ["Texnologiya", "3 nm"], ["Quvvat (TDP)", "125 Vt · 250 Vt gacha"], ["Soket", "LGA1851"]],
    steps: ["Soket richagini pastga bosib, chetga chiqaring va ko'taring — metall ramka ochiladi.", "Protsessorni chetlaridan ushlang; burchakdagi oltin uchburchakni soketdagi belgiga moslang.", "Kesiklar (notch) mos kelsin — protsessorni tik pastga qo'ying, hech qachon bosmang yoki surmang.", "Ramkani yoping va richagni joyiga qaytaring — plastik qopqoq o'zi chiqib ketadi."],
  },
  cooler: {
    specs: [["Turi", "Ikki minorali havo sovutgich"], ["Issiqlik trubkasi", "6 × 6 mm mis"], ["Ventilyatorlar", "2 × 120 mm PWM"], ["Sovutish", "250 Vt gacha"], ["Shovqin", "≤ 26 dB"]],
    steps: ["Protsessor ustiga no'xatdek termopasta qo'ying (yoki tayyor pastani himoya plyonkasini oling).", "Mahkamlash ramkasini (backplate + kronshteyn) plataga o'rnating.", "Sovutgich asosini protsessorga tekis qo'yib, vintlarni xochsimon, ozdan-ozdan burang.", "Ventilyator kabelini platadagi CPU_FAN ulagichiga ulang."],
  },
  ram_a: {
    specs: [["Turi", "DDR5 DIMM"], ["Hajm", "16 GB"], ["Tezlik", "6000 MT/s"], ["Kechikish", "CL30"], ["Kuchlanish", "1.35 V"], ["Slot", "A2"]],
    steps: ["Slot ikki chetidagi qisqichlarni (latch) ochiq holatga keltiring.", "Modul kontaktidagi kesikni slotdagi bo'rtiqqa moslang — teskari tushmaydi.", "Ikki bosh barmoq bilan modulning ikki chetidan bir tekis bosing.", "\"Chiq\" ovozi bilan qisqichlar o'zi yopiladi — demak to'liq kirdi."],
  },
  ram_b: {
    specs: [["Turi", "DDR5 DIMM"], ["Hajm", "16 GB (jami 32 GB)"], ["Tezlik", "6000 MT/s"], ["Rejim", "Dual-channel"], ["Slot", "B2"]],
    steps: ["Ikkinchi modulni B2 slotga qo'yiladi (A2 dan bitta slot o'tkazib).", "Kesikni moslab, qisqichlar \"chiq\" etguncha bir tekis bosing.", "BIOS da XMP/EXPO profilini yoqsangiz, 6000 MT/s tezlikda ishlaydi."],
  },
  gpu: {
    specs: [["Grafik protsessor", "GPU · 4 nm"], ["Xotira", "16 GB GDDR7"], ["Shina", "PCIe 5.0 x16"], ["Quvvat", "~300 Vt · 12V-2x6"], ["Chiqishlar", "3 × DP 2.1, 1 × HDMI 2.1"], ["Uzunligi", "28 sm, 2.5 slot"]],
    steps: ["Korpus orqasidagi 2–3 ta PCIe qopqoqchasini (slot cover) yechib oling.", "PCIe x16 slot qulfini ochiq holatga keltiring.", "Kartani slotga tik tushirib, bir tekis bosing — qulf \"chiq\" etib yopiladi.", "Bracketni korpusga vint bilan mahkamlang; og'ir karta egilmasligi uchun tayanch (GPU support) qo'ying."],
  },
  ssd: {
    specs: [["Interfeys", "PCIe 5.0 x4 · NVMe 2.0"], ["Hajm", "2 TB"], ["O'qish", "14 000 MB/s"], ["Yozish", "12 000 MB/s"], ["Format", "M.2 2280"]],
    steps: ["M.2_1 slotdagi vintni (yoki radiatorni) yechib oling.", "SSD ni 30° burchak ostida kontaktlari bilan slotga oxirigacha kiriting.", "Uchini pastga bosib, tayanchdagi vint yoki tez-qulf bilan mahkamlang.", "Radiator bo'lsa: termoprokladka plyonkasini olib, radiatorni ustidan qayta o'rnating."],
  },
  hdd: {
    specs: [["Hajm", "8 TB"], ["Aylanish", "7200 rpm"], ["Kesh", "256 MB"], ["Tezlik", "~250 MB/s"], ["Interfeys", "SATA 6 Gbit/s"]],
    steps: ["Disk savatidagi (drive cage) chanalarni chiqarib oling.", "Diskni chana ichiga qo'yib, yon vintlar yoki tez-qulflar bilan mahkamlang.", "Chanani ulagichlari korpus ichki tomonga qaragan holda savatga suring.", "SATA ma'lumot kabelini platadagi SATA portga, SATA quvvat kabelini PSU dan ulang."],
  },
  fan_front: {
    specs: [["O'lcham", "140 mm"], ["Tezlik", "300–1600 rpm (PWM)"], ["Havo oqimi", "~75 CFM"], ["Yorug'lik", "ARGB"]],
    steps: ["Ventilyator ramkasidagi strelkalarga qarang: havo oqimi korpus ICHIGA qarasin (old panel — kirish).", "4 ta vint bilan old panelga mahkamlang.", "Kabelni SYS_FAN ga, ARGB kabelni ARGB ulagichiga ulang."],
  },
  fan_top: {
    specs: [["O'lcham", "140 mm"], ["Yo'nalish", "Chiqarish (exhaust)"], ["Shovqin", "≤ 24 dB"]],
    steps: ["Havo oqimi tashqariga (tepaga) qarasin — issiq havo yuqoriga ko'tariladi.", "Tepa panel ichidan 4 ta vint bilan mahkamlang.", "Kabelni platadagi SYS_FAN ulagichiga ulang."],
  },
  atx24: {
    specs: [["Kontaktlar", "24 ta (20 + 4)"], ["Kuchlanishlar", "+12 V, +5 V, +3.3 V"], ["Qayerga", "Asosiy plata o'ng cheti"]],
    steps: ["Kabelni korpus orqasidagi kabel teshigidan (grommet) o'tkazing.", "Ilmoq tomonini platadagi bo'rtiqqa moslang.", "Qattiq bosing — ilmoq \"chiq\" etsin. Yarim kirgan 24-pin — kompyuter yoqilmasligining eng ko'p sababi."],
  },
  cpu8: {
    specs: [["Kontaktlar", "8 ta (4 + 4)"], ["Kuchlanish", "+12 V"], ["Qayerga", "Plataning yuqori chap burchagi"]],
    steps: ["Kabelni korpus orqasidan, yuqori chap burchakdagi teshikdan o'tkazing (bu ishni plata o'rnatishdan oldin qilish oson).", "EPS ulagichini moslab, \"chiq\" etguncha kiriting.", "Diqqat: PCIe 8-pin kabelni bu yerga ulamang — ular o'xshash, lekin mos emas!"],
  },
  pcie8: {
    specs: [["Turi", "12V-2x6 (16-pin)"], ["Quvvat", "600 Vt gacha"], ["Qayerga", "Videokartaning yuqori cheti"]],
    steps: ["Kabelning bir uchini PSU dagi GPU portiga ulang.", "Ikkinchi uchini videokartadagi ulagichga oxirigacha kiriting — hech qanday tirqish qolmasin.", "Kabelni ulagich yonida keskin bukmang (kamida 3.5 sm to'g'ri qoldiring)."],
  },
  sata: {
    specs: [["Quvvat", "15-pin · +12 V, +5 V"], ["Ma'lumot", "7-pin · 6 Gbit/s"], ["Qayerga", "Diskning orqa uchi"]],
    steps: ["Keng SATA quvvat ulagichini diskdagi uzun portga ulang.", "Ingichka SATA ma'lumot kabelini qisqa portga va asosiy platadagi SATA portga ulang.", "Kabellarni kabel bog'ichlari bilan tartibga keltiring."],
  },
  panel: {
    specs: [["Material", "Toblangan shisha 4 mm"], ["Mahkamlash", "Ilmoq + 2 vint"]],
    steps: ["Kabellarni orqa tomonga yig'ib, bog'ichlar bilan tartibga keltiring.", "Shisha panelni pastki ilmoqlarga qo'yib, yuqorisini korpusga yaqinlashtiring.", "Vintlarni qo'lda (otvyortkasiz) burab mahkamlang — shisha yorilmasin."],
  },
  monitor: {
    specs: [["O'lcham", "27\" IPS"], ["Ruxsat", "2560 × 1440 (QHD)"], ["Chastota", "180 Hz"], ["Ulanish", "DisplayPort / HDMI"]],
    steps: ["Monitorni stolga qo'yib, ko'z balandligiga moslang.", "DisplayPort kabelini VIDEOKARTAdagi portga ulang (asosiy platadagiga emas!).", "Quvvat kabelini rozetkaga ulang."],
  },
  keyboard: {
    specs: [["Turi", "Mexanik · 75%"], ["Ulanish", "USB-C / 2.4 GHz"]],
    steps: ["USB kabelini korpus orqasidagi yoki old paneldagi USB portga ulang.", "Simsiz bo'lsa — USB qabul qilgichni ulang va klaviaturani yoqing."],
  },
  mouse: {
    specs: [["Sensor", "Optik · 26 000 DPI"], ["Og'irligi", "60 g"], ["Ulanish", "USB / 2.4 GHz"]],
    steps: ["Sichqonchani klaviatura yoniga qo'ying.", "USB kabel yoki qabul qilgichni ulang — Windows drayverni o'zi o'rnatadi."],
  },
};
for (const p of pcParts) Object.assign(p, EXTRA[p.id] ?? {});

export const pcSlots: SlotDef[] = [
  { id: "psu", type: "psu", pos: [-11, 4.8, -1], explode: [-6, -8, 14], label: "Quvvat bloki bo'limi", hint: "Quvvat bloki korpus pastidagi bo'limga qo'yiladi." },
  { id: "mb", type: "motherboard", pos: BOARD_C, explode: [0, 0, 10], label: "Asosiy plata tagligi", hint: "Asosiy plata korpusning orqa devoriga o'rnatiladi." },
  { id: "cpu", type: "cpu", pos: [-5, 29, -7.6], explode: [0, 3, 16], label: "CPU soketi", hint: "Protsessor asosiy plataning markazidagi kvadrat soketga qo'yiladi." },
  { id: "cooler", type: "cooler", pos: [-5, 29, -7.4], explode: [-4, 4, 30], label: "Sovutgich o'rni", hint: "Sovutgich protsessor ustiga o'rnatiladi." },
  { id: "ram_a", type: "ram", pos: [2.8, 29, -6.3], explode: [4, 4, 22], label: "RAM slot A2", hint: "RAM slotlari protsessorning o'ng tomonida, tik joylashgan." },
  { id: "ram_b", type: "ram", pos: [5.6, 29, -6.3], explode: [10, 4, 26], label: "RAM slot B2", hint: "RAM slotlari protsessorning o'ng tomonida, tik joylashgan." },
  { id: "gpu", type: "gpu", pos: [-8, 18.3, -1.5], explode: [-3, -8, 16], label: "PCIe x16 slot", hint: "Videokarta asosiy platadagi eng uzun gorizontal (PCIe x16) slotga o'rnatiladi." },
  { id: "ssd", type: "ssd", pos: [-14.5, 24.5, -7.65], explode: [-6, 6, 16], label: "M.2 slot", hint: "M.2 SSD protsessorning chap tomonidagi kichik M.2 slotga yotqiziladi." },
  { id: "hdd", type: "hdd", pos: [13, 1.7, 0], explode: [8, -6, 14], label: "3.5\" disk savati", hint: "Qattiq disk korpus pastki old qismidagi savatga qo'yiladi." },
  { id: "fan_f", type: "fan", pos: [21.4, 28, 0], explode: [12, 0, 0], label: "Old ventilyator joyi", hint: "Ventilyator korpusning old paneliga o'rnatiladi." },
  { id: "fan_t", type: "fan", pos: [-5, 45.8, 0], explode: [0, 12, 0], label: "Tepa ventilyator joyi", hint: "Ventilyator korpusning tepa paneliga o'rnatiladi." },
  { id: "atx24", type: "atx24", pos: [8, 27, -7.05], explode: [8, 0, 16], label: "24-pin ulagich", hint: "24-pin ulagich asosiy plataning o'ng chetida (RAM yonida)." },
  { id: "cpu8", type: "cpu8", pos: [-8, 37.55, -7.05], explode: [0, 6, 22], label: "CPU 8-pin ulagich", hint: "8-pin CPU ulagichi asosiy plataning yuqori chap burchagida." },
  { id: "pcie8", type: "pcie8", pos: [3, 18.3, 4.85], explode: [4, -6, 22], label: "GPU quvvat ulagichi", hint: "Videokartaning yuqori chetidagi quvvat ulagichi." },
  { id: "sata", type: "sata", pos: [21, 1.7, 3], explode: [10, -6, 20], label: "Disk quvvat ulagichi", hint: "Qattiq diskning orqa uchidagi ulagich." },
  { id: "panel", type: "panel", pos: [0, 24, 10.7], explode: [0, 0, 42], label: "Yon panel", hint: "Panel korpusning ochiq tomonini yopadi." },
  { id: "monitor", type: "monitor", pos: [66, 0, -2], explode: [0, 0, 0], label: "Monitor o'rni", hint: "Monitorni stolga, korpus o'ng tomoniga qo'ying." },
  { id: "keyboard", type: "keyboard", pos: [62, 1, 22], explode: [0, 0, 0], label: "Klaviatura o'rni", hint: "Klaviatura monitor oldiga qo'yiladi." },
  { id: "mouse", type: "mouse", pos: [92, 0.9, 22], explode: [0, 0, 0], label: "Sichqoncha o'rni", hint: "Sichqoncha klaviatura yoniga qo'yiladi." },
];

export const pcOrder = ["psu", "motherboard", "cpu", "cooler", "ram_a", "ram_b", "ssd", "gpu", "hdd", "fan_front", "fan_top", "atx24", "cpu8", "pcie8", "sata", "panel", "monitor", "keyboard", "mouse"];

function bootCheck(p: Set<string>): BootReport {
  const has = (id: string) => p.has(id);
  const fail = (title: string, detail: string, beeps = 0, screen: BootReport["screen"] = "off"): BootReport => ({ ok: false, title, detail, lines: [], beeps, screen });
  if (!has("psu")) return fail("Kompyuter yonmadi", "Quvvat bloki yo'q — hech qaysi qismga elektr kelmaydi.");
  if (!has("motherboard")) return fail("Kompyuter yonmadi", "Asosiy plata yo'q — qismlarni bog'laydigan asosiy plata o'rnatilmagan.");
  if (!has("atx24")) return fail("Kompyuter yonmadi", "24-pin ATX kabeli ulanmagan: asosiy plata quvvat olmayapti.");
  if (!has("cpu")) return fail("Signal berdi, lekin ishga tushmadi", "Protsessor yo'q — asosiy plata POST testidan o'ta olmaydi (uzun-qisqa signallar).", 1);
  if (!has("cpu8")) return fail("Kompyuter yonmadi", "CPU 8-pin kabeli ulanmagan: protsessor quvvat olmaydi.");
  if (!has("ram_a") && !has("ram_b")) return fail("Xotira xatosi", "Tezkor xotira (RAM) yo'q: asosiy plata 3 ta uzun signal bilan xabar beradi.", 3, "nodisplay");
  if (!has("cooler")) return fail("Protsessor qizib ketdi", "Sovutgich yo'q — protsessor bir necha soniyada 100 °C dan oshib, himoya tufayli o'chadi.", 2, "nodisplay");
  if (has("gpu") && !has("pcie8")) return fail("Qora ekran", "Videokartaga 12V-2x6 quvvat kabeli ulanmagan — karta ishga tushmadi.", 2, "nodisplay");
  if (!has("monitor")) return fail("Tasvir yo'q", "Kompyuter ishlayapti (ventilyatorlar aylanyapti), ammo monitor ulanmagan.", 0, "nodisplay");
  const storage = has("ssd") || (has("hdd") && has("sata"));
  const ram = (has("ram_a") ? 8 : 0) + (has("ram_b") ? 8 : 0);
  const lines = [
    "Akademiya BIOS v1.0",
    "CPU: Core i5 @ 3.8 GHz ........ OK",
    `RAM: ${ram} GB DDR4 ${has("ram_a") && has("ram_b") ? "(dual-channel)" : "(single-channel)"} ... OK`,
    has("gpu") ? "GPU: RTX Akademiya (PCIe x16) ... OK" : "GPU: ichki grafika ...... OK",
    has("ssd") ? "NVMe0: SSD 512 GB ........ OK" : has("hdd") && has("sata") ? "SATA0: HDD 1 TB ........ OK" : "Disk: topilmadi!",
    has("keyboard") ? "USB: klaviatura ........ OK" : "Klaviatura topilmadi — F1 bosing",
  ];
  if (!storage) return { ok: false, title: "Boot qurilmasi topilmadi", detail: has("hdd") ? "HDD ga SATA quvvat kabeli ulanmagan, shuning uchun disk ko'rinmayapti." : "Hech qanday disk (SSD/HDD) o'rnatilmagan — operatsion tizim yuklanmaydi.", lines: [...lines, "No bootable device found", "Diskni o'rnating va qayta yoqing"], beeps: 1, screen: "post" };
  const extras: string[] = [];
  if (!has("ram_b")) extras.push("Ikkinchi RAM qo'shsangiz tezlik oshadi (dual-channel).");
  if (!has("panel")) extras.push("Yon panelni yopmadingiz — changdan himoya yo'q.");
  if (!has("fan_front") && !has("fan_top")) extras.push("Korpus ventilyatorlari yo'q: havo oqimi yomon.");
  return { ok: true, title: "Kompyuter muvaffaqiyatli yig'ildi! 🎉", detail: extras.length ? "Ishlayapti! Takomillashtirish: " + extras.join(" ") : "Hamma qism o'z joyida — kompyuter ishga tushdi.", lines, beeps: 1, screen: "post" };
}

function buildStatic(root: THREE.Group) {
  const dark = 0x2a303d;
  const steel = 0x2a2f3b;
  // stol
  const desk = box(260, 1, 120, 0x3a4562, [40, -0.5, 10], 0.8, 0.05);
  root.add(desk);
  const grid = new THREE.GridHelper(260, 52, 0x56638a, 0x46527a);
  grid.position.set(40, 0.02, 10);
  root.add(grid);
  // korpus devorlari
  root.add(box(46.8, 0.8, 21.6, dark, [0, 0.4, 0]));
  root.add(box(46.8, 0.8, 21.6, dark, [0, 47.6, 0]));
  root.add(box(0.8, 48, 21.6, dark, [-23.2, 24, 0]));
  root.add(box(0.8, 48, 21.6, dark, [23.2, 24, 0]));
  const tray = box(46, 48, 0.4, steel, [0, 24, -10.4], 0.6, 0.4);
  root.add(tray);
  // asosiy plata standofflari
  [[-20, 36], [-20, 16], [8, 36], [8, 16], [-6, 26], [-6, 36], [-6, 16], [8, 26], [-20, 26]].forEach(([x, y]) => root.add(cyl(0.35, 0.35, 1.8, 0xc9a24a, [x, y, -9.3], "z")));
  // PSU shrouda va disk savati
  root.add(box(36, 0.5, 20, 0x181b24, [-5, 13.2, 0], 0.5, 0.3));
  root.add(box(14, 0.4, 20, 0x181b24, [15, 0.9, 0], 0.5, 0.3));
  root.add(box(0.4, 12, 20, 0x181b24, [9, 7, 0], 0.5, 0.3, { transparent: true, opacity: 0.4 }));
  // old panel: ventilyator panjarasi va quvvat tugmasi
  root.add(box(0.6, 48, 21, 0x232834, [22.4, 24, 0], 0.5, 0.3, { transparent: true, opacity: 0.55 }));
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshStandardMaterial({ color: 0x331111, emissive: 0x000000 }));
  led.position.set(24, 43, 0);
  root.add(led);
  root.add(cyl(0.9, 0.9, 0.5, 0x3a4152, [23.8, 40, 0], "x"));
  // orqa panel (kengaytirish slotlari qopqoqlari)
  root.add(label("KORPUS", 10, 1.6, [10, 23, 10.5], "#8b97b8", null, 60));
  return { led };
}

export const pcScenario: Scenario = {
  id: "pc",
  title: "Stol kompyuteri (ATX)",
  intro: "To'liq yig'ilgan kompyuterni ko'ring, keyin qismlarga ajrating va o'zingiz qaytadan yig'ing.",
  buildStatic,
  parts: pcParts,
  slots: pcSlots,
  order: pcOrder,
  views: [
    { id: "inside", label: "Ichki ko'rinish", pos: [10, 30, 72], target: [-1, 24, -2] },
    { id: "desk", label: "Umumiy ko'rinish", pos: [48, 52, 142], target: [46, 16, 2] },
    { id: "top", label: "Yuqoridan", pos: [0, 118, 42], target: [0, 20, 0] },
  ],
  startView: "inside",
  bootCheck,
  screenPart: "monitor",
  screenSize: [640, 360],
};
