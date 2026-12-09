// Internet va Xavfsizlik darslari uchun testlar
import { q, type CheckDef } from "./types";

export const NET_CHECKS: Record<string, CheckDef> = {
  "/internet/how": {
    points: [
      "Internet — dunyodagi kompyuter va serverlarni bog'lovchi global tarmoq; ma'lumot paketlarga bo'linib uzatiladi.",
      "DNS domen nomini (google.com) IP manzilga aylantiradi — «telefon kitobi» kabi.",
      "So'rov router va provayder (ISP) orqali serverga boradi, server sahifani paketlarda qaytaradi, brauzer yig'ib ko'rsatadi.",
      "Internet va Web bir narsa emas: Web (saytlar) internetning xizmatlaridan biri.",
      "Tezlik Mbit/s da o'lchanadi: 100 Mbit/s ≈ 12,5 MB/s; ping — kechikish (ms).",
    ],
    qs: [
      q("DNS ning vazifasi nima?", ["Saytni shifrlash", "Domen nomini IP manzilga aylantirish", "Wi-Fi tarqatish", "Viruslarni topish"], 1, "Kompyuterlar IP manzil bilan ishlaydi; DNS odamga qulay nomni IP ga o'giradi."),
      q("Internet orqali ma'lumot qanday uzatiladi?", ["Bitta katta fayl holida", "Kichik paketlarga bo'linib, manzilda qayta yig'iladi", "Faqat sun'iy yo'ldosh orqali", "Faqat telefon liniyasi orqali"], 1, "Har bir paketda manzil va tartib raqami bo'ladi, qabul qiluvchi ularni yig'adi."),
      q("Tarif 100 Mbit/s. Fayl taxminan qanday tezlikda yuklanadi?", ["100 MB/s", "≈ 12,5 MB/s", "1 GB/s", "≈ 1 MB/s"], 1, "1 bayt = 8 bit, shuning uchun 100 ÷ 8 ≈ 12,5 MB/s."),
      q("Internet va Web haqida qaysi gap to'g'ri?", ["Ular aynan bir narsa", "Web — internet ustida ishlaydigan xizmatlardan biri (saytlar)", "Internet Web ning bir qismi", "Web faqat elektron pochta"], 1, "Internet — tarmoq; Web, e-mail, messenjerlar — uning ustidagi xizmatlar."),
      q("«Ping» ko'rsatkichi nimani bildiradi va qanday bo'lgani yaxshi?", ["Yuklash tezligi; katta bo'lgani yaxshi", "Kechikish vaqti (ms); kichik bo'lgani yaxshi", "Wi-Fi parol uzunligi", "Server xotirasi"], 1, "Ping — so'rov borib-kelish vaqti; o'yin va video qo'ng'iroqlarda past ping muhim."),
    ],
  },
  "/internet/browser": {
    points: [
      "Brauzer (Chrome, Edge, Firefox, Safari) sahifalarni ochadi; qidiruv tizimi (Google, Bing) sahifalarni topadi.",
      "URL tuzilishi: protokol (https://) + domen (example.uz) + yo'l (/darslar) + parametr (?id=5).",
      "https — shifrlangan ulanish; cookie — sayt qurilmada saqlaydigan kichik ma'lumot; kesh — tezlik uchun nusxa.",
      "Qidiruv operatorlari: \"aniq ibora\", -so'z, site:, filetype:.",
      "Inkognito tarixni qurilmada saqlamaydi, lekin sizni provayder va saytdan yashirmaydi.",
    ],
    qs: [
      q("https://www.example.uz/darslar?id=5 manzilida «/darslar» nima?", ["Protokol", "Domen", "Sayt ichidagi yo'l (sahifa)", "Parametr"], 2, "Yo'l sayt ichidagi aniq sahifani ko'rsatadi; ?id=5 — parametr."),
      q("Faqat PDF fayllar ichidan qidirish uchun qaysi operator ishlatiladi?", ["filetype:pdf", "site:pdf", "-pdf", "\"pdf\""], 0, "filetype: faqat ko'rsatilgan turdagi fayllarni chiqaradi."),
      q("Inkognito rejim haqida qaysi gap to'g'ri?", ["Sizni internet provayderidan to'liq yashiradi", "Tarix va cookie'larni qurilmada saqlamaydi, lekin sayt va provayder sizni ko'radi", "Viruslardan himoya qiladi", "Internetni tezlashtiradi"], 1, "Inkognito faqat shu qurilmada iz qoldirmaydi; anonimlik bermaydi."),
      q("Saytdagi kirish holati va sozlamalarni eslab qoladigan kichik ma'lumot qanday ataladi?", ["Kesh", "Cookie", "Xatcho'p", "Protokol"], 1, "Cookie sayt tomonidan qurilmada saqlanadi (masalan, tizimga kirganingizni eslab qoladi)."),
      q("Ma'lumot to'g'riligini tekshirishning eng to'g'ri yo'li qaysi?", ["Birinchi chiqqan saytga ishonish", "Reklama belgili havolani ochish", "2–3 ta ishonchli manbada solishtirish", "Faqat ijtimoiy tarmoqdan o'qish"], 2, "Bitta manba xato qilishi mumkin; bir nechta ishonchli manba ishonchlilikni oshiradi."),
    ],
  },
  "/internet/email": {
    points: [
      "E-mail manzili: ism@domen.uz; xat yuboruvchi serverdan qabul qiluvchi serverga o'tadi.",
      "SMTP — xat yuborish, IMAP/POP3 — xat qabul qilish protokollari.",
      "To — asosiy oluvchi, Cc — nusxa (hamma ko'radi), Bcc — yashirin nusxa (oluvchilar bir-birini ko'rmaydi).",
      "Biriktirma odatda ≈ 25 MB gacha; katta fayl uchun bulut havolasi yuboriladi.",
      "Xat odobi: mavzuni yozish, biriktirmani matnda eslatish, manzilni tekshirish.",
    ],
    qs: [
      q("50 ta mijozga xat yuboryapsiz, ular bir-birining manzilini ko'rmasligi kerak. Manzillarni qayerga yozasiz?", ["To", "Cc", "Bcc", "Subject"], 2, "Bcc (yashirin nusxa) oluvchilar ro'yxatini yashiradi."),
      q("Xat yuborishda ishlatiladigan protokol qaysi?", ["SMTP", "IMAP", "HTTP", "DNS"], 0, "SMTP xatni serverga va serverdan serverga uzatadi; IMAP/POP3 esa qabul qilishda ishlatiladi."),
      q("200 MB video faylni e-mail orqali yuborishning to'g'ri usuli qaysi?", ["Biriktirma qilib yuborish", "Bulutga yuklab, havolasini yuborish", "Faylni 10 ta xatga bo'lib yuborish", "Yuborib bo'lmaydi"], 1, "Biriktirma limiti odatda ~25 MB; katta fayllar bulut havolasi orqali yuboriladi."),
      q("Cc maydoniga yozilgan oluvchilar haqida qaysi gap to'g'ri?", ["Ularni hech kim ko'rmaydi", "Barcha oluvchilar ularning manzilini ko'radi", "Ular xatni ololmaydi", "Ular faqat mavzuni ko'radi"], 1, "Cc — ochiq nusxa: ro'yxat hammaga ko'rinadi."),
      q("Rasmiy xatda quyidagilardan qaysi biri xato hisoblanadi?", ["Mavzuni aniq yozish", "Biriktirma haqida matnda eslatish", "Mavzu (Subject) maydonini bo'sh qoldirish", "Yuborishdan oldin manzilni tekshirish"], 2, "Mavzusiz xat spamga o'xshaydi va e'tiborsiz qolishi mumkin."),
    ],
  },
  "/internet/wifi": {
    points: [
      "Router provayderdan kelgan internetni uydagi qurilmalarga Wi-Fi (radio to'lqin) orqali tarqatadi.",
      "SSID — tarmoq nomi; DHCP har qurilmaga ichki IP beradi.",
      "2,4 GHz — uzoqqa yetadi, lekin sekinroq; 5 GHz — tezroq, lekin devorlardan yomon o'tadi.",
      "Shifrlash WPA2/WPA3 bo'lsin; routerning standart parolini o'zgartirish kerak.",
      "Router uyning markazida, balandroq joyda; o'yin va video qo'ng'iroq uchun kabel (Ethernet) eng barqaror.",
    ],
    qs: [
      q("Router qo'shni xonada, devor orqasida. Qaysi chastota signal yetishi uchun yaxshiroq?", ["5 GHz", "2,4 GHz", "Farqi yo'q", "60 GHz"], 1, "2,4 GHz devorlardan yaxshiroq o'tadi va uzoqroqqa yetadi, lekin tezligi kamroq."),
      q("SSID nima?", ["Wi-Fi paroli", "Wi-Fi tarmog'ining nomi", "Router modeli", "Internet tezligi"], 1, "SSID — ro'yxatda ko'rinadigan tarmoq nomi."),
      q("Uy Wi-Fi tarmog'i uchun qaysi shifrlash tavsiya etiladi?", ["Ochiq tarmoq (parolsiz)", "WEP", "WPA2 yoki WPA3", "Faqat MAC filtr"], 2, "WPA2/WPA3 zamonaviy shifrlash; WEP eskirgan va oson buziladi."),
      q("Router qurilmalarga ichki IP manzilni avtomatik qaysi xizmat orqali beradi?", ["DNS", "DHCP", "HTTPS", "SMTP"], 1, "DHCP ulangan har bir qurilmaga manzil ajratadi."),
      q("Onlayn o'yin va video qo'ng'iroq uchun eng barqaror ulanish qaysi?", ["Ochiq kafe Wi-Fi", "Ethernet kabel orqali", "2,4 GHz uzoq masofadan", "Bluetooth"], 1, "Kabel shovqin va to'siqlarga bog'liq emas — kechikish past va barqaror."),
    ],
  },
  "/internet/cloud": {
    points: [
      "Bulut — fayllar internetdagi ma'lumot markazlari serverlarida saqlanadi; istalgan qurilmadan kirish mumkin.",
      "Sinxronlash — qurilmalar o'rtasida fayllarni avtomatik bir xil saqlash.",
      "Google Drive 15 GB, OneDrive 5 GB bepul joy beradi.",
      "Ulashish huquqlari: Ko'ruvchi, Izohlovchi, Tahrirlovchi; «hamma ko'ra oladi» havolasi bilan ehtiyot bo'lish kerak.",
      "Bulut hisobiga 2 bosqichli tasdiq (2FA) yoqiladi; bulut — qo'shimcha zaxira nusxa.",
    ],
    qs: [
      q("Bulutda saqlangan fayl haqiqatda qayerda turadi?", ["Havoda", "Ma'lumot markazlaridagi serverlarda", "Faqat telefoningizda", "Routerda"], 1, "«Bulut» — internet orqali kiriladigan haqiqiy server kompyuterlari."),
      q("Hamkasbingiz hujjatni faqat o'qishi, lekin o'zgartirmasligi kerak. Qaysi huquqni berasiz?", ["Tahrirlovchi", "Ko'ruvchi", "Egasi", "Hamma tahrirlay oladi"], 1, "Ko'ruvchi faqat ochib o'qiy oladi."),
      q("«Sinxronlash» nimani anglatadi?", ["Faylni o'chirish", "Fayllarni qurilmalar o'rtasida avtomatik bir xil holatda saqlash", "Faylni shifrlash", "Faylni chop etish"], 1, "Bir qurilmadagi o'zgarish boshqalarida ham paydo bo'ladi."),
      q("Bulut hisobini parol o'g'irlansa ham himoya qiladigan chora qaysi?", ["Parolni qisqaroq qilish", "2 bosqichli tasdiqni (2FA) yoqish", "Ulashish havolasini hammaga ochish", "Oflayn rejimni o'chirish"], 1, "2FA bo'lsa, parolni bilgan begona ham ikkinchi tasdiqsiz kira olmaydi."),
      q("Internet yo'q joyda bulutdagi faylni ochish uchun oldindan nima qilinadi?", ["Hech narsa qilib bo'lmaydi", "Faylni «oflayn mavjud» qilib qurilmaga yuklab qo'yish", "Faylni o'chirish", "Wi-Fi parolini almashtirish"], 1, "Oflayn rejimda fayl nusxasi qurilmada saqlanadi."),
    ],
  },
  "/security/passwords": {
    points: [
      "Kuchli parol uzun (12–16+ belgi) va noyob; yoki 4–5 tasodifiy so'zli ibora.",
      "Har hisob uchun alohida parol — bir sayt buzilsa, boshqalari xavfsiz qoladi.",
      "Parol menejeri (Bitwarden, 1Password) parollarni yaratadi va xavfsiz saqlaydi.",
      "2FA: parol + qo'shimcha tasdiq; authenticator ilova yoki xavfsizlik kaliti SMS dan ishonchliroq.",
      "Passkey — parolsiz, barmoq izi yoki yuz bilan kirish; parolni faqat shubha bo'lsa almashtirish kifoya.",
    ],
    qs: [
      q("Qaysi parol eng kuchli?", ["Ali1995", "qwerty123", "tog-olma-yomg'ir-kitob-97", "Password!"], 2, "Uzun, tasodifiy so'zlardan iborat ibora taxmin qilish va brute force uchun juda qiyin."),
      q("Nega bitta parolni barcha saytlarda ishlatish xavfli?", ["Parol eskiradi", "Bitta sayt buzilsa, hujumchi shu parolni boshqa saytlarda ham sinaydi", "Saytlar buni taqiqlaydi", "Internet sekinlashadi"], 1, "O'g'irlangan parollar ro'yxatlari boshqa xizmatlarda avtomatik sinab ko'riladi."),
      q("Qaysi 2FA usuli SMS koddan xavfsizroq hisoblanadi?", ["Parolni ikki marta kiritish", "Authenticator ilova yoki xavfsizlik kaliti", "Elektron pochta orqali parol yuborish", "Parolni qog'ozga yozish"], 1, "SMS ni ushlab olish yoki SIM-kartani almashtirish orqali o'g'irlash mumkin."),
      q("Parol menejerining asosiy foydasi nima?", ["Internetni tezlashtiradi", "Har sayt uchun kuchli, noyob parol yaratib, xavfsiz saqlaydi", "Viruslarni o'chiradi", "Wi-Fi parolini buzadi"], 1, "Siz faqat bitta asosiy parolni eslab qolasiz, qolganlarini dastur boshqaradi."),
      q("Parolga qaysi ma'lumotni qo'shmaslik kerak?", ["Tasodifiy so'zlar", "Tug'ilgan sana va ism", "Belgilar va raqamlar", "Katta va kichik harflar"], 1, "Shaxsiy ma'lumotlarni ijtimoiy tarmoqdan topib, taxmin qilish oson."),
    ],
  },
  "/security/phishing": {
    points: [
      "Fishing — o'zini bank, xizmat yoki tanish qilib ko'rsatib, parol, karta yoki pul olishga urinish (ijtimoiy muhandislik).",
      "Belgilari: shoshiltirish/qo'rqitish, noma'lum yoki o'xshatilgan domen, imlo xatolari.",
      "Smishing — SMS orqali, vishing — telefon qo'ng'irog'i orqali aldash.",
      "Bank hech qachon SMS-kod, parol yoki CVV so'ramaydi.",
      "Havola manzilini bosishdan oldin tekshirish; shubha bo'lsa — rasmiy ilova yoki raqam orqali o'zingiz bog'lanish.",
    ],
    qs: [
      q("«Kartangiz bloklandi! 10 daqiqada havolaga kirib tasdiqlang» degan SMS keldi. To'g'ri harakat qaysi?", ["Havolaga kirib ma'lumot kiritish", "Javob qaytarib kodni yuborish", "Havolani bosmay, bankning rasmiy ilovasi yoki raqami orqali tekshirish", "Do'stlarga yuborish"], 2, "Shoshiltirish — fishingning asosiy belgisi; rasmiy kanal orqali o'zingiz tekshiring."),
      q("«Bank xodimi» qo'ng'iroq qilib, SMS-kodni so'rayapti. Bu nima?", ["Oddiy tekshiruv", "Vishing — telefon orqali firibgarlik", "Bank yangiligi", "Texnik nosozlik"], 1, "Haqiqiy bank xodimi hech qachon SMS-kod yoki CVV so'ramaydi."),
      q("Qaysi domen bankning soxta sayti bo'lishi ehtimoli yuqori?", ["Bankning rasmiy saytida ko'rsatilgan manzil", "bank-uz-login.xyz", "Rasmiy ilovadagi havola", "Bank shartnomasidagi manzil"], 1, "Asl nomga o'xshatilgan, lekin boshqa domenli manzillar — soxta sayt belgisi."),
      q("Fishing hujumi asosan nimaga tayanadi?", ["Kompyuterning sekinligiga", "Odamni aldash, qo'rqitish va shoshiltirishga (ijtimoiy muhandislik)", "Kuchli parollarga", "Antivirus yo'qligiga"], 1, "Fishing texnik buzish emas — u insonning ishonchi va shoshilishidan foydalanadi."),
      q("Havola qayerga olib borishini bosmasdan bilish uchun kompyuterda nima qilish mumkin?", ["Sichqonchani havola ustiga olib borib, pastda chiqqan haqiqiy manzilni ko'rish", "Havolani 2 marta bosish", "Sahifani yangilash", "Hech qanday usul yo'q"], 0, "Ko'rsatilgan matn bilan haqiqiy manzil farq qilishi mumkin — sichqoncha ustiga olib borilsa ko'rinadi."),
    ],
  },
  "/security/malware": {
    points: [
      "Zararli dastur (malware) — zarar yetkazish, ma'lumot o'g'irlash yoki kuzatish uchun yozilgan dastur.",
      "Turlari: virus (fayllarga yopishadi), troyan (foydali niqobda), qurt (tarmoqda o'zi tarqaladi), spyware, adware, ransomware.",
      "Ransomware fayllarni shifrlab, pul talab qiladi — eng yaxshi himoya zaxira nusxa.",
      "Microsoft Defender Windows'da o'rnatilgan; yangilanishlar avtomatik bo'lsin.",
      "Crack va noma'lum .exe fayllar — zararli dasturning eng ko'p kirish yo'li; dasturni faqat rasmiy manbadan oling.",
    ],
    qs: [
      q("Foydali dastur (masalan, «bepul o'yin») niqobida kirib, keyin zarar yetkazadigan dastur qanday ataladi?", ["Qurt", "Troyan", "Adware", "Antivirus"], 1, "Troyan nomi Troya oti afsonasidan — ichida yashiringan xavf."),
      q("Fayllaringizni shifrlab, ochish uchun pul talab qiladigan dastur qaysi?", ["Spyware", "Ransomware", "Adware", "Qurt"], 1, "Ransomware fayllarni garovga oladi; zaxira nusxa bo'lsa, pul to'lamay tiklash mumkin."),
      q("Ransomware dan eng ishonchli himoya qaysi?", ["Kompyuterni kamroq yoqish", "Muhim fayllarning muntazam zaxira nusxasi", "Ekranni qulflash", "Brauzerni almashtirish"], 1, "Zaxira bo'lsa, shifrlangan fayllarni nusxadan tiklaysiz."),
      q("Zararli dastur kirishining eng ko'p yo'li qaysi?", ["Rasmiy do'kondan dastur o'rnatish", "Crack va noma'lum saytlardagi «bepul» dasturlar", "Windows yangilanishi", "Rasmiy saytdan brauzer yuklash"], 1, "Crack fayllar ko'pincha ataylab zararli kod bilan tarqatiladi."),
      q("Tarmoq orqali boshqa kompyuterlarga o'zi tarqaladigan zararli dastur qanday ataladi?", ["Qurt (worm)", "Adware", "Troyan", "Spyware"], 0, "Qurt foydalanuvchi harakatisiz tarmoqdagi zaifliklar orqali tarqaladi."),
    ],
  },
  "/security/network-safety": {
    points: [
      "HTTPS brauzer va sayt o'rtasidagi ma'lumotni TLS bilan shifrlaydi; sertifikat sayt shaxsini tasdiqlaydi.",
      "Qulf belgisi faqat ulanish shifrlanganini bildiradi — sayt halol ekanini kafolatlamaydi.",
      "Ochiq Wi-Fi'da soxta nuqta (Evil Twin) va trafik kuzatuvi xavfi bor; bank va parol kiritishdan saqlanish kerak.",
      "VPN butun trafikni shifrlangan tunnel orqali yuboradi; ishonchli provayder tanlanadi.",
      "Brauzer «Ulanish xavfsiz emas» desa — ma'lumot kiritilmaydi; ochiq Wi-Fi o'rniga telefon hotspoti xavfsizroq.",
    ],
    qs: [
      q("Brauzerdagi qulf belgisi (https) nimani kafolatlaydi?", ["Sayt halol va ishonchli ekanini", "Ulanish shifrlanganini (yo'lda o'qib bo'lmasligini)", "Saytda virus yo'qligini", "Sayt davlatga tegishli ekanini"], 1, "Firibgarlar ham HTTPS sertifikat olishi mumkin — qulf faqat shifrlashni bildiradi."),
      q("Kafedagi ochiq Wi-Fi'ga ulandingiz. Qaysi ishni qilmaslik kerak?", ["Yangiliklar o'qish", "Ob-havoni ko'rish", "Bank kartasi va parol kiritish", "Ochiq videolarni ko'rish"], 2, "Ochiq tarmoqda trafik kuzatilishi yoki soxta nuqta bo'lishi mumkin."),
      q("«Evil Twin» hujumi nima?", ["Ikki marta login qilish", "Haqiqiy Wi-Fi nomiga o'xshatilgan soxta ochiq tarmoq", "Ikki antivirus o'rnatish", "Parolni ikki marta almashtirish"], 1, "Hujumchi «Cafe_WiFi» kabi nom bilan o'z nuqtasini ochib, trafikni ushlaydi."),
      q("VPN nima qiladi?", ["Internetni bepul qiladi", "Trafikni shifrlangan tunnel orqali boshqa server orqali yuboradi", "Viruslarni o'chiradi", "Parollarni saqlaydi"], 1, "VPN ochiq tarmoqda trafikni kuzatuvdan himoya qiladi; provayder ishonchli bo'lishi kerak."),
      q("Brauzer «Ulanish xavfsiz emas» deb ogohlantirsa, nima qilish kerak?", ["Ogohlantirishni e'tiborsiz qoldirib davom etish", "Saytga ma'lumot kiritmaslik va chiqib ketish", "Parolni kiritib ko'rish", "Brauzerni yangilash"], 1, "Sertifikat xatosi soxta sayt yoki ushlab olish belgisi bo'lishi mumkin."),
    ],
  },
  "/security/backup": {
    points: [
      "Disk buzilishi, o'g'irlik yoki virus tufayli ma'lumot yo'qolishi mumkin — zaxira nusxa shart.",
      "3-2-1 qoidasi: 3 nusxa, 2 xil muhitda, 1 tasi boshqa joyda (masalan, bulutda).",
      "Nusxalash avtomatlashtiriladi (File History, bulut sinxronlash) va vaqti-vaqti bilan tiklab tekshiriladi.",
      "Yangilanishlar xavfsizlik teshiklarini yopadi; BitLocker diskni shifrlaydi.",
      "Ijtimoiy tarmoqda maxfiylik sozlamalari; uy manzili, hujjat va bilet rasmlari joylanmaydi.",
    ],
    qs: [
      q("3-2-1 qoidasi nimani anglatadi?", ["3 parol, 2 hisob, 1 telefon", "3 nusxa, 2 xil muhitda, 1 tasi boshqa joyda", "3 kunda 2 marta 1 soat", "3 disk, 2 kompyuter, 1 printer"], 1, "Shunda bitta hodisa (yong'in, o'g'irlik, virus) barcha nusxalarni yo'q qila olmaydi."),
      q("Zaxira nusxa ishlashini qanday bilish mumkin?", ["Hech qachon tekshirmaslik", "Vaqti-vaqti bilan zaxiradan biror faylni tiklab ko'rish", "Diskni formatlash", "Fayl hajmiga qarash"], 1, "Tiklab ko'rilmagan zaxira kerak paytda ishlamasligi mumkin."),
      q("Noutbuk o'g'irlansa ham fayllarni begona o'qiy olmasligi uchun nima yoqiladi?", ["Ekran saqlovchi", "Disk shifrlash (BitLocker)", "Bluetooth", "Tungi rejim"], 1, "Shifrlangan diskni kalitsiz o'qib bo'lmaydi."),
      q("Nega tizim yangilanishlarini kechiktirmaslik kerak?", ["Ular dizaynni o'zgartiradi", "Ular xavfsizlik teshiklarini yopadi", "Ular internetni tezlashtiradi", "Ular joyni bo'shatadi"], 1, "Hujumchilar ma'lum, lekin yopilmagan zaifliklardan foydalanadi."),
      q("Ijtimoiy tarmoqqa qaysi rasmni joylash xavfli?", ["Tabiat manzarasi", "Pasport yoki samolyot chiptasi rasmi", "Mushuk rasmi", "Ovqat rasmi"], 1, "Hujjat va chiptadagi shtrix-kod va raqamlar firibgarlikda ishlatilishi mumkin."),
    ],
  },
};
