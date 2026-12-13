import { hardwareBySlug } from "./hardware";

export type Spot = {
  id: string;
  x: number; // % (chapdan)
  y: number; // % (yuqoridan)
  title: string;
  emoji: string;
  text: string;
  bullets?: string[];
  href?: string;
  photo?: string; // ajratilgan ko'rinish uchun rasm id
};

const fromHw = (slug: string, x: number, y: number, photo: string, extra?: string): Spot => {
  const h = hardwareBySlug(slug)!;
  return {
    id: slug,
    x,
    y,
    title: h.title,
    emoji: h.emoji,
    text: `${h.tagline}.${extra ? " " + extra : ""}`,
    bullets: h.specs.slice(0, 3).map((s) => `${s.k}: ${s.v}`),
    href: `/hardware/${slug}`,
    photo,
  };
};

// Rasm: ATX korpus (1000×915). Koordinatalar — rasmdagi joylashuv, %.
export const caseSpots: Spot[] = [
  fromHw("cooling", 30, 27, "cooler", "Rasmdagi yashil yoritilgan ventilyator — protsessor sovutgichi."),
  fromHw("cpu", 40, 40, "cpu", "U sovutgich ostida, asosiy plata soketida joylashgan."),
  fromHw("ram", 51, 33, "ram", "Protsessor yonidagi uzun vertikal modullar."),
  fromHw("motherboard", 17, 30, "motherboard", "Barcha qismlarni bog'lovchi asosiy plata."),
  fromHw("gpu", 40, 56, "gpu", "Katta qora karta, ikkita ventilyatorli sovutgich bilan."),
  fromHw("storage", 64, 83, "hdd", "Pastda — qattiq disk (HDD) va 2.5\" SSD."),
  fromHw("psu", 40, 83, "psu", "Korpus pastidagi alohida bo'limda turadi, kabellar undan chiqadi."),
  {
    id: "fans",
    x: 81,
    y: 46,
    title: "Korpus ventilyatorlari",
    emoji: "🌀",
    text: "Korpus ichidagi issiq havoni tashqariga chiqaradi, sovuq havoni kiritadi. Havo oqimi to'g'ri bo'lsa, barcha qismlar salqin turadi.",
    bullets: ["Odatda 120 yoki 140 mm", "Old tomondan havo kiradi, orqa va tepadan chiqadi"],
    href: "/hardware/cooling",
  },
  {
    id: "cables",
    x: 65,
    y: 45,
    title: "Kabellar",
    emoji: "🔌",
    text: "Quvvat bloki asosiy plata, protsessor, videokarta va disklarga kabellar orqali elektr beradi. Kabellar tartibli yotqizilsa, havo oqimi yaxshilanadi.",
    bullets: ["24-pin — asosiy plataga", "8-pin (CPU) — protsessorga", "PCIe — videokartaga", "SATA — disklarga"],
    href: "/hardware/psu",
  },
];

// Rasm: orqa tomon (2:3)
export const backSpots: Spot[] = [
  { id: "ps2", x: 21.5, y: 5.8, title: "PS/2 portlari", emoji: "🖱️", text: "Eski klaviatura (binafsha) va sichqoncha (yashil) uchun port. Hozir asosan USB ishlatiladi.", href: "/hardware/ports" },
  { id: "hdmi", x: 16.6, y: 10.7, title: "HDMI", emoji: "📺", text: "Rasm va tovushni bitta kabelda uzatadi. Monitor yoki televizorni ulash uchun.", bullets: ["Video + audio", "4K gacha (versiyaga qarab)"], href: "/hardware/ports" },
  { id: "dvi", x: 17.5, y: 19.6, title: "DVI", emoji: "🖥️", text: "Eskiroq raqamli video port. Faqat rasm uzatadi, tovush yo'q.", href: "/hardware/ports" },
  { id: "usb2", x: 18.5, y: 28.3, title: "USB 2.0 (qora)", emoji: "🔌", text: "Klaviatura, sichqoncha, printer kabi oddiy qurilmalar uchun. Tezligi 480 Mbit/s.", href: "/hardware/ports" },
  { id: "lan", x: 26, y: 28.3, title: "Ethernet (LAN)", emoji: "🌐", text: "Tarmoq kabelini (RJ-45) ulash porti. Simli internet va mahalliy tarmoq uchun.", bullets: ["Odatda 1 Gbit/s"], href: "/hardware/ports" },
  { id: "usb3", x: 18.5, y: 35, title: "USB 3.0 (ko'k)", emoji: "⚡", text: "Tezkor USB: flesh-disk, tashqi SSD uchun. Ko'k rang odatda USB 3.x ni bildiradi.", bullets: ["5 Gbit/s va undan tez"], href: "/hardware/ports" },
  { id: "audio", x: 23.8, y: 43.3, title: "Audio ulagichlar", emoji: "🎧", text: "Pushti — mikrofon, yashil — quloqchin/karnay, ko'k — chiziqli kirish (line-in).", href: "/hardware/ports" },
  { id: "dp", x: 41, y: 48.8, title: "DisplayPort / HDMI (videokarta)", emoji: "🎮", text: "Monitorni asosiy plataga emas, videokartadagi portlarga ulang! Videokarta o'rnatilgan bo'lsa, asosiy platadagi video portlar odatda ishlamaydi.", href: "/hardware/gpu" },
  { id: "slots", x: 38.8, y: 60.8, title: "Kengaytirish slotlari", emoji: "🧩", text: "Qo'shimcha kartalar (videokarta, tarmoq, tovush kartasi) uchun PCI Express slotlarining orqa qopqoqlari.", href: "/hardware/motherboard" },
  { id: "fan", x: 66, y: 16.7, title: "Orqa ventilyator", emoji: "🌀", text: "Korpus ichidagi issiq havoni tashqariga chiqaradi.", href: "/hardware/cooling" },
];

// Ajratilgan ko'rinish — real rasmli qismlar
export const explodedSlugs: { slug: string; photo: string }[] = [
  { slug: "motherboard", photo: "motherboard" },
  { slug: "cpu", photo: "cpu" },
  { slug: "cooling", photo: "cooler" },
  { slug: "ram", photo: "ram" },
  { slug: "gpu", photo: "gpu" },
  { slug: "storage", photo: "ssd" },
  { slug: "psu", photo: "psu" },
  { slug: "monitor", photo: "monitor" },
  { slug: "peripherals", photo: "peripherals" },
];
