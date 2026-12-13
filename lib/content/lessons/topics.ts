export type Term = { name: string; desc: string };
export type Lesson = {
  slug: string;
  title: string;
  emoji: string;
  tagline: string;
  what: string;
  how: string[];
  parts: Term[];
  specs: { k: string; v: string }[];
  facts: string[];
  tips: string[];
  warns?: string[];
};

export const internetLessons: Lesson[] = [
  {
    slug: "how",
    title: "Internet qanday ishlaydi?",
    emoji: "🌐",
    tagline: "Brauzerga manzil yozganingizdan sahifa ochilgunicha nima bo'ladi",
    what:
      "Internet — butun dunyodagi millionlab kompyuter va serverlarni bog'lovchi global tarmoq. Ma'lumot kichik bo'laklar (paketlar) shaklida kabellar, optik tolalar va radio to'lqinlar orqali uzatiladi va qabul qiluvchi tomonda qayta yig'iladi.",
    how: [
      "Brauzerga sayt manzilini (masalan, example.uz) yozasiz.",
      "DNS server domen nomini IP manziliga aylantiradi (telefon kitobi kabi).",
      "So'rovingiz paketlarga bo'linib, router va internet provayder (ISP) orqali serverga boradi.",
      "Server so'ralgan sahifani paketlar bilan yuboradi.",
      "Brauzer paketlarni yig'ib, sahifani ekranda chizadi.",
    ],
    parts: [
      { name: "IP manzili", desc: "Qurilmaning tarmoqdagi 'uy manzili', masalan 192.168.1.10 (IPv4) yoki uzunroq IPv6." },
      { name: "Domen nomi", desc: "Odamga qulay manzil (google.com). Raqamli IP o'rniga ishlatiladi." },
      { name: "DNS", desc: "Domen nomini IP manziliga o'giruvchi tizim." },
      { name: "Router", desc: "Uyingizdagi qurilmalarni internetga ulaydi va paketlarni yo'naltiradi." },
      { name: "Provayder (ISP)", desc: "Sizni global internetga ulaydigan kompaniya." },
      { name: "Server", desc: "Saytlar va ma'lumotlar saqlanadigan doimiy yoqiq kompyuter." },
      { name: "Paket", desc: "Ma'lumotning kichik bo'lagi; har biri manzil va tartib raqamiga ega." },
      { name: "Protokol (HTTP/HTTPS)", desc: "Brauzer va server o'rtasidagi muloqot qoidalari." },
    ],
    specs: [
      { k: "Tezlik birligi", v: "Mbit/s (megabit/soniya)" },
      { k: "100 Mbit/s", v: "≈ 12,5 MB/s yuklash tezligi" },
      { k: "Ping", v: "Kechikish, ms (kam — yaxshi)" },
      { k: "HTTPS porti", v: "443" },
    ],
    facts: ["Mamlakatlar o'rtasidagi internet trafigining 95% dan ortig'i okean tagidagi optik kabellar orqali o'tadi.", "Internet va Web (veb-saytlar) bir narsa emas: veb — internetning bir xizmati."],
    tips: ["Tezlik sekin bo'lsa, avval routerni 30 soniyaga o'chirib-yoqing."],
  },
  {
    slug: "browser",
    title: "Brauzer va qidiruv",
    emoji: "🔍",
    tagline: "Saytlarni ochish, qidirish va havola (URL) tuzilishi",
    what:
      "Brauzer — veb-sahifalarni ochib ko'rsatuvchi dastur (Chrome, Edge, Firefox, Safari). Izlash tizimi (Google, Bing) esa internetdagi sahifalarni topishga yordam beradi. Havola (URL) har bir sahifaning aniq manzili.",
    how: [
      "Manzil satriga sayt nomi yoki qidiruv so'zini yozasiz.",
      "Brauzer manzil bo'lsa saytga o'tadi, aks holda izlash tizimiga yuboradi.",
      "Natijalar ro'yxatidan kerakli havolani tanlaysiz.",
      "Brauzer sahifa fayllarini yuklab, ularni ko'rsatadi va keshda saqlaydi.",
    ],
    parts: [
      { name: "Protokol (https://)", desc: "Ulanish usuli; https — shifrlangan, xavfsiz ulanish." },
      { name: "Subdomen va domen", desc: "www.example.uz: 'example.uz' asosiy domen, 'www' subdomen." },
      { name: "Yo'l (/darslar)", desc: "Saytning ichidagi aniq sahifa." },
      { name: "Parametr (?id=5)", desc: "Sahifaga qo'shimcha ma'lumot uzatadi." },
      { name: "Xatcho'p (Bookmark)", desc: "Sevimli sahifani saqlash (Ctrl + D)." },
      { name: "Cookie", desc: "Sayt qurilmangizda saqlaydigan kichik fayl (kirish holati, sozlamalar)." },
      { name: "Kesh", desc: "Sahifalar tezroq ochilishi uchun saqlangan nusxalar." },
      { name: "Qidiruv operatorlari", desc: "\"aniq ibora\", -so'z (chiqarib tashlash), site:edu.uz, filetype:pdf." },
    ],
    specs: [
      { k: "Yangi tab", v: "Ctrl + T" },
      { k: "Manzil satri", v: "Ctrl + L" },
      { k: "Tarix", v: "Ctrl + H" },
      { k: "Tarixni tozalash", v: "Ctrl + Shift + Del" },
    ],
    facts: ["Qidiruv natijalaridagi 'Reklama' belgili havolalar to'langan e'lonlardir.", "Inkognito rejim tarixni saqlamaydi, lekin provayder va sayt sizni baribir ko'radi."],
    tips: ["Ma'lumotni bitta manbaga tayanmay, 2–3 ishonchli saytda tekshiring."],
  },
  {
    slug: "email",
    title: "Elektron pochta (e-mail)",
    emoji: "📧",
    tagline: "Xat yozish, biriktirma yuborish va xat odobi",
    what:
      "Elektron pochta (e-mail) — internet orqali xat va fayllar yuboradigan xizmat. Har bir foydalanuvchi noyob manzilga ega: ism@domen.uz. Xat avval yuboruvchi pochta serveriga, keyin qabul qiluvchi serverga o'tadi va u yerda saqlanadi.",
    how: [
      "Xat yozib 'Yuborish' tugmasini bosasiz.",
      "Pochta dasturi xatni SMTP protokoli orqali sizning serveringizga uzatadi.",
      "Server xatni qabul qiluvchining serveriga jo'natadi.",
      "Qabul qiluvchi xatni IMAP/POP3 orqali o'z qurilmasida ochadi.",
    ],
    parts: [
      { name: "Kimga (To)", desc: "Asosiy qabul qiluvchi." },
      { name: "Nusxa (Cc)", desc: "Ma'lumot uchun nusxa oluvchilar; hamma bir-birini ko'radi." },
      { name: "Yashirin nusxa (Bcc)", desc: "Oluvchilar bir-birini ko'rmaydi. Ommaviy xatda kerak." },
      { name: "Mavzu (Subject)", desc: "Xat mazmunini qisqa ifodalovchi sarlavha." },
      { name: "Biriktirma (Attachment)", desc: "Xatga qo'shilgan fayl. Odatda 20–25 MB gacha." },
      { name: "Spam", desc: "Keraksiz ommaviy xatlar; ko'pincha alohida jildga tushadi." },
      { name: "SMTP / IMAP", desc: "Xat yuborish / qabul qilish protokollari." },
    ],
    specs: [
      { k: "Manzil", v: "ism@domen.uz" },
      { k: "Biriktirma limiti", v: "≈ 25 MB" },
      { k: "Ommaviy xat", v: "Bcc dan foydalaning" },
      { k: "Katta fayl", v: "Bulut havolasi yuboring" },
    ],
    facts: ["Birinchi elektron xat 1971-yilda yuborilgan va '@' belgisi shundan beri ishlatiladi."],
    tips: ["Mavzuni bo'sh qoldirmang.", "Muhim xatda biriktirma haqida matnda eslatib o'ting.", "Yuborishdan oldin oluvchi manzilini qayta tekshiring."],
  },
  {
    slug: "wifi",
    title: "Wi-Fi va uy tarmog'i",
    emoji: "📶",
    tagline: "Router, signal kuchi va tezlikni yaxshilash",
    what:
      "Wi-Fi qurilmalarni simsiz tarzda router orqali tarmoqqa ulaydi. Router (ko'pincha modem bilan birga) provayderdan kelgan internetni uydagi telefon, noutbuk, televizor o'rtasida taqsimlaydi.",
    how: [
      "Provayder kabeli modem/routerga keladi.",
      "Router radio to'lqinlar (2,4 yoki 5 GHz) orqali signal tarqatadi.",
      "Telefon yoki noutbuk tarmoq nomi (SSID) va parol bilan ulanadi.",
      "Router har qurilmaga ichki IP manzili beradi (DHCP).",
    ],
    parts: [
      { name: "SSID", desc: "Wi-Fi tarmog'ining nomi." },
      { name: "2,4 GHz", desc: "Masofaga yaxshi o'tadi, lekin sekinroq va shovqinli." },
      { name: "5 GHz", desc: "Tezroq, lekin devorlardan yomon o'tadi." },
      { name: "WPA2 / WPA3", desc: "Wi-Fi shifrlash standartlari. Hech qachon ochiq (parolsiz) qoldirmang." },
      { name: "Signal darajasi", desc: "Panjara sonidan bilinadi; devor va masofa susaytiradi." },
      { name: "Ping va tezlik", desc: "Tezlik Mbit/s da, kechikish ms da o'lchanadi." },
    ],
    specs: [
      { k: "Wi-Fi 5", v: "≈ 3,4 Gbit/s (nazariy)" },
      { k: "Wi-Fi 6", v: "≈ 9,6 Gbit/s (nazariy)" },
      { k: "Eng yaxshi joy", v: "Uyning markazida, balandroq" },
      { k: "Simli ulanish", v: "Ethernet — eng barqaror" },
    ],
    facts: ["Mikroto'lqinli pech va Bluetooth 2,4 GHz Wi-Fi ni xalaqit qilishi mumkin."],
    tips: ["Router standart parolini o'zgartiring.", "O'yin yoki video konferensiya uchun kabel orqali ulang."],
  },
  {
    slug: "cloud",
    title: "Bulutli xizmatlar",
    emoji: "☁️",
    tagline: "Google Drive, OneDrive va fayllarni sinxronlash",
    what:
      "Bulut — fayllaringiz internetdagi serverlarda saqlanishi. Shuning uchun ularga har qanday qurilmadan kirish va boshqalar bilan ulashish mumkin. Kompyuter buzilsa ham ma'lumot saqlanib qoladi.",
    how: [
      "Fayl kompyuterdagi bulut jildiga qo'yiladi.",
      "Dastur uni internet orqali serverga yuklaydi (sinxronlash).",
      "Boshqa qurilmangizda xuddi shu hisob bilan fayl avtomatik paydo bo'ladi.",
      "Ulashish havolasi orqali boshqalarga ko'rish yoki tahrirlash huquqi berasiz.",
    ],
    parts: [
      { name: "Google Drive", desc: "15 GB bepul; Google Docs/Sheets bilan birga tahrirlash." },
      { name: "OneDrive", desc: "Windows va Office bilan chuqur integratsiya." },
      { name: "Sinxronlash", desc: "Qurilmalar o'rtasida fayllarni avtomatik bir xil saqlash." },
      { name: "Ulashish huquqlari", desc: "Ko'ruvchi, Izohlovchi, Tahrirlovchi." },
      { name: "Oflayn rejim", desc: "Fayllarni internetsiz ochish uchun qurilmaga yuklab qo'yish." },
    ],
    specs: [
      { k: "Bepul hajm", v: "5 – 15 GB" },
      { k: "Kirish", v: "Hisob + 2 bosqichli tasdiq" },
      { k: "Ulashish", v: "Havola yoki elektron pochta orqali" },
      { k: "Zaxira", v: "Bulut — qo'shimcha nusxa" },
    ],
    facts: ["Bulut 'havoda' emas — u katta ma'lumot markazlaridagi haqiqiy kompyuterlar."],
    tips: ["Ulashish havolasini 'Hamma ko'ra oladi' qilishdan oldin o'ylab ko'ring.", "Bulut hisobingizga 2FA yoqing."],
  },
];

export const securityLessons: Lesson[] = [
  {
    slug: "passwords",
    title: "Parollar va 2 bosqichli tasdiq",
    emoji: "🔑",
    tagline: "Kuchli parol yaratish va hisoblarni himoya qilish",
    what:
      "Parol — hisobingizning kaliti. Zaif yoki takrorlangan parol hisobingiz o'g'irlanishining eng ko'p sababi. Kuchli parol uzun va noyob bo'lishi, qo'shimcha himoya sifatida 2 bosqichli tasdiq (2FA) yoqilishi kerak.",
    how: [
      "Hujumchi parolni taxmin qiladi yoki mashhur parollar ro'yxatidan (lug'at) sinab ko'radi.",
      "Parol qisqa bo'lsa, barcha kombinatsiyalar (brute force) soniyalarda sinab chiqiladi.",
      "Parol bir saytdan o'g'irlansa, boshqa saytlarga ham sinab ko'riladi.",
      "2FA bo'lsa, parol bilgan hujumchi ham kodsiz kira olmaydi.",
    ],
    parts: [
      { name: "Kuchli parol", desc: "Kamida 12–16 belgi: katta/kichik harf, raqam, belgi. Yoki 4–5 tasodifiy so'zdan iborat ibora." },
      { name: "Noyoblik", desc: "Har bir hisob uchun alohida parol." },
      { name: "Parol menejeri", desc: "Bitwarden, 1Password kabi dastur — parollarni xavfsiz saqlab, o'zi yaratadi." },
      { name: "2FA / MFA", desc: "Parol + qo'shimcha tasdiq (SMS, authenticator ilova, xavfsizlik kaliti)." },
      { name: "Authenticator ilova", desc: "Google/Microsoft Authenticator — SMS dan xavfsizroq bir martalik kodlar." },
      { name: "Passkey", desc: "Parolsiz, barmoq izi/yuz bilan kirish texnologiyasi." },
    ],
    specs: [
      { k: "Minimal uzunlik", v: "12+ belgi" },
      { k: "Parolni almashtirish", v: "Faqat buzilsa yoki shubha bo'lsa" },
      { k: "Eng yaxshi 2FA", v: "Xavfsizlik kaliti / authenticator" },
      { k: "Hech qachon", v: "Parolni birovga aytmang" },
    ],
    facts: ["Eng ko'p ishlatiladigan parollar: 123456, password, qwerty.", "8 belgili oddiy parol zamonaviy kompyuterda soatlarda, 16 belgili tasodifiy parol esa millionlab yilda buziladi."],
    tips: ["Shaxsiy ma'lumot (tug'ilgan sana, ism) parolda ishlatilmasin.", "Parolni qog'ozga yozib, ochiq joyda qoldirmang."],
    warns: ["Quyidagi parol tekshirgichga haqiqiy parolingizni yozmang — o'ylab topilgan namuna kiriting."],
  },
  {
    slug: "phishing",
    title: "Fishing (phishing) va firibgarlik",
    emoji: "🎣",
    tagline: "Soxta xat va saytlarni qanday aniqlash mumkin",
    what:
      "Fishing — firibgarlar o'zini bank, ijtimoiy tarmoq yoki tanish shaxs qilib ko'rsatib, parol, karta raqami yoki pul olishga urinishi. Bu texnik hujum emas, odamni aldashga qaratilgan (ijtimoiy muhandislik).",
    how: [
      "Sizga 'hisobingiz bloklandi' kabi shoshilinch xabar keladi.",
      "Xabarda soxta sayt havolasi bo'ladi, u asl saytga o'xshaydi.",
      "Soxta saytga login-parol yoki karta ma'lumotini kiritasiz.",
      "Firibgar ma'lumotni olib, hisobingizga kiradi yoki pulni yechadi.",
    ],
    parts: [
      { name: "Soxta elektron xat", desc: "Yuboruvchi manzili asl kompaniyaga o'xshash, lekin bir harf farq qiladi." },
      { name: "Soxta sayt", desc: "Dizayni asl saytdek, domeni boshqa (bank-uz.xyz)." },
      { name: "Smishing", desc: "SMS orqali fishing: 'kartangiz bloklandi, havolani bosing'." },
      { name: "Vishing", desc: "Telefon orqali bank xodimi bo'lib aldash. Kod va parol so'raydi." },
      { name: "Ijtimoiy muhandislik", desc: "Qo'rqitish, shoshiltirish yoki mukofot va'dasi bilan aldash." },
    ],
    specs: [
      { k: "Birinchi belgi", v: "Shoshiltirish / qo'rqitish" },
      { k: "Ikkinchi belgi", v: "Noma'lum domen" },
      { k: "Uchinchi belgi", v: "Imlo xatolari" },
      { k: "Hech qachon", v: "SMS kodini birovga bermang" },
    ],
    facts: ["Bank hech qachon telefon orqali karta CVV kodi yoki SMS kodini so'ramaydi."],
    tips: ["Havolani bosishdan oldin sichqonchani ustiga olib borib, haqiqiy manzilni ko'ring.", "Shubha bo'lsa, rasmiy ilova yoki raqam orqali o'zingiz bog'laning."],
    warns: ["SMS-kod, parol yoki karta CVV kodini hech kimga, hatto 'bank xodimi'ga ham aytmang."],
  },
  {
    slug: "malware",
    title: "Viruslar va antivirus",
    emoji: "🦠",
    tagline: "Zararli dasturlar turlari va himoya choralari",
    what:
      "Zararli dastur (malware) — kompyuteringizga zarar yetkazish, ma'lumot o'g'irlash yoki sizni kuzatish uchun yozilgan dastur. Odatda zararli fayl yuklash, soxta havola yoki yangilanmagan tizim orqali kiradi.",
    how: [
      "Siz zararli faylni yuklab ochasiz yoki havolani bosasiz.",
      "Dastur yashirincha ishga tushib, tizimga joylashadi.",
      "U fayllarni shifrlaydi, parol o'g'irlaydi yoki kompyuterni sekinlashtiradi.",
      "Antivirus imzo va xatti-harakat tahlili bilan bunday dasturni topib, ajratib qo'yadi.",
    ],
    parts: [
      { name: "Virus", desc: "Boshqa fayllarga yopishib tarqaladi." },
      { name: "Troyan", desc: "Foydali dastur niqobida kiradi, keyin zarar yetkazadi." },
      { name: "Qurt (worm)", desc: "Tarmoq orqali o'zi tarqaladi." },
      { name: "Josus dastur (spyware)", desc: "Siz yozgan narsa va harakatlarni yashirincha kuzatadi." },
      { name: "Reklama dasturi (adware)", desc: "Ko'p reklama chiqaradi, brauzerni o'zgartiradi." },
      { name: "Ransomware", desc: "Fayllarni shifrlab, ochish uchun pul talab qiladi." },
      { name: "Antivirus", desc: "Windows Defender yoki boshqa: fayllarni skanerlaydi va bloklaydi." },
    ],
    specs: [
      { k: "Windows himoyasi", v: "Microsoft Defender (o'rnatilgan)" },
      { k: "Yangilanish", v: "Avtomatik yoqilgan bo'lsin" },
      { k: "Skanerlash", v: "Haftada bir marta to'liq" },
      { k: "Dastur manbasi", v: "Faqat rasmiy sayt/do'kon" },
    ],
    facts: ["Crack va 'bepul litsenziyali' dasturlar zararli dastur tarqatishning eng ko'p yo'li."],
    tips: ["Noma'lum .exe, .zip fayllarni ochmang.", "Muhim fayllarning zaxira nusxasi ransomware dan eng yaxshi himoya."],
  },
  {
    slug: "network-safety",
    title: "Xavfsiz internet: HTTPS va ochiq Wi-Fi",
    emoji: "🔒",
    tagline: "Qulf belgisi, shifrlash va VPN",
    what:
      "HTTPS brauzer va sayt o'rtasidagi ma'lumotni shifrlaydi, shuning uchun uni yo'lda kimdir ushlab olsa ham o'qiy olmaydi. Ochiq Wi-Fi (kafe, aeroport)da esa boshqalar trafigingizni kuzatishi mumkin, shuning uchun ehtiyotkor bo'lish kerak.",
    how: [
      "Brauzer sayt bilan 'qo'l siqish' (TLS) qiladi va sertifikatni tekshiradi.",
      "Ikki tomon umumiy shifrlash kaliti kelishadi.",
      "Barcha ma'lumot shifrlangan holda uzatiladi.",
      "VPN esa butun trafigingizni qo'shimcha shifrlangan tunnelda yuboradi.",
    ],
    parts: [
      { name: "HTTPS va qulf belgisi", desc: "Ulanish shifrlangan. Lekin qulf saytning ishonchli ekanini kafolatlamaydi." },
      { name: "SSL/TLS sertifikat", desc: "Sayt shaxsini tasdiqlovchi raqamli hujjat." },
      { name: "Ochiq Wi-Fi xavfi", desc: "Soxta nuqta (Evil Twin) yoki trafik kuzatuvi mumkin." },
      { name: "VPN", desc: "Trafikni shifrlab, boshqa server orqali yo'naltiradi." },
      { name: "Brauzer ogohlantirishi", desc: "'Ulanish xavfsiz emas' chiqsa, ma'lumot kiritmang." },
    ],
    specs: [
      { k: "Xavfsiz belgi", v: "https:// + qulf" },
      { k: "Ochiq Wi-Fi da", v: "Bank va parol kiritishdan saqlaning" },
      { k: "Uy routeri", v: "WPA2/WPA3 parol" },
      { k: "VPN", v: "Ishonchli provayder tanlang" },
    ],
    facts: ["Hozir saytlarning aksariyati HTTPS da; faqat HTTP bo'lsa — brauzer 'Xavfsiz emas' deydi."],
    tips: ["Ochiq Wi-Fi o'rniga telefon hotspotidan foydalaning.", "Bank ilovalarini faqat rasmiy do'kondan o'rnating."],
  },
  {
    slug: "backup",
    title: "Zaxira nusxa va maxfiylik",
    emoji: "🛡️",
    tagline: "3-2-1 qoidasi, yangilanishlar va shaxsiy ma'lumotni saqlash",
    what:
      "Disk buziladi, kompyuter o'g'irlanadi, virus fayllarni shifrlaydi — shuning uchun muhim ma'lumotning zaxira nusxasi bo'lishi shart. Shuningdek, shaxsiy ma'lumotingizni ijtimoiy tarmoq va ilovalarda ehtiyot qilish kerak.",
    how: [
      "Muhim fayllarni aniqlang (hujjat, rasm, loyihalar).",
      "Ularni 3-2-1 qoidasi bo'yicha nusxalang.",
      "Nusxalashni avtomatlashtiring (File History, bulut sinxronlash).",
      "Vaqti-vaqti bilan zaxiradan fayl tiklab ko'rib, ishlashini tekshiring.",
    ],
    parts: [
      { name: "3-2-1 qoidasi", desc: "3 ta nusxa, 2 xil muhitda (kompyuter + tashqi disk), 1 tasi boshqa joyda (bulut)." },
      { name: "Tashqi disk", desc: "Arzon va tez, lekin uni ham yo'qotish mumkin." },
      { name: "Bulutli zaxira", desc: "Boshqa joyda saqlanadi; kompyuter yo'qolsa ham xavfsiz." },
      { name: "Yangilanishlar", desc: "Tizim va dasturlardagi xavfsizlik teshiklarini yopadi." },
      { name: "Disk shifrlash", desc: "BitLocker (Windows) — kompyuter o'g'irlansa ham fayllarni o'qib bo'lmaydi." },
      { name: "Maxfiylik sozlamalari", desc: "Ijtimoiy tarmoqda kim nimani ko'rishini cheklang." },
    ],
    specs: [
      { k: "Nusxalar soni", v: "3" },
      { k: "Muhit turi", v: "2 xil" },
      { k: "Boshqa joyda", v: "1 ta" },
      { k: "Tekshirish", v: "Oyiga bir marta tiklab ko'ring" },
    ],
    facts: ["Zaxirasi bo'lmagan ma'lumot — hali yo'qolmagan ma'lumotdir."],
    tips: ["Windows yangilanishlarini kechiktirmang.", "Ijtimoiy tarmoqqa uy manzili, hujjat va bilet rasmlarini joylamang."],
  },
];

export const internetBySlug = (s: string) => internetLessons.find((l) => l.slug === s);
export const securityBySlug = (s: string) => securityLessons.find((l) => l.slug === s);
