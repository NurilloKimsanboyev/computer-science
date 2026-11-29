import * as THREE from "three";
import { box, cyl, fan, grp, label, mat, plug } from "./geo";
import type { BootReport, PartDef, Scenario, SlotDef, Vec3 } from "./types";

/* Koordinatalar (sm). Korpusning ochiq tomoni +z (kameraga qaragan).
   x: orqa (-) → old (+). y: pastdan yuqoriga. z: asosiy plata tekisligi (-8) → yon panel (+10.5). */

const BOARD_C: Vec3 = [-6.25, 26.2, -8.0];

function motherboard() {
  const g = new THREE.Group();
  g.add(box(30.5, 24.4, 0.4, 0x0f5f38, [0, 0, 0], 0.55, 0.1));
  // protsessor soketi
  g.add(box(4.9, 4.9, 0.25, 0x23272e, [1.25, 2.8, 0.3]));
  g.add(box(4.2, 4.2, 0.1, 0xb9c0cc, [1.25, 2.8, 0.45], 0.4, 0.8));
  // RAM slotlari (4 ta, A2 va B2 — 2 va 4-slot)
  [7.65, 9.05, 10.45, 11.85].forEach((x, i) => {
    g.add(box(0.5, 13.6, 0.8, i % 2 === 1 ? 0x1b1d23 : 0x3a3d46, [x, 2.8, 0.6], 0.6, 0.1));
  });
  // PCIe x16 va x1 slotlari
  g.add(box(9.2, 0.9, 0.8, 0x1b1d23, [-10.8, -6.2, 0.6]));
  g.add(box(3.0, 0.9, 0.8, 0x2c2f38, [-14.0, -2.7, 0.6]));
  // M.2 slot
  g.add(box(1.0, 2.2, 0.6, 0x1b1d23, [-12.4, -1.7, 0.5]));
  g.add(cyl(0.3, 0.3, 0.5, 0xd9b44a, [-6.7, -1.7, 0.5], "z"));
  // 24-pin va CPU 8-pin ulagich
  g.add(box(1.2, 5.3, 1.5, 0xe8e6df, [14.35, 0.8, 0.95], 0.7, 0.05));
  g.add(box(4.1, 1.4, 1.5, 0xe8e6df, [-1.75, 11.35, 0.95], 0.7, 0.05));
  // VRM va chipset radiatorlari
  g.add(box(8.5, 1.6, 1.8, 0x2a2d35, [1.25, 9.6, 1.0], 0.4, 0.6));
  g.add(box(1.6, 6.5, 1.8, 0x2a2d35, [-5.9, 2.8, 1.0], 0.4, 0.6));
  g.add(box(4.2, 4.2, 1.0, 0x3b3f4a, [8.0, -4.5, 0.7], 0.4, 0.6));
  // orqa I/O portlari
  g.add(box(2.6, 12, 1.4, 0x8d949f, [-14.2, 6.0, 0.9], 0.4, 0.7));
  [8.5, 6.0, 3.4].forEach((y) => g.add(box(2.4, 1.0, 1.5, 0x2f6fe0, [-14.2, y, 1.0])));
  g.add(box(2.4, 1.6, 1.5, 0x15171c, [-14.2, 10.5, 1.0]));
  g.add(label("AKADEMIYA B660", 10, 1.4, [-0.8, -9.8, 0.25], "#e8f0ff", null, 56));
  return g;
}

function cpu() {
  const g = new THREE.Group();
  g.add(box(3.7, 3.7, 0.12, 0x1f6b3a, [0, 0, -0.14]));
  g.add(box(3.1, 3.1, 0.2, 0xcfd5de, [0, 0, 0.0], 0.35, 0.85));
  g.add(label("CORE i5", 2.9, 0.9, [0, 0, 0.11], "#1b2433", null, 70));
  return g;
}

function cooler() {
  const g = new THREE.Group();
  g.add(box(4.2, 4.2, 0.3, 0xb87333, [0, 0, 0.15], 0.35, 0.9));
  g.add(box(8.6, 8.6, 3.4, 0xaeb7c4, [0, 0, 2.0], 0.45, 0.75));
  for (let i = -3; i <= 3; i++) g.add(box(8.62, 0.05, 3.42, 0x6b7380, [0, i * 1.1, 2.0]));
  const f = fan(4.2, 1.2, 0x1b1f2a, 0x2e3547, 0x35ffb0);
  f.position.set(0, 0, 4.7);
  g.add(f);
  return g;
}

function dimm(accent: number) {
  const g = new THREE.Group();
  g.add(box(0.16, 13.3, 3.1, 0x1c5a2d, [0, 0, 0]));
  g.add(box(0.22, 12.6, 2.2, 0x2a2e3a, [0.19, 0, 0.35], 0.35, 0.6));
  g.add(box(0.22, 12.6, 2.2, 0x2a2e3a, [-0.19, 0, 0.35], 0.35, 0.6));
  g.add(box(0.3, 12.6, 0.35, accent, [0, 0, 1.65], 0.3, 0.2, { emissive: accent, emissiveIntensity: 0.6 }));
  g.add(box(0.1, 12.8, 0.3, 0xd9b44a, [0, 0, -1.4], 0.4, 0.8));
  g.add(label("DDR4 8GB", 3.6, 0.9, [0.31, 0, 0.3], "#ffffff", null, 60, [0, Math.PI / 2, Math.PI / 2]));
  return g;
}

function gpu() {
  const g = new THREE.Group();
  g.add(box(28, 0.18, 11.5, 0x1b1d23, [0, 1.7, 0]));
  g.add(box(27.0, 3.5, 10.9, 0x20242e, [0.2, -0.1, 0.1], 0.5, 0.3));
  g.add(box(28, 0.25, 11.5, 0x30343f, [0, 1.95, 0], 0.4, 0.6));
  g.add(label("RTX AKADEMIYA", 14, 2.0, [4, 2.1, 0], "#e6f0ff", null, 60, [-Math.PI / 2, 0, 0]));
  // pastdagi ikkita ventilyator (o'qi -y)
  [-5.5, 6.0].forEach((x) => {
    const f = fan(4.4, 1.0, 0x13161d, 0x384058);
    f.rotation.x = Math.PI / 2;
    f.position.set(x, -1.9, 0);
    g.add(f);
  });
  // bracket va portlar (orqa uchi, x = -14)
  g.add(box(0.2, 4.2, 11.5, 0xc2c8d2, [-14.1, 0, 0], 0.4, 0.8));
  [-3.8, -1.4, 1.0, 3.6].forEach((z, i) => g.add(box(0.5, 0.9, 1.9, i === 3 ? 0x2c2f38 : 0x14161b, [-14.4, 0.3, z])));
  // oltin kontaktlar (PCIe x16)
  g.add(box(8.9, 0.1, 1.0, 0xd9b44a, [-9.05, 1.7, -6.2], 0.4, 0.8));
  return g;
}

function ssd() {
  const g = new THREE.Group();
  g.add(box(8, 2.2, 0.14, 0x15171c));
  [-2.4, 0.4, 2.6].forEach((x, i) => g.add(box(i === 1 ? 2.2 : 1.6, 1.6, 0.1, i === 1 ? 0x2b2f3a : 0x3a3f4c, [x, 0, 0.12], 0.4, 0.5)));
  g.add(label("NVMe SSD", 2.4, 0.6, [0.4, 0, 0.18], "#9fe6ff", null, 60));
  g.add(box(1.4, 2.0, 0.1, 0xd9b44a, [-3.9, 0, -0.04], 0.4, 0.8));
  return g;
}

function hdd() {
  const g = new THREE.Group();
  g.add(box(14.7, 2.6, 10.2, 0xc4cad3, [0, 0, 0], 0.35, 0.8));
  g.add(box(14.7, 0.15, 10.2, 0x1b1d23, [0, -1.35, 0]));
  g.add(label("HDD 1TB  7200 rpm", 8, 4.5, [-1, 1.32, 0], "#0b1730", "#dfe6f0", 40, [-Math.PI / 2, 0, 0]));
  g.add(box(2.4, 0.9, 6.3, 0x15171c, [7.7, -0.6, 0]));
  return g;
}

function psu() {
  const g = new THREE.Group();
  g.add(box(15, 8.6, 14, 0x20242c, [0, 0, 0], 0.5, 0.3));
  g.add(label("650W  80+ GOLD", 11, 3.4, [0, 4.32, 0], "#ffe08a", "#20242c", 64, [-Math.PI / 2, 0, 0]));
  g.add(box(10.4, 5.8, 0.15, 0x0e1015, [0, 0, 7.02]));
  // modul portlari (+z yuzida)
  [-4, -1.5, 1, 3.5].forEach((x) => [1.2, -1.2].forEach((y) => g.add(box(2, 1.5, 0.2, 0x050608, [x + 0.6, y, 7.1]))));
  g.add(label("PSU", 3, 1.2, [-4.8, 3.4, 7.12], "#aab3c5", null, 60));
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
    fact: "Kuchli videokartalar 300 Vt dan ortiq quvvat oladi — shuning uchun qo'shimcha PCIe 8-pin kabel talab qiladi.",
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
    type: "pcie8", name: "PCIe 8-pin kabeli", emoji: "🔌", group: "Kabellar",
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
  if (has("gpu") && !has("pcie8")) return fail("Qora ekran", "Videokartaga qo'shimcha PCIe 8-pin quvvat ulanmagan — karta ishga tushmadi.", 2, "nodisplay");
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
  const dark = 0x1d212b;
  const steel = 0x2a2f3b;
  // stol
  const desk = box(260, 1, 120, 0x141a2b, [40, -0.5, 10], 0.9, 0);
  root.add(desk);
  const grid = new THREE.GridHelper(260, 52, 0x27304a, 0x1b2236);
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
  root.add(label("KORPUS", 10, 1.6, [10, 23, 10.5], "#4b5675", null, 60));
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
