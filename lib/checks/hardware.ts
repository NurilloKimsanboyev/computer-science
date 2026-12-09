// Kompyuter qismlari: dars oxiridagi testlar
import { q, type CheckDef } from "./types";

export const HARDWARE_CHECKS: Record<string, CheckDef> = {
  "/hardware/cpu": {
    points: [
      "Protsessor (CPU) dastur buyruqlarini o'qiydi, tushunadi va bajaradi — kompyuterning «miyasi».",
      "Buyruq sikli: Fetch (olish) → Decode (tushunish) → Execute (bajarish) → Write-back (yozish).",
      "Yadro — mustaqil hisoblash bloki; oqim (thread) — yadroning mantiqiy ish yo'lagi (Hyper-Threading / SMT).",
      "Kesh (L1, L2, L3) — RAMdan tez oraliq xotira; L1 eng tez va kichik, L3 kattaroq.",
      "Chastota (GHz) — sekundiga milliardlab takt; ko'p yadro faqat dastur ulardan foydalansa foyda beradi.",
    ],
    qs: [
      q("Protsessorning buyruq siklidagi to'g'ri tartib qaysi?", ["Decode → Fetch → Write-back → Execute", "Fetch → Decode → Execute → Write-back", "Execute → Fetch → Decode → Write-back", "Fetch → Execute → Decode → Write-back"], 1, "Avval buyruq olinadi (Fetch), keyin tushuniladi (Decode), bajariladi (Execute) va natija yoziladi (Write-back)."),
      q("Protsessordagi qaysi qism qo'shish, ayirish va taqqoslash kabi amallarni bajaradi?", ["Kesh", "Soat generatori", "ALU (arifmetik-mantiqiy qurilma)", "Registr"], 2, "ALU arifmetik va mantiqiy amallarni bajaradi; boshqaruv bloki esa buyruqlar tartibini boshqaradi."),
      q("Protsessordagi eng tez, lekin eng kichik xotira qaysi?", ["Registrlar", "L3 kesh", "RAM", "SSD"], 0, "Registrlarda hozir ishlatilayotgan qiymatlar turadi; undan keyin L1, L2, L3 kesh, so'ng RAM keladi."),
      q("Nega yadro soni ko'pligi har doim kompyuterni tezlashtirmaydi?", ["Yadrolar bir-biriga xalaqit beradi", "Ko'p yadroli protsessorlar sekinroq chastotada ishlamaydi", "Dastur bir nechta yadrodan foydalanishga moslashgan bo'lishi kerak", "Yadrolar faqat o'yinlarda ishlaydi"], 2, "Agar dastur ishni bo'laklarga ajratmasa, u faqat bitta yadroda ishlaydi va qolgan yadrolar foyda bermaydi."),
      q("Protsessorni yangisiga almashtirishdan oldin nimani tekshirish shart?", ["Monitor o'lchamini", "Asosiy plata soketi (masalan, LGA1700, AM5) mosligini", "Sichqoncha DPI qiymatini", "Wi-Fi tezligini"], 1, "Protsessor faqat o'ziga mos soketli asosiy plataga o'rnatiladi."),
    ],
  },
  "/hardware/ram": {
    points: [
      "RAM — protsessor hozir ishlatayotgan dastur va ma'lumotlar uchun tez vaqtinchalik xotira.",
      "RAM uchuvchan (volatile): kompyuter o'chsa, ichidagi ma'lumot yo'qoladi — fayllar diskka saqlanadi.",
      "RAM yetmasa tizim diskdagi swap/pagefile'dan foydalanadi va kompyuter sekinlashadi.",
      "DDR4 va DDR5 bir-biriga mos emas (kalit — notch joyi har xil).",
      "Ikki kanal (dual-channel): 2 ta modul bitta katta moduldan odatda tezroq ishlaydi.",
    ],
    qs: [
      q("Kompyuter to'satdan o'chib qolsa, saqlanmagan Word hujjatidagi o'zgarishlar nega yo'qoladi?", ["Chunki ular SSD da saqlanadi", "Chunki ular RAMda turgan, RAM esa uchuvchan xotira", "Chunki protsessor ularni o'chiradi", "Chunki monitor o'chadi"], 1, "Saqlanmagan ma'lumot faqat RAMda bo'ladi; quvvat o'chganda RAM tozalanadi."),
      q("RAM to'lib qolganda tizim nima qiladi?", ["Kompyuterni darhol o'chiradi", "Ortiqcha ma'lumotni videokartaga yuboradi", "Diskdagi swap/pagefile'dan foydalanadi, shuning uchun hamma narsa sekinlashadi", "Internetdan xotira oladi"], 2, "Disk RAMdan ancha sekin, shuning uchun swap ishlatilganda kompyuter sekinlashadi."),
      q("DDR4 modulini DDR5 slotiga o'rnatish mumkinmi?", ["Ha, bemalol", "Ha, faqat BIOS yangilansa", "Yo'q — ular mos emas, kalit (notch) joyi farq qiladi", "Faqat noutbukda"], 2, "Har avlodning kaliti boshqa joyda, shuning uchun noto'g'ri modul fizik jihatdan kirmaydi."),
      q("Qaysi variant odatda tezroq ishlaydi (bir xil 16 GB hajmda)?", ["1 × 16 GB modul", "2 × 8 GB modul (dual-channel)", "Farqi yo'q", "4 × 4 GB modul faqat bitta kanalda"], 1, "Ikki modul ikki kanalda ishlaydi va o'tkazuvchanlik deyarli ikki barobar oshadi."),
      q("Modulda tezlik va tayming haqidagi ma'lumot qayerda saqlanadi?", ["SPD chipida", "Radiatorda", "Oltin kontaktlarda", "CMOS batareyada"], 0, "SPD chipi tezlik va taymingni asosiy plataga bildiradi; BIOS uni yoqilishda o'qiydi."),
    ],
  },
  "/hardware/motherboard": {
    points: [
      "Asosiy plata — protsessor, RAM, videokarta, disklar va boshqa qismlarni birlashtiruvchi plata.",
      "VRM protsessorga barqaror kuchlanish beradi; chipset USB, SATA, tarmoq kabi qurilmalarni boshqaradi.",
      "PCIe — videokarta va kengaytirish kartalari uchun; M.2 — tezkor NVMe SSD uchun; SATA — HDD va 2.5\" SSD uchun.",
      "BIOS/UEFI yoqilishda qurilmalarni tekshiradi; CMOS batareya sozlamalar va soatni saqlaydi.",
      "Plata formati (ATX, micro-ATX, mini-ITX) korpusga mos bo'lishi kerak.",
    ],
    qs: [
      q("Asosiy platadagi qaysi qism protsessorga barqaror, to'g'ri kuchlanish beradi?", ["Chipset", "VRM", "I/O panel", "SPD"], 1, "VRM (Voltage Regulator Module) quvvat blokidan kelgan 12V ni protsessorga kerakli past kuchlanishga aylantiradi."),
      q("Kompyuter soati har safar yoqilganda noto'g'ri vaqtni ko'rsatyapti. Eng ehtimolli sabab nima?", ["Videokarta eskirgan", "RAM to'lib qolgan", "CMOS batareya (CR2032) tugagan", "Monitor kabeli bo'sh"], 2, "CMOS batareya tugasa, soat va BIOS sozlamalari saqlanmaydi."),
      q("Tezkor NVMe SSD odatda qaysi ulagichga o'rnatiladi?", ["M.2", "SATA", "RAM sloti", "Audio port"], 0, "M.2 uyasi NVMe SSD uchun; SATA esa sekinroq HDD va 2.5\" SSD uchun."),
      q("Videokarta asosiy plataning qaysi slotiga o'rnatiladi?", ["DIMM", "M.2", "PCIe x16", "CPU soketi"], 2, "Videokarta keng o'tkazuvchanlik uchun PCIe x16 slotga o'rnatiladi."),
      q("Yangi asosiy plata olishda korpusga nisbatan nimaga e'tibor berish kerak?", ["Rangi korpusga mosligiga", "Formati (ATX, micro-ATX, mini-ITX) korpusga sig'ishiga", "Ishlab chiqarilgan mamlakatiga", "Fanlar soniga"], 1, "Plata formati korpus qo'llaydigan o'lchamlardan biri bo'lishi kerak, aks holda o'rnatib bo'lmaydi."),
    ],
  },
  "/hardware/gpu": {
    points: [
      "GPU minglab kichik yadrolar bilan grafikani parallel hisoblaydi — o'yin, video montaj, 3D va AI uchun muhim.",
      "VRAM — videokartaning o'z xotirasi: teksturalar va kadrlar shu yerda saqlanadi.",
      "Integratsiyalashgan GPU protsessor ichida bo'ladi va RAMning bir qismini ishlatadi — ofis ishlariga yetarli.",
      "Kuchli kartalar qo'shimcha quvvat ulagichi va yetarli quvvatli PSU talab qiladi.",
      "Tayyor kadr HDMI yoki DisplayPort orqali monitorga uzatiladi.",
    ],
    qs: [
      q("GPU nima uchun grafik hisoblarda protsessordan tezroq?", ["Chastotasi doim yuqoriroq", "Minglab kichik yadrolarda bir vaqtda (parallel) hisoblaydi", "U internetdan foydalanadi", "Unda kesh bo'lmaydi"], 1, "Tasvirdagi millionlab piksellarni bir vaqtda hisoblash uchun ko'p sonli parallel yadrolar qulay."),
      q("Videokartaning o'z xotirasi qanday ataladi?", ["SPD", "Kesh L3", "VRAM", "BIOS"], 2, "VRAM (masalan, GDDR6/GDDR7) da teksturalar va tayyor kadrlar saqlanadi."),
      q("Faqat ofis ishlari (Word, Excel, brauzer) uchun kompyuterga alohida videokarta kerakmi?", ["Ha, albatta kerak", "Odatda shart emas — integratsiyalashgan GPU yetarli", "Faqat Excel uchun kerak", "Faqat noutbukda kerak"], 1, "Ofis ishlari uchun protsessor ichidagi grafika yetarli."),
      q("Kuchli videokarta olishdan oldin qaysi qismni tekshirish muhim?", ["Quvvat bloki (PSU) quvvati va ulagichlarini", "Sichqoncha turini", "Klaviatura tilini", "Monitor rangini"], 0, "Kuchli GPU ko'p quvvat sarflaydi va alohida quvvat kabelini talab qiladi."),
      q("Integratsiyalashgan GPU qaysi xotirani video xotira sifatida ishlatadi?", ["SSD ning bir qismini", "RAMning bir qismini", "Faqat o'z VRAMini", "Protsessor registrlarini"], 1, "Integratsiyalashgan grafikada alohida VRAM bo'lmaydi — tizim RAMidan foydalanadi."),
    ],
  },
  "/hardware/storage": {
    points: [
      "Disk (HDD yoki SSD) kompyuter o'chganda ham ma'lumotni saqlaydi.",
      "HDD — aylanuvchi magnit plastinalar va o'qish boshi; SSD — NAND flesh chiplar, harakatlanuvchi qism yo'q.",
      "SATA SSD ≈ 550 MB/s, NVMe SSD 3 000–12 000 MB/s, HDD 80–200 MB/s.",
      "HDD ni urish va silkitish xavfli; SSD jim va zarbaga chidamliroq.",
      "Muhim fayllarning zaxira nusxasi boshqa joyda saqlanadi (3-2-1 qoidasi).",
    ],
    qs: [
      q("SSD ning HDD dan asosiy farqi nimada?", ["SSD magnit plastinalarda saqlaydi", "SSD da harakatlanuvchi qism yo'q, ma'lumot flesh chiplarda saqlanadi", "SSD o'chganda ma'lumotni yo'qotadi", "SSD faqat videolarni saqlaydi"], 1, "SSD NAND flesh chiplardan iborat, shuning uchun tez, jim va zarbaga chidamliroq."),
      q("Qaysi disk eng tez?", ["HDD (7200 ayl/daq)", "SATA SSD", "NVMe M.2 SSD", "Flesh-disk (USB 2.0)"], 2, "NVMe SSD PCIe orqali ishlaydi va 3 000–12 000 MB/s gacha tezlik beradi."),
      q("Noutbuk ishlayotganda uni silkitish yoki urish nega HDD uchun xavfli?", ["Chunki HDD qiziydi", "O'qish boshi plastina ustida juda yaqin suzadi va unga tegib zarar yetkazishi mumkin", "Chunki SSD o'chib qoladi", "Chunki ma'lumot RAMga ko'chadi"], 1, "Bosh plastinadan mikronlar masofada turadi; zarba uni plastinaga urib, ma'lumotni buzishi mumkin."),
      q("SSD kontrollerining «wear leveling» vazifasi nima?", ["Diskni sovutish", "Yozishni uyalar bo'ylab teng taqsimlab, ayrim uyalar tez eskirmasligini ta'minlash", "Diskni shifrlash", "Fayllarni siqish"], 1, "Flesh uyalar cheklangan marta yozilishi mumkin, shuning uchun yozish teng taqsimlanadi."),
      q("Muhim fayllarni yo'qotmaslik uchun eng to'g'ri yo'l qaysi?", ["Faqat bitta diskda saqlash", "Zaxira nusxasini boshqa disk yoki bulutda ham saqlash", "Fayllarni RAMda saqlash", "Diskni tez-tez formatlash"], 1, "Bitta disk buzilishi mumkin; zaxira nusxa boshqa joyda bo'lishi kerak (3-2-1 qoidasi)."),
    ],
  },
  "/hardware/psu": {
    points: [
      "PSU rozetkadagi o'zgaruvchan tokni (220V AC) doimiy past kuchlanishlarga (+12V, +5V, +3.3V DC) aylantiradi.",
      "24-pin kabel asosiy plataga, 4/8-pin protsessorga, PCIe kabel videokartaga quvvat beradi.",
      "80 PLUS sertifikati (Bronze, Gold, Platinum) foydali ish koeffitsientini bildiradi.",
      "PSU quvvati kompyuter sarfidan 20–30% ko'proq zaxira bilan tanlanadi.",
      "Sifatsiz blok qismlarni buzishi mumkin; o'chirilgan blok ichida ham kondensatorlarda zaryad qoladi.",
    ],
    qs: [
      q("Quvvat blokining asosiy vazifasi nima?", ["Internetni tarqatish", "220V o'zgaruvchan tokni +12V, +5V, +3.3V doimiy tokka aylantirish", "Protsessorni sovutish", "Ma'lumotni saqlash"], 1, "Kompyuter qismlari past kuchlanishli doimiy tok bilan ishlaydi — PSU shuni hosil qiladi."),
      q("«80 PLUS Gold» yozuvi nimani bildiradi?", ["Blok oltin rangda", "Blok yuqori foydali ish koeffitsientiga (FIK) ega — kam energiya issiqlikka ketadi", "Blok 80 W quvvatli", "Blokda 80 ta kabel bor"], 1, "80 PLUS darajalari (Bronze, Gold, Platinum) blok samaradorligini ko'rsatadi."),
      q("Kompyuter taxminan 400 W sarflaydi. Qaysi PSU to'g'riroq tanlov?", ["300 W", "400 W aynan", "500–550 W", "2000 W"], 2, "Sarfdan 20–30% zaxira bilan tanlanadi; juda katta blok esa ortiqcha xarajat."),
      q("Nega o'chirilgan quvvat blokini ham ochish xavfli?", ["Ichida fan aylanib turadi", "Kondensatorlarda xavfli zaryad saqlanib qolishi mumkin", "U Wi-Fi tarqatadi", "Unda batareya portlashi mumkin"], 1, "Katta kondensatorlar uzoq vaqt zaryadni ushlab turadi — tok urishi mumkin."),
      q("Videokartaga qo'shimcha quvvat qaysi kabel orqali beriladi?", ["24-pin ATX", "SATA ma'lumot kabeli", "PCIe (6/8-pin yoki 12VHPWR) quvvat kabeli", "HDMI"], 2, "Kuchli videokartalar alohida PCIe quvvat kabelini talab qiladi."),
    ],
  },
  "/hardware/cooling": {
    points: [
      "Ishlayotgan qismlar issiqlik chiqaradi; qizib ketish sekinlashish (throttling) yoki buzilishga olib keladi.",
      "Termopasta protsessor va radiator orasidagi mikroskopik bo'shliqlarni to'ldirib, issiqlik o'tishini yaxshilaydi.",
      "Issiqlik quvurlari issiqlikni radiator qanotlariga olib boradi, fan uni havo bilan olib ketadi.",
      "Suyuq sovutish (AIO) — nasos, radiator va suyuqlik bilan yuqori samarali sovutish.",
      "Chang sovutishni yomonlashtiradi — kompyuterni muntazam tozalash kerak.",
    ],
    qs: [
      q("Protsessor qizib ketganda «throttling» nima bo'ladi?", ["Protsessor o'z chastotasini pasaytirib, sekinroq ishlaydi", "Protsessor tezlashadi", "Kompyuter internetdan uziladi", "RAM ko'payadi"], 0, "Throttling — haroratni tushirish uchun tezlikni kamaytirish."),
      q("Termopasta nima uchun surtiladi?", ["Protsessorni yopishtirish uchun", "Protsessor va radiator orasidagi bo'shliqlarni to'ldirib, issiqlik o'tishini yaxshilash uchun", "Changdan himoya qilish uchun", "Tokni o'tkazish uchun"], 1, "Ikki metall sirt orasida mikroskopik havo bo'shliqlari bo'ladi; pasta ularni to'ldiradi."),
      q("Issiqlik quvuri (heat pipe) qanday ishlaydi?", ["Ichidagi suyuqlik bug'lanib, radiatorda kondensatlanib issiqlikni tez uzatadi", "U havo so'radi", "Elektr toki bilan sovutadi", "Issiqlikni RAMga uzatadi"], 0, "Bug'lanish va kondensatsiya orqali issiqlik juda tez ko'chiriladi."),
      q("Kompyuter fanlari juda shovqin qilib, qizib ketyapti. Birinchi navbatda nima qilish kerak?", ["Yangi protsessor olish", "Ichini changdan tozalash (siqilgan havo bilan)", "Monitorni almashtirish", "Windowsni qayta o'rnatish"], 1, "Chang radiator va fanlarni to'sib, sovutishni sezilarli yomonlashtiradi."),
      q("Suyuq sovutish (AIO) tizimida qaysi qism suyuqlikni aylantiradi?", ["Termopasta", "Nasos", "PSU", "Chipset"], 1, "Nasos suyuqlikni protsessor bloki va radiator orasida aylantiradi."),
    ],
  },
  "/hardware/monitor": {
    points: [
      "Monitor tasvirni piksellar bilan hosil qiladi; har piksel qizil, yashil va ko'k (RGB) subpiksellardan iborat.",
      "Ruxsat (masalan, 1920×1080) — piksellar soni; yangilanish chastotasi (Hz) — sekundiga kadrlar soni.",
      "Panel turlari: IPS (aniq rang), VA (kontrast), TN (tezlik), OLED (mukammal qora, orqa yoritish shart emas).",
      "Yuqori Hz silliq harakat beradi, lekin videokarta ham shuncha kadr chiqara olishi kerak.",
      "Ergonomika: ekranning yuqori cheti ko'z sathida yoki biroz pastda, 50–70 sm masofada.",
    ],
    qs: [
      q("Monitordagi bitta piksel qaysi subpiksellardan iborat?", ["Qora va oq", "Qizil, yashil, ko'k (RGB)", "Sariq va binafsha", "Faqat oq"], 1, "RGB subpiksellar yorqinligi aralashib istalgan rangni hosil qiladi."),
      q("«144 Hz» nimani bildiradi?", ["Monitor 144 W quvvat sarflaydi", "Ekran sekundiga 144 marta yangilanadi", "Monitorda 144 ta piksel bor", "Javob vaqti 144 ms"], 1, "Hz — sekundiga kadr yangilanishlar soni; yuqori bo'lsa harakat silliqroq."),
      q("Qaysi panel turida orqa yoritish (backlight) kerak emas?", ["IPS", "VA", "TN", "OLED"], 3, "OLED pikseli o'zi yorug'lik chiqaradi, shuning uchun qora rang haqiqatan qora."),
      q("1920×1080 ruxsatli monitorda nechta piksel bor?", ["1 920", "1 080 000", "2 073 600", "3 840 000"], 2, "1920 × 1080 = 2 073 600 piksel."),
      q("Ko'z va bo'yin charchamasligi uchun monitorni qanday joylashtirish to'g'ri?", ["Yuqori cheti ko'z sathida yoki biroz pastda, 50–70 sm masofada", "Ko'zdan 20 sm yaqinda", "Ko'z sathidan ancha yuqorida", "Yonboshda, 45° burchakda"], 0, "Ekran biroz pastda va qo'l uzunligida bo'lsa, bo'yin va ko'z kam charchaydi."),
    ],
  },
  "/hardware/peripherals": {
    points: [
      "Periferiya — kompyuterga tashqaridan ulanadigan qurilmalar.",
      "Kiritish qurilmalari: klaviatura, sichqoncha, skaner, mikrofon, veb-kamera.",
      "Chiqarish qurilmalari: monitor, printer, karnay, quloqchin.",
      "Klaviatura tugma bosilganda «scan code» yuboradi; drayver uni tizim tushunadigan harakatga aylantiradi.",
      "Mexanik klaviaturada har tugmada alohida switch bor; membrana klaviatura arzon va jim.",
    ],
    qs: [
      q("Quyidagilardan qaysi biri KIRITISH qurilmasi?", ["Printer", "Karnay", "Skaner", "Monitor"], 2, "Skaner qog'ozdagi tasvirni kompyuterga kiritadi; qolganlari natijani chiqaradi."),
      q("Quyidagilardan qaysi biri CHIQARISH qurilmasi?", ["Mikrofon", "Veb-kamera", "Klaviatura", "Printer"], 3, "Printer natijani qog'ozga chiqaradi."),
      q("Yangi qurilma ulanganda uni tizim tushunadigan qilib ishlatadigan dastur qanday ataladi?", ["Drayver", "Brauzer", "Antivirus", "Arxivator"], 0, "Drayver qurilma signalini operatsion tizim tushunadigan buyruqlarga aylantiradi."),
      q("Mexanik klaviaturaning membrana klaviaturadan farqi nima?", ["Unda tugmalar yo'q", "Har bir tugmada alohida mexanik switch bor", "U faqat Bluetooth bilan ishlaydi", "Unda harflar yozilmagan"], 1, "Mexanik klaviatura har tugmada alohida switch ishlatadi — aniqroq va uzoqroq xizmat qiladi."),
      q("Sichqonchaning DPI ko'rsatkichi nimaga ta'sir qiladi?", ["Sichqoncha rangiga", "Kursor qo'l harakatiga nisbatan qanchalik tez/uzoq siljishiga", "Batareya hajmiga", "Tugmalar soniga"], 1, "DPI qancha yuqori bo'lsa, sichqonchaning kichik harakati ekranda shuncha katta siljish beradi."),
    ],
  },
  "/hardware/ports": {
    points: [
      "Port — qurilmani kabel orqali ulash joyi; har bir port turining o'z vazifasi va tezligi bor.",
      "USB-A — keng tarqalgan to'rtburchak port; USB-C — ikki tomonlama, ma'lumot, video va quvvat bitta kabelda.",
      "USB-C — ulagich shakli, tezlik emas: tezlik standartga bog'liq (USB 2.0, USB 3.x, Thunderbolt).",
      "HDMI va DisplayPort — video va ovoz; Ethernet (RJ45) — simli internet; 3.5 mm — audio.",
      "Tashqi diskni uzishdan oldin «xavfsiz chiqarish» (Eject) bajariladi.",
    ],
    qs: [
      q("USB-C haqidagi qaysi gap to'g'ri?", ["USB-C har doim 40 Gbit/s tezlikda ishlaydi", "USB-C — ulagich shakli; tezligi qo'llab-quvvatlanadigan standartga bog'liq", "USB-C faqat telefon zaryadlash uchun", "USB-C video uzata olmaydi"], 1, "Bir xil USB-C ulagich USB 2.0 dan Thunderbolt gacha bo'lgan turli tezliklarda ishlashi mumkin."),
      q("Monitor yoki televizorga video va ovozni bitta kabel bilan uzatish uchun qaysi port mos?", ["Ethernet (RJ45)", "HDMI", "Audio 3.5 mm", "SATA"], 1, "HDMI video va ovozni birga uzatadi."),
      q("Simli internet kabeli qaysi portga ulanadi?", ["Ethernet (RJ45)", "DisplayPort", "USB-A", "HDMI"], 0, "Ethernet porti simli tarmoq va internet uchun."),
      q("Fleshkani to'g'ridan-to'g'ri sug'urib olish o'rniga nima qilish kerak?", ["Kompyuterni o'chirish", "«Xavfsiz chiqarish» (Eject) ni bajarib, keyin uzish", "Fleshkani formatlash", "Boshqa portga o'tkazish"], 1, "Yozish tugamagan bo'lsa, ma'lumot buzilishi mumkin — Eject buni oldini oladi."),
      q("Yuqori chastotali (masalan, 165 Hz) o'yin monitorlari uchun ko'pincha qaysi video interfeys tavsiya etiladi?", ["VGA", "DisplayPort", "Audio 3.5 mm", "Ethernet"], 1, "DisplayPort yuqori ruxsat va yuqori Hz uchun mo'ljallangan."),
    ],
  },
};
