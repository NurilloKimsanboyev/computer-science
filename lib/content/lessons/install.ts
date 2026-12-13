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
    { k: "Protsessor", v: "1 GHz+, kamida 2 yadro (64-bit), Microsoft mos ro'yxatida (taxminan Intel 8-avlod / AMD Ryzen 2000 va yangiroq)" },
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
    { kind: "w-backup", title: "Zaxira nusxa oling", body: "Toza o'rnatishda C: diskdagi hamma narsa o'chadi. Hujjatlar, Ish stoli, Rasmlar va Yuklamalar jildlarini tashqi disk yoki bulutga (Google Drive, OneDrive) nusxalang.", bullets: ["Brauzer xatcho'plari va parollarni eksport qiling", "Dasturlarning litsenziya kalitlarini yozib oling", "Nusxa ochilishini tekshirib ko'ring"], warn: "Zaxirasiz davom etmang — o'chgan fayllarni qaytarish deyarli imkonsiz." },
    { kind: "w-check", title: "Kompyuter talablarini tekshiring", body: "Windows 11 uchun 64-bit protsessor, kamida 4 GB RAM, 64 GB disk, UEFI + Secure Boot va TPM 2.0 kerak. Sozlamalar › Tizim › Haqida va Win + R → tpm.msc orqali tekshiriladi.", bullets: ["TPM o'chiq bo'lsa — BIOS da «PTT» (Intel) yoki «fTPM» (AMD) ni yoqing", "Talabga javob bermasa — Windows 10 yoki Rufus orqali cheklovsiz flesh"] },
    { kind: "w-download", title: "ISO faylni yuklab oling", body: "microsoft.com/software-download/windows11 sahifasida «Download Windows 11 Disk Image (ISO)» bo'limidan versiyani tanlang, tilni belgilang va 64-bit yuklab olish tugmasini bosing.", bullets: ["Hajmi ≈ 6 GB — barqaror internet kerak", "Faqat rasmiy saytdan yuklang: boshqa saytlardagi ISO ichida zararli dastur bo'lishi mumkin"] },
    { kind: "w-rufus", title: "Yuklanuvchi flesh-disk yarating (Rufus)", body: "rufus.ie dan Rufus ni yuklab oching. Qurilma — flesh-disk, «SELECT» — ISO fayl, bo'lim sxemasi — GPT, maqsad tizim — UEFI. START bosing va «READY» chiqquncha kuting.", bullets: ["Flesh-disk kamida 8 GB", "Muqobil: Microsoft Media Creation Tool", "Yozish 5–15 daqiqa"], warn: "Flesh-diskdagi hamma ma'lumot o'chadi." },
    { kind: "w-bios", title: "BIOS/UEFI ga kiring va tekshiring", body: "Flesh-diskni ulab, kompyuterni qayta yoqing va logotip chiqishi bilan BIOS tugmasini ketma-ket bosing. UEFI rejimi, Secure Boot va TPM yoqilganini tekshiring.", keys: "F2", bullets: ["Dell: F2 · HP: Esc → F10 · Lenovo: F1/F2 · ASUS: F2/Del · Acer: F2 · MSI/Gigabyte: Del", "Windows ichidan: Sozlamalar › Tiklash › Kengaytirilgan ishga tushirish › UEFI sozlamalari"] },
    { kind: "w-bootorder", title: "Yuklash tartibi: USB birinchi", body: "Boot bo'limida USB qurilmani 1-o'ringa ko'taring va F10 bilan saqlab chiqing. Bu bir martalik Boot menyu ishlamasa kerak bo'ladi.", keys: "F10", tip: "O'rnatish tugagach tartibni qaytarish shart emas — Windows o'zini birinchi qo'yadi." },
    { kind: "w-bootmenu", title: "Flesh-diskdan yuklang", body: "Yoqilish paytida Boot menyu tugmasini (F12 / F8 / Esc) bosing va «UEFI: <flesh nomi>» ni tanlang. «Press any key to boot from CD or DVD…» chiqsa, darhol istalgan tugmani bosing.", keys: "F12", tip: "Tugmani bosmasangiz, kompyuter eski Windows'ni yuklaydi — qayta urinib ko'ring." },
    { kind: "w-lang", title: "Til va mintaqa", body: "Windows Setup oynasida o'rnatiladigan til, vaqt/valyuta formati va klaviaturani tanlab «Keyingi», so'ng «Hozir o'rnatish» ni bosing.", bullets: ["Vaqt formati — O'zbek (O'zbekiston): sana va so'm to'g'ri ko'rinadi", "Klaviaturani keyin ham qo'shish mumkin"] },
    { kind: "w-key", title: "Mahsulot kaliti", body: "Litsenziya kalitingiz bo'lsa kiriting. Bo'lmasa — «Mahsulot kalitim yo'q» ni bosing: Windows o'rnatiladi, keyin Sozlamalar › Faollashtirish orqali faollashtiriladi.", tip: "Avval litsenziyali Windows bo'lgan kompyuterda internetga ulanganda o'zi faollashadi (raqamli litsenziya)." },
    { kind: "w-edition", title: "Versiyani tanlang va shartlarni qabul qiling", body: "Litsenziyangizga mos versiyani tanlang (odatda Home yoki Pro) va litsenziya shartlariga rozilik bildiring.", bullets: ["Noto'g'ri versiya tanlansa, kalit mos kelmaydi", "Pro: BitLocker, masofaviy ish stoli, domen"] },
    { kind: "w-type", title: "O'rnatish turi: Maxsus", body: "«Yangilash» — eski fayllar va dasturlar saqlanadi. Toza o'rnatish uchun «Maxsus: faqat Windows'ni o'rnatish» ni tanlang." },
    { kind: "w-disk", title: "Diskni tayyorlash", body: "Ro'yxatda Disk 0 bo'limlarini birma-bir tanlab «O'chirish» bosing. Bitta «Ajratilmagan joy» qolganda uni tanlab «Keyingi» ni bosing — Windows EFI, MSR va asosiy bo'limni o'zi yaratadi.", bullets: ["Bir nechta disk bo'lsa — hajmiga qarab to'g'risini toping", "Disk ko'rinmasa: «Drayver yuklash» yoki BIOS da SATA → AHCI"], warn: "Ma'lumotli ikkinchi diskka (Disk 1, D:) tegmang!" },
    { kind: "w-installing", title: "Fayllar nusxalanmoqda", body: "Windows fayllarni nusxalaydi, tayyorlaydi, xususiyatlar va yangilanishlarni o'rnatadi. Bu 10–30 daqiqa davom etadi va oxirida kompyuter o'zi qayta yoqiladi.", warn: "Jarayon davomida kompyuterni o'chirmang va quvvatdan uzmang." },
    { kind: "w-restart", title: "Qayta yoqilish — flesh-diskni oling", body: "Birinchi qayta yoqilishda USB ni chiqarib oling. Keyin «Tayyorlanmoqda» va «Qurilmalar tayyorlanmoqda» ekranlari chiqadi — kompyuter bir necha marta qayta yoqilishi normal.", tip: "Agar yana o'rnatish oynasi ochilsa — USB ulanib qolgan. Uni chiqarib, qayta yoqing." },
    { kind: "w-region", title: "Mamlakat va klaviatura (OOBE)", body: "Dastlabki sozlash boshlanadi: mamlakat sifatida Uzbekistan, klaviatura — US. Ikkinchi klaviatura sifatida O'zbek (Lotin) yoki Rus qo'shishingiz mumkin.", keys: "Win + Space" },
    { kind: "w-account", title: "Kompyuter nomi va hisob", body: "Kompyuterga nom bering, so'ng hisob yarating. Microsoft hisobi — fayllar va sozlamalar bulutga sinxronlanadi. Lokal (Microsoft hisobisiz) hisob uchun ba'zi versiyalarda Shift + F10 → OOBE\\BYPASSNRO buyrug'i ishlaydi; Microsoft yangi versiyalarda bu yo'lni cheklamoqda — ishlamasa, Microsoft hisobi bilan kirib, keyin Sozlamalar orqali lokal hisobga o'tish mumkin. So'ng PIN o'rnating.", keys: "Shift + F10", bullets: ["Parol yoki PIN ni yozib qo'ying", "Maxfiylik sozlamalarida keraksizlarini o'chiring"] },
    { kind: "w-desktop", title: "Ish stoli va yangilanishlar", body: "Windows 11 tayyor! Birinchi ish — Sozlamalar › Windows Update › «Yangilanishlarni tekshirish». Barcha yangilanishlar (ixtiyoriy drayverlar ham) o'rnatilib, kompyuter qayta yoqilsin.", keys: "Win + I" },
    { kind: "w-drivers", title: "Drayverlar va kerakli dasturlar", body: "Win + X › Qurilmalar dispetcherida sariq ⚠ belgi qolmasligi kerak. Yetishmagan drayverlarni noutbuk/asosiy plata ishlab chiqaruvchisi saytidan oling. So'ng brauzer, 7-Zip, Office, PDF o'quvchi kabi dasturlarni o'rnating.", keys: "Win + X", bullets: ["Defender (antivirus) yoqilganini tekshiring", "Tizimni tiklash nuqtasi yarating", "Zaxiradagi fayllarni qaytaring"] },
  ],
  troubleshooting: [
    { q: "Flesh-disk Boot menyuda ko'rinmayapti", a: "Boshqa USB portni (USB 2.0) sinab ko'ring, Rufus da GPT/UEFI to'g'riligini tekshiring, BIOS da Secure Boot ni vaqtincha o'chiring." },
    { q: "'Bu kompyuter Windows 11 ni ishga tushira olmaydi' xabari", a: "TPM 2.0 va Secure Boot yoqilganini BIOS da tekshiring. Aks holda Windows 10 o'rnating yoki Rufus orqali cheklovsiz flesh yarating." },
    { q: "Diskni ko'rmayapti (Drive topilmadi)", a: "Disk RAID/Intel RST rejimida bo'lishi mumkin: BIOS da SATA rejimini AHCI ga o'zgartiring yoki drayverni 'Load driver' bilan yuklang." },
    { q: "O'rnatishdan keyin Wi-Fi ishlamayapti", a: "Boshqa kompyuterda asosiy plata/noutbuk ishlab chiqaruvchisi saytidan Wi-Fi drayverini flesh-diskka yuklab, o'rnating." },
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
    { kind: "u-backup", title: "Zaxira nusxa oling", body: "Disk bo'laklanishi sababli muhim fayllarni tashqi disk yoki bulutga nusxalang. Dual boot (Windows + Ubuntu) da ham xato qilinsa ma'lumot yo'qolishi mumkin.", warn: "Zaxirasiz davom etmang." },
    { kind: "u-faststart", title: "Fast Startup va BitLocker ni o'chiring", body: "Windows'da Boshqaruv paneli › Quvvat parametrlari › «Quvvat tugmalari nima qiladi» › «Tezkor ishga tushirishni yoqish» belgisini olib tashlang. BitLocker yoqilgan bo'lsa — tiklash kalitini saqlab, o'chiring.", bullets: ["Fast Startup yoqiq bo'lsa, Ubuntu Windows diskini faqat o'qiy oladi", "BitLocker kaliti hisobingizda: account.microsoft.com/devices/recoverykey"] },
    { kind: "u-shrink", title: "Ubuntu uchun joy ajrating", body: "Win + X › Diskni boshqarish › C: ustida o'ng tugma › «Hajmni qisqartirish». 50 GB (51 200 MB) kiriting. «Ajratilmagan» joy paydo bo'ladi — Ubuntu shu yerga o'rnatiladi.", bullets: ["Kamida 25 GB, qulay ishlash uchun 50–100 GB", "Faqat Ubuntu o'rnatilsa, bu qadam shart emas"] },
    { kind: "u-download", title: "ISO faylni yuklab oling", body: "ubuntu.com/download/desktop sahifasidan Ubuntu Desktop LTS ISO faylini yuklab oling. LTS — 5 yil bepul xavfsizlik yangilanishlari.", bullets: ["Hajmi ≈ 6 GB", "Faqat rasmiy saytdan yuklang"] },
    { kind: "u-etcher", title: "Yuklanuvchi USB yarating", body: "balenaEtcher dasturida: «Flash from file» → ISO, «Select target» → flesh-disk, «Flash!». Yozish va tekshirish tugaguncha kuting.", bullets: ["Windows'da Rufus (GPT + UEFI) ham ishlaydi", "Ubuntu'da: «Startup Disk Creator»"], warn: "Flesh-diskdagi hamma ma'lumot o'chadi." },
    { kind: "u-bios", title: "BIOS/UEFI sozlamalari", body: "Yoqilishda F2/Del bilan BIOS ga kiring: Boot Mode — UEFI, SATA Mode — AHCI. Ubuntu Secure Boot yoqilgan holda ham ishlaydi.", keys: "F2", bullets: ["Dell F2 · HP F10 · Lenovo F2 · ASUS F2 · Acer F2 · MSI Del"] },
    { kind: "u-bootmenu", title: "USB dan yuklang", body: "Yoqilish paytida Boot menyu tugmasini (F12/F8/Esc) bosing va «UEFI: <flesh nomi>» ni tanlang.", keys: "F12" },
    { kind: "u-grub", title: "GRUB: «Try or Install Ubuntu»", body: "Qora fonli GRUB menyusida birinchi qator tanlangan holda Enter bosing. Tizim USB dan ishga tushadi (30–90 soniya).", tip: "Ekran qora bo'lib qolsa — «Ubuntu (safe graphics)» ni tanlang." },
    { kind: "u-lang", title: "Til va maxsus imkoniyatlar", body: "O'rnatuvchida interfeys tilini tanlang. Keyingi oynada ko'rish, eshitish yoki yozishda yordam beruvchi maxsus imkoniyatlarni yoqish mumkin." },
    { kind: "u-keyboard", title: "Klaviatura va internet", body: "Klaviatura tartibini tanlab, pastdagi maydonda yozib tekshiring. So'ng Wi-Fi tarmog'iga ulaning — o'rnatish vaqtida yangilanishlar va drayverlar yuklanadi.", tip: "Internetsiz ham o'rnatsa bo'ladi, yangilanishlar keyin yuklanadi." },
    { kind: "u-type", title: "O'rnatish turi va ilovalar", body: "«Ubuntu'ni o'rnatish» → «Interaktiv o'rnatish» → ilovalar to'plami (Standart yoki Kengaytirilgan). «Uchinchi tomon dasturlari» belgisini qo'ying — Wi-Fi va videokarta drayverlari uchun kerak." },
    { kind: "u-disk", title: "Disk sozlamasi", body: "«Windows bilan yonma-yon o'rnatish» — ikkala tizim qoladi, joyni sudrab taqsimlaysiz. «Diskni tozalash» — butun disk Ubuntu'ga beriladi. «Qo'lda» — bo'limlarni o'zingiz yaratasiz.", warn: "«Diskni tozalash» tanlansa, Windows va barcha fayllar o'chadi." },
    { kind: "u-manual", title: "Qo'lda bo'laklash (ixtiyoriy)", body: "Ajratilmagan joydan bo'limlar yaratiladi: EFI (agar yo'q bo'lsa), / (root) ext4 va xohishga ko'ra swap. «Yuklovchi o'rnatiladigan qurilma» — asosiy disk.", bullets: ["EFI: 512 MB, FAT32 (Windows EFI bo'lsa — shuni ishlatadi)", "/ : ext4, qolgan joy", "swap: RAM ga teng yoki undan kam — ixtiyoriy"] },
    { kind: "u-user", title: "Hisob va vaqt mintaqasi", body: "Ismingiz, kompyuter nomi, foydalanuvchi nomi (kichik lotin harflari) va kuchli parol kiriting. Xaritadan Tashkent ni tanlang.", tip: "Bu parol keyin «sudo» — administrator buyruqlari uchun so'raladi. Eslab qoling!" },
    { kind: "u-installing", title: "Ko'rib chiqish va o'rnatish", body: "Tanlovlar ro'yxatini tekshirib «O'rnatish» ni bosing. Fayllar nusxalanadi va GRUB yuklovchisi o'rnatiladi — 10–20 daqiqa.", warn: "Jarayonni to'xtatmang va quvvatni uzmang." },
    { kind: "u-restart", title: "Qayta yuklash", body: "«Hozir qayta yuklash» ni bosing. «Please remove the installation medium» chiqqanda USB ni chiqarib Enter bosing. Endi har yoqilishda GRUB menyusidan Ubuntu yoki Windows ni tanlaysiz." },
    { kind: "u-desktop", title: "Birinchi kirish va sozlash", body: "Parolingiz bilan kiring. Ctrl + Alt + T bilan terminalni ochib tizimni yangilang, so'ng «Dasturlar va yangilanishlar › Qo'shimcha drayverlar» dan videokarta drayverini o'rnating.", keys: "Ctrl + Alt + T", bullets: ["sudo apt update && sudo apt upgrade -y", "sudo apt install build-essential git curl", "Ilovalar: App Center (Ubuntu Software)"] },
  ],
  troubleshooting: [
    { q: "O'rnatgandan keyin Windows menyuda ko'rinmayapti", a: "Yangi GRUB versiyalarida boshqa tizimlarni qidirish o'chiq bo'ladi: /etc/default/grub fayliga GRUB_DISABLE_OS_PROBER=false qatorini qo'shing (sudo nano /etc/default/grub), so'ng sudo update-grub. BIOS da Boot tartibida 'ubuntu' birinchi ekanini tekshiring." },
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
