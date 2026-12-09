// Fayllar va Tarmoqlar darslari uchun testlar
import { q, type CheckDef } from "./types";

export const FILES_CHECKS: Record<string, CheckDef> = {
  "/files/basics": {
    points: [
      "Fayl — nom va kengaytmaga ega ma'lumot to'plami; jild — fayllarni guruhlovchi idish, ichma-ich daraxt hosil qiladi.",
      "Kengaytma (.docx, .jpg) fayl turini va qaysi dastur bilan ochilishini bildiradi.",
      "Yo'l (path) fayl joylashuvini ko'rsatadi: Windows — C:\\Users\\Ali\\…, Linux — /home/ali/….",
      "O'lcham birliklari: 1 KB = 1024 bayt, 1 MB = 1024 KB, 1 GB = 1024 MB.",
      "1 TB disk tizimda ~931 GB ko'rinadi — ishlab chiqaruvchi 1000, tizim 1024 bilan hisoblaydi.",
    ],
    qs: [
      q("«referat.docx» faylida «.docx» nima?", ["Fayl nomi", "Kengaytma — fayl turini bildiradi", "Jild nomi", "Disk harfi"], 1, "Kengaytma tizimga faylni qaysi dastur bilan ochishni aytadi."),
      q("Yangi 1 TB disk kompyuterda nega ~931 GB ko'rinadi?", ["Disk buzilgan", "Ishlab chiqaruvchi 1000 lik, tizim esa 1024 lik hisob ishlatadi", "Windows joyni egallagan", "Virus bor"], 1, "1 000 000 000 000 bayt ÷ 1024³ ≈ 931 GB."),
      q("Windows'da fayl nomida qaysi belgini ishlatib bo'lmaydi?", ["-", "_", "?", "2"], 2, "\\ / : * ? \" < > | belgilari tizim uchun maxsus va nomda ishlatilmaydi."),
      q("1 GB necha MB ga teng (tizim hisobida)?", ["100", "1000", "1024", "8"], 2, "Kompyuter ikkilik tizimda hisoblaydi: 1 GB = 1024 MB."),
      q("Fayl nomidagi kengaytmani o'zgartirsangiz (.docx → .jpg) nima bo'ladi?", ["Fayl rasmga aylanadi", "Fayl ichi o'zgarmaydi, lekin noto'g'ri dastur bilan ochilib, ishlamay qolishi mumkin", "Fayl kichrayadi", "Fayl shifrlanadi"], 1, "Kengaytma — faqat yorliq; formatni o'zgartirish uchun konvertor yoki «Boshqa nom bilan saqlash» kerak."),
    ],
  },
  "/files/file-system": {
    points: [
      "Disk faqat bloklardan (sektorlardan) iborat; fayl nomlari va jildlarni fayl tizimi (NTFS, ext4, APFS) boshqaradi.",
      "Disk bo'limlarga ajratiladi; bo'limlar jadvali GPT (zamonaviy) yoki MBR (eski) bo'ladi.",
      "Klaster — fayl tizimi ajratadigan birlik (odatda 4 KB); kichik fayl ham kamida bitta klaster oladi.",
      "Fayl haqidagi ma'lumot NTFS'da MFT yozuvida, ext4'da inode'da; jild — nom → yozuv raqami ro'yxati.",
      "Tezkor formatlash ma'lumotni o'chirmaydi — yangi bo'sh jadval yozadi; flesh uchun 4 GB+ fayl bo'lsa exFAT/NTFS.",
    ],
    qs: [
      q("Diskdagi fayllarni nom va jild bilan ko'rish imkonini nima beradi?", ["BIOS", "Fayl tizimi (NTFS, ext4, APFS)", "Videokarta", "Router"], 1, "Disk faqat bloklarni biladi; qaysi blok qaysi faylga tegishli ekanini fayl tizimi yozib boradi."),
      q("1 KB lik matn fayli diskda odatda qancha joy egallaydi (klaster 4 KB bo'lsa)?", ["1 KB", "512 bayt", "4 KB", "0 bayt"], 2, "Fayl tizimi joyni klasterlarda ajratadi — eng kichik fayl ham bitta klaster oladi."),
      q("Flesh-diskka 6 GB lik video yozish kerak. Qaysi fayl tizimida formatlash kerak?", ["FAT32", "exFAT yoki NTFS", "MBR", "Farqi yo'q"], 1, "FAT32 bitta fayl hajmini 4 GB bilan cheklaydi."),
      q("Tezkor (quick) formatlashdan keyin eski ma'lumot haqida qaysi gap to'g'ri?", ["Darhol butunlay yo'qoladi", "Fayl jadvali yangilanadi, ma'lumot ustiga yozilmaguncha tiklash mumkin bo'lishi mumkin", "Bulutga ko'chadi", "RAMga o'tadi"], 1, "Tezkor formatlash faqat yangi bo'sh jadval yozadi."),
      q("NTFS da fayl o'lchami, sanasi va klasterlar manzili qayerda saqlanadi?", ["MFT yozuvida", "Fayl nomida", "BIOS da", "Kesh xotirada"], 0, "Har bir fayl uchun MFT yozuvi (ext4 da — inode) bo'ladi."),
    ],
  },
  "/files/paths": {
    points: [
      "Yo'l — ildizdan faylgacha bo'lgan jildlar ketma-ketligi.",
      "Windows'da har disk alohida ildiz (C:\\, D:\\), ajratgich \\; Linux/macOS'da bitta ildiz /, ajratgich /.",
      "Mutlaq yo'l ildizdan boshlanadi; nisbiy yo'l joriy jilddan: . — joriy, .. — yuqori, ~ — uy jildi.",
      "Symlink/yorliq boshqa faylga ishora qiladi; qattiq havola — bitta ma'lumotga ikkinchi nom.",
      "Linux'da File.txt va file.txt — turli fayllar; Windows'da bir xil.",
    ],
    qs: [
      q("Linux'da foydalanuvchi ali ning uy jildi odatda qayerda?", ["C:\\Users\\ali", "/home/ali", "/Users/ali", "/root/ali"], 1, "Linux'da foydalanuvchi jildlari /home ichida; macOS'da esa /Users ichida."),
      q("«../rasm.png» qanday yo'l?", ["Mutlaq yo'l", "Nisbiy yo'l — bir daraja yuqoridagi jilddagi fayl", "Tarmoq yo'li", "Xato yo'l"], 1, ".. — joriy jilddan bir daraja yuqori; ildizdan boshlanmagani uchun nisbiy."),
      q("Linux'da «Hisobot.txt» va «hisobot.txt» bir jildda tura oladimi?", ["Yo'q, bu bir xil fayl", "Ha, Linux katta-kichik harfni farqlaydi", "Faqat root ruxsat bersa", "Faqat flesh-diskda"], 1, "Linux fayl tizimlari registrga sezgir; Windows esa bu nomlarni bir xil hisoblaydi."),
      q("Asl fayl o'chirilsa, unga yo'naltirilgan yorliq (symlink / shortcut) nima bo'ladi?", ["Asl faylni tiklaydi", "Ishlamay qoladi (bo'sh joyga ishora qiladi)", "O'zi asl faylga aylanadi", "Hech narsa o'zgarmaydi"], 1, "Yorliq faqat yo'lni saqlaydi; manzil yo'qolsa, havola «uzilgan» bo'ladi."),
      q("Terminalda joriy jildni Linux/macOS'da qaysi buyruq ko'rsatadi?", ["ls", "pwd", "cd ..", "mkdir"], 1, "pwd (print working directory) joriy yo'lni chiqaradi; Windows'da bu cd."),
    ],
  },
  "/files/explorer": {
    points: [
      "Fayl boshqaruvchisi: Windows — Explorer (Win + E), macOS — Finder, Ubuntu — Files.",
      "Nusxalash asl faylni qoldiradi; kesish (ko'chirish) uni joyidan olib o'tadi.",
      "Ko'p tanlash: Ctrl + bosish — alohida, Shift + bosish — oraliq, Ctrl + A — hammasi.",
      "Sudrab tashlash bir diskda ko'chiradi, boshqa diskka nusxalaydi; F2 — qayta nomlash.",
      "Delete — Savatga; USB yoki tarmoqdan o'chirilgan fayl Savatga tushmaydi.",
    ],
    qs: [
      q("Ro'yxatdagi 1-fayldan 10-faylgacha hammasini tez belgilash uchun nima qilinadi?", ["Har birini Ctrl bilan bosish", "1-faylni bosib, Shift bilan 10-faylni bosish", "F2 bosish", "Alt + Enter"], 1, "Shift oraliqni, Ctrl esa alohida fayllarni tanlaydi."),
      q("Faylni C: dagi jilddan D: diskka sudrab tashlasangiz, odatda nima bo'ladi?", ["Ko'chiriladi", "Nusxalanadi", "O'chiriladi", "Qayta nomlanadi"], 1, "Boshqa diskka sudrash odatda nusxalaydi; bir diskda — ko'chiradi."),
      q("Flesh-diskdan Delete bilan o'chirilgan fayl qayerda bo'ladi?", ["Savatda", "Ish stolida", "Savatga tushmaydi — darhol o'chadi", "Bulutda"], 2, "Savat odatda faqat ichki disk fayllari uchun ishlaydi."),
      q("Faylni qayta nomlash uchun qaysi tugma bosiladi?", ["F2", "F5", "F12", "Delete"], 0, "F2 tanlangan fayl nomini tahrirlashni boshlaydi."),
      q("Jilddagi barcha PDF fayllarni topish uchun qidiruvga nima yoziladi?", ["pdf.*", "*.pdf", "#pdf", "all pdf"], 1, "* — istalgan nom, .pdf — kengaytma."),
    ],
  },
  "/files/formats": {
    points: [
      "Format (kengaytma) ma'lumot fayl ichida qanday saqlanganini bildiradi.",
      "Hujjatlar: .docx, .xlsx, .pptx, .pdf (tarqatish uchun), .txt (oddiy matn), .csv (matnli jadval).",
      "Rasm: JPG — fotosurat (siqilgan), PNG — shaffoflik va aniq grafika; audio: MP3 / WAV; video: MP4.",
      "Arxiv: .zip, .rar, .7z; dastur: .exe, .msi — faqat ishonchli manbadan.",
      "Ikki kengaytmali fayl (rasm.jpg.exe) — xavfli belgi.",
    ],
    qs: [
      q("Shaffof fonli logotip uchun qaysi format mos?", ["JPG", "PNG", "MP3", "TXT"], 1, "PNG shaffoflikni qo'llaydi; JPG esa qo'llamaydi."),
      q("Hujjatni hammada bir xil ko'rinadigan va oson o'zgartirib bo'lmaydigan qilib yuborish uchun qaysi format?", [".docx", ".pdf", ".txt", ".csv"], 1, "PDF qurilmaga bog'liq bo'lmagan holda bir xil ko'rinadi."),
      q("«dars_materiali.pdf.exe» nomli fayl keldi. Bu nimadan dalolat beradi?", ["Oddiy PDF hujjat", "Xavfli belgi — aslida dastur (.exe), PDF qiyofasida", "Arxivlangan PDF", "Rasm"], 1, "Oxirgi kengaytma .exe — bu ishga tushadigan dastur; ochmaslik kerak."),
      q("MP3 va WAV ning farqi nima?", ["MP3 — video, WAV — audio", "MP3 siqilgan (kichik hajm), WAV siqilmagan (katta, sifatli)", "Farqi yo'q", "WAV faqat Mac'da"], 1, "MP3 hajmni kamaytirish uchun ma'lumotning bir qismini tashlab yuboradi."),
      q("Excel jadvalini oddiy matn ko'rinishida, vergul bilan ajratib saqlaydigan format qaysi?", [".xlsx", ".csv", ".pptx", ".png"], 1, "CSV — comma-separated values: istalgan dastur o'qiy oladigan oddiy matnli jadval."),
    ],
  },
  "/files/archive": {
    points: [
      "Arxiv — bir nechta fayl/jildni bitta faylga joylab, ko'pincha hajmini kamaytirish.",
      "ZIP Windows'da o'rnatilgan; RAR — WinRAR; 7z — eng yaxshi siqish (bepul 7-Zip).",
      "Matn yaxshi siqiladi; JPG, MP4, PDF deyarli siqilmaydi — ular allaqachon siqilgan.",
      "Arxivdagi faylni ishlatishdan oldin «Hammasini chiqarish» (Extract) kerak.",
      "Parolli arxiv uchun AES-256; noma'lum arxivni antivirus bilan tekshirish.",
    ],
    qs: [
      q("Qaysi fayllar arxivlanganda eng ko'p kichrayadi?", ["JPG fotosuratlar", "MP4 videolar", "Matn hujjatlari", "Allaqachon zip qilingan fayllar"], 2, "Matnda takrorlanuvchi ma'lumot ko'p; media fayllar esa allaqachon siqilgan."),
      q("Windows'da qo'shimcha dasturisiz ochiladigan arxiv formati qaysi?", ["ZIP", "RAR", "7z", "ISO"], 0, "ZIP Windows'ga o'rnatilgan; RAR va 7z uchun dastur kerak."),
      q("Arxivdagi Word faylini tahrirlash uchun to'g'ri yo'l qaysi?", ["Arxiv ichida ochib tahrirlash va saqlash", "Avval arxivdan chiqarish (Extract), keyin tahrirlash", "Arxiv nomini o'zgartirish", "Arxivni o'chirish"], 1, "Arxiv ichida ochilgan fayl vaqtinchalik joyda bo'ladi, o'zgarishlar yo'qolishi mumkin."),
      q("Maxfiy fayllarni arxivlashda qaysi shifrlashni tanlash tavsiya etiladi?", ["Shifrlashsiz", "AES-256", "Faqat nomini o'zgartirish", "MP3"], 1, "AES-256 — ishonchli zamonaviy shifrlash."),
      q("Ko'p faylni e-mail bilan yuborishdan oldin ularni bitta ZIP qilishning foydasi nima?", ["Fayllar o'chadi", "Bitta fayl sifatida yuborish qulay va hajm odatda kamayadi", "Fayllar rangli bo'ladi", "Internet tezlashadi"], 1, "Arxiv bitta biriktirma bo'ladi va matnli fayllar hajmi kamayadi."),
    ],
  },
  "/files/deletion": {
    points: [
      "O'chirilgan fayl darhol yo'qolmaydi: fayl tizimi yozuvni «o'chirilgan», klasterlarni «bo'sh» deb belgilaydi.",
      "Ma'lumot ustiga yangi fayl yozilganda (overwrite) u haqiqatan yo'qoladi.",
      "Delete — Savatga; Savat bo'shatilsa yoki Shift + Delete — yozuv o'chadi, ma'lumot hali joyida bo'lishi mumkin.",
      "SSD'da TRIM o'chirilgan bloklarni tozalaydi — tiklash ehtimoli keskin kamayadi.",
      "Fayl o'chganini payqasangiz — diskka yozishni to'xtating; tiklash dasturini boshqa diskdan ishlating.",
    ],
    qs: [
      q("Savat bo'shatilgandan keyin HDD dagi fayl ma'lumoti haqida qaysi gap to'g'ri?", ["Darhol nollar bilan yoziladi", "Joy «bo'sh» deb belgilanadi, ma'lumot ustiga yozilmaguncha joyida qoladi", "Bulutga ko'chadi", "RAMga o'tadi"], 1, "Fayl tizimi faqat yozuvni belgilaydi; shuning uchun tiklash ba'zan mumkin."),
      q("Nega SSD dan o'chirilgan faylni tiklash ko'pincha imkonsiz?", ["SSD da Savat yo'q", "TRIM buyrug'i bo'shagan bloklarni tez tozalab yuboradi", "SSD fayllarni shifrlamaydi", "SSD da fayl tizimi yo'q"], 1, "TRIM orqali kontroller bloklarni oldindan tozalaydi."),
      q("Muhim fayl o'chib ketganini payqadingiz. Birinchi qadam nima?", ["Tiklash dasturini shu diskka o'rnatish", "Shu diskka yozishni to'xtatish", "Diskni formatlash", "Ko'proq fayl yuklab olish"], 1, "Har qanday yozish o'chirilgan ma'lumot ustiga tushib, uni abadiy yo'q qilishi mumkin."),
      q("Ma'lumot qachon haqiqatan tiklab bo'lmas darajada yo'qoladi?", ["Delete bosilganda", "Savatga tushganda", "Klasterlarga yangi ma'lumot yozilganda (overwrite)", "Kompyuter o'chganda"], 2, "Ustidan yozilgan qism endi qaytmaydi."),
      q("Fayllarni sotiladigan kompyuterdan qaytarib bo'lmaydigan qilib o'chirishning ishonchli yo'li qaysi?", ["Delete bosish", "Savatni bo'shatish", "Diskni shifrlab, kalitni yo'q qilish yoki maxsus xavfsiz o'chirish vositasi", "Fayl nomini o'zgartirish"], 2, "Oddiy o'chirishdan keyin tiklash mumkin; shifrlash yoki ustiga yozish buni oldini oladi."),
    ],
  },
  "/files/recovery": {
    points: [
      "Tiklash zinapoyasi: Savat → zaxira/oldingi versiyalar/bulut → tiklash dasturi → mutaxassis.",
      "Asosiy qoida: tiklanayotgan disk (manba) va natija saqlanadigan disk BOSHQA-BOSHQA bo'lsin.",
      "Vositalar: Recuva, Windows File Recovery (winfr), PhotoRec, TestDisk; macOS — Time Machine; Linux — Timeshift.",
      "Sinxronlash o'chirishni ham ko'chiradi; zaxira esa eski holatni saqlaydi; bulut savati odatda 30 kun.",
      "Jismoniy nosoz diskni qayta-qayta yoqmang — faqat laboratoriya; tiklashdan oldin disk tasvirini olish xavfsiz.",
    ],
    qs: [
      q("O'chirilgan faylni tiklashni nimadan boshlash kerak?", ["Mutaxassisdan", "Savat va zaxira nusxalardan", "Diskni almashtirishdan", "Windowsni qayta o'rnatishdan"], 1, "Eng oddiy va ishonchli usullardan boshlanadi."),
      q("Tiklash dasturi topgan fayllarni qayerga saqlash kerak?", ["Xuddi o'sha diskka", "Boshqa diskka yoki USB ga", "Savatga", "Ish stoliga (o'sha diskda)"], 1, "O'sha diskka yozish hali tiklanmagan ma'lumot ustiga tushishi mumkin."),
      q("OneDrive bilan sinxronlangan jilddan fayl o'chirildi. Nima bo'ladi?", ["Bulutda saqlanib qoladi, o'zgarmaydi", "O'chirish bulutga ham ko'chadi, lekin bulut Savatida vaqtincha (odatda 30 kun) turadi", "Fayl ikki baravar ko'payadi", "Kompyuter o'chadi"], 1, "Sinxronlash zaxira emas — o'chirish ham sinxronlanadi; bulut Savati vaqtinchalik himoya."),
      q("Disk taqillayapti va gohida ko'rinmayapti. To'g'ri harakat qaysi?", ["Tiklash dasturini qayta-qayta ishlatish", "Diskni qayta-qayta yoqmay, mutaxassis laboratoriyasiga murojaat qilish", "Diskni formatlash", "Diskni silkitish"], 1, "Jismoniy nosozlikda har urinish zararni oshiradi."),
      q("PhotoRec kabi «imzo bo'yicha tiklash» (file carving) dasturlari tiklagan fayllarda ko'pincha nima yo'qoladi?", ["Fayl mazmuni", "Fayl nomi va jild tuzilishi", "Fayl kengaytmasi har doim", "Hech narsa"], 1, "Ular fayl boshidagi baytlar bo'yicha topadi; jild yozuvi o'chgan bo'lgani uchun nomlar f1234.jpg kabi bo'ladi."),
    ],
  },
  "/files/organize": {
    points: [
      "Asosiy bo'limlar (Ish, O'qish, Shaxsiy, Arxiv) va ichida yillar/loyihalar bo'yicha jildlar.",
      "Nomlash: sana (YYYY-MM-DD) + mazmun + versiya, bo'shliq o'rniga _ yoki -.",
      "Jild chuqurligi 3–4 darajadan oshmasin; «yangi jild (2)» kabi nomlardan qoching.",
      "Versiyalash (v1, v2, final) eski nusxalarni yo'qotmaslik uchun.",
      "USB ni «Xavfsiz olib tashlash» bilan uzish, Yuklamalar jildini muntazam tozalash, 3-2-1 zaxira.",
    ],
    qs: [
      q("Qaysi fayl nomi tartib qoidalariga eng mos?", ["yangi hujjat (3).docx", "2025-03-15_Referat_Informatika_v2.docx", "aaa.docx", "referat oxirgi ANIQ oxirgi.docx"], 1, "Sana + mazmun + versiya — saralanadi va tushunarli."),
      q("Nega sanani YYYY-MM-DD ko'rinishida yozish qulay?", ["Chiroyli ko'rinadi", "Fayllar nom bo'yicha saralanganda xronologik tartibda turadi", "Windows talab qiladi", "Hajmni kamaytiradi"], 1, "Yil → oy → kun tartibi alifbo saralashda vaqt tartibiga to'g'ri keladi."),
      q("Jildlar tuzilmasi uchun qaysi tavsiya to'g'ri?", ["Hamma fayl ish stolida bo'lsin", "3–4 darajadan chuqur ketmaslik va jild nomlari mazmunni aytsin", "Har faylga alohida jild", "10 darajali ichma-ich jildlar"], 1, "Juda chuqur tuzilmada fayl topish qiyinlashadi."),
      q("Fleshkani to'g'ri uzish tartibi qaysi?", ["Darhol sug'urib olish", "«Xavfsiz olib tashlash» (Eject) dan keyin uzish", "Kompyuterni qayta yoqish", "Faylni o'chirib keyin uzish"], 1, "Yozish tugamagan bo'lsa ma'lumot buzilishi mumkin."),
      q("Fayllar ustida ishlaganda eski variantlarni yo'qotmaslik uchun nima qilinadi?", ["Har safar bitta faylni ustiga saqlash", "Versiyalash: v1, v2… nomlari bilan saqlash", "Fayllarni o'chirish", "Kengaytmani o'zgartirish"], 1, "Versiyalar xato bo'lsa oldingi holatga qaytish imkonini beradi."),
    ],
  },
  "/networks/types": {
    points: [
      "Tarmoq — ma'lumot va resurslarni bo'lishish uchun ulangan qurilmalar to'plami.",
      "Qamrov bo'yicha: PAN (shaxsiy, Bluetooth), LAN (uy/ofis), MAN (shahar), WAN (davlatlar; Internet — eng katta WAN).",
      "Mijoz-server modelida server resurs beradi, mijoz foydalanadi; P2P da har kompyuter ham mijoz, ham server.",
      "Kichik tarmoqlar router orqali kattaroq tarmoqlarga ulanadi.",
      "Internet — tarmoqlar tarmog'i (inter-net).",
    ],
    qs: [
      q("Maktabning bitta binosidagi kompyuterlar tarmog'i qaysi turga kiradi?", ["PAN", "LAN", "MAN", "WAN"], 1, "LAN — bino yoki ofis doirasidagi mahalliy tarmoq."),
      q("Telefon va Bluetooth quloqchin o'rtasidagi tarmoq qaysi tur?", ["PAN", "LAN", "MAN", "WAN"], 0, "PAN — bir necha metrlik shaxsiy tarmoq."),
      q("Eng katta WAN qaysi?", ["Uy Wi-Fi", "Internet", "Ofis LAN", "Bluetooth"], 1, "Internet — dunyo bo'ylab tarmoqlarni bog'laydigan WAN."),
      q("Mijoz-server modelida server nima qiladi?", ["Faqat so'rov yuboradi", "Resurs va xizmatlarni taqdim etadi", "Tarmoqni o'chiradi", "Faqat chop etadi"], 1, "Mijozlar (brauzer, ilova) serverdan xizmat so'raydi."),
      q("Bir shahar ichidagi universitet binolarini bog'laydigan tarmoq qaysi?", ["PAN", "LAN", "MAN", "Bluetooth"], 2, "MAN (Metropolitan Area Network) — shahar miqyosidagi tarmoq."),
    ],
  },
  "/networks/devices": {
    points: [
      "Modem provayder signalini (optika, ADSL) tarmoq signaliga aylantiradi.",
      "Router tarmoqlar orasida yo'l tanlaydi, NAT va DHCP bajaradi; svitch LAN ichida ma'lumotni kerakli portga yuboradi.",
      "Kirish nuqtasi (Access Point) simli tarmoqqa Wi-Fi qo'shadi; tarmoq kartasi (NIC) MAC manzilga ega.",
      "UTP kabel (Cat5e/6) RJ45 ulagich bilan 100 m gacha; optik kabel kilometrlab masofa.",
      "Firewall trafikni qoidalar bo'yicha filtrlaydi; uydagi «wifi qurilma» ko'pincha modem + router + svitch + AP birga.",
    ],
    qs: [
      q("Ofisdagi 20 ta kompyuterni kabel bilan bitta LAN ga ulash uchun qaysi qurilma kerak?", ["Modem", "Svitch (switch)", "Monitor", "Printer"], 1, "Svitch ko'p portli bo'lib, LAN ichida qurilmalarni bog'laydi."),
      q("Uy tarmog'ini internet bilan bog'lab, qurilmalarga IP beradigan qurilma qaysi?", ["Router", "Svitch", "Kabel testeri", "Patch-panel"], 0, "Router NAT va DHCP orqali uy tarmog'ini internetga chiqaradi."),
      q("Bitta UTP (Cat5e/6) kabel segmentining tavsiya etilgan maksimal uzunligi qancha?", ["10 m", "100 m", "1 km", "10 km"], 1, "100 m dan uzun bo'lsa signal susayadi; uzoqqa optika ishlatiladi."),
      q("Simli tarmoqqa Wi-Fi qo'shish uchun qaysi qurilma ishlatiladi?", ["Kirish nuqtasi (Access Point)", "Modem", "Svitch", "UPS"], 0, "Access Point simli tarmoqni simsiz qiladi."),
      q("Kiruvchi va chiquvchi trafikni qoidalar bo'yicha filtrlovchi himoya qanday ataladi?", ["DHCP", "Brandmauer (firewall)", "DNS", "NIC"], 1, "Firewall ruxsat etilmagan ulanishlarni to'sadi."),
    ],
  },
  "/networks/osi": {
    points: [
      "Tarmoq modeli jarayonni qatlamlarga bo'ladi; amaliyotda TCP/IP (4 qatlam), o'qitishda OSI (7 qatlam).",
      "TCP/IP: Ilova (HTTP, DNS) → Transport (TCP/UDP, port) → Internet (IP, marshrut) → Kanal (Ethernet, Wi-Fi, MAC).",
      "TCP ishonchli va tartibli, yo'qolgan paketni qayta yuboradi; UDP tez, kafolatsiz (video, o'yin).",
      "Inkapsulyatsiya — har qatlam o'z sarlavhasini qo'shadi; qabul qiluvchida jarayon teskari.",
      "OSI: Fizik, Kanal, Tarmoq, Transport, Seans, Taqdimot, Ilova.",
    ],
    qs: [
      q("TCP/IP modelida port raqami qaysi qatlamda qo'shiladi?", ["Ilova", "Transport", "Internet", "Kanal"], 1, "Transport qatlami (TCP/UDP) ma'lumotni to'g'ri dasturga yetkazish uchun port qo'shadi."),
      q("Video qo'ng'iroqlarda tezlik muhim, bir-ikki paket yo'qolishi muhim emas. Qaysi protokol mos?", ["TCP", "UDP", "SMTP", "FTP"], 1, "UDP tasdiq kutmaydi, shuning uchun tezroq."),
      q("OSI modelida nechta qatlam bor?", ["4", "5", "7", "9"], 2, "Fizik, Kanal, Tarmoq, Transport, Seans, Taqdimot, Ilova."),
      q("IP manzil va marshrutlash qaysi qatlam vazifasi?", ["Internet (Network) qatlami", "Ilova qatlami", "Taqdimot qatlami", "Seans qatlami"], 0, "Internet qatlami paketga IP qo'shib, yo'l tanlaydi."),
      q("«Inkapsulyatsiya» nima?", ["Ma'lumotni o'chirish", "Har qatlam ma'lumotga o'z sarlavhasini qo'shishi", "Parol qo'yish", "Kabelni qisish"], 1, "Yuborishda yuqoridan pastga sarlavhalar qo'shiladi, qabulda olib tashlanadi."),
    ],
  },
  "/networks/ip": {
    points: [
      "IP manzil qurilmani tarmoqda aniqlaydi; IPv4 — 4 ta 0–255 son (32 bit), IPv6 — 128 bit.",
      "Ichki diapazonlar: 192.168.x.x, 10.x.x.x, 172.16–31.x.x; tashqi (public) IP ni provayder beradi.",
      "Maska (255.255.255.0) tarmoq va qurilma qismlarini ajratadi; shlyuz — chiqish eshigi (odatda router).",
      "MAC — tarmoq kartasining fizik manzili; DHCP manzillarni avtomatik beradi.",
      "Router NAT orqali ichki manzillarni bitta tashqi manzilga almashtiradi; 127.0.0.1 — o'z kompyuteri (loopback).",
    ],
    qs: [
      q("Qaysi manzil IPv4 da mavjud bo'la olmaydi?", ["192.168.1.25", "10.0.0.5", "192.168.1.300", "172.16.4.1"], 2, "Har bir oktet 0–255 oralig'ida; 300 — noto'g'ri."),
      q("192.168.1.25 qanday manzil?", ["Tashqi (public) IP", "Ichki (private) IP — faqat mahalliy tarmoqda", "Loopback", "MAC manzil"], 1, "192.168.x.x internetda yo'naltirilmaydigan xususiy diapazon."),
      q("Qurilmalarga IP manzilni avtomatik beradigan xizmat qaysi?", ["DNS", "DHCP", "NAT", "HTTP"], 1, "DHCP (odatda router) ulangan qurilmaga bo'sh manzil ajratadi."),
      q("Uydagi 10 ta qurilma internetga bitta tashqi IP orqali qanday chiqadi?", ["DNS orqali", "NAT orqali", "MAC orqali", "Bluetooth orqali"], 1, "Router NAT bilan ichki manzillarni bitta tashqi manzilga almashtiradi."),
      q("127.0.0.1 manzili nimani bildiradi?", ["Routerni", "Provayderni", "Kompyuterning o'zini (loopback)", "Google serverini"], 2, "Loopback — qurilma o'ziga murojaat qilishi uchun."),
    ],
  },
  "/networks/tools": {
    points: [
      "ipconfig (Linux: ip a) — IP, maska, shlyuz va DNS ni ko'rsatadi.",
      "ping — maqsadga paket yuborib, javob vaqti va yo'qotishni o'lchaydi.",
      "tracert/traceroute — paket yo'lidagi routerlarni ko'rsatadi; nslookup — domenning IP sini DNS dan so'raydi.",
      "ping 8.8.8.8 ishlaydi, ping google.com ishlamasa — muammo DNS da.",
      "ipconfig /release va /renew — DHCP dan yangi IP olish; netstat — faol ulanishlar.",
    ],
    qs: [
      q("ping 8.8.8.8 javob beryapti, lekin ping google.com «host topilmadi» deyapti. Muammo qayerda?", ["Kabelda", "DNS da", "Monitorda", "Protsessorda"], 1, "IP ga yetib boryapsiz, lekin nomni IP ga aylantirib bo'lmayapti — bu DNS vazifasi."),
      q("Paket maqsadga qaysi routerlar orqali borishini ko'rsatadigan buyruq qaysi?", ["ping", "tracert / traceroute", "ipconfig", "nslookup"], 1, "tracert yo'ldagi har bir tugunni va kechikishni ko'rsatadi."),
      q("Windows'da o'z IP manzilingiz va shlyuzni qaysi buyruq ko'rsatadi?", ["ipconfig", "ping", "netstat", "cd"], 0, "ipconfig /all — to'liq ma'lumot (IP, maska, shlyuz, DNS, MAC)."),
      q("Domen qaysi IP ga mos kelishini DNS dan so'raydigan buyruq qaysi?", ["tracert", "nslookup", "ipconfig /renew", "netstat"], 1, "nslookup google.com — DNS javobini ko'rsatadi."),
      q("ping natijasida qaysi ko'rsatkich yaxshi ulanishni bildiradi?", ["Paket yo'qotilishi 50%", "Paket yo'qotilishi 0% va kechikish past (masalan, < 50 ms)", "Kechikish 2000 ms", "«Request timed out»"], 1, "Yo'qotish bo'lmasligi va past kechikish barqaror ulanish belgisi."),
    ],
  },
  "/networks/cables": {
    points: [
      "Eng keng tarqalgan kabel — juftlangan o'ramali UTP (Cat5e/Cat6), ulagichi RJ-45 (8 kontakt).",
      "T568B tartibi: oq-to'q sariq, to'q sariq, oq-yashil, ko'k, oq-ko'k, yashil, oq-jigarrang, jigarrang.",
      "Ikkala uchi bir xil tartibda qisilsa — oddiy (to'g'ri) kabel; krimper bilan qisiladi, tester bilan tekshiriladi.",
      "Cat5e — 1 Gbit/s; Cat6 — 1 Gbit/s, 55 m gacha 10 Gbit/s; optika — kilometrlab va juda tez.",
      "Simlar o'ralgani tashqi elektr shovqinlarini kamaytiradi; kabel Wi-Fi ga nisbatan barqarorroq.",
    ],
    qs: [
      q("Tarmoq kabelining 8 kontaktli ulagichi qanday ataladi?", ["USB-C", "RJ-45", "HDMI", "SATA"], 1, "RJ-45 Ethernet kabellari uchun standart ulagich."),
      q("Ulagichni kabelga qisish uchun qaysi asbob ishlatiladi?", ["Krimper", "Multimetr", "Lehim", "Tester"], 0, "Krimper RJ-45 kontaktlarini simlarga bosib qisadi; tester esa tekshiradi."),
      q("Nega UTP kabeldagi simlar juft-juft o'ralgan?", ["Chiroyli bo'lishi uchun", "Tashqi elektr shovqinlarini kamaytirish uchun", "Kabelni qisqartirish uchun", "Rang farqlash uchun"], 1, "O'ramlar elektromagnit shovqinni o'zaro so'ndiradi."),
      q("Ikki bino orasida 2 km masofaga tez ulanish kerak. Qaysi kabel mos?", ["Cat5e UTP", "Optik tola", "USB kabel", "Telefon kabeli"], 1, "Mis kabel 100 m bilan cheklangan; optika kilometrlab ishlaydi."),
      q("T568B standarti bo'yicha 1-sim qaysi rangda?", ["Ko'k", "Oq-to'q sariq", "Jigarrang", "Yashil"], 1, "T568B: oq-to'q sariq, to'q sariq, oq-yashil, ko'k, oq-ko'k, yashil, oq-jigarrang, jigarrang."),
    ],
  },
  "/networks/router-setup": {
    points: [
      "Provayder kabeli WAN portiga, kompyuter LAN portiga ulanadi; sozlash 192.168.0.1 yoki 192.168.1.1 orqali.",
      "Birinchi navbatda standart admin parol (admin/admin) almashtiriladi.",
      "Internet turi provayder ko'rsatmasiga ko'ra (DHCP, PPPoE); SSID va 12+ belgili parol, shifrlash WPA2/WPA3.",
      "WPS o'chiriladi, proshivka (firmware) yangilanadi; mehmonlar uchun alohida tarmoq.",
      "Reset tugmasi barcha sozlamalarni zavod holatiga qaytaradi.",
    ],
    qs: [
      q("Provayderdan kelgan internet kabeli routerning qaysi portiga ulanadi?", ["LAN", "WAN", "USB", "Quvvat"], 1, "WAN — tashqi tarmoq (internet) porti; LAN — uydagi qurilmalar uchun."),
      q("Yangi routerni sozlashda birinchi xavfsizlik qadami qaysi?", ["SSID ni o'zgartirmaslik", "Standart admin parolni (admin/admin) almashtirish", "WPS ni yoqish", "Shifrlashni o'chirish"], 1, "Standart parollar internetda ochiq ro'yxatlarda bor."),
      q("Qaysi Wi-Fi shifrlash eskirgan va xavfli?", ["WPA3", "WPA2", "WEP", "WPA2-PSK"], 2, "WEP bir necha daqiqada buziladi."),
      q("WPS funksiyasini nega o'chirish tavsiya etiladi?", ["U internetni sekinlashtiradi", "U zaif va parolni chetlab ulanish imkonini berishi mumkin", "U elektr ko'p sarflaydi", "U Wi-Fi nomini yashiradi"], 1, "WPS PIN usulini brute force bilan buzish mumkin."),
      q("Mehmonlar uchun alohida Wi-Fi (guest network) nima beradi?", ["Tezroq internet", "Mehmon qurilmalarini asosiy qurilmalardan ajratadi", "Shifrlashni o'chiradi", "Router parolini almashtiradi"], 1, "Mehmon tarmog'idan uy kompyuterlari va fayllarga kirib bo'lmaydi."),
    ],
  },
  "/networks/subnet": {
    points: [
      "IP manzil tarmoq qismi va qurilma (xost) qismidan iborat; ularni maska ajratadi.",
      "/24 = 255.255.255.0 → 254 qurilma; /25 → 126; /16 → 65 534.",
      "Tarmoq manzili (…0) va broadcast (…255) qurilmaga berilmaydi; shlyuz odatda …1.",
      "Bir tarmoqdagi qurilmalar to'g'ridan-to'g'ri, boshqa tarmoqqa — router orqali.",
      "Xususiy diapazonlar: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16; printer/serverga statik IP DHCP diapazonidan tashqarida.",
    ],
    qs: [
      q("/24 maskali tarmoqda nechta qurilmaga manzil berish mumkin?", ["256", "254", "255", "24"], 1, "8 bit = 256 manzil, tarmoq (…0) va broadcast (…255) ayiriladi → 254."),
      q("/24 ning o'nli ko'rinishi qaysi?", ["255.255.0.0", "255.255.255.0", "255.0.0.0", "255.255.255.255"], 1, "24 ta 1 bit: 255.255.255.0."),
      q("192.168.1.0/24 tarmog'ida 192.168.1.255 manzili nima?", ["Router manzili", "Broadcast — hammaga yuboriladigan manzil", "Printer manzili", "Tashqi IP"], 1, "Oxirgi manzil broadcast; qurilmaga berilmaydi."),
      q("192.168.1.10 va 192.168.2.10 (ikkalasi /24) to'g'ridan-to'g'ri gaplasha oladimi?", ["Ha, har doim", "Yo'q — ular turli tarmoqda, router orqali gaplashadi", "Faqat Wi-Fi da", "Faqat IPv6 da"], 1, "/24 da uchinchi son ham tarmoq qismi; 1 va 2 — turli tarmoqlar."),
      q("DHCP .100–.200 manzillarni beradi. Printerga qaysi statik IP to'g'riroq?", ["192.168.1.150", "192.168.1.10", "192.168.1.255", "192.168.1.0"], 1, "Statik manzil DHCP diapazonidan tashqarida bo'lsa, to'qnashuv bo'lmaydi."),
    ],
  },
  "/networks/ports": {
    points: [
      "Port (0–65535) ma'lumotni to'g'ri dasturga yetkazadi: IP — uy manzili, port — xonadon raqami.",
      "Standart portlar: HTTP 80, HTTPS 443, DNS 53, SSH 22, RDP 3389, FTP 21, SMTP 25/587.",
      "TCP ishonchli (veb, pochta), UDP tez (video, o'yin, DNS).",
      "Firewall kerakli portlarni ochib, qolganlarini yopadi; port forwarding tashqaridan ichki qurilmaga yo'naltiradi.",
      "Keraksiz port forwarding qoidalari o'chiriladi — har ochiq port hujum uchun eshik.",
    ],
    qs: [
      q("HTTPS saytlar odatda qaysi portda ishlaydi?", ["80", "443", "22", "53"], 1, "HTTPS — 443, oddiy HTTP — 80."),
      q("Serverga masofadan xavfsiz buyruq satri orqali ulanish (SSH) qaysi portda?", ["21", "22", "25", "3389"], 1, "SSH — 22; 3389 — Windows masofaviy ish stoli (RDP)."),
      q("DNS so'rovlari standart bo'yicha qaysi portga yuboriladi?", ["53", "443", "80", "110"], 0, "DNS 53-portda ishlaydi (asosan UDP)."),
      q("Uydagi kamerani tashqaridan ko'rish uchun routerda nima sozlanadi?", ["DHCP", "Port forwarding", "WPS", "Broadcast"], 1, "Port forwarding tashqi portni ichki qurilmaga yo'naltiradi."),
      q("Nega keraksiz ochiq portlarni yopish kerak?", ["Ular tokni ko'p sarflaydi", "Har bir ochiq port tashqi hujum uchun eshik bo'lishi mumkin", "Ular Wi-Fi ni o'chiradi", "Ular ping'ni oshiradi"], 1, "Kam ochiq port — hujum yuzasi kichik."),
    ],
  },
  "/networks/troubleshoot": {
    points: [
      "Muammo pastdan yuqoriga tekshiriladi: kabel/Wi-Fi → IP → shlyuz → internet (8.8.8.8) → DNS → sayt.",
      "ipconfig da 169.254.x.x (APIPA) — DHCP dan IP olinmagan.",
      "ping 192.168.1.1 — routerga yetish; ping 8.8.8.8 — internet; nslookup — DNS; tracert — uzilish joyi.",
      "Oxirgi chora: router va kompyuterni qayta yoqish, ipconfig /release va /renew, ipconfig /flushdns.",
      "Natijalarni yozib borish provayder bilan muammoni tezroq hal qiladi.",
    ],
    qs: [
      q("ipconfig 169.254.12.7 manzilini ko'rsatdi. Bu nimani bildiradi?", ["Internet juda tez", "DHCP dan IP olinmagan (APIPA)", "Bu Google manzili", "Router manzili"], 1, "169.254.x.x — kompyuter DHCP javobini olmagani uchun o'zi bergan manzil."),
      q("Tarmoq muammosini qaysi tartibda tekshirish to'g'ri?", ["Sayt → DNS → kabel", "Kabel/Wi-Fi → IP → shlyuz → internet → DNS", "Faqat routerni almashtirish", "Faqat brauzerni o'chirish"], 1, "Pastki qatlamlardan boshlansa, sabab tezroq topiladi."),
      q("ping 192.168.1.1 (router) ishlaydi, ping 8.8.8.8 ishlamaydi. Muammo qayerda ehtimoli ko'proq?", ["Kompyuter kabelida", "Router va provayder orasida (internet ulanishida)", "DNS da", "Brauzerda"], 1, "Routergacha yo'l bor, undan keyin — tashqi ulanishda uzilish."),
      q("Eski DNS yozuvlarini tozalash uchun qaysi buyruq ishlatiladi?", ["ipconfig /flushdns", "ping /clear", "tracert /dns", "netstat -r"], 0, "Kesh tozalanib, nomlar qaytadan so'raladi."),
      q("Tarmoq muammolarining katta qismi qayerda bo'ladi?", ["Eng past qatlamda: bo'sh kabel, noto'g'ri Wi-Fi", "Faqat provayder serverida", "Faqat saytda", "Monitorda"], 0, "Shuning uchun tekshiruv fizik ulanishdan boshlanadi."),
    ],
  },
  "/networks/sharing": {
    points: [
      "Tarmoq orqali jild va printerni ulashish — LAN ning asosiy foydalaridan biri.",
      "Windows'da tarmoq profili «Private» bo'lishi kerak; Public tarmoqda ulashish o'chiriladi.",
      "Jild: Properties → Sharing → foydalanuvchi va ruxsat (Read yoki Read/Write); ochish: \\\\NOM yoki \\\\IP.",
      "Windows fayl ulashish protokoli — SMB (port 445).",
      "Tarmoq printeriga statik IP; ruxsatni eng kerakli darajada bering (Full control emas).",
    ],
    qs: [
      q("Windows'da boshqa kompyuterdagi umumiy jildni ochish uchun Explorer manzil satriga nima yoziladi?", ["http://jild", "\\\\KOMPYUTER-NOMI yoki \\\\192.168.1.10", "C:\\jild", "ftp://jild"], 1, "\\\\ bilan boshlangan UNC yo'li tarmoqdagi kompyuterga murojaat qiladi."),
      q("Fayl ulashish ishlashi uchun Windows tarmoq profili qanday bo'lishi kerak?", ["Public", "Private (Shaxsiy)", "Mehmon", "O'chirilgan"], 1, "Public profilda xavfsizlik uchun ulashish yopiladi."),
      q("Windows fayl ulashishda qaysi protokol ishlatiladi?", ["SMB", "SMTP", "DNS", "DHCP"], 0, "SMB (Server Message Block), port 445."),
      q("Ofisda printer IP manzili tez-tez o'zgarib, chop etish to'xtab qolyapti. Yechim nima?", ["Printerga statik IP berish", "Printerni o'chirish", "DNS ni o'chirish", "Wi-Fi parolini almashtirish"], 0, "Statik IP bo'lsa, kompyuterlar printerni doim shu manzilda topadi."),
      q("Umumiy jildga ruxsat berishda qaysi tamoyil to'g'ri?", ["Hammaga Full control berish", "Faqat kerakli eng kam ruxsatni berish", "Ruxsatsiz ulashish", "Parolni hammaga yuborish"], 1, "Ortiqcha ruxsat tasodifiy o'chirish va xavf ehtimolini oshiradi."),
    ],
  },
};
