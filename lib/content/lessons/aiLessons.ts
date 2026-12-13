import type { Lesson } from "./topics";

export type AiLesson = Lesson & {
  /** Prompt laboratoriyasidagi boshlang'ich prompt */
  lab: string;
  /** Laboratoriyadagi vazifa */
  task: string;
};

export const aiLessons: AiLesson[] = [
  {
    slug: "what",
    title: "Sun'iy intellekt va til modellari qanday ishlaydi",
    emoji: "🧠",
    tagline: "ChatGPT va Claude \"o'ylaydimi\"? Ichkarida nima bo'ladi",
    what:
      "Bugungi AI yordamchilar — katta til modellari (LLM). Ular internetdagi ulkan matnlar asosida o'qitilgan va berilgan matndan keyin qaysi so'z kelishi ehtimolini juda yaxshi bashorat qiladi. Shu oddiy g'oya ustiga qurilgan model savolga javob berish, matn yozish, tarjima, kod yozish kabi ishlarni bajaradi. Lekin u inson kabi \"biladi\" emas: ba'zan ishonch bilan xato gapiradi.",
    how: [
      "Siz yozgan matn (prompt) kichik bo'laklarga — tokenlarga bo'linadi.",
      "Model har bir qadamda keyingi tokenni ehtimollik asosida tanlaydi va javobni so'zma-so'z quradi.",
      "Model faqat o'qitilgan ma'lumot va siz bergan kontekstga tayanadi; internetni o'zi ko'rmaydi (qidiruv vositasi ulanmagan bo'lsa).",
      "Javob sifati ko'p jihatdan prompt sifatiga bog'liq: aniq so'rov — aniq javob.",
      "Model xato qilishi mumkin (gallyutsinatsiya), shuning uchun muhim faktlarni tekshirish shart.",
    ],
    parts: [
      { name: "Sun'iy intellekt (AI)", desc: "Inson aqliga xos vazifalarni bajaradigan dasturlar umumiy nomi." },
      { name: "Mashinali o'qitish", desc: "Dastur qoidalarni misollardan o'zi o'rganadi." },
      { name: "LLM", desc: "Katta til modeli: matnni tushunish va yaratish uchun o'qitilgan neyron tarmoq." },
      { name: "Prompt", desc: "AI ga beriladigan ko'rsatma yoki savol." },
      { name: "Token", desc: "Matn bo'lagi (so'z yoki so'z qismi); AI narxi va xotirasi tokenlarda o'lchanadi." },
      { name: "Kontekst oynasi", desc: "Model bir vaqtda \"ko'ra\" oladigan matn hajmi." },
      { name: "Gallyutsinatsiya", desc: "Model ishonch bilan noto'g'ri ma'lumot to'qib chiqarishi." },
    ],
    specs: [
      { k: "Kuchli tomoni", v: "Matn, tushuntirish, g'oya, kod" },
      { k: "Zaif tomoni", v: "Aniq faktlar, yangi voqealar, hisob" },
      { k: "Qoidasi", v: "Natijani doim tekshiring" },
      { k: "Javobni o'zgartirish", v: "Promptni aniqlashtiring" },
    ],
    facts: ["Til modeli bir xil savolga har safar biroz boshqacha javob berishi mumkin — bu xato emas, uning ishlash tabiati."],
    tips: ["AI ni \"hamma narsani biladigan oracle\" emas, \"tez ishlaydigan, lekin tekshirilishi kerak bo'lgan yordamchi\" deb qabul qiling."],
    lab: "Sun'iy intellekt nima ekanini 12 yoshli bolaga 3 ta jumlada, hayotiy misol bilan tushuntirib ber.",
    task: "Promptni o'zgartirib, xuddi shu mavzuni (1) buvingizga, (2) dasturchiga tushuntirishni so'rang. Javoblar qanday farq qildi?",
  },
  {
    slug: "tools",
    title: "AI vositalari: qaysi biri nima uchun",
    emoji: "🧰",
    tagline: "Chat yordamchilar, rasm, ovoz, kod va ofis vositalari",
    what:
      "AI vositalari ko'p, lekin ularni bir necha turga ajratish mumkin: umumiy chat yordamchilar (ChatGPT, Claude, Gemini, Copilot), rasm yaratuvchilar, ovoz va video vositalari, dasturchilar uchun kod yordamchilari hamda Office, pochta kabi dasturlarga o'rnatilgan AI. To'g'ri vositani tanlash vaqt va pulni tejaydi.",
    how: [
      "Vazifani aniqlang: matn, rasm, jadval, kod yoki ovozmi?",
      "Shu turdagi vositani tanlang; ko'pchiligining bepul tarifi bor.",
      "Bir xil promptni 2 ta vositada sinab, natijani solishtiring.",
      "Maxfiy ma'lumot bilan ishlashdan oldin vositaning maxfiylik qoidalarini o'qing.",
      "O'zingizga qulay 1–2 vositani tanlab, chuqur o'rganing.",
    ],
    parts: [
      { name: "Chat yordamchilar", desc: "Savol-javob, matn, tahlil, reja: ChatGPT, Claude, Gemini, Copilot." },
      { name: "Rasm generatorlari", desc: "Matn tavsifidan rasm yaratadi." },
      { name: "Ovoz va video", desc: "Matnni ovozga aylantirish, subtitr, video tahrir." },
      { name: "Kod yordamchilari", desc: "Dasturchilarga kod yozish va xato topishda yordam beradi." },
      { name: "O'rnatilgan AI", desc: "Word, Excel, Gmail, telefon klaviaturasi ichidagi AI funksiyalar." },
      { name: "Fayl bilan ishlash", desc: "PDF, rasm yoki jadvalni yuklab, u bo'yicha savol berish." },
    ],
    specs: [
      { k: "Bepul tarif", v: "Ko'pchiligida bor, cheklangan" },
      { k: "O'zbek tili", v: "Yirik modellar yaxshi tushunadi" },
      { k: "Fayl yuklash", v: "PDF, rasm, jadval" },
      { k: "Tanlash mezoni", v: "Vazifa + sifat + maxfiylik" },
    ],
    facts: ["Bir xil vazifada turli modellar turlicha kuchli: biri matnda, boshqasi kodda yoki rasmlarni tahlil qilishda yaxshiroq bo'lishi mumkin."],
    tips: ["Ishonchli bo'lmagan \"bepul ChatGPT\" sayt va botlariga parol yoki shaxsiy ma'lumot kiritmang — ular firibgar bo'lishi mumkin."],
    lab: "Men kompyuter savodxonligi kursi talabasiman. Menga 4 xil vazifa uchun (xat yozish, rasm yaratish, Excel formulasi, taqdimot rejasi) qanday turdagi AI vositasi mosligini jadval ko'rinishida tushuntir.",
    task: "O'zingizning kundalik 3 ta ishingizni yozing va AI dan har biri uchun qaysi turdagi vosita va qanday prompt yordam berishini so'rang.",
  },
  {
    slug: "prompt-basics",
    title: "Yaxshi promptning 5 tarkibiy qismi",
    emoji: "🧩",
    tagline: "Rol, vazifa, kontekst, format va cheklovlar",
    what:
      "Prompt engineering — AI dan kerakli natijani olish uchun ko'rsatmani to'g'ri yozish san'ati. \"Insho yoz\" degan prompt o'rtacha natija beradi. \"Sen tajribali o'qituvchisan. 9-sinf o'quvchilari uchun, internet xavfsizligi haqida, 200 so'zli, 3 ta maslahatli insho yoz\" degan prompt esa aniq natija beradi. Farq — tafsilotlarda.",
    how: [
      "Rol: AI kim bo'lib javob bersin? (\"Sen tajribali HR mutaxassisisan\")",
      "Vazifa: aniq nima qilish kerak? Fe'l bilan boshlang: yoz, tushuntir, solishtir, tuzat.",
      "Kontekst: kim uchun, nima maqsadda, qanday vaziyatda?",
      "Format: ro'yxat, jadval, 3 ta abzats, 100 so'z, rasmiy uslub…",
      "Cheklovlar: nima bo'lmasin (\"murakkab atamalarsiz\", \"faqat o'zbek tilida\").",
    ],
    parts: [
      { name: "Rol", desc: "AI qaysi mutaxassis nuqtai nazaridan javob berishi." },
      { name: "Vazifa", desc: "Aniq harakat: nima qilinsin." },
      { name: "Kontekst", desc: "Auditoriya, maqsad, mavjud ma'lumotlar." },
      { name: "Format", desc: "Javobning ko'rinishi va hajmi." },
      { name: "Cheklovlar", desc: "Nima qilinmasin yoki qanday chegaralar bor." },
      { name: "Iteratsiya", desc: "Javobni ko'rib, promptni aniqlashtirib qayta so'rash." },
    ],
    specs: [
      { k: "Yomon", v: "\"Rezyume yoz\"" },
      { k: "Yaxshi", v: "Rol + vazifa + kontekst + format" },
      { k: "Uzunlik", v: "Aniq bo'lsa, uzun prompt — yaxshi" },
      { k: "Til", v: "Qaysi tilda javob kerakligini ayting" },
    ],
    facts: ["Ko'pincha natijani yaxshilash uchun boshqa AI emas, aniqroq prompt kerak bo'ladi."],
    tips: ["AI dan o'zi so'rang: \"Bu vazifani yaxshi bajarishing uchun mendan qanday ma'lumot kerak?\""],
    lab: "Rezyume yozib ber.",
    task: "Yuqoridagi zaif promptni 5 qismdan foydalanib qayta yozing (kim uchun, qaysi lavozimga, qanday tajriba, qanday formatda). Ikkala natijani solishtiring va \"Promptimni baholash\" tugmasini bosing.",
  },
  {
    slug: "prompt-examples",
    title: "Misollar bilan o'rgatish (few-shot)",
    emoji: "🎯",
    tagline: "Kerakli uslub va formatni namuna orqali ko'rsatish",
    what:
      "Ba'zan nima kerakligini tushuntirishdan ko'ra, 1–3 ta namuna ko'rsatish osonroq. Bu usul few-shot (bir necha misol bilan) deyiladi. AI namunadagi uslub, uzunlik va formatni takrorlaydi. Masalan, mahsulot tavsiflari, test savollari yoki ijtimoiy tarmoq postlarini bir xil uslubda yozish uchun juda qulay.",
    how: [
      "Vazifani qisqa tushuntiring.",
      "1–3 ta yaxshi namuna bering (kirish → natija ko'rinishida).",
      "Namunalarni aniq ajrating: \"Misol 1:\", \"Misol 2:\" yoki uchta tirnoq bilan.",
      "Oxirida yangi kirish ma'lumotini bering va \"xuddi shu uslubda\" deb so'rang.",
      "Natija mos kelmasa, namunani aniqroq qiling yoki yana bitta qo'shing.",
    ],
    parts: [
      { name: "Zero-shot", desc: "Misolsiz, faqat ko'rsatma bilan so'rash." },
      { name: "One-shot / few-shot", desc: "Bir yoki bir necha namuna bilan so'rash." },
      { name: "Ajratuvchilar", desc: "### , \"\"\" yoki <misol> kabi belgilar bilan qismlarni ajratish." },
      { name: "Shablon", desc: "Bo'sh joylari bor tayyor prompt: [mahsulot], [narx]." },
      { name: "Uslub", desc: "Rasmiy, samimiy, qisqa, hazilomuz…" },
    ],
    specs: [
      { k: "Optimal misollar soni", v: "1–3 ta" },
      { k: "Misollar", v: "Turli xil, lekin bir xil formatda" },
      { k: "Qachon kerak", v: "Format/uslub muhim bo'lsa" },
      { k: "Xavf", v: "AI misolni ko'chirib qo'yishi" },
    ],
    facts: ["Few-shot usuli AI ni qayta o'qitmasdan, faqat prompt orqali yangi vazifaga \"moslashtirish\" imkonini beradi."],
    tips: ["Namunalarni o'zingiz yaxshi deb hisoblagan haqiqiy ishlardan oling — AI ularning sifatini takrorlaydi."],
    lab: `Kurs e'lonlari uchun qisqa Telegram post yoz. Uslub quyidagi misoldek bo'lsin.

Misol:
Kurs: Kompyuter savodxonligi
Post: 💻 Kompyuterdan qo'rqmang! 24 soatda Word, Excel va internetni o'rganing. Online, haftasiga 3 kun. Joylar cheklangan — hoziroq yoziling! 👉 @unibilimuz

Endi shu uslubda yoz:
Kurs: AI dan samarali foydalanish`,
    task: "Ikkinchi misol qo'shing (masalan Web dasturlash kursi uchun) va yangi kurs uchun post so'rang. Uslub qanchalik mos tushdi?",
  },
  {
    slug: "prompt-steps",
    title: "Murakkab vazifalar: bosqichlab so'rash",
    emoji: "🪜",
    tagline: "Katta ishni kichik qadamlarga bo'lish va javobni yaxshilab borish",
    what:
      "Murakkab vazifani (biznes reja, kurs dasturi, katta hisobot) bitta promptda so'rasangiz, natija yuzaki chiqadi. Yaxshiroq yo'l — vazifani bosqichlarga bo'lish: avval reja, keyin har bir qism, so'ng tekshirish va tahrir. Shuningdek, AI dan \"bosqichma-bosqich o'ylab, keyin javob ber\" deb so'rash mantiqiy masalalarda xatolarni kamaytiradi.",
    how: [
      "Avval reja so'rang: \"Bu ish uchun 5 bosqichli reja tuz, hali bajarma.\"",
      "Rejani tekshiring va tuzating.",
      "Har bir bosqichni alohida so'rang, oldingi natijani kontekst sifatida bering.",
      "Mantiqiy masalada: \"Avval yechim qadamlarini yoz, keyin javobni ayt.\"",
      "Oxirida: \"Javobingni tanqidiy tekshir: xato yoki kamchilik bormi?\"",
    ],
    parts: [
      { name: "Dekompozitsiya", desc: "Katta vazifani kichik qismlarga bo'lish." },
      { name: "Fikrlash zanjiri", desc: "AI dan yechim qadamlarini ko'rsatishni so'rash." },
      { name: "Iteratsiya", desc: "Natijani ko'rib, aniqlashtiruvchi ko'rsatma berish." },
      { name: "O'z-o'zini tekshirish", desc: "AI dan o'z javobini tanqid qilishni so'rash." },
      { name: "Prompt zanjiri", desc: "Bir promptning natijasi keyingisiga kirish bo'ladi." },
    ],
    specs: [
      { k: "1-qadam", v: "Reja" },
      { k: "2-qadam", v: "Qismlar bo'yicha bajarish" },
      { k: "3-qadam", v: "Tekshirish va tahrir" },
      { k: "Foydasi", v: "Chuqurroq va aniqroq natija" },
    ],
    facts: ["Tajribali foydalanuvchilar ko'pincha natijani 3–5 ta ketma-ket prompt bilan \"sayqallaydi\"."],
    tips: ["Agar suhbat uzayib, AI chalkashib ketsa — yangi suhbat ochib, eng muhim kontekstni qisqa qilib qayta bering."],
    lab: "Men kichik kompyuter kurslari markazi ochmoqchiman. Hali hech narsa yozma: avval biznes reja uchun 6 bosqichli tuzilma tuz va har bosqich uchun men qanday ma'lumot berishim kerakligini so'ra.",
    task: "AI bergan rejaning bitta bosqichini tanlang va kerakli ma'lumotlarni berib, faqat shu bosqichni batafsil yozdiring.",
  },
  {
    slug: "text",
    title: "Matn bilan ishlash: xulosa, tahrir, tarjima, xat",
    emoji: "✉️",
    tagline: "Kundalik yozishmalarda AI ni yordamchi qilish",
    what:
      "AI ning eng foydali qo'llanishi — matn: uzun hujjatdan qisqa xulosa, xatoli matnni tahrir, tarjima, rasmiy xat yoki ariza yozish. Muhimi — matnni AI ga to'liq ishonib topshirmaslik: natijani o'qib, o'zingizga moslab, faktlarni tekshirib yuborish kerak.",
    how: [
      "Xulosa: \"Quyidagi matnni 5 ta asosiy fikrda xulosa qil\" + matn.",
      "Tahrir: \"Imlo va uslub xatolarini tuzat, ma'noni o'zgartirma, o'zgarishlarni ko'rsat.\"",
      "Tarjima: \"O'zbek tilidan ingliz tiliga, rasmiy uslubda tarjima qil.\"",
      "Xat: kimga, nima maqsadda, qanday ohangda ekanini ayting.",
      "Natijani o'qing, kerakli joylarini o'zgartiring, keyin yuboring.",
    ],
    parts: [
      { name: "Xulosa (summary)", desc: "Uzun matnning asosiy fikrlari." },
      { name: "Parafraz", desc: "Ma'noni saqlab, boshqa so'zlar bilan qayta yozish." },
      { name: "Ohang (ton)", desc: "Rasmiy, samimiy, qat'iy, xushmuomala." },
      { name: "Lokalizatsiya", desc: "Tarjimani mahalliy uslub va madaniyatga moslash." },
      { name: "Tekshiruv", desc: "Ismlar, raqamlar, sanalar to'g'riligini o'zingiz tekshirish." },
    ],
    specs: [
      { k: "Xulosa", v: "Necha band yoki so'z — aniq ayting" },
      { k: "Tahrir", v: "\"O'zgarishlarni ko'rsat\" deng" },
      { k: "Tarjima", v: "Uslubni ayting" },
      { k: "Maxfiy matn", v: "Shaxsiy ma'lumotni olib tashlang" },
    ],
    facts: ["AI tarjimasi umumiy matnda juda yaxshi, lekin huquqiy va tibbiy hujjatlarda mutaxassis tekshiruvi shart."],
    tips: ["Rasmiy xatda AI yozgan \"umumiy\" iboralarni o'zingizning aniq tafsilotlaringiz bilan almashtiring — xat jonliroq bo'ladi."],
    lab: "Universitet dekaniga rasmiy ariza yoz: men 2-kurs talabasiman, kasal bo'lganim uchun 3 kunlik darslarni o'tkazib yubordim, shifokor ma'lumotnomasi bor, qayta topshirishga ruxsat so'rayman. Rasmiy uslubda, 120 so'zdan oshmasin.",
    task: "Arizani o'zingizga moslang (ism, guruh, sana o'rniga [ ] qo'yib so'rang). Keyin xuddi shu arizani ingliz tiliga rasmiy uslubda tarjima qildiring.",
  },
  {
    slug: "study",
    title: "O'qish va tadqiqot uchun AI",
    emoji: "🎓",
    tagline: "Tushuntirish, o'z-o'zini tekshirish va manbalarni tekshirish",
    what:
      "AI shaxsiy repetitor bo'la oladi: tushunmagan mavzuni sodda tushuntiradi, misol keltiradi, test tuzib bilimingizni tekshiradi. Lekin u ba'zan mavjud bo'lmagan kitob, maqola yoki statistikani \"o'ylab topadi\". Shuning uchun AI dan o'rganish usuli: tushunish uchun foydalaning, faktlar va manbalarni esa ishonchli joydan tekshiring.",
    how: [
      "\"Menga [mavzu]ni oddiy tilda, 2 ta misol bilan tushuntir.\"",
      "\"Endi menga 5 ta savol ber, javoblarimni tekshir, xatolarimni tushuntir.\"",
      "\"Bu mavzu bo'yicha konspekt/flashcard tuz.\"",
      "Faktlar, raqamlar va manbalarni rasmiy saytlar, darsliklar orqali tekshiring.",
      "Topshiriqni AI ga yozdirmang: u bilan o'rganing, javobni o'zingiz yozing.",
    ],
    parts: [
      { name: "Feynman usuli", desc: "\"Mavzuni boshqaga tushuntirib ko'r\" — AI tinglovchi bo'ladi." },
      { name: "Faol takrorlash", desc: "AI tuzgan savollarga javob berib bilimni mustahkamlash." },
      { name: "Gallyutsinatsiya", desc: "Mavjud bo'lmagan manba yoki fakt to'qib chiqarish." },
      { name: "Manba tekshiruvi", desc: "Ma'lumotni kamida 2 ta ishonchli manbadan tasdiqlash." },
      { name: "Akademik halollik", desc: "AI yozgan ishni o'zinikidek topshirmaslik." },
    ],
    specs: [
      { k: "Tushuntirish", v: "Juda yaxshi" },
      { k: "Test tuzish", v: "Juda yaxshi" },
      { k: "Manba va iqtiboslar", v: "Albatta tekshiring" },
      { k: "Yangi voqealar", v: "Qidiruvsiz eskirgan bo'lishi mumkin" },
    ],
    facts: ["Tadqiqotlar faol takrorlash (o'zini test qilish) qayta o'qishdan ko'ra ancha samarali ekanini ko'rsatadi — AI bunga juda qulay vosita."],
    tips: ["Imtihonga tayyorlanishda: \"Menga eng ko'p adashtiriladigan 5 ta jihatni ayt\" deb so'rang."],
    warns: ["AI keltirgan maqola, kitob yoki qonun nomini tekshirmasdan ishingizga kiritmang."],
    lab: "Men tarmoqlardagi IP manzili va MAC manzili farqini tushunmayapman. Menga oddiy tilda, pochta manzili misolida tushuntir, keyin bilimimni tekshirish uchun 3 ta savol ber (javoblarini hali aytma).",
    task: "AI bergan savollarga javob yozib yuboring (laboratoriyada yangi prompt sifatida) va xatolaringizni tushuntirishni so'rang.",
  },
  {
    slug: "office",
    title: "Ish uchun AI: Excel, Word, taqdimot",
    emoji: "📊",
    tagline: "Formulalar, jadvallar, hisobotlar va slaydlar rejasini tezlashtirish",
    what:
      "Ofis ishida AI ko'p vaqtni tejaydi: Excel formulasini tushuntirib yozib beradi, ma'lumotni jadvalga keltiradi, hisobot tuzilmasini taklif qiladi, taqdimot slaydlari rejasini va matnini tayyorlaydi. Natijani esa haqiqiy faylda sinab ko'rish kerak.",
    how: [
      "Excel: jadval ustunlarini va nima hisoblash kerakligini aniq yozing (\"A — ism, B — ball; 60 dan yuqorilarini sana\").",
      "Formulani olib, Excel'da sinab ko'ring; ishlamasa xatoni AI ga ko'rsating.",
      "Word: hujjat tuzilmasi, kirish va xulosa, rasmiy uslubga keltirish.",
      "PowerPoint: \"10 slaydlik taqdimot rejasi: sarlavha + 3 ta band + rasm g'oyasi\".",
      "Ma'lumotni tozalash: \"Quyidagi ro'yxatni jadvalga aylantir (ism | telefon | shahar)\".",
    ],
    parts: [
      { name: "Formula so'rash", desc: "Ustunlar, shart va kutilgan natijani ayting." },
      { name: "Formulani tushuntirish", desc: "\"Bu formula nima qiladi: =VLOOKUP(...)\"" },
      { name: "Ma'lumotni tuzish", desc: "Tartibsiz matnni jadval ko'rinishiga keltirish." },
      { name: "Taqdimot rejasi", desc: "Slaydlar soni, auditoriya va vaqtni ayting." },
      { name: "Shablon", desc: "Takrorlanadigan hujjatlar uchun tayyor prompt." },
    ],
    specs: [
      { k: "Formula tili", v: "Excel tili (ingliz/rus) ni ayting" },
      { k: "Ajratuvchi", v: "; yoki , — Excel sozlamasiga qarab" },
      { k: "Slayd", v: "1 slayd — 1 fikr" },
      { k: "Tekshiruv", v: "Har doim faylda sinang" },
    ],
    facts: ["Ko'plab ofis dasturlarida AI yordamchi to'g'ridan-to'g'ri ichiga o'rnatilmoqda, lekin ishlash tamoyili bir xil — aniq prompt."],
    tips: ["Formulani so'raganda 2–3 qator namuna ma'lumot bering — AI ustunlarni adashtirmaydi."],
    lab: "Excel'da A ustunida talabalar ismi, B ustunida ballari (0–100) bor. C ustuniga baho chiqaradigan formula yoz: 86 va undan yuqori — 5, 71–85 — 4, 56–70 — 3, qolgani — 2. Formulani tushuntir.",
    task: "Formulani haqiqiy Excel'da sinab ko'ring. Keyin AI dan 5 o'quvchilik namunaviy jadval va o'rtacha ballni hisoblaydigan formulani so'rang.",
  },
  {
    slug: "images",
    title: "Rasm yaratish uchun promptlar",
    emoji: "🎨",
    tagline: "Tavsifdan rasm: obyekt, uslub, yorug'lik, kompozitsiya",
    what:
      "Rasm generatorlari matn tavsifidan rasm yaratadi. Natija tavsif qanchalik aniqligiga bog'liq: nima tasvirlangan, qanday uslubda, qanday yorug'lik va ranglar, qaysi rakursdan. Bu ko'nikma post, banner, taqdimot va g'oyalarni tasvirlash uchun foydali.",
    how: [
      "Asosiy obyekt: kim yoki nima, nima qilyapti.",
      "Muhit: qayerda, qanday fon.",
      "Uslub: fotorealistik, multfilm, akvarel, minimalistik, 3D.",
      "Yorug'lik va rang: tong yorug'i, neon, iliq ranglar.",
      "Kompozitsiya va format: yaqindan, yuqoridan; kvadrat, gorizontal 16:9.",
    ],
    parts: [
      { name: "Obyekt", desc: "Rasmning asosiy qahramoni." },
      { name: "Uslub", desc: "Fotorealistik, flat, 3D, eskiz va h.k." },
      { name: "Yorug'lik", desc: "Kayfiyatni belgilaydi." },
      { name: "Kompozitsiya", desc: "Kamera burchagi va joylashuv." },
      { name: "Salbiy prompt", desc: "Rasmda bo'lmasligi kerak bo'lgan narsalar (ba'zi vositalarda)." },
    ],
    specs: [
      { k: "Formula", v: "Obyekt + muhit + uslub + yorug'lik + format" },
      { k: "Matn rasmda", v: "Ko'p vositalarda hali xato chiqadi" },
      { k: "Takrorlash", v: "Bir nechta variant yarating" },
      { k: "Huquq", v: "Mashhur brend/personaj so'ramang" },
    ],
    facts: ["Bir xil prompt har safar boshqacha rasm beradi; eng yaxshisini tanlash uchun 3–4 variant yaratiladi."],
    tips: ["Rasm ichiga matnni AI ga yozdirgandan ko'ra, rasmni yaratib, matnni keyin Canva yoki PowerPoint'da qo'shgan yaxshi."],
    warns: ["Real odamlarning soxta rasmlarini yaratish va tarqatish axloqiy va qonuniy muammolarga olib keladi."],
    lab: "Men rasm generatori uchun prompt yozishni o'rganyapman. \"Kompyuter kursi uchun reklama rasmi\" g'oyasini 3 xil uslubda (fotorealistik, flat illyustratsiya, 3D) batafsil ingliz tilidagi promptlarga aylantirib ber: obyekt, muhit, uslub, yorug'lik va format bilan.",
    task: "Olingan promptlardan birini bepul rasm generatorida sinab ko'ring. Natijani yaxshilash uchun promptga yana 2 ta tafsilot qo'shing.",
  },
  {
    slug: "code",
    title: "AI bilan kod yozish",
    emoji: "👨‍💻",
    tagline: "Dasturlashda yordamchi: tushuntirish, xato topish, kod yozish",
    what:
      "AI dasturchilar uchun kuchli yordamchi: kodni tushuntiradi, xatoni topadi, oddiy funksiyalarni yozadi, bir tildan boshqasiga o'giradi. Lekin AI yozgan kodni tushunmasdan ishlatish xavfli — unda xato yoki xavfsizlik teshigi bo'lishi mumkin. Boshlovchi uchun eng to'g'ri yo'l: AI dan yechimni emas, tushuntirish va maslahat so'rash.",
    how: [
      "Tushuntirish: \"Bu kod nima qiladi? Har qatorini izohla.\"",
      "Xato topish: kod + xato xabarini bering: \"Nima uchun bu xato chiqyapti?\"",
      "Yozish: til, kirish, chiqish va cheklovlarni aniq ayting.",
      "Har doim kodni o'zingiz ishga tushirib sinang.",
      "Tushunmagan qatoringizni albatta so'rang — tushunmagan kodni ishlatmang.",
    ],
    parts: [
      { name: "Tushuntirish", desc: "Mavjud kodni qatorma-qator izohlash." },
      { name: "Debugging", desc: "Xato sababini topish va tuzatish." },
      { name: "Refaktoring", desc: "Kodni ishlashini o'zgartirmay, toza qilish." },
      { name: "Test", desc: "Kod to'g'ri ishlashini tekshiruvchi misollar." },
      { name: "Xavfsizlik", desc: "Parol va kalitlarni kodga yozmaslik, AI ga bermaslik." },
    ],
    specs: [
      { k: "Promptda", v: "Til + vazifa + misol kirish/chiqish" },
      { k: "Xatoda", v: "Kod + to'liq xato matni" },
      { k: "Qoida", v: "Tushunmagan kodni ishlatmang" },
      { k: "Maxfiylik", v: "API kalit, parollarni bermang" },
    ],
    facts: ["Tajribali dasturchilar ham AI yozgan kodni xuddi hamkasbi yozgandek ko'rib chiqadi (code review)."],
    tips: ["Saytdagi har bir kod maydonida \"🤖 AI tekshirsin\" tugmasi bor — u yechimni emas, yo'l-yo'riq beradi."],
    lab: `Quyidagi JavaScript kod 1 dan 10 gacha sonlar yig'indisini hisoblashi kerak, lekin noto'g'ri natija beryapti. Xatoni topib, tushuntir:

let summa = 0;
for (let i = 1; i < 10; i++) {
  summa = i;
}
console.log(summa);`,
    task: "AI tushuntirishiga qarab kodni o'zingiz tuzating (Dasturlash bo'limidagi kod maydonida sinang). Keyin AI dan shu kodni while bilan yozishni emas, qanday yozish mumkinligi haqida maslahat so'rang.",
  },
  {
    slug: "safety",
    title: "Xavfsizlik, maxfiylik va halollik",
    emoji: "🛡️",
    tagline: "AI ga nimani bermaslik va natijadan qanday mas'uliyat bilan foydalanish",
    what:
      "AI bilan ishlashda uchta xavf bor: maxfiy ma'lumotni oshkor qilish, noto'g'ri ma'lumotga ishonish va boshqa birovning ishini o'zinikidek ko'rsatish. Shuningdek, firibgarlar AI dan soxta ovoz, video va xatlar yaratishda foydalanmoqda. Mas'uliyatli foydalanuvchi bu xavflarni biladi va oldini oladi.",
    how: [
      "Parol, karta raqami, pasport, tibbiy va ish sirlarini AI ga kiritmang.",
      "Hujjatni yuklashdan oldin ism, telefon, manzil kabi shaxsiy ma'lumotlarni olib tashlang.",
      "Muhim qarorlar (sog'liq, pul, huquq) uchun AI javobini mutaxassis bilan tekshiring.",
      "O'qish topshiriqlarida AI dan foydalanganingizni ochiq ayting va qoidalarga amal qiling.",
      "Shoshiltiruvchi \"yaqiningiz\" ovozli xabari yoki videosiga darhol ishonmang — boshqa yo'l bilan tekshiring.",
    ],
    parts: [
      { name: "Maxfiy ma'lumot", desc: "Shaxsiy, moliyaviy, ish sirlari." },
      { name: "Anonimlashtirish", desc: "Matndan ism va identifikatorlarni olib tashlash." },
      { name: "Deepfake", desc: "AI yordamida yaratilgan soxta video, rasm yoki ovoz." },
      { name: "Plagiat", desc: "Boshqaning (yoki AI ning) ishini o'zinikidek topshirish." },
      { name: "Bias (tarafkashlik)", desc: "AI javoblarida o'qitish ma'lumotlaridan kelgan noxolislik." },
    ],
    specs: [
      { k: "Bermang", v: "Parol, karta, pasport, SMS kod" },
      { k: "Tekshiring", v: "Sog'liq, pul, huquq javoblari" },
      { k: "Halollik", v: "AI dan foydalanganingizni ayting" },
      { k: "Deepfake", v: "Boshqa kanal orqali tasdiqlang" },
    ],
    facts: ["Firibgarlar bir necha soniyalik ovoz yozuvidan yaqin odamning ovozini taqlid qila oladi — oilada \"maxfiy so'z\" kelishib olish foydali."],
    tips: ["Yangi vositadan foydalanishdan oldin uning sozlamalarida suhbatlar o'qitish uchun ishlatilishini o'chirish mumkinligini tekshiring."],
    warns: ["AI ga kiritilgan ma'lumot qayerda va qancha saqlanishini har doim ham bilmaysiz — maxfiy ma'lumotni umuman kiritmang."],
    lab: "Quyidagi vaziyat xavflimi, nima qilish kerak? \"Onamdan Telegramda ovozli xabar keldi: tezda 2 mln so'm shu kartaga o'tkaz, keyin tushuntiraman. Ovozi aynan onamniki.\" Qisqa, aniq maslahat ber.",
    task: "AI ga kiritish xavfli bo'lgan 5 ta ma'lumot turini yozing va har biri uchun xavfsiz muqobil (anonimlashtirish usuli) so'rang.",
  },
  {
    slug: "project",
    title: "Loyiha: shaxsiy prompt kutubxonasi",
    emoji: "📚",
    tagline: "O'zingizning eng foydali 10 ta promptingizni tayyorlash",
    what:
      "Kurs yakunida o'rganganlarni amaliyotga aylantiramiz: kundalik o'qish yoki ishingiz uchun 10 ta tayyor, sinalgan prompt shablonlarini yozasiz. Har biri 5 qismdan iborat, bo'sh joylari [qavs] ichida. Bu kutubxona keyin har kuni vaqtingizni tejaydi.",
    how: [
      "Eng ko'p takrorlanadigan 10 ta vazifangizni yozing (xat, xulosa, reja, formula…).",
      "Har biri uchun rol + vazifa + kontekst + format + cheklov bilan shablon yozing.",
      "O'zgaruvchan joylarni [kvadrat qavs] ichiga oling.",
      "Har bir shablonni laboratoriyada sinab, \"Promptimni baholash\" bilan yaxshilang.",
      "Kutubxonani Word yoki Notion'da saqlang va guruhdoshlaringiz bilan almashing.",
    ],
    parts: [
      { name: "Shablon", desc: "Qayta ishlatiladigan prompt: [bo'sh joylar] bilan." },
      { name: "Sinov", desc: "Har bir shablonni kamida 2 xil ma'lumot bilan sinash." },
      { name: "Versiya", desc: "Yaxshilangan promptni yangi versiya sifatida saqlash." },
      { name: "Kutubxona", desc: "Mavzular bo'yicha tartiblangan promptlar to'plami." },
    ],
    specs: [
      { k: "Hajm", v: "10 ta shablon" },
      { k: "Har biri", v: "5 qism + [o'zgaruvchilar]" },
      { k: "Sinov", v: "Kamida 2 marta" },
      { k: "Topshirish", v: "\"Topshiriqlar\" bo'limiga" },
    ],
    facts: ["Ko'plab kompaniyalarda xodimlar uchun umumiy \"prompt kutubxonalari\" yuritiladi — bu yangi ish ko'nikmasi."],
    tips: ["Eng yaxshi shablonlar eng aniqlari: auditoriya, hajm va formatni hech qachon tashlab ketmang."],
    lab: `Sen tajribali o'qituvchisan. [Mavzu] bo'yicha [sinf/kurs] o'quvchilari uchun [soni] ta test savoli tuz. Har savolda 4 ta variant bo'lsin, to'g'ri javobni oxirida alohida ro'yxatda ber. Savollar oddiydan murakkabga qarab borsin. Faqat o'zbek tilida.`,
    task: "Bu shablondagi [ ] joylarni to'ldirib sinang. Keyin o'zingizning 10 ta shabloningizdan birinchisini yozib, baholang.",
  },
];

export const aiBySlug = (s: string) => aiLessons.find((l) => l.slug === s);
