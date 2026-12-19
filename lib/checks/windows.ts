// Windows bilan ishlash: dars oxiridagi testlar
import { q, type CheckDef } from "./types";

export const WINDOWS_CHECKS: Record<string, CheckDef> = {
  "/windows/start": {
    points: [
      "Operatsion tizim — qurilmalar bilan dasturlar o'rtasidagi vositachi; kompyuter yoqilganda birinchi bo'lib u ishga tushadi.",
      "Kompyuterni quvvatdan uzib emas, Boshlash › Quvvat › O'chirish orqali o'chirish kerak.",
      "Uyqu rejimida ish tezkor xotirada qoladi; gibernatsiyada esa diskka yoziladi va kompyuter butunlay o'chadi.",
      "Qayta ishga tushirish ko'p muammolarni hal qiladi — birinchi harakat shu bo'lishi kerak.",
      "Win + L ekranni qulflaydi: dasturlar ishlashda davom etadi, lekin begona odam kira olmaydi.",
    ],
    qs: [
      q("Kompyuterni to'g'ri o'chirish usuli qaysi?", ["Quvvat shnurini rozetkadan sug'urish", "Boshlash › Quvvat › O'chirish", "Monitorni o'chirish", "Quvvat tugmasini 10 soniya ushlab turish"], 1, "Tizim orqali o'chirilganda ochiq fayllar diskka yozib ulguradi va ma'lumot yo'qolmaydi."),
      q("Uyqu rejimi bilan gibernatsiya orasidagi asosiy farq nima?", ["Uyquda ish tezkor xotirada, gibernatsiyada diskda saqlanadi", "Uyquda fayllar o'chadi", "Gibernatsiya faqat noutbukda bor", "Ular bir xil narsa"], 0, "Uyquda kompyuter kam quvvat sarflab turadi; gibernatsiyada ish diskka yozilgani uchun quvvat umuman kerak emas."),
      q("Kompyuter g'alati ishlayapti. Eng birinchi nima qilish kerak?", ["Windows ni qayta o'rnatish", "Qattiq diskni almashtirish", "Qayta ishga tushirish", "Antivirusni o'chirish"], 2, "Qayta ishga tushirish xotirani tozalaydi va ko'p vaqtinchalik nosozliklarni yo'qotadi."),
      q("Win + L tugmalari nima qiladi?", ["Kompyuterni o'chiradi", "Ekranni qulflaydi, dasturlar ishlashda qoladi", "Barcha dasturlarni yopadi", "Tizimdan chiqaradi va ishni saqlamaydi"], 1, "Qulflashda sessiya saqlanadi: parol kiritsangiz hamma narsa joyida turadi."),
      q("Quvvat tugmasini 5–10 soniya ushlab turish qachon ishlatiladi?", ["Har kuni o'chirish uchun", "Dastur sekin ishlaganda", "Faqat tizim butunlay qotib qolganda", "Uyqu rejimiga o'tkazish uchun"], 2, "Bu majburiy o'chirish: saqlanmagan ish yo'qoladi, shuning uchun faqat oxirgi chora sifatida ishlatiladi."),
    ],
  },
  "/windows/desktop": {
    points: [
      "Ish stoli — asosiy ekran; uning pastidagi tasma vazifalar paneli deb ataladi.",
      "Boshlash menyusi Win tugmasi bilan ochiladi; nomini yozish orqali dastur, fayl va sozlama topiladi.",
      "Yorliq — faylning o'zi emas, unga ishora: yorliqni o'chirish faylni o'chirmaydi.",
      "Win + D ish stolini ko'rsatadi, Win + Tab barcha ochiq oynalar va virtual ish stollarini ochadi.",
      "Tez-tez ishlatiladigan dasturni vazifalar paneliga mahkamlab qo'yish mumkin.",
    ],
    qs: [
      q("Ish stolidagi yorliqni (shortcut) o'chirsangiz, asl fayl nima bo'ladi?", ["U ham o'chadi", "Savatga tushadi", "Joyida qoladi — yorliq faqat ishora edi", "Nomi o'zgaradi"], 2, "Yorliq faqat faylning manzilini saqlaydi, shuning uchun uni o'chirish faylga ta'sir qilmaydi."),
      q("Dasturni eng tez topish usuli qaysi?", ["Ish stolidagi ikonachalarni ko'zdan kechirish", "Win bosib dastur nomini yozish", "Barcha jildlarni ochib chiqish", "Boshqaruv panelini ochish"], 1, "Boshlash menyusidagi qidiruv dastur, fayl va sozlamalarni bir joyda topadi."),
      q("Win + D tugmalari nima qiladi?", ["Barcha dasturlarni yopadi", "Ish stolini ko'rsatadi, qayta bosilsa oynalarni qaytaradi", "Yangi jild yaratadi", "Dispetcherni ochadi"], 1, "Bu oynalarni vaqtincha yig'ib turish uchun qulay: hech narsa yopilmaydi."),
      q("Virtual ish stoli nima uchun kerak?", ["Ekran o'lchamini kattalashtirish uchun", "Ishlarni alohida ish stollariga ajratib qo'yish uchun", "Ikkinchi monitor o'rniga", "Fayllarni zaxiralash uchun"], 1, "Masalan, bitta ish stolida ish hujjatlari, boshqasida o'quv materiallari turadi."),
      q("Vazifalar paneli qayerda joylashgan?", ["Ekranning yuqorisida", "Ekranning pastida", "Boshlash menyusi ichida", "Faqat sozlamalarda"], 1, "Vazifalar paneli odatda ekran pastida: Boshlash tugmasi, ochiq dasturlar, soat va bildirishnomalar shu yerda."),
    ],
  },
  "/windows/window": {
    points: [
      "Har bir dastur alohida oynada ochiladi; sarlavha tasmasida kichraytirish, kattalashtirish va yopish tugmalari bor.",
      "Kichraytirish dasturni yopmaydi — u vazifalar paneliga yig'iladi va ishlashda davom etadi.",
      "Win + chap/o'ng strelka oynani ekran yarmiga joylashtiradi (Snap).",
      "Alt + Tab ochiq oynalar orasida o'tkazadi, Alt + F4 joriy oynani yopadi.",
      "Win + Z kattalashtirish tugmasi ostidagi tayyor joylashuvlarni ochadi.",
    ],
    qs: [
      q("Oynadagi «–» (kichraytirish) tugmasi nima qiladi?", ["Dasturni yopadi", "Dasturni vazifalar paneliga yig'adi, u ishlashda qoladi", "Faylni saqlaydi", "Oynani kichikroq o'lchamga keltiradi va yopadi"], 1, "Kichraytirilgan dastur xotirada ishlab turadi; uni vazifalar panelidan qayta ochasiz."),
      q("Ikki hujjatni yonma-yon qo'yib ishlash uchun qaysi tugmalar ishlatiladi?", ["Ctrl + C va Ctrl + V", "Win + ← va Win + →", "Alt + F4", "Win + D"], 1, "Bir oynani Win + ← bilan chapga, ikkinchisini Win + → bilan o'ngga qo'yasiz."),
      q("Alt + F4 nima qiladi?", ["Joriy oynani yopadi", "Kompyuterni qayta ishga tushiradi", "Yangi oyna ochadi", "Dasturni kichraytiradi"], 0, "Ish stolida bosilsa esa o'chirish oynasi chiqadi."),
      q("Modal oyna nima?", ["Butun ekranni egallagan oyna", "Javob berilmaguncha asosiy oynaga qaytarmaydigan oyna", "Ikkinchi monitordagi oyna", "Yopilmaydigan oyna"], 1, "Masalan, «O'zgarishlar saqlansinmi?» degan oyna javob kutib turadi."),
      q("Dastur javob bermay qoldi. Birinchi navbatda nima qilish to'g'ri?", ["Darhol Dispetcherdan majburan yopish", "10–15 soniya kutib ko'rish", "Kompyuterni quvvatdan uzish", "Dasturni qayta o'rnatish"], 1, "Ko'pincha dastur og'ir amalni bajarayotgan bo'ladi va o'zi javob qaytaradi; majburan yopish saqlanmagan ishni yo'qotadi."),
    ],
  },
  "/windows/programs": {
    points: [
      "Dastur Microsoft Store dan yoki ishlab chiqaruvchining rasmiy saytidan olinadi; do'kon xavfsizroq.",
      "Windows da o'rnatish fayllari .exe yoki .msi kengaytmali bo'ladi.",
      "Dasturni jildini o'chirib emas, Sozlamalar › Ilovalar › O'rnatilgan ilovalar orqali o'chirish kerak.",
      "O'rnatish paytida qo'shib taklif qilinadigan keraksiz dasturlardan (bundleware) belgini olib tashlang.",
      "«Crack», «activator» yoki «bepul kalit» fayllari ko'pincha zararli dastur tashiydi.",
    ],
    qs: [
      q("Dasturni to'g'ri o'chirish usuli qaysi?", ["Dastur jildini Savatga tashlash", "Yorlig'ini o'chirish", "Sozlamalar › Ilovalar › O'rnatilgan ilovalar › O'chirish", "Dispetcherdan vazifani tugatish"], 2, "Jildni o'chirish dasturni to'liq olib tashlamaydi: reyestrda va sozlamalar jildida izlari qoladi."),
      q("Windows da dastur o'rnatish fayllari qanday kengaytmaga ega?", [".txt va .docx", ".exe va .msi", ".jpg va .png", ".zip va .rar"], 1, ".exe — bajariluvchi fayl, .msi — Windows ning standart o'rnatish paketi."),
      q("Dasturni qayerdan olish eng xavfsiz?", ["Izlash tizimidagi birinchi reklama havolasidan", "Microsoft Store yoki rasmiy saytdan", "Torrent saytidan", "Do'stning flesh-xotirasidan"], 1, "Do'kondagi dasturlar tekshirilgan va o'zi yangilanib turadi."),
      q("Bundleware nima?", ["Dasturning yangilanishi", "Asosiy dastur bilan birga o'rnatiladigan keraksiz qo'shimcha dasturlar", "Arxiv fayl turi", "Operatsion tizim yadrosi"], 1, "O'rnatish bosqichlarini o'qimasdan «Keyingisi» bosaversangiz, ular ham o'rnatiladi."),
      q("winget nima?", ["Antivirus dasturi", "Buyruq satri orqali dastur o'rnatuvchi vosita", "Brauzer", "Arxivlagich"], 1, "Masalan: winget install 7zip.7zip bitta buyruq bilan dasturni o'rnatadi."),
    ],
  },
  "/windows/settings": {
    points: [
      "Sozlamalar Win + I bilan ochiladi va bo'limlarga ajratilgan.",
      "Kerakli sozlamani menyulardan izlash o'rniga yuqoridagi qidiruvga yozish tezroq.",
      "Masshtab matn va ikonachalar kattaligini, ruxsat (resolution) esa piksellar sonini belgilaydi.",
      "Klaviatura tili Win + Probel bilan almashtiriladi.",
      "Maxsus imkoniyatlar bo'limida kattalashtirgich va ekran o'quvchisi bor.",
    ],
    qs: [
      q("Sozlamalarni tez ochish uchun qaysi tugmalar bosiladi?", ["Win + I", "Win + E", "Win + D", "Ctrl + S"], 0, "Win + E Explorer ni, Win + D esa ish stolini ochadi."),
      q("Ekrandagi matn juda mayda ko'rinyapti. Qaysi sozlama to'g'ri keladi?", ["Ruxsatni (resolution) pasaytirish", "Tizim › Ekran › Masshtabni oshirish", "Monitorni almashtirish", "Tungi chiroqni yoqish"], 1, "Masshtab matn va ikonachalarni kattalashtiradi, tasvir aniqligi esa saqlanib qoladi."),
      q("Klaviatura tilini almashtirish tugmalari qaysi?", ["Ctrl + Shift", "Win + Probel", "Alt + Tab", "Win + L"], 1, "Windows 11 da standart usul — Win + Probel."),
      q("Ekran ruxsatini (resolution) monitorning o'z qiymatidan past qo'ysangiz nima bo'ladi?", ["Tasvir aniqroq bo'ladi", "Tasvir xiralashadi", "Monitor buziladi", "Hech narsa o'zgarmaydi"], 1, "Monitor o'z piksellar soniga mo'ljallangan; boshqa qiymatda tasvir cho'ziladi."),
      q("Ko'rish qiyinchiligi bor foydalanuvchi uchun qaysi bo'lim mo'ljallangan?", ["O'yinlar", "Maxsus imkoniyatlar", "Maxfiylik va xavfsizlik", "Tarmoq va internet"], 1, "U yerda kattalashtirgich, ekran o'quvchisi va yuqori kontrast rejimi bor."),
    ],
  },
  "/windows/accounts": {
    points: [
      "Har bir foydalanuvchining o'z hisobi, o'z jildlari va sozlamalari bo'ladi.",
      "Administrator tizimga o'zgartirish kirita oladi, standart hisob esa faqat o'z ishini bajaradi.",
      "Kundalik ish uchun standart hisob xavfsizroq: zararli dastur ham cheklangan huquq bilan ishga tushadi.",
      "UAC oynasi dastur tizimga o'zgartirish kiritmoqchi bo'lganda chiqadi.",
      "Foydalanuvchi fayllari C:\\Users\\<nom> jildida saqlanadi.",
    ],
    qs: [
      q("Nega kundalik ish uchun standart hisob tavsiya qilinadi?", ["U tezroq ishlaydi", "Zararli dastur ham cheklangan huquq bilan ishga tushadi", "Unga ko'proq disk ajratiladi", "Unda internet tezroq"], 1, "Administrator hisobida ishlasangiz, zararli dastur ham tizimni o'zgartirish huquqini oladi."),
      q("UAC (foydalanuvchi hisobini nazorat qilish) oynasi qachon chiqadi?", ["Har safar fayl ochganda", "Dastur tizimga o'zgartirish kiritmoqchi bo'lganda", "Internet uzilganda", "Kompyuter qizib ketganda"], 1, "O'zingiz boshlamagan paytda chiqsa, «Yo'q» ni bosish kerak."),
      q("Mahalliy hisob Microsoft hisobidan nimasi bilan farq qiladi?", ["Mahalliy hisob faqat shu kompyuterda mavjud va internet talab qilmaydi", "Mahalliy hisobga parol qo'yib bo'lmaydi", "Microsoft hisobi faqat o'yinlar uchun", "Farqi yo'q"], 0, "Microsoft hisobi sozlamalar va OneDrive ni bir nechta kompyuterda sinxronlaydi."),
      q("Foydalanuvchining shaxsiy fayllari qaysi jildda turadi?", ["C:\\Windows", "C:\\Users\\<nom>", "C:\\Program Files", "D:\\"], 1, "Ish stoli, Hujjatlar va Yuklanmalar jildlari shu jild ichida."),
      q("Bolaga kompyuterdan foydalanish uchun qanday hisob ochish to'g'ri?", ["Administrator hisobi", "Standart hisob", "O'z hisobingizni berish", "Hisobsiz kirish"], 1, "Standart hisobda u tasodifan tizim sozlamalarini buza olmaydi."),
    ],
  },
  "/windows/update": {
    points: [
      "Windows Update xavfsizlik teshiklarini yopadi va xatolarni tuzatadi.",
      "Drayver — qurilmani operatsion tizimga tanitadigan dastur.",
      "Faol soatlar belgilansa, kompyuter shu vaqt ichida o'zi qayta ishga tushmaydi.",
      "Qurilma ishlamasa, Qurilmalar dispetcherida sariq undov belgisi ko'rinadi.",
      "Windows 10 ni qo'llab-quvvatlash 2025-yil 14-oktyabrda tugagan.",
    ],
    qs: [
      q("Drayver nima?", ["Antivirus turi", "Qurilmani operatsion tizimga tanitadigan dastur", "Disk bo'limi", "Internet protokoli"], 1, "Printer, videokarta va Wi-Fi moduli uchun o'z drayveri bo'ladi."),
      q("Qurilma ishlamay qoldi. Qayerdan tekshirish kerak?", ["Dispetcher › Jarayonlar", "Qurilmalar dispetcheri", "Microsoft Store", "Savat"], 1, "Win + X › Qurilmalar dispetcheri: muammoli qurilma yonida sariq undov belgisi turadi."),
      q("«Faol soatlar» sozlamasi nima beradi?", ["Internet tezligini oshiradi", "Shu vaqtda kompyuter o'zi qayta ishga tushmaydi", "Yangilanishni butunlay o'chiradi", "Batareyani tejaydi"], 1, "Ish vaqtini belgilab qo'ysangiz, yangilanish ishingizni bo'lmaydi."),
      q("Videokarta drayverining eng yangi versiyasini qayerdan olish yaxshiroq?", ["Faqat Windows Update dan", "Ishlab chiqaruvchi saytidan (NVIDIA, AMD, Intel)", "Torrentdan", "«Drayver yangilovchi» dasturlardan"], 1, "Windows Update ko'pincha eskiroq versiyani beradi; «drayver yangilovchi» dasturlar esa ishonchsiz."),
      q("Yangilanish o'rnatilayotganda nima qilish MUMKIN EMAS?", ["Kutish", "Kompyuterni quvvatdan uzish", "Boshqa dastur bilan ishlash", "Ekranni qulflash"], 1, "Jarayon yarim yo'lda to'xtasa, tizim ishdan chiqishi mumkin."),
    ],
  },
  "/windows/task-manager": {
    points: [
      "Dispetcher Ctrl + Shift + Esc bilan ochiladi va ishlab turgan dasturlarni ko'rsatadi.",
      "CPU, Xotira va Disk ustunlari orqali kim ko'p yuk berayotganini aniqlash mumkin.",
      "Qotgan dastur «Vazifani tugatish» tugmasi bilan majburan yopiladi.",
      "«Ishga tushirish ilovalari» ro'yxatini tozalash kompyuter yuklanishini tezlashtiradi.",
      "Brauzerning har bir tabi alohida jarayon ochadi, shuning uchun ro'yxatda ko'p marta ko'rinadi.",
    ],
    qs: [
      q("Dispetcherni ochish tugmalari qaysi?", ["Ctrl + Shift + Esc", "Ctrl + Alt + T", "Win + R", "Alt + Tab"], 0, "Ctrl + Alt + Delete orqali ham ochish mumkin, lekin bu yo'l bir qadam uzun."),
      q("Dispetcherdagi «Disk» ustuni doimiy 100% ni ko'rsatyapti. Bu nimani bildiradi?", ["Disk to'lgan", "Diskka yozish-o'qish navbati to'lib ketgan, kompyuter sekinlashadi", "Disk buzilgan", "Internet sekin"], 1, "Odatda sababi fon jarayoni: yangilanish, antivirus tekshiruvi yoki bulut sinxronizatsiyasi."),
      q("Kompyuter sekin yonmoqda. Dispetcherning qaysi bo'limi yordam beradi?", ["Samaradorlik", "Ishga tushirish ilovalari", "Foydalanuvchilar", "Tafsilotlar"], 1, "Avtoyuklanishdagi har bir ortiqcha dastur yuklanish vaqtini uzaytiradi."),
      q("Tezkor xotira doim 70–80% band ko'rinadi. Bu muammomi?", ["Ha, darhol xotira qo'shish kerak", "Yo'q, Windows bo'sh xotirani kesh uchun ishlatadi", "Ha, bu virus belgisi", "Ha, diskni tozalash kerak"], 1, "Muammo xotira doimiy 90% dan yuqori bo'lib, kompyuter sekinlashganda boshlanadi."),
      q("Nomini bilmagan tizim jarayonini tugatish nega xavfli?", ["Internet uziladi", "Tizim beqaror bo'lishi yoki saqlanmagan ish yo'qolishi mumkin", "Disk formatlanadi", "Parol o'zgaradi"], 1, "Windows ning ichki xizmatlari uzilsa, tizim xatolik berishi mumkin."),
    ],
  },
  "/windows/printer": {
    points: [
      "Printer USB kabel yoki Wi-Fi orqali ulanadi; Wi-Fi printer kompyuter bilan bitta mahalliy tarmoqda bo'lishi shart.",
      "Printer Sozlamalar › Bluetooth va qurilmalar › Printerlar va skanerlar bo'limidan qo'shiladi.",
      "Ctrl + P chop etish oynasini ochadi: printer, nusxalar soni va sahifalar shu yerda tanlanadi.",
      "«Microsoft Print to PDF» hujjatni qog'ozga emas, PDF faylga chiqaradi.",
      "Hujjat chiqmasa, avval chop etish navbatini tozalab, printerni o'chirib-yoqish kerak.",
    ],
    qs: [
      q("Hujjatni chop etish oynasini ochish tugmalari qaysi?", ["Ctrl + S", "Ctrl + P", "Ctrl + C", "Win + P"], 1, "Win + P esa ekranni proyektorga uzatish rejimini tanlaydi."),
      q("Hujjatni alohida dastursiz PDF ga aylantirish uchun nima qilinadi?", ["Faylning kengaytmasini qo'lda .pdf ga o'zgartirish", "Chop etishda «Microsoft Print to PDF» ni tanlash", "Faylni arxivlash", "Skanerlash"], 1, "Kengaytmani qo'lda o'zgartirish faylni PDF qilmaydi — u shunchaki ochilmay qoladi."),
      q("Wi-Fi printer ko'rinmayapti. Birinchi navbatda nimani tekshirish kerak?", ["Printerda siyoh borligini", "Printer va kompyuter bitta mahalliy tarmoqda ekanini", "Qog'oz o'lchamini", "Monitor ulanishini"], 1, "Ular turli tarmoqda bo'lsa, kompyuter printerni ko'ra olmaydi."),
      q("Lazerli printer siyohli printerdan nimasi bilan ustun?", ["Rangli rasmni aniqroq chiqaradi", "Matnni tez va arzon chop etadi, uzoq turib qolsa quriydi degan muammo yo'q", "Arzonroq turadi", "Skaner ham bor"], 1, "Siyohli printer kam ishlatilsa, boshi qurib qolishi mumkin."),
      q("Printer chop etmayapti. Nega bir necha marta «Chop etish» bosish noto'g'ri?", ["Printer buziladi", "Navbatda nusxalar to'planib qoladi va keyin hammasi birdan chiqadi", "Hujjat o'chadi", "Kompyuter qotadi"], 1, "Avval navbatni tozalab, so'ng sababni topish kerak."),
    ],
  },
  "/windows/slow": {
    points: [
      "Sekinlashishning sababi ko'pincha bitta emas: avtoyuklanish, to'lgan disk, eski qattiq disk yoki qizib ketish.",
      "Tekshirishni eng oson qadamdan boshlash kerak: qayta ishga tushirish, so'ng Dispetcher.",
      "Tizim diskida kamida 15% bo'sh joy qolishi kerak.",
      "Qattiq diskni (HDD) SSD ga almashtirish eski kompyuterni eng sezilarli tezlashtiradi.",
      "«Kompyuterni tezlashtiruvchi» va reyestr «tozalovchi» dasturlar ko'pincha ziyon keltiradi.",
    ],
    qs: [
      q("Kompyuter sekinlashdi. Tekshiruvni nimadan boshlash to'g'ri?", ["Windows ni qayta o'rnatish", "Qayta ishga tushirish va Dispetcherni ochish", "Tezkor xotira sotib olish", "Diskni formatlash"], 1, "Eng oson va xavfsiz qadamdan boshlanadi: ko'pincha muammo shu yerda aniqlanadi."),
      q("Tizim diskida qancha bo'sh joy qoldirish tavsiya qilinadi?", ["1% yetarli", "Kamida 15%", "Kamida 50%", "Ahamiyati yo'q"], 1, "Disk to'lib qolsa, Windows vaqtinchalik fayllarga joy topa olmay sekinlashadi."),
      q("Eski kompyuterni eng sezilarli tezlashtiradigan yangilanish qaysi?", ["Monitorni almashtirish", "Qattiq diskni SSD ga almashtirish", "Sichqonchani almashtirish", "Yangi klaviatura"], 1, "SSD qattiq diskdan 5–10 barobar tez: tizim ham, dasturlar ham tezroq ochiladi."),
      q("Issiqlik cheklovi (throttling) nima?", ["Protsessor qizib ketsa, o'zini himoya qilish uchun tezligini pasaytiradi", "Sovutgich tezligi oshadi", "Kompyuter o'chadi", "Disk to'xtaydi"], 0, "Shuning uchun changdan tozalash ba'zan kompyuterni sezilarli tezlashtiradi."),
      q("«Kompyuterni tezlashtiruvchi» dasturlar haqida to'g'ri fikr qaysi?", ["Ularni albatta o'rnatish kerak", "Ular ko'pincha muammoni yomonlashtiradi va reklama olib keladi", "Ular faqat SSD da ishlaydi", "Ular Microsoft tomonidan tavsiya qilinadi"], 1, "Reyestrni «tozalovchi» dasturlar esa Windows ni butunlay ishdan chiqarishi mumkin."),
    ],
  },
};
