export type Part = { name: string; desc: string };
export type HW = {
  slug: string;
  title: string;
  emoji: string;
  tagline: string;
  what: string;
  how: string[];
  parts: Part[];
  specs: { k: string; v: string }[];
  facts: string[];
  tips: string[];
};

export const hardware: HW[] = [
  {
    slug: "cpu",
    title: "Protsessor (CPU)",
    emoji: "🧠",
    tagline: "Kompyuterning miyasi — barcha hisob-kitoblar shu yerda bajariladi",
    what:
      "Markaziy protsessor (Central Processing Unit) dasturlar buyruqlarini o'qiydi, tushunadi va bajaradi. Kompyuterdagi har bir harakat — sichqoncha bosilishidan tortib video o'ynatishgacha — oxir-oqibat protsessorga millionlab oddiy buyruqlar bo'lib keladi.",
    how: [
      "Fetch (olish): protsessor keyingi buyruqni RAMdan oladi.",
      "Decode (tushunish): boshqaruv bloki buyruq nimani anglatishini aniqlaydi.",
      "Execute (bajarish): ALU hisob-kitob yoki taqqoslashni bajaradi.",
      "Write-back (yozish): natija registr yoki RAMga yoziladi va sikl qayta boshlanadi.",
    ],
    parts: [
      { name: "Yadro (Core)", desc: "Mustaqil hisoblash bloki. Yadro ko'p bo'lsa, bir vaqtda ko'p vazifa bajariladi." },
      { name: "Oqim (Thread)", desc: "Bitta yadro 2 ta mantiqiy oqimni boshqara oladi (Hyper-Threading / SMT)." },
      { name: "ALU", desc: "Arifmetik-mantiqiy qurilma: qo'shish, ayirish, AND, OR, taqqoslash." },
      { name: "Boshqaruv bloki (CU)", desc: "Buyruqlar tartibini boshqaradi, qismlar o'rtasida ma'lumot yo'naltiradi." },
      { name: "Registrlar", desc: "Eng tez va eng kichik xotira — hozir ishlatilayotgan sonlar shu yerda turadi." },
      { name: "Kesh (L1, L2, L3)", desc: "RAMdan tezroq oraliq xotira. L1 eng tez va kichik, L3 sekinroq lekin katta." },
      { name: "Soat generatori", desc: "Har soniyada milliardlab impuls beradi (GHz). Impuls — protsessorning «yurak urishi»." },
    ],
    specs: [
      { k: "Chastota", v: "3.0 – 6.2 GHz (turbo rejimda)" },
      { k: "Yadrolar soni", v: "4 – 24 (ofis uchun 4–8 yetarli)" },
      { k: "Texnologik jarayon", v: "3 – 10 nm" },
      { k: "Issiqlik quvvati (TDP)", v: "15 – 250 W" },
    ],
    facts: [
      "Zamonaviy protsessorda 10–100 milliarddan ortiq tranzistor bor.",
      "Asosiy ishlab chiqaruvchilar: Intel, AMD (kompyuter), Apple, Qualcomm (mobil/noutbuk).",
      "Yadro soni ko'p bo'lishi har doim tezroq degani emas — dastur ko'p yadrodan foydalanishi kerak.",
    ],
    tips: ["Protsessorni almashtirishdan oldin asosiy plata soketi (LGA1700, AM5 va h.k.) mosligini tekshiring.", "Termopasta har 2–3 yilda yangilanadi."],
  },
  {
    slug: "ram",
    title: "Tezkor xotira (RAM)",
    emoji: "⚡",
    tagline: "Hozir ishlayotgan dasturlar uchun tez vaqtinchalik xotira",
    what:
      "RAM (Random Access Memory) — protsessor hozir ishlatayotgan dastur va ma'lumotlar saqlanadigan juda tez xotira. U uchuvchan (volatile): kompyuter o'chsa, ichidagi hamma narsa yo'qoladi. Shuning uchun saqlanishi kerak bo'lgan fayllar diskka yoziladi.",
    how: [
      "Dastur ochilganda disk (SSD/HDD)dan RAMga yuklanadi.",
      "Protsessor kerakli ma'lumotni RAMdan nanosekundlarda oladi.",
      "RAM to'lib qolsa, tizim diskdagi 'swap/pagefile'dan foydalanadi — kompyuter sekinlashadi.",
    ],
    parts: [
      { name: "DRAM chiplari", desc: "Har bir chip milliardlab kondensator-tranzistor juftligidan iborat; har biri 1 bit saqlaydi." },
      { name: "PCB plata", desc: "Chiplarni bog'lovchi ko'p qatlamli bosma plata." },
      { name: "Oltin kontaktlar", desc: "Asosiy plata slotiga ulanadigan joy. Chang bo'lsa, tozalanadi." },
      { name: "Kalit (Notch)", desc: "DDR4 va DDR5 ni adashtirmaslik uchun joylashuvi farq qiladigan kesik." },
      { name: "SPD chip", desc: "Tezlik va taymingni asosiy plataga bildirib turuvchi kichik chip." },
      { name: "Radiator", desc: "Tezkor modullarda issiqlikni tarqatuvchi metall qoplama." },
    ],
    specs: [
      { k: "Turi", v: "DDR4 / DDR5 (noutbukda SO-DIMM)" },
      { k: "Hajmi", v: "8 – 64 GB (o'qish uchun 8–16 GB)" },
      { k: "Tezligi", v: "3200 – 8000 MT/s" },
      { k: "Kanal", v: "Dual-channel: 2 ta modul = ikki barobar o'tkazuvchanlik" },
    ],
    facts: [
      "DDR4 va DDR5 slotlari bir-biriga mos kelmaydi.",
      "Bitta 16 GB o'rniga 2 × 8 GB qo'yish odatda tezroq (dual-channel).",
    ],
    tips: ["Windows 11 uchun kamida 4 GB, qulay ish uchun 8 GB va undan ko'p tavsiya etiladi."],
  },
  {
    slug: "motherboard",
    title: "Asosiy plata (motherboard)",
    emoji: "🧩",
    tagline: "Hamma qismlarni birlashtiruvchi asosiy plata",
    what:
      "Asosiy plata — protsessor, RAM, videokarta, disklar va boshqa qurilmalar ulanadigan asosiy plata. U qismlarga quvvat tarqatadi va ular o'rtasida ma'lumot almashinuvini ta'minlaydi.",
    how: [
      "PSU dan kelgan elektr VRM orqali kerakli kuchlanishlarga aylantiriladi.",
      "Protsessor, RAM va chipset mis izlar (traces) orqali o'zaro bog'lanadi.",
      "Chipset periferiya (USB, SATA, tarmoq)ni protsessorga ulaydi.",
      "BIOS/UEFI kompyuter yoqilganda qurilmalarni tekshirib, tizimni yuklaydi.",
    ],
    parts: [
      { name: "CPU soketi", desc: "Protsessor o'rnatiladigan uya (Intel LGA, AMD AM5)." },
      { name: "RAM slotlari", desc: "Odatda 2 yoki 4 ta DIMM slot." },
      { name: "Chipset", desc: "Qurilmalarni boshqaruvchi mantiqiy chip (Z790, B650 va h.k.)." },
      { name: "VRM", desc: "Protsessorga barqaror kuchlanish beruvchi quvvat bloki." },
      { name: "PCIe slotlari", desc: "Videokarta, tarmoq karta, tovush karta uchun kengaytirish slotlari." },
      { name: "M.2 va SATA", desc: "M.2 — tezkor NVMe SSD uchun; SATA — HDD va 2.5\" SSD uchun." },
      { name: "BIOS/UEFI chipi va CMOS batareya", desc: "Sozlamalar va vaqtni saqlaydi (CR2032 batareya)." },
      { name: "I/O panel", desc: "Orqa tarafdagi USB, HDMI, tarmoq, audio portlari." },
    ],
    specs: [
      { k: "Format", v: "ATX, micro-ATX, mini-ITX" },
      { k: "Soket", v: "LGA1700, AM4, AM5 ..." },
      { k: "RAM slot", v: "2 – 4 (DDR4/DDR5)" },
      { k: "Kengaytirish", v: "PCIe x16, x4, x1; M.2" },
    ],
    facts: ["Asosiy plata o'lchami korpusga mos bo'lishi shart.", "CMOS batareya tugasa, soat va BIOS sozlamalari yo'qoladi."],
    tips: ["Qismlarni almashtirishdan oldin kompyuterni o'chirib, kabelni uzing va statik zaryaddan saqlaning."],
  },
  {
    slug: "gpu",
    title: "Videokarta (GPU)",
    emoji: "🎮",
    tagline: "Tasvir, o'yin va grafik hisob-kitoblar uchun ixtisoslashgan protsessor",
    what:
      "GPU (Graphics Processing Unit) minglab kichik yadrolar yordamida grafikani parallel hisoblaydi. U o'yinlar, video montaj, 3D modellash va sun'iy intellekt uchun juda muhim. Ba'zi protsessorlarda integratsiyalashgan GPU bo'ladi — ofis ishlariga yetarli.",
    how: [
      "Protsessor tasvirni chizish buyrug'ini GPUga yuboradi.",
      "GPU minglab yadrolarda piksellar rangi va yorug'ligini parallel hisoblaydi.",
      "Tayyor kadr VRAMda saqlanadi.",
      "Kadr HDMI/DisplayPort orqali monitorga uzatiladi (soniyasiga 60–240 marta).",
    ],
    parts: [
      { name: "GPU chip", desc: "Asosiy hisoblash qismi — minglab CUDA/Stream yadrolari." },
      { name: "VRAM", desc: "Video xotira (GDDR6/GDDR7): tekstura va kadrlar saqlanadi." },
      { name: "Sovutish tizimi", desc: "Radiator, issiqlik quvurlari va 2–3 ta fan." },
      { name: "PCIe x16 kontakt", desc: "Asosiy plataga ulanish va ma'lumot almashish interfeysi." },
      { name: "Qo'shimcha quvvat ulagichi", desc: "6/8-pin yoki 12VHPWR — kuchli kartalar uchun alohida quvvat." },
      { name: "Video chiqishlar", desc: "HDMI, DisplayPort — monitor ulash uchun." },
    ],
    specs: [
      { k: "VRAM", v: "4 – 32 GB" },
      { k: "Quvvat", v: "75 – 575 W (flagman kartalar)" },
      { k: "Interfeys", v: "PCIe 4.0 / 5.0 x16" },
      { k: "Ishlab chiqaruvchi", v: "NVIDIA, AMD, Intel" },
    ],
    facts: ["Ofis kompyuterlari uchun alohida videokarta shart emas.", "GPU 'integrated' bo'lsa, RAMning bir qismini video xotira sifatida ishlatadi."],
    tips: ["Kuchli videokarta olishdan oldin quvvat bloki (PSU) yetarli ekanligini tekshiring."],
  },
  {
    slug: "storage",
    title: "Doimiy xotira (HDD / SSD)",
    emoji: "💾",
    tagline: "Fayllar, dasturlar va tizim doimiy saqlanadigan joy",
    what:
      "Disk kompyuter o'chganda ham ma'lumotni saqlaydi. HDD — aylanuvchi magnit plastinalar, SSD — flesh-xotira chiplari. SSD ancha tez va jim, HDD esa arzon va hajmi katta.",
    how: [
      "HDD: bosh aylanuvchi plastinadagi magnit maydonni o'qiydi/yozadi.",
      "SSD: elektr zaryadlari NAND uyalarida saqlanadi, harakatlanuvchi qism yo'q.",
      "Kontroller ma'lumotni uyalar bo'ylab taqsimlab, xatolarni tuzatadi.",
    ],
    parts: [
      { name: "HDD plastinalari", desc: "Magnit qatlam bilan qoplangan, 5400–7200 aylanish/daqiqa tezlikda aylanadi." },
      { name: "O'qish-yozish boshi", desc: "Plastina ustida mikron masofada suzib yuradigan boshcha." },
      { name: "NAND flesh chiplari", desc: "SSD da ma'lumot saqlovchi chiplar." },
      { name: "Kontroller", desc: "SSD ning 'miyasi': yozish/o'qishni boshqaradi, yeyilishni tekislaydi (wear leveling)." },
      { name: "DRAM keshi", desc: "Tezlikni oshirish uchun xaritalar jadvali saqlanadi." },
      { name: "Interfeys", desc: "SATA (≈550 MB/s) yoki NVMe M.2 (3000–12000 MB/s)." },
    ],
    specs: [
      { k: "HDD tezligi", v: "80 – 200 MB/s" },
      { k: "SATA SSD", v: "≈ 550 MB/s" },
      { k: "NVMe SSD", v: "3 000 – 12 000 MB/s" },
      { k: "Hajm", v: "256 GB – 8 TB" },
    ],
    facts: ["Windowsni HDD o'rniga SSD ga o'rnatish yuklanish va dasturlar ochilishini bir necha barobar tezlashtiradi.", "HDD ni urish yoki silkitish mumkin emas — bosh plastinaga tegib zarar yetkazadi."],
    tips: ["Muhim ma'lumotlarning zaxira nusxasini boshqa diskda saqlang (3-2-1 qoidasi)."],
  },
  {
    slug: "psu",
    title: "Quvvat bloki (PSU)",
    emoji: "🔌",
    tagline: "Rozetkadagi 220V ni kompyuter ishlatadigan past kuchlanishga aylantiradi",
    what:
      "PSU (Power Supply Unit) o'zgaruvchan tok (220V AC)ni doimiy tok (+12V, +5V, +3.3V DC)ga aylantirib, barcha qismlarga tarqatadi. Sifatsiz blok butun kompyuterni buzishi mumkin.",
    how: [
      "220V AC kirish filtrdan o'tadi (shovqin va kuchlanish sakrashlari ushlanadi).",
      "Rektifikator toki to'g'rilaydi (AC → DC), katta kondensatorlar uni silliqlaydi.",
      "Kalitli tranzistorlar to'g'ri tokni sekundiga o'n minglab–yuz minglab marta uzib-ulab, yuqori chastotali impulsga aylantiradi — shuning uchun transformator kichik va yengil.",
      "Transformator kuchlanishni pasaytiradi, chiqishda u yana to'g'rilanib filtrlanadi.",
      "Chiqish kabellari +12V, +5V, +3.3V ni qismlarga uzatadi.",
    ],
    parts: [
      { name: "Kirish filtri", desc: "Tarmoqdagi shovqin va impulslardan himoya qiladi." },
      { name: "Rektifikator + kondensatorlar", desc: "O'zgaruvchan tokni doimiy tokka aylantiradi va tekislaydi." },
      { name: "Transformator", desc: "Yuqori kuchlanishni past kuchlanishga o'tkazadi." },
      { name: "Fan", desc: "Blok ichini sovutadi; yuk oshganda tezlashadi." },
      { name: "24-pin ATX kabeli", desc: "Asosiy plataga asosiy quvvat." },
      { name: "CPU 4/8-pin, PCIe, SATA kabellari", desc: "Protsessor, videokarta va disklarga quvvat." },
      { name: "80 PLUS sertifikat", desc: "Foydali ish koeffitsienti: Bronze, Gold, Platinum." },
    ],
    specs: [
      { k: "Quvvat", v: "450 – 1000 W (ofis: 450–550 W)" },
      { k: "Kirish", v: "100–240 V AC" },
      { k: "Chiqish", v: "+12V, +5V, +3.3V" },
      { k: "FIK", v: "80% – 94% (80 PLUS)" },
    ],
    facts: ["PSU quvvati kompyuter sarfidan 20–30% ko'p bo'lishi kerak.", "Arzon noma'lum brendlar xavfli — yong'in chiqarishi mumkin."],
    tips: ["Quvvat blokini o'chirgan bo'lsangiz ham ichida kondensatorlarda zaryad qoladi — ochmang."],
  },
  {
    slug: "cooling",
    title: "Sovutish tizimi",
    emoji: "❄️",
    tagline: "Protsessor va boshqa qismlarni qizib ketishdan saqlaydi",
    what:
      "Elektron qismlar ishlaganda issiqlik chiqaradi. Haddan tashqari qizish — sekinlashish (throttling) yoki buzilishga olib keladi. Sovutish tizimi issiqlikni qismdan radiatorga, keyin havoga o'tkazadi.",
    how: [
      "Termopasta protsessor va radiator orasidagi bo'shliqni to'ldirib, issiqlikni o'tkazadi.",
      "Issiqlik quvurlari (heat pipe) issiqlikni radiator qanotlariga olib boradi.",
      "Fan qanotlar orasidan havo haydab, issiqlikni olib ketadi.",
      "Korpus fanlari issiq havoni tashqariga chiqaradi.",
    ],
    parts: [
      { name: "Termopasta", desc: "Mikroskopik notekisliklarni to'ldiruvchi issiqlik o'tkazuvchi modda." },
      { name: "Radiator (heatsink)", desc: "Alyuminiy/mis qanotlar — sirt yuzasini oshiradi." },
      { name: "Issiqlik quvurlari", desc: "Ichidagi suyuqlik bug'lanib-kondensatlanib issiqlikni tez uzatadi." },
      { name: "Fan", desc: "Havo oqimini yaratadi; tezligi PWM bilan boshqariladi." },
      { name: "Suyuq sovutish (AIO)", desc: "Nasos, radiator va suyuqlik yordamida yuqori samarali sovutish." },
    ],
    specs: [
      { k: "Ish harorati (CPU)", v: "30–50°C yuklamasiz / 60–90°C yuklamada" },
      { k: "Fan o'lchami", v: "80 – 140 mm" },
      { k: "Shovqin", v: "20 – 40 dB" },
      { k: "Turi", v: "Havo / Suyuq (AIO)" },
    ],
    facts: ["Changli fan sovutishni 10–15°C ga yomonlashtiradi.", "Noutbuklarda ham 1–2 ta fan va issiqlik quvuri bor."],
    tips: ["Kompyuterni har 6 oyda changdan tozalang (siqilgan havo bilan)."],
  },
  {
    slug: "monitor",
    title: "Monitor",
    emoji: "🖥️",
    tagline: "Kompyuter natijasini ko'rsatuvchi asosiy chiqish qurilmasi",
    what:
      "Monitor video signalni millionlab kichik piksellar yordamida tasvirga aylantiradi. Har bir piksel qizil, yashil va ko'k (RGB) uchta subpikseldan iborat; ularning yorqinligi aralashib istalgan rangni hosil qiladi.",
    how: [
      "Videokarta kadrni HDMI/DisplayPort orqali yuboradi.",
      "Monitor kontrolleri signalni piksellar qatorlariga ajratadi.",
      "Orqa yoritish (backlight) yoki OLED pikseli yorug'lik beradi.",
      "Soniyasiga 60–240 marta kadr yangilanadi (Hz).",
    ],
    parts: [
      { name: "Panel", desc: "IPS (rang aniqligi), VA (kontrast), TN (tezlik), OLED (mukammal qora)." },
      { name: "Piksel / subpiksel", desc: "Tasvirning eng kichik elementi; har biri R, G, B subpikseldan iborat." },
      { name: "Backlight", desc: "LED orqa yoritish (OLEDda kerak emas)." },
      { name: "Skaler (kontroller)", desc: "Signalni panel ruxsatiga moslaydi." },
      { name: "Kirishlar", desc: "HDMI, DisplayPort, USB-C, ba'zan VGA." },
    ],
    specs: [
      { k: "Ruxsat", v: "1920×1080 (FHD), 2560×1440 (QHD), 3840×2160 (4K)" },
      { k: "Yangilanish", v: "60 – 240 Hz" },
      { k: "Javob vaqti", v: "1 – 8 ms" },
      { k: "Diagonal", v: "21\" – 34\"" },
    ],
    facts: ["1920×1080 = 2 073 600 piksel.", "Yuqori Hz silliq harakat beradi, lekin videokarta ham mos bo'lishi kerak."],
    tips: ["Monitorning yuqori cheti ko'z sathida yoki biroz pastroq, ekran 50–70 sm masofada bo'lsin."],
  },
  {
    slug: "peripherals",
    title: "Periferiya qurilmalari",
    emoji: "⌨️",
    tagline: "Kiritish va chiqarish qurilmalari: klaviatura, sichqoncha, printer…",
    what:
      "Periferiya — kompyuterga tashqaridan ulanadigan qurilmalar. Kiritish qurilmalari ma'lumotni kompyuterga beradi (klaviatura, sichqoncha, skaner, mikrofon), chiqarish qurilmalari natijani ko'rsatadi (monitor, printer, karnay).",
    how: [
      "Tugma bosilganda klaviatura kontrolleri 'scan code' hosil qiladi.",
      "Signal USB/Bluetooth orqali kompyuterga yuboriladi.",
      "Drayver signalni tizim tushunadigan harakatga aylantiradi.",
      "Dastur harf, bosish yoki harakatni qayta ishlaydi.",
    ],
    parts: [
      { name: "Klaviatura", desc: "Membrana (arzon, jim) yoki mexanik (har tugmada alohida switch)." },
      { name: "Sichqoncha", desc: "Optik/lazer sensor sirt harakatini sekundiga minglab suratlar bilan kuzatadi." },
      { name: "Printer / Skaner", desc: "Qog'ozga chiqarish yoki qog'ozdan raqamli nusxa olish." },
      { name: "Mikrofon / Veb-kamera", desc: "Ovoz va tasvirni kiritish." },
      { name: "Karnay / Quloqchin", desc: "Ovozni chiqarish." },
      { name: "Tashqi disk / Flesh", desc: "USB orqali ulanadigan xotira." },
    ],
    specs: [
      { k: "Sichqoncha DPI", v: "800 – 16000" },
      { k: "Klaviatura", v: "104 tugma (to'liq) / 87 (TKL)" },
      { k: "Ulanish", v: "USB, Bluetooth, 2.4 GHz" },
      { k: "Printer", v: "Lazerli / Inkjet" },
    ],
    facts: ["Birinchi sichqonchani 1964-yilda Duglas Engelbart yaratgan (yog'ochdan).", "QWERTY joylashuvi 1870-yillarda yozuv mashinkasi uchun ishlab chiqilgan."],
    tips: ["Ergonomik klaviatura va sichqoncha qo'l og'rig'ini kamaytiradi."],
  },
  {
    slug: "ports",
    title: "Portlar va ulagichlar",
    emoji: "🔗",
    tagline: "Qurilmalarni kompyuterga ulaydigan interfeyslar",
    what:
      "Port — kabel orqali qurilmani ulash joyi. Har bir port turi o'z vazifasi va tezligiga ega. Bir xil ko'rinadigan portlar ham turli tezlikda ishlashi mumkin.",
    how: [
      "Kabel ulanganda port kontaktlari signal liniyalarini hosil qiladi.",
      "OS qurilmani aniqlaydi (plug and play) va drayver yuklaydi.",
      "Ma'lumot protokol bo'yicha (USB, HDMI) uzatiladi.",
    ],
    parts: [
      { name: "USB-A", desc: "Eng keng tarqalgan to'rtburchak port. USB 2.0 (480 Mbit/s), USB 3.x (5–20 Gbit/s)." },
      { name: "USB-C", desc: "Ikki tomonlama oval ulagich: ma'lumot, video va quvvat bitta kabelda." },
      { name: "HDMI", desc: "Video va ovozni uzatadi — monitor, televizor." },
      { name: "DisplayPort", desc: "Yuqori Hz monitorlar uchun video interfeys." },
      { name: "Ethernet (RJ45)", desc: "Simli internet, 1 Gbit/s va undan yuqori." },
      { name: "Audio 3.5 mm", desc: "Quloqchin va mikrofon ulash." },
    ],
    specs: [
      { k: "USB 3.2", v: "5 – 20 Gbit/s" },
      { k: "Thunderbolt 4", v: "40 Gbit/s" },
      { k: "HDMI 2.1", v: "4K 120 Hz / 8K 60 Hz" },
      { k: "Ethernet", v: "1 – 10 Gbit/s" },
    ],
    facts: ["USB-C — bu ulagich shakli, tezlik emas. Tezlik standartga bog'liq.", "Ko'k rangli USB-A port odatda USB 3.0 bo'ladi."],
    tips: ["Tashqi diskni xavfsiz uzish (Eject) tugmasidan foydalaning."],
  },
];

export const hardwareBySlug = (slug: string) => hardware.find((h) => h.slug === slug);

export const bootSteps = [
  { title: "Quvvat tugmasi bosiladi", body: "Asosiy plata quvvat blokiga yoqilish signalini beradi. Kuchlanishlar barqarorlashgach, PSU 'Power Good' signalini yuboradi — fanlar aylanadi, protsessor ishga tushadi." },
  { title: "POST (o'z-o'zini tekshirish)", body: "BIOS/UEFI protsessor, RAM, videokarta va klaviaturani tekshiradi. Xato bo'lsa, ovozli signal (beep) yoki chiroq xabar beradi." },
  { title: "BIOS/UEFI sozlamalarni o'qiydi", body: "CMOS xotiradan sozlamalar (soat, yuklash tartibi) o'qiladi. Kerak bo'lsa Del yoki F2 bosib sozlamalarga kirasiz." },
  { title: "Yuklash qurilmasi tanlanadi", body: "BIOS yuklash tartibiga qarab SSD/HDD yoki USB dagi yuklagich (bootloader)ni topadi." },
  { title: "Operatsion tizim yuklanadi", body: "Yadro (kernel) va drayverlar RAMga yuklanadi, xizmatlar ishga tushadi." },
  { title: "Ish stoli tayyor", body: "Kirish oynasi, so'ng ish stoli ko'rinadi. Endi dasturlarni ishlatishingiz mumkin." },
];
