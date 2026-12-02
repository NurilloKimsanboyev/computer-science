import * as THREE from "three";
import { box, cyl, fan, label } from "./geo";
import type { BootReport, PartDef, Scenario, SlotDef } from "./types";

/* Noutbuk: klaviatura paneli olib tashlangan, yuqoridan ko'rinish.
   Asos ichki o'lchami x ∈ [-18.2, 18.2], z ∈ [-11.5, 11.5]; z>0 — foydalanuvchi tomoni. */

function motherboard() {
  const g = new THREE.Group();
  g.add(box(22, 0.25, 14, 0x0f5f38, [0, 0, 0], 0.55, 0.1));
  // CPU/GPU kristali (kavsharlangan)
  g.add(box(3.4, 0.18, 3.4, 0x20242d, [3, 0.2, -2.5]));
  g.add(box(2.4, 0.14, 2.4, 0xb9c0cc, [3, 0.3, -2.5], 0.4, 0.8));
  // RAM va M.2 slotlari
  [-1.4, 2.0].forEach((z) => g.add(box(6.8, 0.45, 0.6, 0x1b1d23, [-6.5, 0.3, z - 0.4])));
  g.add(box(1.4, 0.4, 2.3, 0x1b1d23, [-8.5, 0.28, -6.0]));
  g.add(box(1.0, 0.35, 2.0, 0x1b1d23, [-1.8, 0.26, 5.6]));
  // batareya va boshqa ulagichlar, chiplar
  g.add(box(3, 0.3, 3, 0x2b2f3a, [-3, 0.28, 2.0], 0.4, 0.5));
  g.add(box(2.2, 0.3, 2.2, 0x2b2f3a, [7.5, 0.28, 1.5], 0.4, 0.5));
  g.add(box(3.6, 0.2, 1.2, 0xe8e6df, [8.2, 0.25, -5.6]));
  g.add(label("LAPTOP MAIN BOARD", 9, 1.2, [1, 0.14, 4.2], "#e8f0ff", null, 52, [-Math.PI / 2, 0, 0]));
  return g;
}

function battery() {
  const g = new THREE.Group();
  g.add(box(21, 1.0, 6.6, 0x20242c, [0, 0, 0], 0.55, 0.2));
  g.add(box(19.5, 0.05, 5.2, 0x2f3646, [0, 0.53, 0], 0.5, 0.2));
  g.add(label("Li-ion 54 Wh  11.4 V", 12, 2.2, [0, 0.58, 0], "#8be28b", null, 52, [-Math.PI / 2, 0, 0]));
  g.add(box(0.2, 0.5, 2.2, 0xd9b44a, [10.6, 0, 0], 0.4, 0.8));
  return g;
}

function cooling() {
  const g = new THREE.Group();
  g.add(box(6, 0.2, 5, 0xb87333, [-3, 0, 0], 0.35, 0.9));
  [-1.1, 1.1].forEach((z) => g.add(cyl(0.3, 0.3, 11.5, 0xb87333, [3.2, 0.1, z], "x", 0.35, 0.9)));
  g.add(box(4.5, 0.85, 5.6, 0xaeb7c4, [11, 0.35, 0], 0.45, 0.75));
  for (let i = -2; i <= 2; i++) g.add(box(4.52, 0.86, 0.05, 0x6b7380, [11, 0.35, i * 1.1]));
  const f = fan(3.3, 0.7, 0x14161b, 0x2e3547);
  f.rotation.x = -Math.PI / 2;
  f.position.set(6.6, 0.45, 0);
  g.add(f);
  return g;
}

function dimm() {
  const g = new THREE.Group();
  g.add(box(6.7, 0.18, 2.9, 0x1c5a2d));
  [-2, 0, 2].forEach((x) => g.add(box(1.5, 0.12, 1.2, 0x15171c, [x, 0.14, 0.4])));
  g.add(box(0.15, 0.2, 2.6, 0xd9b44a, [-3.4, 0, 0], 0.4, 0.8));
  g.add(label("SO-DIMM 8GB", 4.4, 0.8, [0.5, 0.2, -0.8], "#ffffff", null, 52, [-Math.PI / 2, 0, 0]));
  return g;
}

function ssd() {
  const g = new THREE.Group();
  g.add(box(8, 0.14, 2.2, 0x15171c));
  [-2.4, 0.4, 2.6].forEach((x, i) => g.add(box(i === 1 ? 2.2 : 1.6, 0.1, 1.6, i === 1 ? 0x2b2f3a : 0x3a3f4c, [x, 0.12, 0], 0.4, 0.5)));
  g.add(label("NVMe", 1.8, 0.7, [0.4, 0.2, 0], "#9fe6ff", null, 60, [-Math.PI / 2, 0, 0]));
  g.add(box(1.2, 0.1, 2.0, 0xd9b44a, [-3.9, -0.04, 0], 0.4, 0.8));
  return g;
}

function hdd() {
  const g = new THREE.Group();
  g.add(box(10, 0.9, 7, 0xc4cad3, [0, 0, 0], 0.35, 0.8));
  g.add(label("HDD 2.5\" 1TB", 6, 3.2, [0, 0.46, 0], "#0b1730", "#dfe6f0", 40, [-Math.PI / 2, 0, 0]));
  g.add(box(1.6, 0.5, 4.8, 0x15171c, [5.2, -0.1, 0]));
  return g;
}

function wifi() {
  const g = new THREE.Group();
  g.add(box(3, 0.14, 2.2, 0x1f6b3a));
  g.add(box(1.2, 0.1, 1.0, 0x2b2f3a, [0.4, 0.12, 0], 0.4, 0.5));
  g.add(box(0.5, 0.18, 0.3, 0xd9b44a, [-1.0, 0.08, 0.7], 0.3, 0.8));
  g.add(label("Wi-Fi", 1.4, 0.5, [0.4, 0.2, 0.6], "#ffffff", null, 48, [-Math.PI / 2, 0, 0]));
  return g;
}

function deck() {
  const g = new THREE.Group();
  g.add(box(37, 0.6, 25, 0x2a2f3b, [0, 0, 0], 0.55, 0.3));
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) g.add(box(2.05, 0.35, 1.7, 0x14171e, [-13.9 + c * 2.14, 0.4, -9.5 + r * 2.0], 0.6, 0.1));
  g.add(box(12, 0.35, 1.7, 0x14171e, [0, 0.4, 0.5]));
  g.add(box(10, 0.1, 6, 0x3a4152, [0, 0.33, 7.5], 0.4, 0.4));
  g.add(label("TOUCHPAD", 4, 0.8, [0, 0.4, 7.5], "#7c88a6", null, 48, [-Math.PI / 2, 0, 0]));
  return g;
}

function lid() {
  const g = new THREE.Group();
  g.add(box(36, 23, 0.7, 0x20242c, [0, 11.5, 0], 0.4, 0.4));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(34.2, 21.2), new THREE.MeshBasicMaterial({ color: 0x05070d }));
  scr.position.set(0, 11.5, 0.36);
  scr.userData.screen = true;
  g.add(scr);
  g.add(box(2.2, 0.5, 0.6, 0x14161b, [0, 0.4, 0]));
  return g;
}

function charger() {
  const g = new THREE.Group();
  g.add(box(9, 2.6, 4.6, 0x1b1e26, [0, 0, 0], 0.5, 0.2));
  g.add(label("65W", 3, 1.2, [0, 1.31, 0], "#cfd6e6", null, 60, [-Math.PI / 2, 0, 0]));
  g.add(box(2.4, 1.0, 0.6, 0x9aa2b2, [0, 0, -2.5], 0.4, 0.8));
  return g;
}

const mk = (id: string, p: Omit<PartDef, "id">): PartDef => ({ id, ...p });

export const laptopParts: PartDef[] = [
  mk("motherboard", {
    type: "motherboard", name: "Asosiy plata", emoji: "🟩", group: "Asosiy",
    desc: "Noutbukning asosiy plata: protsessor va ko'pincha videochip unga kavsharlangan, shuning uchun alohida almashtirib bo'lmaydi.",
    fact: "Noutbuk platalari kichik va har modelga maxsus — ular bir-biriga mos kelmaydi.",
    where: "Korpus asosiga, vintlar orqali.", slot: "mb", build: motherboard,
  }),
  mk("battery", {
    type: "battery", name: "Akkumulyator", emoji: "🔋", group: "Asosiy",
    desc: "Li-ion batareya noutbukni elektr tarmog'isiz ishlatish imkonini beradi. Quvvati vatt-soatlarda (Wh) o'lchanadi.",
    fact: "Batareyani 20–80% oralig'ida ushlash umrini uzaytiradi.",
    where: "Korpusning old (foydalanuvchi) qismi.", slot: "battery", build: battery,
  }),
  mk("cooling", {
    type: "cooling", name: "Sovutish moduli", emoji: "❄️", group: "Asosiy",
    desc: "Mis issiqlik quvurlari protsessor issiqligini chetga, radiator va ventilyatorga olib boradi; ventilyator uni tashqariga haydaydi.",
    fact: "Issiqlik quvuri ichidagi suyuqlik bug'lanib-quyuqlashib issiqlikni juda tez ko'chiradi.",
    where: "Protsessor (kristal) ustiga, plata chetiga.", slot: "cooling", requires: ["motherboard"], why: "Sovutish moduli protsessor ustiga o'rnatiladi — avval asosiy platani qo'ying.", build: cooling,
  }),
  mk("ram_a", {
    type: "ram", name: "SO-DIMM xotira #1", emoji: "💾", group: "Xotira",
    desc: "Noutbuk uchun qisqa RAM moduli. Qiya burchak bilan slotga kiritilib, pastga bosiladi.",
    fact: "Ba'zi noutbuklarda RAM platag'a kavsharlangan va almashtirib bo'lmaydi.",
    where: "Asosiy plata chapidagi RAM slotlari.", slot: "ram_a", requires: ["motherboard"], why: "RAM asosiy plataga o'rnatiladi — avval platani qo'ying.", build: dimm,
  }),
  mk("ram_b", {
    type: "ram", name: "SO-DIMM xotira #2", emoji: "💾", group: "Xotira",
    desc: "Ikkinchi modul umumiy hajmni oshiradi va dual-channel rejimini yoqadi.",
    fact: "Ikki bir xil modul bitta modulga qaraganda tezroq ishlaydi.",
    where: "Ikkinchi RAM slot.", slot: "ram_b", requires: ["motherboard"], why: "RAM asosiy plataga o'rnatiladi — avval platani qo'ying.", build: dimm,
  }),
  mk("ssd", {
    type: "ssd", name: "M.2 SSD", emoji: "⚡", group: "Xotira",
    desc: "Tizim va fayllar uchun tez doimiy xotira. Bitta vint bilan mahkamlanadi.",
    fact: "SSD zarbaga chidamli — harakatlanuvchi qismi yo'q, noutbuk uchun ideal.",
    where: "Asosiy plata chap-yuqorisidagi M.2 slot.", slot: "ssd", requires: ["motherboard"], why: "M.2 SSD asosiy plataga o'rnatiladi — avval platani qo'ying.", build: ssd,
  }),
  mk("hdd", {
    type: "hdd", name: "2.5\" qattiq disk (HDD)", emoji: "💿", group: "Xotira",
    desc: "Katta hajmli arzon xotira. Noutbukda 2.5\" shakldagi, yupqa disk ishlatiladi.",
    fact: "Noutbuk HDD lari zarbalardan himoyalanish uchun maxsus tormozlovchi tizimga ega.",
    where: "Korpus o'ng tomonidagi disk savati.", slot: "hdd", build: hdd,
  }),
  mk("wifi", {
    type: "wifi", name: "Wi-Fi moduli", emoji: "📶", group: "Qo'shimcha",
    desc: "Simsiz tarmoq va Bluetooth uchun kichik M.2 karta. Ikkita antenna kabeliga ulanadi.",
    fact: "Antenna simlari ekran ramkasi ichidan o'tadi — signal shu yerda yaxshi ushlanadi.",
    where: "Asosiy plata chap-pastidagi kichik slot.", slot: "wifi", requires: ["motherboard"], why: "Wi-Fi moduli asosiy plataga o'rnatiladi — avval platani qo'ying.", build: wifi,
  }),
  mk("deck", {
    type: "deck", name: "Klaviatura paneli", emoji: "⌨️", group: "Yakuniy",
    desc: "Klaviatura va sensorli panel (touchpad) ichki qismlarni yopadi. U yupqa lentali kabel bilan plataga ulanadi.",
    fact: "Klaviatura lentasi (ribbon) juda nozik — uni yirtmaslik uchun qulflovchi qisqichni avval oching.",
    where: "Korpus ustiga, barcha ichki qismlar ustidan.", slot: "deck", requires: ["motherboard", "battery"], why: "Panelni yopishdan oldin asosiy plata va akkumulyatorni o'rnating.", build: deck,
  }),
  mk("display", {
    type: "display", name: "Ekran (qopqoq)", emoji: "🖥️", group: "Yakuniy",
    desc: "LCD/IPS panel qopqoq ichida; ikki sharnir bilan korpusga ulanadi. Video kabel orqali asosiy plata bilan bog'lanadi.",
    fact: "Ekran burchagi odatda 135° gacha ochiladi; ba'zi modellarda 360° gacha.",
    where: "Korpus orqa chetidagi sharnirlar.", slot: "display", requires: ["motherboard"], why: "Ekran asosiy plataga kabel orqali ulanadi — avval platani qo'ying.", build: lid,
  }),
  mk("charger", {
    type: "charger", name: "Zaryadlovchi", emoji: "🔌", group: "Tashqi qurilmalar",
    desc: "Tarmoq 220 V ni noutbuk uchun 19–20 V o'zgarmas tokka aylantiradi va batareyani zaryadlaydi.",
    fact: "Quvvati noutbuk talabidan past bo'lsa, zaryad olmasligi yoki sekin olishi mumkin.",
    where: "Korpus yon tomonidagi quvvat porti.", slot: "charger", view: "main", build: charger,
    cable: { from: [18.8, 1.0, -3], via: [[23, 1.2, -1], [26, 1.2, 2]], color: 0x15171c, radius: 0.28 },
  }),
];

export const laptopSlots: SlotDef[] = [
  { id: "mb", type: "motherboard", pos: [-6, 0.65, -4], explode: [0, 8, 4], label: "Asosiy plata o'rni", hint: "Asosiy plata korpus asosining chap-orqa qismiga yotqiziladi." },
  { id: "battery", type: "battery", pos: [-4, 0.5, 8], explode: [0, 14, 8], label: "Batareya bo'limi", hint: "Akkumulyator korpusning old (sizga yaqin) qismiga qo'yiladi." },
  { id: "cooling", type: "cooling", pos: [-2, 1.1, -6], explode: [4, 18, -2], label: "Sovutish moduli o'rni", hint: "Sovutish moduli protsessor kristali ustiga, plata o'ng chetiga o'rnatiladi." },
  { id: "ram_a", type: "ram", pos: [-12.5, 0.95, -5.8], explode: [-8, 12, 2], label: "RAM slot 1", hint: "RAM slotlari asosiy plataning chap tomonida." },
  { id: "ram_b", type: "ram", pos: [-12.5, 0.95, -2.4], explode: [-8, 14, 6], label: "RAM slot 2", hint: "RAM slotlari asosiy plataning chap tomonida." },
  { id: "ssd", type: "ssd", pos: [-12.5, 0.85, -9.8], explode: [-6, 10, -6], label: "M.2 slot", hint: "M.2 slot asosiy plataning chap-yuqori (orqa) burchagida." },
  { id: "hdd", type: "hdd", pos: [12.8, 0.8, 6.6], explode: [8, 10, 4], label: "Disk savati", hint: "2.5\" disk korpusning o'ng-old burchagiga qo'yiladi." },
  { id: "wifi", type: "wifi", pos: [-12.5, 0.8, 1.6], explode: [-10, 10, 10], label: "Wi-Fi slot", hint: "Kichik Wi-Fi slot RAM slotlari ostida, plata chap chetida." },
  { id: "deck", type: "deck", pos: [0, 2.4, 0], explode: [0, 26, 8], label: "Klaviatura paneli o'rni", hint: "Panel butun korpusning ustidan yopiladi." },
  { id: "display", type: "display", pos: [0, 1.9, -12.6], rot: [-0.35, 0, 0], explode: [0, 4, -16], label: "Sharnirlar", hint: "Ekran korpusning orqa chetidagi sharnirlarga o'rnatiladi." },
  { id: "charger", type: "charger", pos: [27, 1.4, 2], explode: [0, 0, 0], label: "Zaryadlovchi o'rni", hint: "Zaryadlovchi korpus o'ng tomoniga, quvvat portiga ulanadi." },
];

const order = ["motherboard", "cooling", "ram_a", "ram_b", "ssd", "wifi", "battery", "hdd", "deck", "display", "charger"];

function bootCheck(p: Set<string>): BootReport {
  const has = (id: string) => p.has(id);
  const fail = (title: string, detail: string, beeps = 0, screen: BootReport["screen"] = "off"): BootReport => ({ ok: false, title, detail, lines: [], beeps, screen });
  if (!has("motherboard")) return fail("Noutbuk yonmadi", "Asosiy plata yo'q.");
  if (!has("battery") && !has("charger")) return fail("Noutbuk yonmadi", "Quvvat manbai yo'q: akkumulyator ham, zaryadlovchi ham ulanmagan.");
  if (!has("ram_a") && !has("ram_b")) return fail("Xotira xatosi", "Tezkor xotira (RAM) yo'q: noutbuk signal berib to'xtadi.", 3, "nodisplay");
  if (!has("cooling")) return fail("Qizib ketdi", "Sovutish moduli yo'q — protsessor bir necha soniyada qizib, himoya o'chiradi.", 2, "nodisplay");
  if (!has("display")) return fail("Tasvir yo'q", "Noutbuk ishlayapti, ammo ekran ulanmagan.", 0, "nodisplay");
  const lines = [
    "Akademiya Laptop BIOS v2.1",
    "CPU: Core i5 (kavsharlangan) ... OK",
    `RAM: ${(has("ram_a") ? 8 : 0) + (has("ram_b") ? 8 : 0)} GB DDR4 ... OK`,
    has("ssd") ? "NVMe0: SSD 512 GB ... OK" : has("hdd") ? "SATA0: HDD 1 TB ... OK" : "Disk: topilmadi!",
    has("battery") ? "Batareya: 100% ... OK" : "Batareya yo'q — faqat zaryadlovchidan",
  ];
  if (!has("ssd") && !has("hdd")) return { ok: false, title: "Boot qurilmasi topilmadi", detail: "Hech qanday disk (SSD/HDD) o'rnatilmagan — operatsion tizim yuklanmaydi.", lines: [...lines, "No bootable device found"], beeps: 1, screen: "post" };
  const extras: string[] = [];
  if (!has("deck")) extras.push("Klaviatura paneli yo'q — yozib bo'lmaydi.");
  if (!has("wifi")) extras.push("Wi-Fi moduli yo'q — internetga faqat kabel orqali ulanasiz.");
  if (!has("ram_b")) extras.push("Ikkinchi RAM qo'shsangiz tezroq ishlaydi.");
  return { ok: true, title: "Noutbuk muvaffaqiyatli yig'ildi! 🎉", detail: extras.length ? "Ishlayapti! Takomillashtirish: " + extras.join(" ") : "Hamma qism o'z joyida — noutbuk ishga tushdi.", lines, beeps: 1, screen: "post" };
}

function buildStatic(root: THREE.Group) {
  const shell = 0x232836;
  root.add(box(300, 1, 200, 0x3a4562, [20, -0.5, 10], 0.8, 0.05));
  const grid = new THREE.GridHelper(300, 60, 0x27304a, 0x1b2236);
  grid.position.set(20, 0.02, 10);
  root.add(grid);
  // korpus asosi
  root.add(box(38.4, 0.5, 25.6, shell, [0, -0.05, 0], 0.5, 0.4));
  root.add(box(38.4, 1.8, 0.7, shell, [0, 0.8, 12.45], 0.5, 0.4));
  root.add(box(38.4, 1.8, 0.7, shell, [0, 0.8, -12.45], 0.5, 0.4));
  root.add(box(0.7, 1.8, 25.6, shell, [-18.85, 0.8, 0], 0.5, 0.4));
  root.add(box(0.7, 1.8, 25.6, shell, [18.85, 0.8, 0], 0.5, 0.4));
  root.add(box(36.4, 0.1, 24.4, 0x2d3345, [0, 0.22, 0], 0.7, 0.2));
  // vintlar uchun ustunlar
  [[-16, -10], [16, -10], [-16, 10], [16, 10], [0, -10], [0, 10]].forEach(([x, z]) => root.add(cyl(0.5, 0.5, 0.8, 0x3a4152, [x, 0.6, z])));
  // dinamiklar
  root.add(box(6, 0.5, 2.2, 0x14161b, [-14, 0.45, 10.3]));
  root.add(box(6, 0.5, 2.2, 0x14161b, [14, 0.45, -9.8]));
  // sharnirlar va yon portlar
  [-13, 13].forEach((x) => root.add(cyl(0.9, 0.9, 3, 0x3a4152, [x, 1.9, -12.5], "x")));
  [2.5, -1.5, -5].forEach((z) => root.add(box(0.3, 0.9, 1.9, 0x15171c, [19.15, 0.9, z])));
  return {};
}

export const laptopScenario: Scenario = {
  id: "laptop",
  title: "Noutbuk",
  intro: "Klaviatura paneli olib tashlangan noutbuk ichini ko'ring, keyin qismlarga ajratib qaytadan yig'ing.",
  buildStatic,
  parts: laptopParts,
  slots: laptopSlots,
  order,
  views: [
    { id: "main", label: "Asosiy ko'rinish", pos: [8, 36, 46], target: [4, 5, -2] },
    { id: "top", label: "Yuqoridan", pos: [3, 58, 14], target: [3, 0, 0] },
    { id: "wide", label: "Umumiy", pos: [14, 44, 74], target: [10, 5, 0] },
  ],
  startView: "main",
  bootCheck,
  screenPart: "display",
  screenSize: [640, 400],
};
