export type IStep = {
  title: string;
  body: string;
  kind: string;
  bullets?: string[];
  tip?: string;
  warn?: string;
  keys?: string;
};
export type OSGuide = {
  slug: string;
  title: string;
  emoji: string;
  color: string;
  tagline: string;
  intro: string;
  requirements: { k: string; v: string }[];
  prepare: string[];
  steps: IStep[];
  troubleshooting: { q: string; a: string }[];
};

const windows: OSGuide = {
  slug: "windows",
  title: "Windows 11 o'rnatish",
  emoji: "🪟",
  color: "#2b7cd3",
  tagline: "Flesh-diskdan toza (clean) o'rnatish — bosqichma-bosqich",
  intro:
    "Quyida Windows 11 ni USB flesh-disk orqali noldan o'rnatish tartibi ko'rsatilgan. Windows 10 uchun ham jarayon deyarli bir xil. Eng muhimi — o'rnatishdan oldin zaxira nusxa olish.",
  requirements: [
    { k: "Protsessor", v: "1 GHz+, kamida 2 yadro (64-bit)" },
    { k: "RAM", v: "4 GB (tavsiya: 8 GB)" },
    { k: "Disk", v: "64 GB (tavsiya: SSD 128 GB+)" },
    { k: "Mikrodastur", v: "UEFI, Secure Boot qo'llab-quvvatlashi" },
    { k: "TPM", v: "TPM 2.0" },
    { k: "Flesh-disk", v: "Kamida 8 GB" },
  ],
  prepare: [
    "Muhim fayllarni (hujjat, rasm, brauzer xatcho'plari) tashqi diskka yoki bulutga nusxalang.",
    "Noutbukda quvvat adapterini ulang.",
    "8 GB va undan katta bo'sh flesh-disk tayyorlang (ichidagi hamma narsa o'chadi).",
    "Boshqa kompyuter va barqaror internetga ega bo'ling.",
    "Windows litsenziya kalitini (bo'lsa) yozib oling. Kalitsiz ham o'rnatish mumkin, keyin faollashtiriladi.",
  ],
  steps: [
    { kind: "backup", title: "Zaxira nusxa oling", body: "Disk formatlanganda hamma ma'lumot o'chadi. Hujjatlar, rasmlar, Ish stoli va Yuklamalar papkasini saqlab oling.", warn: "C: diskdagi hamma narsa o'chib ketishi mumkin. Zaxirasiz davom etmang!" },
    { kind: "download", title: "ISO faylni yuklab oling", body: "microsoft.com/software-download/windows11 saytiga kiring va 'Windows 11 Disk Image (ISO)' ni yuklab oling. Til sifatida 'O'zbek' yoki 'Ingliz' ni tanlang.", bullets: ["Hajmi ≈ 6 GB", "Faqat rasmiy saytdan yuklang"] },
    { kind: "usb", title: "Yuklanuvchi flesh-disk yarating", body: "Rufus dasturini oching, flesh-diskni tanlang, ISO faylni ko'rsating, 'Partition scheme: GPT' va 'Target: UEFI' ni qoldirib START bosing.", bullets: ["Rufus — rufus.ie", "Muqobil: Microsoft Media Creation Tool"], tip: "Rufus eski kompyuterlarda TPM/Secure Boot cheklovini chetlab o'tish imkonini ham beradi." },
    { kind: "bios", title: "BIOS/UEFI ga kiring", body: "Flesh-diskni kompyuterga ulang, kompyuterni qayta yoqing va yoqilish paytida BIOS tugmasini ketma-ket bosing (jadvalga qarang).", keys: "F2 / Del", bullets: ["Dell: F2", "HP: Esc → F10", "Lenovo: F1 / F2", "ASUS: F2 / Del", "Acer: F2", "MSI / Gigabyte: Del"] },
    { kind: "boot", title: "Flesh-diskdan yuklang (Boot menyu)", body: "Boot menyusini ochuvchi tugmani bosing (odatda F12 / F8 / Esc) va ro'yxatdan USB qurilmangizni tanlang. Yoki BIOS > Boot bo'limida USB ni birinchi o'ringa qo'ying.", keys: "F12", tip: "'Press any key to boot from USB' yozuvi chiqsa, istalgan tugmani bosing." },
    { kind: "setup", title: "Til va o'rnatishni boshlash", body: "Windows Setup oynasida til, vaqt formati va klaviatura tilini tanlang, 'Keyingi' > 'Hozir o'rnatish (Install now)' ni bosing.", bullets: ["'Litsenziya kalitim yo'q' tugmasi — keyin faollashtirish uchun", "Versiya: Windows 11 Home yoki Pro", "O'rnatish turi: 'Maxsus (Custom)'"] },
    { kind: "partition", title: "Diskni bo'laklash", body: "Ro'yxatdan eski bo'limlarni (Drive 0 Partition 1, 2…) tanlab 'O'chirish (Delete)' bosing, so'ng 'Ajratilmagan joy (Unallocated)' ni tanlab 'Keyingi' ni bosing. Windows avtomatik kerakli bo'limlarni yaratadi.", warn: "Faqat to'g'ri diskni tanlang. Bo'limni o'chirish undagi ma'lumotni yo'qotadi.", tip: "Ikkinchi disk (D:) bo'lsa, unga tegmang." },
    { kind: "installing", title: "Fayllarni nusxalash va o'rnatish", body: "Windows fayllarni nusxalab, xususiyatlarni o'rnatadi. Jarayon 10–30 daqiqa. Kompyuter bir necha marta o'zi qayta yoqiladi.", warn: "Jarayon davomida kompyuterni o'chirmang." },
    { kind: "restart", title: "Qayta yuklash — flesh-diskni oling", body: "Birinchi qayta yuklashda USB ni ajratib oling, aks holda o'rnatish qaytadan boshlanishi mumkin. Windows endi SSD dan yuklanadi." },
    { kind: "user", title: "Dastlabki sozlash (OOBE)", body: "Mamlakat, klaviatura, tarmoqni tanlang, kompyuterga nom bering va Microsoft yoki lokal hisob yarating. PIN o'rnating.", bullets: ["Internetsiz lokal hisob: oynada Shift + F10 → oobe\\bypassnro", "Maxfiylik sozlamalarini o'zingiz tanlang"], keys: "Shift + F10" },
    { kind: "done", title: "Drayverlar, yangilanishlar va dasturlar", body: "Sozlamalar > Windows Update orqali yangilang. Anakart, video karta va tarmoq drayverlarini ishlab chiqaruvchi saytdan yuklang. Keyin Chrome, 7-Zip, Office, antivirus (Defender) ni o'rnating.", bullets: ["Device Manager (Win + X) da sariq belgi qolmasligi kerak", "Tizim tiklash nuqtasini yarating"] },
  ],
  troubleshooting: [
    { q: "Flesh-disk Boot menyuda ko'rinmayapti", a: "Boshqa USB portni (USB 2.0) sinab ko'ring, Rufus da GPT/UEFI to'g'riligini tekshiring, BIOS da Secure Boot ni vaqtincha o'chiring." },
    { q: "'Bu kompyuter Windows 11 ni ishga tushira olmaydi' xabari", a: "TPM 2.0 va Secure Boot yoqilganini BIOS da tekshiring. Aks holda Windows 10 o'rnating yoki Rufus orqali cheklovsiz flesh yarating." },
    { q: "Diskni ko'rmayapti (Drive topilmadi)", a: "Disk RAID/Intel RST rejimida bo'lishi mumkin: BIOS da SATA rejimini AHCI ga o'zgartiring yoki drayverni 'Load driver' bilan yuklang." },
    { q: "O'rnatishdan keyin Wi-Fi ishlamayapti", a: "Boshqa kompyuterda anakart/noutbuk ishlab chiqaruvchisi saytidan Wi-Fi drayverini flesh-diskka yuklab, o'rnating." },
    { q: "Qayta-qayta o'rnatish ekraniga qaytyapti", a: "USB ni birinchi qayta yuklashda ajratib oling yoki BIOS da Boot tartibida SSD ni birinchi qo'ying." },
  ],
};

const ubuntu: OSGuide = {
  slug: "ubuntu",
  title: "Ubuntu o'rnatish",
  emoji: "🐧",
  color: "#e95420",
  tagline: "Bepul va ochiq Linux — flesh-diskdan o'rnatish va Windows bilan yonma-yon (dual boot)",
  intro:
    "Ubuntu — eng mashhur Linux distributivlaridan biri. U bepul, xavfsiz va dasturchilar hamda o'qish uchun juda qulay. Uni Windows o'rniga yoki Windows bilan birga o'rnatish mumkin.",
  requirements: [
    { k: "Protsessor", v: "2 GHz, 2 yadro (64-bit)" },
    { k: "RAM", v: "4 GB (tavsiya: 8 GB)" },
    { k: "Disk", v: "25 GB (tavsiya: 50 GB+)" },
    { k: "Ekran", v: "1024×768" },
    { k: "Flesh-disk", v: "Kamida 8 GB" },
    { k: "Versiya", v: "LTS (uzoq muddatli qo'llab-quvvatlanadigan) tavsiya etiladi" },
  ],
  prepare: [
    "Zaxira nusxa oling — ayniqsa dual boot da disk bo'laklanadi.",
    "Windowsda Tez ishga tushirish (Fast Startup) va BitLocker ni o'chiring.",
    "Dual boot uchun Disk Management > C: > 'Hajmni qisqartirish' orqali 50 GB+ bo'sh joy ajrating.",
    "8 GB+ flesh-disk va quvvat adapterini tayyorlang.",
  ],
  steps: [
    { kind: "backup", title: "Zaxira nusxa va tayyorgarlik", body: "Muhim fayllarni saqlang. Dual boot qilsangiz, Windows diskidan joy ajratish uchun Disk Management dan foydalaning.", warn: "BitLocker yoqilgan bo'lsa, avval uni o'chiring va tiklash kalitini saqlang." },
    { kind: "download", title: "ISO faylni yuklab oling", body: "ubuntu.com/download/desktop saytidan Ubuntu Desktop LTS ISO faylini yuklab oling.", bullets: ["Hajmi ≈ 5–6 GB", "LTS — 5 yil yangilanish"] },
    { kind: "usb", title: "Yuklanuvchi USB yarating", body: "balenaEtcher yoki Rufus (GPT, UEFI) dasturi bilan ISO ni flesh-diskka yozing: 'Flash from file' → ISO → Flesh-disk → 'Flash!'.", bullets: ["balenaEtcher — etcher.balena.io", "Windows: Rufus; Linux: Startup Disk Creator"] },
    { kind: "bios", title: "BIOS/UEFI ga kiring", body: "Kompyuter yoqilayotganda BIOS tugmasini bosing. UEFI rejimi yoqilganini, Secure Boot yoqilgan yoki o'chirilganini tekshiring (Ubuntu Secure Boot bilan ishlaydi).", keys: "F2 / Del", bullets: ["Dell F2 · HP F10 · Lenovo F2 · ASUS F2 · Acer F2 · MSI Del"] },
    { kind: "grub", title: "USB dan yuklang va 'Try or Install' ni tanlang", body: "Boot menyuda (F12/F8/Esc) USB ni tanlang. GRUB menyusida 'Try or Install Ubuntu' ni tanlang va Enter bosing.", keys: "F12", tip: "Avval 'Try Ubuntu' bilan tizimni o'rnatmasdan sinab ko'rishingiz mumkin." },
    { kind: "setup", title: "Til, klaviatura va tarmoq", body: "O'rnatuvchi oynasida tilni, klaviatura joylashuvini va Wi-Fi tarmog'ini tanlang. 'Install Ubuntu' bosing. Odatiy (Default) yoki Minimal o'rnatishni tanlang, 'Yangilanishlar va uchinchi tomon dasturlarini o'rnatish' belgisini qo'ying." },
    { kind: "partition", title: "Disk bo'laklash turi", body: "Variantlar: (1) 'Install alongside Windows' — ikkala tizim birga; (2) 'Erase disk and install Ubuntu' — butun diskni tozalaydi; (3) 'Something else' — qo'lda bo'laklash.", bullets: ["Qo'lda bo'laklashda: EFI 512 MB, / (root) ≥ 25 GB ext4, swap ≈ RAM yarmi", "Dual boot da disk hajmini sichqoncha bilan sudrab sozlang"], warn: "'Erase disk' tanlansa, diskdagi hamma ma'lumot, shu jumladan Windows ham o'chadi." },
    { kind: "user", title: "Vaqt mintaqasi va foydalanuvchi", body: "Xaritadan Tashkent ni tanlang. Ism, kompyuter nomi, foydalanuvchi nomi va parol yarating. Parolni eslab qoling — sudo uchun kerak bo'ladi." },
    { kind: "installing", title: "O'rnatish jarayoni", body: "Ubuntu fayllarni nusxalaydi. Taxminan 10–20 daqiqa. Slayd-shou orqali tizim imkoniyatlari bilan tanishishingiz mumkin.", warn: "Jarayonni to'xtatmang va quvvatni uzmang." },
    { kind: "restart", title: "Qayta yuklash", body: "'Restart now' bosing. Ekranda USB ni chiqarib olishingiz so'raladi — chiqaring va Enter bosing." },
    { kind: "terminal", title: "Birinchi sozlash", body: "Ctrl + Alt + T bilan terminalni oching va tizimni yangilang. Keyin 'Qo'shimcha drayverlar' (Additional Drivers) dan video karta drayverini o'rnating.", keys: "Ctrl + Alt + T", bullets: ["sudo apt update", "sudo apt upgrade -y", "sudo apt install build-essential git curl"] },
  ],
  troubleshooting: [
    { q: "O'rnatgandan keyin Windows menyuda ko'rinmayapti", a: "Ubuntuda terminalda: sudo os-prober, so'ng sudo update-grub. BIOS da Boot tartibida 'ubuntu' birinchi ekanini tekshiring." },
    { q: "Secure Boot xatosi", a: "Ubuntu rasmiy imzolangan yuklagichga ega. Muammo bo'lsa, BIOS da Secure Boot ni vaqtincha o'chiring." },
    { q: "NVIDIA drayver ishlamayapti", a: "'Software & Updates' > 'Additional Drivers' bo'limidan mos NVIDIA drayverini tanlab, qayta yoqing." },
    { q: "Diskni ko'rmayapti", a: "BIOS da SATA rejimini AHCI ga o'zgartiring (Intel RST/RAID dan) va qayta urinib ko'ring." },
    { q: "Qora ekran bilan yuklanmoqda", a: "GRUB da 'e' bosib, 'quiet splash' dan keyin 'nomodeset' qo'shing, F10 bilan yuklang va keyin drayverni o'rnating." },
  ],
};

export const installGuides: OSGuide[] = [windows, ubuntu];
export const installBySlug = (s: string) => installGuides.find((g) => g.slug === s);

export const biosKeys = [
  ["Dell", "F2", "F12"],
  ["HP", "Esc → F10", "F9 / Esc"],
  ["Lenovo", "F1 / F2 / Novo", "F12"],
  ["ASUS", "F2 / Del", "F8 / Esc"],
  ["Acer", "F2 / Del", "F12"],
  ["MSI", "Del", "F11"],
  ["Gigabyte", "Del", "F12"],
  ["Samsung", "F2", "Esc"],
  ["Toshiba", "F2 / F1", "F12"],
] as const;
