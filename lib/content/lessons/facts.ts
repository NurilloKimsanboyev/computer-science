// «Bilasizmi?» — har kuni bitta qiziq fakt va u haqida batafsil o'rganish mumkin bo'lgan dars.
// Faqat tekshirilgan, umumiy ma'lum faktlar. Yangi fakt qo'shish: ro'yxat oxiriga bitta qator.
export type Fact = { tag: string; t: string; href: string; cta: string };

export const FACTS: Fact[] = [
  { tag: "⌨️ Klaviatura", t: "QWERTY tartibi 1870-yillarda yozuv mashinalari uchun o'ylab topilgan — kompyuterlardan yuz yil oldin.", href: "/typing/learn/home1", cta: "10 barmoq bilan yozishni boshlash" },
  { tag: "⌨️ Klaviatura", t: "F va J tugmalaridagi kichik bo'rtiqlar — barmoqlarni klaviaturaga qaramasdan bosh qatorga qo'yish uchun.", href: "/typing/learn/home1", cta: "Bosh qator darsi" },
  { tag: "⌨️ Tez yozish", t: "Ko'pchilik odamlar daqiqasiga taxminan 40 so'z yozadi. 10 barmoq usuli bilan bu ko'rsatkichni ancha oshirish mumkin.", href: "/typing/test", cta: "Tezligingizni o'lchang" },
  { tag: "💾 Xotira", t: "1 bayt — 8 bit. Bitta lotin harfi odatda 1 bayt joy egallaydi, emoji esa 4 baytgacha.", href: "/files/file-system", cta: "Fayllar qanday saqlanadi" },
  { tag: "🗑️ Fayllar", t: "Faylni o'chirganda ma'lumot darhol yo'qolmaydi: diskdagi joy «bo'sh» deb belgilanadi. Ustidan yozilmaguncha uni tiklash mumkin bo'ladi.", href: "/files/deletion", cta: "O'chirilganda nima bo'ladi" },
  { tag: "🧠 RAM", t: "Tezkor xotira (RAM) dagi ma'lumotlar kompyuter o'chishi bilan yo'qoladi — shuning uchun hujjatni saqlash kerak.", href: "/hardware/ram", cta: "RAM haqida dars" },
  { tag: "⚡ SSD", t: "SSD'da aylanadigan disk ham, harakatlanuvchi qism ham yo'q — shuning uchun u HDD'dan bir necha barobar tez ishlaydi.", href: "/hardware/storage", cta: "HDD va SSD farqi" },
  { tag: "🔧 Protsessor", t: "3 GHz chastotali protsessor sekundiga 3 milliard takt bajaradi.", href: "/hardware/cpu", cta: "Protsessor qanday ishlaydi" },
  { tag: "❄️ Sovutish", t: "Termopasta protsessor va sovutgich orasidagi mayda havo bo'shliqlarini to'ldiradi — havo issiqlikni yomon o'tkazadi.", href: "/hardware/cooling", cta: "Sovutish tizimi" },
  { tag: "🔌 Portlar", t: "USB-C ulagichini ikkala tomoni bilan ham ulash mumkin — u simmetrik qilib yasalgan.", href: "/hardware/ports", cta: "Portlar va ulagichlar" },
  { tag: "🖥️ Monitor", t: "60 Hz monitor tasvirni sekundiga 60 marta yangilaydi, 144 Hz monitor esa 144 marta — harakat silliqroq ko'rinadi.", href: "/hardware/monitor", cta: "Monitor tanlash" },
  { tag: "🔋 Quvvat bloki", t: "Quvvat blokidagi «80 PLUS» belgisi uning elektrni kam isrof qilishini bildiradi: kamida 80% energiya foydali ishga ketadi.", href: "/hardware/psu", cta: "Quvvat bloki haqida" },
  { tag: "⚡ Shortkey", t: "Ctrl + Shift + T brauzerda tasodifan yopilgan oxirgi tabni qayta ochadi.", href: "/shortcuts", cta: "Foydali shortkeylar" },
  { tag: "⚡ Shortkey", t: "Windows'da Win + Shift + S ekranning istalgan qismini rasmga oladi.", href: "/shortcuts", cta: "Foydali shortkeylar" },
  { tag: "⚡ Shortkey", t: "Windows'da Win + V oxirgi nusxa olingan narsalar ro'yxatini ochadi — faqat oxirgisi emas.", href: "/shortcuts", cta: "Foydali shortkeylar" },
  { tag: "⚡ Shortkey", t: "Ctrl + Z — bekor qilish, Ctrl + Y — qaytarish. Ko'p dasturlarda ular bir necha qadam orqaga ishlaydi.", href: "/shortcuts", cta: "Foydali shortkeylar" },
  { tag: "📊 Excel", t: "Excel varag'ida 1 048 576 ta qator va 16 384 ta ustun bor.", href: "/office/excel", cta: "Excel darsi" },
  { tag: "📊 Excel", t: "Formulada katak manzilini yozib F4 ni bossangiz, u $A$1 ko'rinishidagi mutlaq havolaga aylanadi.", href: "/office/excel", cta: "Excel formulalari" },
  { tag: "📊 Excel", t: "Excel'da Ctrl + ; katakka bugungi sanani qo'yadi.", href: "/office/excel", cta: "Excel darsi" },
  { tag: "📝 Word", t: "Word'da matnni belgilab Shift + F3 bossangiz, harflar katta-kichikka almashadi.", href: "/office/word", cta: "Word darsi" },
  { tag: "🔒 Xavfsizlik", t: "Manzildagi HTTPS ning «S» harfi — Secure: sayt bilan almashilgan ma'lumot shifrlanadi.", href: "/security/network-safety", cta: "Xavfsiz internet" },
  { tag: "🔒 Parollar", t: "«123456» ko'p yillardan beri eng ko'p ishlatiladigan parollar ro'yxatida yetakchi — uni bir soniyada topishadi.", href: "/security/passwords", cta: "Kuchli parol yaratish" },
  { tag: "🔒 Parollar", t: "Ikki bosqichli tasdiq yoqilgan bo'lsa, parolingiz o'g'irlansa ham begona odam hisobingizga kira olmaydi.", href: "/security/passwords", cta: "2 bosqichli tasdiq" },
  { tag: "🎣 Fishing", t: "«Phishing» so'zi inglizcha «fishing» — baliq ovlashdan olingan: firibgar xat yoki sayt bilan «qarmoq tashlaydi».", href: "/security/phishing", cta: "Firibgarlikni tanish" },
  { tag: "🎣 Fishing", t: "Bank xodimlari SMS kod yoki karta PIN kodini hech qachon so'ramaydi. So'rashsa — bu firibgar.", href: "/security/phishing", cta: "Firibgarlikdan himoya" },
  { tag: "💾 Zaxira", t: "Zaxira nusxaning «3-2-1» qoidasi: 3 ta nusxa, 2 xil qurilmada, 1 tasi boshqa joyda.", href: "/security/backup", cta: "Zaxira nusxa olish" },
  { tag: "🌐 Tarmoq", t: "IPv4 manzil 4 ta sondan iborat, har biri 0 dan 255 gacha. Jami taxminan 4,3 milliard manzil — shuning uchun IPv6 kerak bo'ldi.", href: "/networks/ip", cta: "IP manzil haqida" },
  { tag: "🌐 Tarmoq", t: "127.0.0.1 manzili har doim kompyuterning o'zini bildiradi — uni «localhost» deyishadi.", href: "/networks/ip", cta: "IP manzil haqida" },
  { tag: "🌐 Tarmoq", t: "«ping» buyrug'i o'z nomini suv osti kemalaridagi sonar tovushidan olgan.", href: "/networks/tools", cta: "Tarmoqni tekshirish" },
  { tag: "📶 Wi-Fi", t: "2,4 GHz Wi-Fi devorlardan yaxshiroq o'tadi va uzoqqa yetadi, 5 GHz esa tezroq, lekin qisqa masofada ishlaydi.", href: "/internet/wifi", cta: "Wi-Fi va uy tarmog'i" },
  { tag: "✉️ E-mail", t: "Birinchi elektron xatni 1971-yilda Rey Tomlinson yuborgan. Manzildagi @ belgisini ham aynan u tanlagan.", href: "/internet/email", cta: "Elektron pochta darsi" },
  { tag: "🌐 Internet", t: "DNS — internetning «telefon kitobi»: sayt nomini kompyuter tushunadigan IP manzilga aylantiradi.", href: "/internet/how", cta: "Internet qanday ishlaydi" },
  { tag: "💻 Dasturlash", t: "«Algoritm» so'zi buyuk vatandoshimiz Muhammad al-Xorazmiy nomidan kelib chiqqan.", href: "/programming/algorithm", cta: "Algoritm nima?" },
  { tag: "💻 Dasturlash", t: "1947-yilda Mark II kompyuteri ichidan haqiqiy kuya topilgan — dasturdagi xatoni «bug» (hasharot) deyish shundan ommalashgan.", href: "/programming/algorithm", cta: "Dasturlashni boshlash" },
  { tag: "💻 Dasturlash", t: "Python tili nomini ilondan emas, britaniyalik «Monty Python» komediya guruhidan olgan.", href: "/programming/playground", cta: "Python'ni sinab ko'ring" },
  { tag: "💻 Dasturlash", t: "JavaScript'ning birinchi versiyasi 1995-yilda atigi 10 kunda yozilgan.", href: "/programming/js-web", cta: "JavaScript darsi" },
  { tag: "💻 Veb", t: "HTML va birinchi veb-saytni Tim Berners-Li 1990–1991-yillarda yaratgan.", href: "/programming/html", cta: "HTML darsi" },
  { tag: "🤖 SI", t: "Til modellari matnni so'zma-so'z emas, «token»larga bo'lib o'qiydi — uzun so'z bir nechta tokenga bo'linishi mumkin.", href: "/ai/what", cta: "SI qanday ishlaydi" },
  { tag: "🤖 SI", t: "SI ba'zan noto'g'ri ma'lumotni ham ishonch bilan aytadi — buni «gallyutsinatsiya» deyishadi. Muhim faktlarni doim tekshiring.", href: "/ai/safety", cta: "SI'dan to'g'ri foydalanish" },
  { tag: "🤖 SI", t: "Promptga 1–2 ta namuna qo'shsangiz (few-shot), SI kerakli formatni ancha aniq tushunadi.", href: "/ai/prompt-examples", cta: "Misollar bilan prompt" },
  { tag: "🤖 SI", t: "Mashina «o'ylay oladimi?» degan savolni tekshirish uchun Alan Tyuring 1950-yilda o'z testini taklif qilgan.", href: "/ai/what", cta: "SI tarixi va asoslari" },
  { tag: "🇬🇧 Ingliz tili", t: "Ingliz tilida «I» (men) olmoshi gapning qayerida bo'lmasin, doim katta harf bilan yoziladi.", href: "/english/grammar/a1-02", cta: "Olmoshlar darsi" },
  { tag: "🇬🇧 Ingliz tili", t: "«a» yoki «an» harfga emas, tovushga qarab tanlanadi: an hour (h o'qilmaydi), a university (/ju/ bilan boshlanadi).", href: "/english/grammar/a1-03", cta: "a / an darsi" },
  { tag: "🇬🇧 Ingliz tili", t: "Ingliz tilida eng ko'p ishlatiladigan so'z — «the».", href: "/english/words/v01", cta: "Lug'atni boshlash" },
  { tag: "🇬🇧 Ingliz tili", t: "Ingliz alifbosida 26 ta harf bor, lekin tilda 40 dan ortiq tovush mavjud — shuning uchun so'zni tinglab o'rganish muhim.", href: "/english/words/v01", cta: "Eshitib o'rganish" },
  { tag: "🇬🇧 Ingliz tili", t: "«go» fe'lining o'tgan shakli «went» boshqa, eski «wend» fe'lidan olingan — shuning uchun u umuman o'xshamaydi.", href: "/english/grammar/a2-03", cta: "Noto'g'ri fe'llar" },
  { tag: "🇬🇧 Ingliz tili", t: "Present Simple'da he / she / it bilan fe'lga -s qo'shiladi: I work → she works.", href: "/english/grammar/a1-05", cta: "Present Simple darsi" },
  { tag: "🧠 O'rganish", t: "So'zni takrorlash oralig'ini asta uzaytirib borsangiz (1 → 2 → 4 → 7 kun), u uzoq muddatli xotiraga o'tadi.", href: "/english/review", cta: "Takrorlashni boshlash" },
];

/** Toshkent sanasi bo'yicha kun raqami → shu kungi fakt indeksi */
export function factIndexFor(t = Date.now()): number {
  const day = Math.floor((t + 5 * 3600_000) / 86400_000);
  return ((day % FACTS.length) + FACTS.length) % FACTS.length;
}
