// Shortkeylar, Office va OS o'rnatish darslari uchun testlar (Office va o'rnatish — pastda qo'shiladi)
import { q, type CheckDef } from "./types";

export const BASICS_CHECKS: Record<string, CheckDef> = {
  "/shortcuts": {
    points: [
      "Asosiy shortkeylar: Ctrl + C (nusxalash), Ctrl + X (kesish), Ctrl + V (qo'yish), Ctrl + Z (bekor qilish), Ctrl + S (saqlash).",
      "Win + D — ish stoli, Win + E — Explorer, Win + L — qulflash, Win + Shift + S — ekranning bir qismini rasmga olish.",
      "Alt + Tab — oynalar orasida o'tish; Ctrl + Shift + Esc — Task Manager.",
      "Shift + Delete faylni Savatga solmay butunlay o'chiradi.",
      "macOS'da ⌘ (Command) tugmasi Windowsdagi Ctrl vazifasini bajaradi; terminalda nusxalash Ctrl + Shift + C.",
    ],
    qs: [
      q("Fayl joyidan o'chirilib, boshqa joyga ko'chirilishi uchun qaysi juftlik ishlatiladi?", ["Ctrl + C, keyin Ctrl + V", "Ctrl + X, keyin Ctrl + V", "Ctrl + Z, keyin Ctrl + Y", "Ctrl + A, keyin Delete"], 1, "Ctrl + X kesib oladi (asl joyidan olinadi), Ctrl + V yangi joyga qo'yadi."),
      q("Kompyuterdan bir daqiqaga turib ketyapsiz. Ekranni tez qulflash uchun nima bosiladi?", ["Win + D", "Alt + F4", "Win + L", "Ctrl + S"], 2, "Win + L kompyuterni darhol qulflaydi — parolsiz hech kim kira olmaydi."),
      q("Dastur qotib qoldi. Task Manager'ni to'g'ridan-to'g'ri ochadigan kombinatsiya qaysi?", ["Ctrl + Shift + Esc", "Win + R", "Ctrl + Alt + T", "Alt + Tab"], 0, "Ctrl + Shift + Esc Vazifalar dispetcherini darhol ochadi."),
      q("Shift + Delete bilan o'chirilgan fayl qayerga tushadi?", ["Savatga (Recycle Bin)", "Ish stoliga", "Hech qayerga — butunlay o'chiriladi", "Bulutga"], 2, "Shift + Delete Savatni chetlab o'tadi, shuning uchun ehtiyot bo'lish kerak."),
      q("Ubuntu terminalida Ctrl + C nega matnni nusxalamaydi?", ["Terminal nusxalashni qo'llamaydi", "Terminalda Ctrl + C ishlayotgan buyruqni to'xtatadi; nusxalash Ctrl + Shift + C", "Ctrl + C faqat macOS'da ishlaydi", "Ctrl + C terminalni yopadi"], 1, "Terminalda Ctrl + C to'xtatish signalini yuboradi, shuning uchun nusxalashga Shift qo'shiladi."),
    ],
  },
  "/office/word": {
    points: [
      "Word — matnli hujjatlar muharriri; fayl kengaytmasi .docx.",
      "Formatlash: shrift, o'lcham, qalin (Ctrl + B), kursiv (Ctrl + I), tekislash (Ctrl + E — markaz), qator oralig'i.",
      "Sarlavhalarga «Sarlavha 1/2» uslubini berish avtomatik mundarija uchun shart; mundarija F9 bilan yangilanadi.",
      "Sahifa raqami Qo'shish > Sahifa raqami orqali; titulda «Birinchi sahifa boshqacha» bilan yashiriladi.",
      "Rasm o'lchamini burchakdan tortib o'zgartirish nisbatni saqlaydi; Ctrl + Enter — yangi sahifa.",
    ],
    qs: [
      q("Word'da avtomatik mundarija yaratish uchun avval nima qilish kerak?", ["Har bir sarlavhani qo'lda qalin qilish", "Sarlavhalarga «Sarlavha 1», «Sarlavha 2» uslublarini berish", "Har sahifaga raqam yozish", "Hujjatni PDF ga saqlash"], 1, "Mundarija sarlavha uslublaridan yig'iladi; oddiy qalin matn mundarijaga tushmaydi."),
      q("Matn o'zgargandan keyin mundarijani yangilash uchun nima bosiladi?", ["F7", "F12", "F9 (yoki o'ng tugma › «Maydonni yangilash»)", "Ctrl + Z"], 2, "F9 maydonni yangilaydi va sahifa raqamlarini qayta hisoblaydi."),
      q("Yangi bobni keyingi sahifadan boshlashning to'g'ri usuli qaysi?", ["Ko'p marta Enter bosish", "Ctrl + Enter (sahifa uzilishi)", "Shriftni kattalashtirish", "Yangi hujjat ochish"], 1, "Enter bilan surilgan matn tahrirda buziladi; sahifa uzilishi esa doim yangi sahifadan boshlaydi."),
      q("Rasmni cho'zilib-buzilmasdan kattalashtirish uchun qayerdan tortish kerak?", ["Yon tomondagi nuqtadan", "Burchakdagi nuqtadan", "Rasmning o'rtasidan", "Faqat menyu orqali, tortib bo'lmaydi"], 1, "Burchakdan tortilganda eni va bo'yi birga o'zgaradi — nisbat saqlanadi."),
      q("Titul sahifada sahifa raqami ko'rinmasligi uchun qaysi sozlama ishlatiladi?", ["«Birinchi sahifa boshqacha» (Header/Footer)", "Suv belgisi", "Ikki tomonga tekislash", "O'qish rejimi"], 0, "Header/Footer faol bo'lganda «Birinchi sahifa boshqacha» belgilansa, 1-sahifada raqam chiqmaydi."),
    ],
  },
  "/office/excel": {
    points: [
      "Excel — elektron jadval: katakcha manzili ustun harfi + qator raqami (masalan, B3); fayl .xlsx.",
      "Formula doim = belgisi bilan boshlanadi va ma'lumot o'zgarsa natija avtomatik yangilanadi.",
      "Fill Handle (o'ng pastki burchak) formulani nusxalaydi; nisbiy havolalar avtomatik moslashadi.",
      "Absolyut havola ($A$1) nusxalaganda o'zgarmaydi; F4 havola turini almashtiradi.",
      "Asosiy funksiyalar: SUM, AVERAGE, MAX/MIN, COUNT, IF, SUMIF, VLOOKUP; Alt + = — avto-yig'indi; Ctrl + Shift + L — filtr.",
    ],
    qs: [
      q("Excel'da formula qaysi belgi bilan boshlanadi?", ["#", "=", "$", "@"], 1, "= belgisi Excel'ga bu formula ekanini bildiradi."),
      q("D2 da =B2*C2 bor. Uni D3 ga nusxalasangiz, formula qanday bo'ladi?", ["=B2*C2", "=B3*C3", "=$B$2*$C$2", "=D2*D3"], 1, "Nisbiy havolalar nusxalanganda qatorga mos o'zgaradi."),
      q("Formulani pastga nusxalaganda B1 katagi o'zgarmay qolishi uchun uni qanday yozish kerak?", ["B1", "B$1$", "$B$1", "#B1"], 2, "$ belgisi ustun va qatorni qotiradi; F4 bilan tez qo'yiladi."),
      q("=IF(B2>=55;\"O'tdi\";\"Yiqildi\") formulasi B2 = 40 bo'lsa nimani qaytaradi?", ["O'tdi", "Yiqildi", "40", "Xato"], 1, "Shart (40 ≥ 55) noto'g'ri, shuning uchun ikkinchi qiymat qaytadi."),
      q("Jadval sarlavhalariga filtr tugmalarini qo'shadigan kombinatsiya qaysi?", ["Ctrl + Shift + L", "Alt + =", "Ctrl + `", "F4"], 0, "Ctrl + Shift + L filtrni yoqadi/o'chiradi; Alt + = esa avto-yig'indi."),
    ],
  },
  "/office/powerpoint": {
    points: [
      "PowerPoint — taqdimot dasturi; fayl .pptx, tarqatish uchun PDF ga eksport qilinadi.",
      "Butun taqdimot uchun bitta mavzu (Theme); Ctrl + M — yangi slayd.",
      "Yaxshi slayd: 1 slayd = 1 g'oya, kam matn (6×6 qoidasi), ko'proq rasm va diagramma.",
      "O'tishlar — slaydlar orasidagi effekt; animatsiya — slayd ichidagi obyekt effekti; tartib Animatsiya panelida.",
      "Namoyish: F5 — boshidan, Shift + F5 — joriy slayddan, B — qora ekran, Alt + F5 — taqdimotchi ko'rinishi.",
    ],
    qs: [
      q("Namoyishni hozir tanlangan slayddan boshlash uchun nima bosiladi?", ["F5", "Shift + F5", "Ctrl + M", "Alt + F4"], 1, "F5 birinchi slayddan, Shift + F5 joriy slayddan boshlaydi."),
      q("«O'tish» (Transition) va «animatsiya»ning farqi nimada?", ["Farqi yo'q", "O'tish — slaydlar orasidagi effekt, animatsiya — slayd ichidagi obyektlar effekti", "Animatsiya faqat videoga qo'llanadi", "O'tish faqat matnga qo'llanadi"], 1, "O'tish butun slayd almashganda, animatsiya esa alohida matn yoki rasmga qo'llanadi."),
      q("Slayd mazmuni bo'yicha qaysi tavsiya to'g'ri?", ["Iloji boricha ko'p matn yozish", "1 slayd = 1 g'oya, kam matn va ko'rgazmali tasvirlar", "Har slaydda boshqa shrift va mavzu ishlatish", "Har obyektga 3 tadan animatsiya qo'shish"], 1, "Auditoriya o'qishga emas, tinglashga e'tibor berishi kerak — 6×6 qoidasi shunga xizmat qiladi."),
      q("Savol-javob paytida ekranni vaqtincha qoraytirish uchun namoyishda qaysi tugma bosiladi?", ["W", "Esc", "B", "Ctrl + P"], 2, "B — qora ekran, W — oq ekran; yana bosilsa slaydga qaytadi."),
      q("Taqdimotni boshqalarga, dastursiz ochiladigan qilib yuborish uchun eng qulay format qaysi?", ["PDF", ".pptx", ".docx", ".xlsx"], 0, ".pptx tahrirlash uchun, PDF esa istalgan qurilmada bir xil ko'rinishda ochiladi."),
    ],
  },
  "/install/windows": {
    points: [
      "Toza o'rnatishdan oldin zaxira nusxa olish shart — C: diskdagi hamma narsa o'chadi.",
      "Windows 11 talablari: 64-bit mos protsessor, 4 GB RAM, 64 GB disk, UEFI + Secure Boot, TPM 2.0.",
      "ISO faqat rasmiy microsoft.com saytidan; yuklanuvchi flesh Rufus (GPT + UEFI) yoki Media Creation Tool bilan yaratiladi.",
      "Boot menyu (F12/F8/Esc) orqali flesh-diskdan yuklanadi; «Maxsus» o'rnatish turi toza o'rnatish uchun.",
      "O'rnatishdan keyin Windows Update va drayverlar; Qurilmalar dispetcherida ⚠ qolmasligi kerak.",
    ],
    qs: [
      q("Windows'ni toza o'rnatishdan oldin eng birinchi qilinadigan ish qaysi?", ["Antivirusni o'chirish", "Muhim fayllarning zaxira nusxasini olish", "BIOS ni yangilash", "Monitorni almashtirish"], 1, "Toza o'rnatishda diskdagi ma'lumotlar o'chadi — zaxirasiz davom etilmaydi."),
      q("Windows 11 o'rnatish uchun qaysi xavfsizlik moduli talab qilinadi?", ["TPM 2.0", "Wi-Fi 6", "NVMe SSD", "Bluetooth 5"], 0, "Windows 11 TPM 2.0 va Secure Boot talab qiladi (BIOS da PTT/fTPM yoqiladi)."),
      q("Windows ISO faylini qayerdan yuklab olish to'g'ri?", ["Istalgan torrent saytidan", "Faqat rasmiy microsoft.com saytidan", "Ijtimoiy tarmoqdagi havoladan", "Har qanday forumdan"], 1, "Begona saytlardagi ISO ichida zararli dastur bo'lishi mumkin."),
      q("Kompyuterni flesh-diskdan bir martalik yuklash uchun yoqilishda qaysi menyu ochiladi?", ["Boot menyu (F12 / F8 / Esc — ishlab chiqaruvchiga qarab)", "Task Manager", "Explorer", "Sozlamalar › Tizim"], 0, "Boot menyuda «UEFI: <flesh nomi>» tanlanadi."),
      q("Windows o'rnatib bo'lingach, yangi tizimda birinchi navbatda nima qilinadi?", ["Hech narsa", "Windows Update orqali yangilanish va drayverlarni o'rnatish", "Diskni qayta formatlash", "BIOS ni o'chirish"], 1, "Yangilanishlar xavfsizlik teshiklarini yopadi, drayverlar esa qurilmalarni to'liq ishlatadi."),
    ],
  },
  "/install/ubuntu": {
    points: [
      "Ubuntu — bepul Linux; LTS versiya 5 yil xavfsizlik yangilanishi oladi va tavsiya etiladi.",
      "Dual boot uchun Windows'da Fast Startup va BitLocker o'chiriladi, Disk Management orqali bo'sh joy ajratiladi.",
      "Flesh balenaEtcher yoki Rufus bilan yaratiladi; GRUB menyusida «Try or Install Ubuntu».",
      "«Windows bilan yonma-yon» ikkala tizimni saqlaydi; «Diskni tozalash» hamma narsani o'chiradi.",
      "O'rnatgach: sudo apt update && sudo apt upgrade, qo'shimcha drayverlar; sudo paroli administrator buyruqlari uchun.",
    ],
    qs: [
      q("Ubuntu'ning qaysi versiyasini o'rnatish tavsiya etiladi?", ["Eng eski versiyani", "LTS (uzoq muddat qo'llab-quvvatlanadigan) versiyani", "Faqat beta versiyani", "Farqi yo'q"], 1, "LTS 5 yil davomida bepul xavfsizlik yangilanishlarini oladi."),
      q("Windows bilan birga (dual boot) o'rnatishdan oldin Windows'da nima o'chiriladi?", ["Wi-Fi", "Fast Startup va BitLocker", "Klaviatura", "Ekran yorqinligi"], 1, "Fast Startup yoqiq bo'lsa, Ubuntu Windows diskiga yoza olmaydi; BitLocker esa bo'laklashga xalaqit beradi."),
      q("O'rnatishda «Diskni tozalash va Ubuntu o'rnatish» tanlansa nima bo'ladi?", ["Windows saqlanadi", "Butun disk, jumladan Windows va fayllar o'chiriladi", "Faqat vaqtinchalik fayllar o'chadi", "Hech narsa o'zgarmaydi"], 1, "Bu variant butun diskni Ubuntu'ga beradi — Windows ham o'chadi."),
      q("Ubuntu'da tizimni yangilaydigan buyruq qaysi?", ["sudo apt update && sudo apt upgrade -y", "format c:", "winget upgrade", "ipconfig /renew"], 0, "apt update ro'yxatni yangilaydi, apt upgrade paketlarni yangilaydi."),
      q("«sudo» bilan yozilgan buyruq nimani anglatadi?", ["Buyruq internetsiz ishlaydi", "Buyruq administrator (root) huquqi bilan bajariladi va parol so'raladi", "Buyruq faqat o'qiydi", "Buyruq Windows'da bajariladi"], 1, "sudo tizim darajasidagi o'zgarishlar uchun administrator huquqini beradi."),
    ],
  },
};
