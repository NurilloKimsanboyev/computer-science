import type { Lesson } from "./topics";

export type AiLesson = Lesson & {
  /** Prompt laboratoriyasidagi boshlang'ich prompt */
  lab: string;
  /** Laboratoriyadagi vazifa */
  task: string;
  /** Modul nomi (bo'lmasa — 1-modul) */
  module?: string;
};

/** Yo'nalish modullari */
export const AI_BASICS = "1-modul: AI va prompt asoslari";
export const BUILDER = "2-modul: AI bilan o'z dasturingizni yarating";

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
  /* ================= 2-MODUL: AI BILAN O'Z DASTURINGIZNI YARATING ================= */
  {
    module: BUILDER,
    slug: "builder-start",
    title: "Kod yodlamasdan dastur yaratish: yangi usul",
    emoji: "🚀",
    tagline: "AI yozadi, siz boshqarasiz: dasturchilikning yangi qoidalari",
    what:
      "Bugun dastur yaratish uchun yuzlab buyruqni yoddan bilish shart emas. Claude Code, Codex, Cursor kabi AI yordamchilar kodni sekundlarda yozadi. Lekin ular nima kerakligini bilmaydi va xato ham qiladi. Shuning uchun qadrli odam — AI'ga aniq vazifa bera oladigan, u yozgan kodni tekshiradigan va natijada odamlarning real muammosini hal qiladigan odam. Bu modulda siz nazariya emas, 4 ta haqiqiy loyiha va bir nechta mini o'yin-dasturlarni AI bilan birga yaratasiz.",
    how: [
      "Kompyuterga VS Code (bepul kod muharriri) va tanlagan AI yordamchingizni o'rnating.",
      "Ish stolida loyiha uchun bo'sh papka oching va uni VS Code'da oching.",
      "AI'ga kichik, aniq vazifa bering va u yozgan kodni o'z kompyuteringizda ishga tushiring.",
      "Tushunmagan har bir qatorni AI'dan oddiy tilda tushuntirib berishni so'rang.",
      "Ishlaydigan natijani GitHub'ga saqlang — bu sizning portfoliongiz bo'ladi.",
    ],
    parts: [
      { name: "1-ko'nikma: aniq vazifa berish", desc: "\"Sayt qil\" emas, \"o'quv markazi uchun kurslar ro'yxati va ro'yxatdan o'tish tugmasi bor bitta sahifa\" deb so'rash." },
      { name: "2-ko'nikma: kodni tekshirish", desc: "AI tez yozadi, lekin har doim to'g'ri emas. Masalan, to'lov kodida pul ikki marta yechilmasligini tekshirish odamning ishi." },
      { name: "3-ko'nikma: foyda keltirish", desc: "Dastur kimningdir vaqtini tejashi yoki daromad keltirishi kerak: do'kon egasining qog'ozdagi hisobini botga o'tkazish kabi." },
      { name: "VS Code", desc: "AI yozgan kodni ko'rish, o'qish va tuzatish uchun bepul muharrir (code.visualstudio.com)." },
      { name: "Claude Code / Codex", desc: "Kompyuteringizdagi papkada fayllarni o'zi yaratib, kod yozadigan AI yordamchilar (claude.com, chatgpt.com/codex)." },
      { name: "GitHub", desc: "Kodingizni saqlaydigan va ish beruvchiga ko'rsatadigan sayt (github.com)." },
    ],
    specs: [
      { k: "Kuniga", v: "1–2 soat amaliyot" },
      { k: "Haftasiga", v: "Kamida bitta ishlaydigan natija" },
      { k: "Yo'l", v: "4 loyiha · ~12 hafta" },
      { k: "Asosiy qoida", v: "Har kuni kodni ishga tushiring" },
    ],
    facts: ["Tajribali dasturchilar ham bugun kodning katta qismini AI bilan yozadi — ularning asosiy ishi to'g'ri vazifa qo'yish va natijani tekshirishga aylanmoqda."],
    tips: [
      "Kunlik tartib (90 daqiqa): 15 daq — bugungi kichik vazifani yozish, 35 daq — AI bilan yaratish, 25 daq — kodni o'qib tekshirish, 15 daq — xatolarni tuzatib saqlash.",
      "Video darslarni ko'p ko'rib, kod yozmay qolmang. Birinchi kundanoq kichik bo'lsa ham o'z loyihangizni boshlang.",
    ],
    warns: ["Bepul AI tariflari kichik mashqlarga yetadi, katta loyiha uchun pullik obuna kerak bo'lishi mumkin. Narxni faqat rasmiy saytdan tekshiring."],
    lab: "Men dasturlashni AI yordamida o'rganmoqchiman. Kompyuterimda VS Code o'rnatilgan, boshqa tajribam yo'q. Menga birinchi kun uchun 4 qadamli aniq reja tuz: papka ochish, AI'ga birinchi oddiy vazifa berish, natijani brauzerda tekshirish va GitHub'ga saqlash. Har qadamni oddiy tilda, texnik so'zlarni izohlab yoz.",
    task: "AI bergan rejani bajarib ko'ring. Qaysi qadamda qiyinchilik bo'lsa, xuddi o'sha joyni AI'dan batafsilroq so'rang va rejani o'zingizga moslang.",
  },
  {
    module: BUILDER,
    slug: "builder-formula",
    title: "AI'ga vazifa berish formulasi: KVCNT",
    emoji: "🧩",
    tagline: "Kontekst · Vazifa · Cheklov · Natija · Tekshiruv",
    what:
      "AI xayolingizni o'qiy olmaydi. \"Bot yozib ber\" degan so'rovga u o'zi taxmin qilgan narsani yozadi va siz kutgan natija chiqmaydi. Dasturchi uchun eng foydali odat — har vazifani 5 qismdan iborat qilib yozish: KONTEKST (loyiha nima, qaysi texnologiya), VAZIFA (aynan qaysi funksiya kerak), CHEKLOV (nimani ishlatmaslik, qanday qoidalar), NATIJA (qaysi faylga, qanday ko'rinishda) va TEKSHIRUV (to'g'ri ishlashini qanday sinash).",
    how: [
      "KONTEKST: \"Python va aiogram 3 da kichik kafe uchun yetkazib berish botini qilyapman.\"",
      "VAZIFA: \"Foydalanuvchi /start bosganda menyu chiqsin, mahsulot tanlab, telefon raqamini yuborsin.\"",
      "CHEKLOV: \"Hozircha ma'lumotlar bazasi ulamang, buyurtmani admin'ga oddiy xabar qilib yuboring.\"",
      "NATIJA: \"Hammasini bitta main.py faylga yozing, kerakli kutubxonalar ro'yxatini alohida bering.\"",
      "TEKSHIRUV: \"Botni kompyuterimda ishga tushirib, xatosiz ishlashini tekshirish qadamlarini yozing.\"",
    ],
    parts: [
      { name: "Kontekst", desc: "Loyiha kim uchun, nima uchun va qaysi til/kutubxonada." },
      { name: "Vazifa", desc: "Bitta aniq funksiya. Katta loyihani kichik vazifalarga bo'ling." },
      { name: "Cheklov", desc: "Ishlatilmaydigan narsalar, kod qoidalari, hajm chegarasi." },
      { name: "Natija", desc: "Fayl nomlari, tuzilma, izohlar tili." },
      { name: "Tekshiruv", desc: "Kod ishlashini qanday sinash: qadamlar, misol ma'lumotlar, testlar." },
      { name: "Avval reja", desc: "Katta loyihada \"hozir kod yozma, avval reja va savollaringni yoz\" deb boshlash." },
    ],
    specs: [
      { k: "Yomon", v: "\"Telegram bot yozib ber\"" },
      { k: "Yaxshi", v: "5 qismli aniq vazifa" },
      { k: "Bir so'rovda", v: "Bitta funksiya" },
      { k: "Murakkab ishda", v: "Avval reja, keyin kod" },
    ],
    facts: ["AI'ga \"menga savollar ber\" deb yozsangiz, u siz unutgan muhim tafsilotlarni o'zi so'raydi va natija ancha aniq chiqadi."],
    tips: ["Yaxshi ishlagan vazifa matnlaringizni saqlab boring — keyingi loyihalarda shablon bo'lib xizmat qiladi."],
    lab: `Quyidagi yomon promptni KVCNT formulasi (Kontekst, Vazifa, Cheklov, Natija, Tekshiruv) bo'yicha qayta yozib ber va har bir qismni nima uchun qo'shganingni qisqa tushuntir:

"Menga o'quv markazi uchun sayt qilib ber."`,
    task: "AI yozgan yaxshilangan promptni o'zingizning g'oyangizga (masalan, sport zali, kitob do'koni) moslab qayta yozing. Keyin \"Promptimni baholash\" tugmasi bilan baholating.",
  },
  {
    module: BUILDER,
    slug: "builder-expense",
    title: "1-loyiha: Xarajat hisoblagich (HTML, CSS, JS)",
    emoji: "💰",
    tagline: "Brauzerda ishlaydigan birinchi ilovangiz — 1–2 hafta",
    what:
      "Birinchi loyiha — kundalik xarajatlarni yozib boradigan va jami summani hisoblaydigan veb ilova. U bitta HTML sahifada ishlaydi, server kerak emas. Shu kichik loyihada dasturlashning asosiy tushunchalari bilan tanishasiz: o'zgaruvchi, funksiya, ro'yxat, tugma bosilganda kod ishlashi va ma'lumotni brauzer xotirasida (localStorage) saqlash.",
    how: [
      "Yangi papka oching va AI'ga KVCNT formulasi bilan birinchi vazifani bering (pastdagi laboratoriyada tayyor namuna bor).",
      "Xarajat nomi va summasi kiritiladigan sahifa tuzilishini yaratib, brauzerda oching.",
      "Qo'shish tugmasi, ro'yxat va jami summani hisoblash mantiqini qo'shtiring.",
      "Sahifa yangilanganda ma'lumot o'chmasligi uchun localStorage'ga saqlashni so'rang.",
      "Har bir xarajat yonida o'chirish tugmasi bo'lsin; tayyor kodni Git bilan saqlang.",
    ],
    parts: [
      { name: "O'zgaruvchi", desc: "Dastur ichida ma'lumotni vaqtincha saqlaydigan \"quti\" (masalan, jami summa)." },
      { name: "Funksiya", desc: "Bitta ishni bajaradigan buyruqlar to'plami: qo'shish, o'chirish, hisoblash." },
      { name: "Hodisa (event)", desc: "Tugma bosilganda ishga tushadigan kod." },
      { name: "localStorage", desc: "Brauzer xotirasi: sahifa yopilsa ham ma'lumot saqlanadi." },
      { name: "Git", desc: "Kod o'zgarishlarini tarix qilib saqlaydi, xato bo'lsa ortga qaytaradi." },
    ],
    specs: [
      { k: "Texnologiya", v: "HTML · CSS · JavaScript" },
      { k: "Muddat", v: "1–2 hafta" },
      { k: "Tayyor, agar", v: "Qo'shish, o'chirish, jami summa ishlaydi" },
      { k: "Va", v: "Yangilaganda ma'lumot o'chmaydi" },
    ],
    facts: ["Bunday kichik ilovalar — \"kundalik\", \"vazifalar ro'yxati\", \"xarajatlar\" — ko'p dasturchilarning birinchi portfolio loyihasi bo'lgan."],
    tips: [
      "Tayyor kodni \"Dasturlash → Erkin kod maydoni\" bo'limidagi \"HTML / CSS / JS (sahifa)\" oynasiga qo'yib darhol sinab ko'rishingiz mumkin. Ma'lumot saqlanishini tekshirish uchun esa faylni .html qilib kompyuterda oching.",
      "Keyingi qadam g'oyalari: xarajat turlari (oziq-ovqat, transport), oy bo'yicha filtr, eng katta xarajatni ajratib ko'rsatish.",
    ],
    lab: `KONTEKST: Men dasturlashni endi o'rganyapman. HTML, CSS va JavaScript'da bitta index.html faylidan iborat kichik veb ilova qilmoqchiman.
VAZIFA: Kundalik xarajat hisoblagich: xarajat nomi va summasi kiritiladigan maydonlar, "Qo'shish" tugmasi, qo'shilgan xarajatlar ro'yxati va pastda jami summa. Har bir xarajat yonida o'chirish tugmasi bo'lsin.
CHEKLOV: Hech qanday kutubxona ishlatma, faqat oddiy JavaScript. Ma'lumotlar localStorage'da saqlansin.
NATIJA: Hammasini bitta index.html fayliga yoz, izohlar o'zbek tilida bo'lsin.
TEKSHIRUV: Oxirida dastur to'g'ri ishlashini tekshirish uchun 3 ta qadam yoz va har bir qism nima qilishini oddiy tilda tushuntir.`,
    task: "AI bergan kodni Erkin kod maydonida yoki index.html faylida ishga tushiring. Keyin AI'dan bitta yangi funksiya so'rang: masalan, xarajat turlarini tanlash yoki eng katta xarajatni qizil rangda ko'rsatish.",
  },
  {
    module: BUILDER,
    slug: "builder-review",
    title: "AI yozgan kodni tekshirish va xatolarni tuzatish",
    emoji: "🔍",
    tagline: "Tekshirish ro'yxati, xato matnini o'qish va 6 ta keng tarqalgan xato",
    what:
      "AI yozgan kodni ko'r-ko'rona ishlatish — eng katta xato. Kod bugun ishlasa ham, ertaga xato chiqsa, uni tushunmagan odam tuzata olmaydi. Shuning uchun har safar oddiy tekshirish ro'yxatidan o'ting. Xato chiqsa — xato matnini o'qing (u ko'pincha nima bo'lganini aytadi), so'ng kod bilan birga AI'ga ko'rsating va nega shunday bo'lganini so'rang.",
    how: [
      "Kod kompyuteringizda xatosiz ishga tushdimi? Har bir qator nima qilishini tushunasizmi?",
      "Parol, token va maxfiy kalitlar kod ichida ochiq qolib ketmadimi?",
      "Foydalanuvchi noto'g'ri ma'lumot kiritsa (bo'sh maydon, harf o'rniga son), dastur qotib qolmaydimi?",
      "Asosiy funksiyalarni o'zingiz sinab ko'rdingizmi? AI'dan test yozib berishni so'radingizmi?",
      "Ishlayotgan holatni git commit bilan saqladingizmi?",
    ],
    parts: [
      { name: "Xato matni (error)", desc: "Terminal yoki brauzer konsolidagi xabar: xato turi, fayl va qator raqamini ko'rsatadi." },
      { name: "Debugging", desc: "Xato sababini bosqichma-bosqich topish." },
      { name: "Edge case", desc: "Chekka holatlar: bo'sh kiritish, juda katta son, salbiy summa." },
      { name: "Test", desc: "Kod to'g'ri ishlashini avtomatik tekshiruvchi kichik dastur." },
      { name: "Commit", desc: "Ishlaydigan holatni Git tarixiga yozib qo'yish — orqaga qaytish nuqtasi." },
    ],
    specs: [
      { k: "Xato 1", v: "Tushunmay nusxalash → har qismini tushuntirtiring" },
      { k: "Xato 2", v: "Juda katta vazifa → kichik qismlarga bo'ling" },
      { k: "Xato 3", v: "Xato matnini o'qimaslik → avval o'qing, keyin so'rang" },
      { k: "Xato 4", v: "Git ishlatmaslik → har ishlagan holatda commit" },
      { k: "Xato 5", v: "Faqat video ko'rish → har kuni kod yozing" },
      { k: "Xato 6", v: "Qiyin joyda tashlab ketish → kichik loyihani oxiriga yetkazing" },
    ],
    facts: ["Xato xabarlarining aksariyati inglizcha, lekin ular qolip bo'yicha yoziladi: bir necha o'nlab xato turini tanisangiz, ko'pini o'zingiz tushunasiz."],
    tips: ["Tushunarsiz qatorni belgilab, AI'ga \"shu qismni 12 yoshli bolaga tushuntirgandek tushuntir\" deb yozing."],
    warns: ["AI xatoni tuzatayotganda boshqa joyini buzib qo'yishi mumkin. Shuning uchun har tuzatishdan oldin ishlaydigan holatni commit qiling."],
    lab: `Mening xarajat hisoblagichimda xato bor: summalarni qo'shsam, 15000 va 20000 ning jami "1500020000" bo'lib chiqyapti. Mana kod:

let jami = "";
for (const x of xarajatlar) {
  jami = jami + x.summa;
}
document.getElementById("jami").textContent = jami;

Xato sababini oddiy tilda tushuntir, to'g'ri kodni ko'rsat va bunday xato yana chiqmasligi uchun nimaga e'tibor berishimni ayt.`,
    task: "AI tushuntirgan sababni o'z so'zingiz bilan bir jumlada yozing. Keyin AI'dan shu dastur uchun foydalanuvchi bo'sh yoki manfiy summa kiritsa nima bo'lishini tekshiradigan 3 ta holat so'rang.",
  },
  {
    module: BUILDER,
    slug: "builder-bot",
    title: "2-loyiha: Do'kon uchun Telegram bot (Python)",
    emoji: "🤖",
    tagline: "Buyurtma qabul qiladigan bot: API, .env, SQLite — 3–5 hafta",
    what:
      "Ikkinchi loyiha — kichik do'kon uchun buyurtma qabul qiladigan Telegram bot. Mijoz /start bosadi, bot undan ismi, telefon raqami va nima olmoqchiligini ketma-ket so'raydi, buyurtmani bazaga saqlaydi va do'kon egasiga xabar yuboradi. Bu loyihada real dasturlar qanday \"gaplashishini\" (API), maxfiy kalitni qanday saqlashni va ma'lumotlar bazasi bilan ishlashni o'rganasiz.",
    how: [
      "Telegram'da @BotFather orqali yangi bot oching va uning tokenini oling.",
      "Loyiha papkasini oching, AI'dan tokenni .env fayldan o'qiydigan bot asosini yozdiring.",
      "Mijozdan ism, telefon va mahsulotni ketma-ket so'raydigan qadamlarni qo'shing.",
      "Buyurtmalarni SQLite bazasiga saqlang va do'kon egasiga xabar yuboring.",
      "Botni o'zingiz va do'stingiz bilan sinab, xato chiqqan joylarni tuzating.",
    ],
    parts: [
      { name: "API", desc: "Sizning kodingiz va Telegram o'rtasida xabarlarni tashuvchi \"ko'prik\"." },
      { name: "Token", desc: "Botning maxfiy kaliti. Kim bilsa, botingizni boshqara oladi." },
      { name: ".env fayl", desc: "Maxfiy kalitlarni koddan alohida saqlaydigan fayl; GitHub'ga yuklanmaydi." },
      { name: "SQLite", desc: "Bitta fayldan iborat oddiy ma'lumotlar bazasi: buyurtmalar jadvali." },
      { name: "Holatlar (FSM)", desc: "Botning \"hozir ism so'rayapman\", \"endi telefon\" kabi bosqichlari." },
    ],
    specs: [
      { k: "Texnologiya", v: "Python · aiogram · SQLite · .env" },
      { k: "Muddat", v: "3–5 hafta" },
      { k: "Tayyor, agar", v: "Mijoz buyurtmani oxirigacha qoldira oladi" },
      { k: "Va", v: "Token kod ichida ochiq turmaydi" },
    ],
    facts: ["Mahalliy bizneslarda buyurtma, navbat va eslatma botlari juda ko'p so'raladi — bu yangi boshlovchi uchun birinchi pullik buyurtma bo'lishi mumkin."],
    tips: ["Xato chiqsa, terminaldagi xato matnining oxirgi 5–10 qatorini to'liq nusxalab AI'ga bering — sababni tez topadi."],
    warns: ["Tokenni hech qachon chatga, GitHub'ga yoki skrinshotga qo'ymang. Tasodifan oshkor bo'lsa, @BotFather'da darhol yangilang (/revoke)."],
    lab: `KONTEKST: Python va aiogram 3 kutubxonasida kichik gul do'koni uchun Telegram bot yozmoqchiman. Dasturlashda yangi boshlovchiman.
VAZIFA: Mijoz /start bosganda bot undan ketma-ket ismini, telefon raqamini va qaysi gulni olmoqchiligini so'rasin. Oxirida buyurtmani tasdiqlash uchun qisqa xulosa ko'rsatsin.
CHEKLOV: Bot tokeni faqat .env faylidan o'qilsin. Buyurtmalar SQLite bazasiga saqlansin. Murakkab arxitektura kerak emas.
NATIJA: Loyiha fayllari ro'yxatini va har bir faylning kodini ber. requirements.txt ham bo'lsin.
TEKSHIRUV: Botni Windows kompyuterida ishga tushirish va buyurtma bazaga yozilganini tekshirish qadamlarini yoz.`,
    task: "AI'dan botga yana bitta imkoniyat qo'shishni so'rang: do'kon egasi /buyurtmalar buyrug'i bilan bugungi buyurtmalar ro'yxatini ko'ra olsin. Bu buyruq faqat egasiga ishlashi uchun nima qilish kerakligini ham so'rang.",
  },
  {
    module: BUILDER,
    slug: "builder-pos",
    title: "3-loyiha: Do'kon uchun POS (kassa) tizimi",
    emoji: "🧾",
    tagline: "Sotuv, ombor, hisobot va kassir/egasi rollari — 6–9 hafta",
    what:
      "Uchinchi loyiha — haqiqiy kichik biznes dasturi: kassir mahsulotni tanlab sotadi, ombordagi qoldiq o'zi kamayadi, do'kon egasi esa kunlik tushumni ko'radi. Bu katta loyiha, shuning uchun uni AI bilan \"avval reja, keyin kod\" usulida qurasiz: avval ma'lumotlar bazasi jadvallari va texnologiyalar tanlanadi, keyin har bir qism alohida yoziladi va testdan o'tkaziladi.",
    how: [
      "AI'dan kod emas, reja so'rang: eng sodda texnologiyalar va jadvallar (mahsulotlar, sotuvlar, foydalanuvchilar) qanday bog'lanishi.",
      "Rejani tasdiqlagach, login qismini yozing: kassir va do'kon egasi alohida kiradi.",
      "Ombor sahifasi: mahsulot qo'shish, tahrirlash, o'chirish va qoldiqni ko'rish (CRUD).",
      "Kassa oynasi: sotuv qilinganda ombordagi son darhol kamayadi.",
      "Kunlik hisobot sahifasi va hisob-kitob uchun avtomatik testlar.",
    ],
    parts: [
      { name: "Jadvallar va bog'lanish", desc: "Sotuv qaysi mahsulot va qaysi kassirga tegishli ekanini bog'lash." },
      { name: "CRUD", desc: "Create, Read, Update, Delete — qo'shish, o'qish, o'zgartirish, o'chirish." },
      { name: "Rollar", desc: "Kassir faqat sotuvni, egasi esa ombor va foydani ko'radi." },
      { name: "Test", desc: "Sotuv va qoldiq hisobida xato bo'lmasligini kod o'zi tekshiradi." },
      { name: "Reja rejimi", desc: "\"Hozir kod yozma, avval reja ber\" — katta ishda xatolarni oldindan kamaytiradi." },
    ],
    specs: [
      { k: "Texnologiya", v: "Veb ilova · baza · login" },
      { k: "Muddat", v: "6–9 hafta" },
      { k: "Tayyor, agar", v: "Sotuvda qoldiq to'g'ri kamayadi" },
      { k: "Va", v: "Rollar ajratilgan, testlar o'tadi" },
    ],
    facts: ["Kichik do'konlar uchun oddiy kassa dasturlari hali ham ko'p joyda daftar va kalkulyator bilan almashtirilmagan — bu katta bozor."],
    tips: ["Har bir katta qismni alohida suhbatda (yoki alohida vazifada) yozdiring va tugagach commit qiling — AI kontekstni yo'qotmaydi, siz esa orqaga qaytish nuqtasiga ega bo'lasiz."],
    warns: ["Parollarni bazaga ochiq matn holida saqlamang — AI'dan ularni xeshlash (masalan, bcrypt) orqali saqlashni so'rang."],
    lab: `Kichik oziq-ovqat do'koni uchun POS (kassa) veb ilovasi qilmoqchiman: mahsulotlar ombori, kassa orqali sotuv, kunlik hisobot, kassir va do'kon egasi uchun alohida login. Hozir kod YOZMA. Avval:
1) yangi boshlovchi uchun eng sodda texnologiyalarni tanlab, sababini tushuntir;
2) ma'lumotlar bazasi jadvallari va ular qanday bog'lanishini sxema qilib ko'rsat;
3) loyihani 5 ta kichik bosqichga bo'l;
4) men javob berishim kerak bo'lgan 3 ta aniqlashtiruvchi savol ber.`,
    task: "AI bergan savollarga javob yozing va rejani o'zingizga moslang. Keyin faqat 1-bosqich uchun KVCNT formulasi bilan alohida vazifa matnini tuzing.",
  },
  {
    module: BUILDER,
    slug: "builder-own",
    title: "4-loyiha: Real muammo, deploy va portfolio",
    emoji: "🌍",
    tagline: "Tanishingiz uchun dastur yarating va internetga chiqaring — 10–12 hafta",
    what:
      "Yakuniy loyihada siz o'quv mashqini emas, atrofingizdagi haqiqiy muammoni hal qilasiz. Tanish tadbirkor yoki do'stingizdan ishida nima ko'p vaqt olishini so'rang: buyurtmalarni daftarga yozish, navbat, mijozlar ro'yxati… Shu muammo uchun 1–2 ta asosiy funksiyasi bor oddiy dastur yaratasiz, uni internetga joylaysiz (deploy), haqiqiy foydalanuvchiga berasiz va fikriga qarab yaxshilaysiz.",
    how: [
      "Muammo toping: odamlar qo'lda qilayotgan, takrorlanadigan va sekin ishni kuzating.",
      "AI'dan reja so'rang va unga avval biznes haqida aniqlashtiruvchi savollar berishini ayting.",
      "Eng kerakli 1–2 funksiyani yarating — ortiqcha imkoniyatlarni keyinga qoldiring.",
      "Dasturni Vercel, Netlify kabi bepul tarifli xizmatga joylab, havola oling.",
      "Havolani foydalanuvchiga bering, kuzating, xatolarni tuzating; GitHub'da README va 1 daqiqalik video demo qiling.",
    ],
    parts: [
      { name: "Muammo topish", desc: "Eng yaxshi g'oya — siz ko'rgan, odamlar shikoyat qilgan real ish." },
      { name: "MVP", desc: "Eng kichik ishlaydigan versiya: faqat asosiy funksiya, lekin to'liq ishlaydi." },
      { name: "Deploy", desc: "Dasturni kompyuteringizdan internetga chiqarib, hamma ochadigan qilish." },
      { name: "Fikr-mulohaza", desc: "Foydalanuvchi qanday ishlatishini kuzatish va shunga qarab yaxshilash." },
      { name: "Portfolio", desc: "GitHub'dagi toza README + qisqa video: ish beruvchiga eng yaxshi rezyume." },
    ],
    specs: [
      { k: "Muddat", v: "10–12 hafta" },
      { k: "Tayyor, agar", v: "Internetda xatosiz ishlaydi" },
      { k: "Va", v: "Kamida 1 real odam ishlatdi" },
      { k: "Va", v: "README + video demo bor" },
    ],
    facts: ["Ish beruvchilar ko'pincha sertifikatdan ko'ra, odamlar haqiqatan ishlatgan bitta loyihani qadrlaydi."],
    tips: ["Dasturda 3 tadan ko'p asosiy tugma bo'lmasin — oddiy dasturni odamlar tezroq qabul qiladi."],
    lab: `Tanishimning sartaroshxonasida mijozlar navbati daftarga yoziladi va ko'pincha chalkashib ketadi. Shu ishni osonlashtiradigan oddiy veb-dastur qilmoqchiman. Kod yozishdan oldin menga biznes haqida 3 ta aniqlashtiruvchi savol ber. Keyin eng sodda texnologiyalarni tanla va dasturda faqat 3 ta asosiy tugma bo'ladigan reja tuz.`,
    task: "Bu misol o'rniga o'zingiz bilgan real muammoni yozing (do'kon, o'quv markazi, oila, mahalla). AI'ning savollariga javob berib, birinchi haftalik rejangizni tuzing.",
  },
  {
    module: BUILDER,
    slug: "builder-games",
    title: "Bonus: 1 kunda o'z o'yiningizni yarating",
    emoji: "🎮",
    tagline: "Brauzer o'yinlari: viktorina, ilon, tez yozish poygasi",
    what:
      "Dasturlashga qiziqishni oshirishning eng yaxshi yo'li — o'z o'yiningizni yaratish va do'stlaringizga o'ynatish. Oddiy brauzer o'yinlari bitta HTML faylda yoziladi va xuddi katta loyihalardagidek ko'nikmalarni o'rgatadi: holat (ochko, hayot), takrorlanuvchi sikl, klaviatura va tugma hodisalari, tasodifiy sonlar. O'yinni bosqichma-bosqich, har safar bitta yangi imkoniyat qo'shib yarating.",
    how: [
      "Eng sodda versiyani so'rang: masalan, faqat harakatlanadigan ilon yoki 3 ta savolli viktorina.",
      "Ishlayotganini tekshiring, keyin bitta yangilik qo'shtiring: ochko, taymer, darajalar.",
      "Ovoz, animatsiya va rang bilan o'yinni \"jonlantiring\".",
      "Eng yaxshi natijani localStorage'da saqlab, rekord jadvali qiling.",
      "O'yinni do'stlaringizga yuboring va ularning fikriga qarab yaxshilang.",
    ],
    parts: [
      { name: "Viktorina", desc: "Savollar, variantlar, ochko va natija sahifasi — o'zbek tilidagi savollar bilan." },
      { name: "Ilon (Snake)", desc: "Canvas, klaviatura strelkalari va o'yin sikli bilan tanishish." },
      { name: "Tez yozish poygasi", desc: "Taymer, so'zlarni solishtirish va tezlikni (so'z/daqiqa) hisoblash." },
      { name: "Xotira o'yini", desc: "Juft kartalarni topish: massivlar va aralashtirish (shuffle)." },
      { name: "Sonni top", desc: "Kompyuter o'ylagan sonni topish: shartlar va tasodifiy son." },
    ],
    specs: [
      { k: "Texnologiya", v: "Bitta HTML fayl" },
      { k: "Vaqt", v: "1–3 soat" },
      { k: "Usul", v: "Har safar bitta yangilik" },
      { k: "Sinash", v: "Erkin kod maydonida" },
    ],
    facts: ["Ko'plab mashhur dasturchilar birinchi kodini o'yin yasash uchun yozgan — o'yin natijani darhol ko'rsatgani uchun o'rganish tezlashadi."],
    tips: ["AI'ga \"kod bitta faylda, kutubxonasiz, izohlar o'zbek tilida bo'lsin\" deb yozing — kodni o'qish va o'zgartirish oson bo'ladi."],
    lab: `KONTEKST: Bitta HTML faylda kutubxonasiz brauzer o'yini qilmoqchiman, dasturlashda yangiman.
VAZIFA: Kompyuter haqida 5 ta savolli viktorina: har savolda 4 ta variant, to'g'ri javobga yashil, xatoga qizil rang, oxirida natija va "Qayta o'ynash" tugmasi.
CHEKLOV: Faqat HTML, CSS va oddiy JavaScript. Savollar o'zbek tilida.
NATIJA: Bitta to'liq index.html kodi, izohlar o'zbekcha.
TEKSHIRUV: O'yin to'g'ri ishlashini tekshirish uchun 3 ta qadam yoz.`,
    task: "Kodni Erkin kod maydonidagi \"HTML / CSS / JS (sahifa)\" oynasida ishga tushiring. Keyin AI'dan bitta yangilik so'rang: har savolga 15 soniyalik taymer yoki eng yaxshi natijani saqlash.",
  },
  {
    module: BUILDER,
    slug: "builder-ideas",
    title: "Mini loyihalar banki: 10 ta g'oya va tayyor vazifalar",
    emoji: "💡",
    tagline: "Bugunoq boshlash mumkin bo'lgan foydali kichik dasturlar",
    what:
      "Asosiy loyihalar orasida yoki ulardan keyin qo'lingizni \"qizdirish\" uchun kichik, lekin foydali dasturlar yarating. Har biri 1–3 soatlik ish va har biri yangi narsa o'rgatadi. Eng muhimi — ularni o'zingiz yoki oilangiz haqiqatan ishlatadigan qilib yarating: shunda dastur yaxshilash uchun motivatsiya o'z-o'zidan paydo bo'ladi.",
    how: [
      "Ro'yxatdan o'zingizga eng foydali bitta g'oyani tanlang.",
      "KVCNT formulasi bilan AI'ga vazifa yozing (pastdagi laboratoriyada namuna bor).",
      "Eng sodda versiyani ishga tushiring va o'zingiz bir kun ishlatib ko'ring.",
      "Nima noqulay bo'lganini yozib, AI bilan tuzating.",
      "Tayyor loyihani GitHub'ga yuklab, portfoliongizga qo'shing.",
    ],
    parts: [
      { name: "Ingliz so'zlari kartochkalari", desc: "So'z va tarjima, \"bilaman / bilmayman\", takrorlash uchun aralashtirish." },
      { name: "Kundalik odatlar kuzatuvchisi", desc: "Har kuni belgilanadigan odatlar va ketma-ket kunlar soni." },
      { name: "Oila byudjeti", desc: "Daromad va xarajat, oy oxiridagi qoldiq va oddiy diagramma." },
      { name: "Shaxsiy portfolio sayti", desc: "O'zingiz haqingizda, loyihalaringiz va bog'lanish ma'lumotlari." },
      { name: "Uy vazifalari rejalashtirgich", desc: "Fanlar bo'yicha vazifalar, muddat va bajarildi belgisi." },
      { name: "Valyuta kalkulyatori", desc: "Kursni qo'lda kiritib, so'm, dollar va boshqa valyutalar orasida hisoblash." },
      { name: "Kredit/bo'lib to'lash kalkulyatori", desc: "Summa, foiz va muddatdan oylik to'lovni hisoblash." },
      { name: "Telegram eslatma boti", desc: "Belgilangan vaqtda eslatma yuboradigan oddiy bot." },
      { name: "Restoran menyusi QR sahifasi", desc: "Taomlar, narxlar va rasmlar bilan telefonda ochiladigan sahifa." },
      { name: "Tadbirga ro'yxatdan o'tish formasi", desc: "Ism, telefon va joylar soni cheklovi bilan." },
    ],
    specs: [
      { k: "Har biri", v: "1–3 soat" },
      { k: "Tanlash", v: "O'zingiz ishlatadiganini" },
      { k: "Usul", v: "KVCNT + bitta yangilik" },
      { k: "Natija", v: "GitHub portfolio" },
    ],
    facts: ["O'zingiz har kuni ishlatadigan dastur eng yaxshi ustoz: undagi har bir noqulaylik sizga keyingi o'rganadigan mavzuni ko'rsatadi."],
    tips: ["Bitta g'oyani tugatmasdan boshqasiga o'tmang. Kichik bo'lsa ham, oxirigacha yetkazilgan loyiha o'nta boshlangan loyihadan qimmatroq."],
    lab: `KONTEKST: Ingliz tilini o'rganyapman va bitta HTML faylda kutubxonasiz so'z yodlash dasturi qilmoqchiman.
VAZIFA: So'z va tarjimasini qo'shish, kartochkani bosganda tarjimasi ko'rinishi, "Bilaman" va "Takrorlash kerak" tugmalari, takrorlash kerak bo'lgan so'zlar ko'proq chiqishi.
CHEKLOV: Faqat HTML, CSS, JavaScript. Ma'lumotlar localStorage'da saqlansin. Telefonda ham qulay ko'rinsin.
NATIJA: Bitta to'liq index.html, izohlar o'zbek tilida.
TEKSHIRUV: Ishlashini tekshirish uchun 3 ta qadam yoz.`,
    task: "Ro'yxatdan boshqa bir g'oyani tanlab, xuddi shu shaklda o'zingiz KVCNT vazifasini yozing va laboratoriyada sinab ko'ring.",
  },
];

/** Darsning moduli (eski darslar — 1-modul) */
export const aiModuleOf = (l: AiLesson) => l.module ?? AI_BASICS;

export const aiBySlug = (s: string) => aiLessons.find((l) => l.slug === s);
