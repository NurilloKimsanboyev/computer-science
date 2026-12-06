import type { SiModule } from "./types";

export const m7: SiModule = {
  id: "m7",
  title: "SI va kelajak: o'z loyihangiz",
  emoji: "🚀",
  color: "#8B5CF6",
  about: "SI qaysi kasblarni o'zgartiradi, qanday ko'nikmalar kerak va o'z SI loyihangizni qanday rejalashtirish.",
  lessons: [
    {
      id: "m7-l1",
      title: "SI va kelajak kasblari",
      emoji: "🔭",
      minutes: 10,
      goal: "SI qaysi ishlarni o'zgartirayotganini va kelajakda qanday ko'nikmalar qadrlanishini tushuntira olasiz.",
      blocks: [
        { t: "text", md: "SI ko'plab kasblarni **o'zgartiradi**: ba'zi takroriy vazifalarni avtomatlashtiradi, lekin ko'p kasblarda u insonning **kuchli yordamchisi** bo'ladi. Yangi kasblar ham paydo bo'lmoqda." },
        { t: "anim", spec: { kind: "compare", title: "SI kasblarga qanday ta'sir qiladi", a: "SI yordam beradi", b: "Inson ustun qoladi", items: [
          { icon: "🏥", label: "Shifokor", a: "Rentgen tahlili, hujjatlar", b: "Bemor bilan suhbat, yakuniy tashxis" },
          { icon: "👩‍🏫", label: "O'qituvchi", a: "Mashq tanlash, tekshirish", b: "Tarbiya, motivatsiya, hamdardlik" },
          { icon: "💻", label: "Dasturchi", a: "Kod yozishda yordam, xato topish", b: "Tizimni loyihalash, mas'uliyat" },
          { icon: "🌾", label: "Fermer", a: "Ob-havo va hosil bashorati", b: "Qaror qabul qilish, yer bilan ishlash" },
        ] } },
        { t: "text", md: "### Yangi kasblar\n- **Ma'lumotlar tahlilchisi (data scientist)** — ma'lumotdan foydali xulosalar chiqaradi.\n- **ML muhandisi** — SI modellarini yaratadi va o'qitadi.\n- **SI etikasi mutaxassisi** — SI adolatli va xavfsiz bo'lishini nazorat qiladi.\n- **Prompt muhandisi / SI integratori** — SI'ni kompaniya ishlariga to'g'ri qo'llaydi." },
        { t: "anim", spec: { kind: "steps", title: "Kelajak uchun 5 asosiy ko'nikma", items: [
          { icon: "🧠", label: "Tanqidiy fikrlash", text: "Ma'lumot va SI javoblarini baholay olish." },
          { icon: "🔢", label: "Matematika va mantiq", text: "SI'ning asosi — statistika, ehtimollik, algebra." },
          { icon: "💻", label: "Dasturlash", text: "Python — SI'ning asosiy tili. UniBilim'da boshlash mumkin!" },
          { icon: "🤝", label: "Muloqot va jamoada ishlash", text: "SI qila olmaydigan insoniy ko'nikmalar." },
          { icon: "📚", label: "Doimiy o'rganish", text: "Texnologiya tez o'zgaradi — o'rganishni o'rganish kerak." },
        ] } },
        { t: "fact", md: "Ko'plab tadqiqotlar shuni ko'rsatadi: SI ko'pincha **butun kasbni** emas, kasbdagi **alohida vazifalarni** o'zgartiradi. Shuning uchun SI bilan ishlashni biladigan mutaxassis — eng qadrli bo'ladi." },
      ],
      terms: [
        { term: "Avtomatlashtirish", def: "Takroriy ishni mashina yoki dastur bajarishi." },
        { term: "Data scientist", def: "Ma'lumotlarni tahlil qilib, ulardan xulosa va modellar yaratadigan mutaxassis." },
        { term: "Python", def: "SI va ma'lumotlar tahlilida eng ko'p ishlatiladigan dasturlash tili." },
      ],
      quiz: [
        { q: "SI ko'pincha kasblarga qanday ta'sir qiladi?", options: ["Ayrim vazifalarni o'zgartiradi, inson yordamchisiga aylanadi", "Hamma kasbni butunlay yo'q qiladi", "Hech qanday ta'sir qilmaydi", "Faqat o'yinlarga ta'sir qiladi"], answer: 0, why: "Ko'pincha alohida vazifalar avtomatlashadi.", level: 2 },
        { q: "SI'ning asosiy dasturlash tili qaysi?", options: ["Python", "HTML", "Excel", "Paint"], answer: 0, why: "Python — SI va ma'lumotlar tahlilida eng mashhur til.", level: 1 },
        { q: "Qaysi ko'nikma SI davrida ayniqsa qadrli?", options: ["Tanqidiy fikrlash", "Yodlash", "Tez yozish", "Faqat qo'l mehnati"], answer: 0, why: "SI javoblarini baholash uchun tanqidiy fikrlash kerak.", level: 2 },
        { q: "SI adolatli ishlashini nazorat qiladigan mutaxassis kim?", options: ["SI etikasi mutaxassisi", "Kassir", "Haydovchi", "Oshpaz"], answer: 0, why: "Bu yangi kasb SI'ning adolat va xavfsizligiga javob beradi.", level: 1 },
        { q: "O'qituvchi kasbida SI qaysi qismni almashtira olmaydi?", options: ["Hamdardlik va motivatsiya berishni", "Test tekshirishni", "Mashq tanlashni", "Baholarni hisoblashni"], answer: 0, why: "Insoniy munosabat — inson ustun bo'lgan soha.", level: 3 },
        { q: "SI tahlili uchun qaysi fan eng muhim asos?", options: ["Matematika (statistika va ehtimollik)", "Rasm chizish", "Jismoniy tarbiya", "Musiqa"], answer: 0, why: "Modellar matematik asosda ishlaydi.", level: 2 },
      ],
      remedial: [
        { t: "text", md: "Kelajakni **\"SI + Inson = Super jamoa\"** formulasi bilan eslab qoling.\n\n- SI'ga **takroriy, ma'lumotga boy** ishlarni beramiz: hisoblash, saralash, birinchi qoralama.\n- Inson esa **fikrlash, his qilish, qaror va mas'uliyat**ni oladi.\n\nDemak, eng yaxshi tayyorgarlik — ham **texnik** (matematika, dasturlash), ham **insoniy** (muloqot, tanqidiy fikrlash) ko'nikmalarni rivojlantirish." },
        { t: "example", title: "Bir kun: SI bilan ishlaydigan shifokor", md: "1. SI ertalab 200 ta rentgenni ko'rib, 12 tasida shubhali joyni belgilaydi.\n2. Shifokor o'sha 12 tasini diqqat bilan o'rganadi.\n3. Bemorlar bilan gaplashadi, tashxis qo'yadi va davolashni tanlaydi.\n\nSI vaqtni tejadi, lekin **qaror va mas'uliyat — shifokorda**." },
      ],
      remedialQuiz: [
        { q: "\"SI + Inson\" jamoasida SI'ga qaysi ish beriladi?", options: ["Takroriy va ma'lumotga boy ishlar", "Yakuniy qaror", "Bemorni yupatish", "Mas'uliyat"], answer: 0, why: "SI takroriy ishlarda kuchli.", level: 1 },
        { q: "Shifokor misolida yakuniy tashxisni kim qo'yadi?", options: ["Shifokor", "SI", "Bemor", "Hamshira"], answer: 0, why: "Mas'uliyat insonda.", level: 1 },
        { q: "Kelajakka eng yaxshi tayyorgarlik?", options: ["Texnik va insoniy ko'nikmalarni birga rivojlantirish", "Faqat SI'dan foydalanish", "Faqat yodlash", "Texnologiyadan qochish"], answer: 0, why: "Ikkala tomon ham kerak.", level: 2 },
      ],
      challenge: {
        title: "Orzu kasbingiz va SI",
        md: "Orzuingizdagi kasbni tanlang. Yozing: 1) SI bu kasbda qaysi 2 ta vazifada yordam beradi, 2) qaysi 2 ta vazifa insonda qoladi, 3) bu kasb uchun hozirdan qaysi ko'nikmani o'rganishni boshlaysiz.",
        quiz: [
          { q: "Jurnalist uchun SI'dan to'g'ri foydalanish qaysi?", options: ["Intervyu yozuvini matnga o'girish, so'ng faktlarni o'zi tekshirish", "SI yozgan maqolani tekshirmay chop etish", "Soxta iqtibos to'qish", "Manbani yashirish"], answer: 0, why: "SI texnik ishni tezlashtiradi, tekshiruv va mas'uliyat — jurnalistda.", level: 3 },
          { q: "Nega \"o'rganishni o'rganish\" eng muhim ko'nikma deyiladi?", options: ["Texnologiyalar tez o'zgaradi, yangi vositalarni doim o'zlashtirish kerak", "Maktabda shunday deyilgan", "Bu oson", "Bu muhim emas"], answer: 0, why: "Bugungi vositalar ertaga eskiradi — moslashuvchanlik kerak.", level: 3 },
        ],
      },
    },
    {
      id: "m7-l2",
      title: "Yakuniy loyiha: o'z SI'ingizni rejalashtiring",
      emoji: "🛠️",
      minutes: 15,
      goal: "Real muammoni hal qiladigan oddiy SI loyihasini boshidan oxirigacha rejalashtira olasiz.",
      blocks: [
        { t: "text", md: "Tabriklaymiz — siz SI'ning asosiy tushunchalarini o'rgandingiz! Endi bilimlarni birlashtirib, **o'z SI loyihangizni** rejalashtiramiz. Har bir professional SI loyihasi shu 6 bosqichdan o'tadi." },
        { t: "anim", spec: { kind: "timeline", title: "SI loyihasining 6 bosqichi", items: [
          { icon: "❓", label: "1. Muammo", text: "Qanday muammoni hal qilamiz? Kimga foyda? (Masalan: maktab oshxonasida ovqat isrofi.)" },
          { icon: "🗂️", label: "2. Ma'lumot", text: "Qanday ma'lumot kerak va uni qanday yig'amiz? Belgilar qanday?" },
          { icon: "🧪", label: "3. Usul", text: "O'qituvchili, o'qituvchisiz yoki mukofotli? Tasniflash yoki bashorat?" },
          { icon: "🏋️", label: "4. O'qitish", text: "Ma'lumotni 80/20 ga bo'lib, modelni o'qitamiz." },
          { icon: "📏", label: "5. Baholash", text: "Sinov to'plamida aniqlik qancha? Qaysi guruhlarda xato ko'p?" },
          { icon: "🛡️", label: "6. Etika", text: "Maxfiylik, adolat, xavfsizlik tekshiruvi. Kimga zarar yetishi mumkin?" },
        ] } },
        { t: "example", title: "Namuna loyiha: \"Aqlli chiqindi saralagich\"", md: "1. **Muammo:** maktabda plastik, qog'oz va organik chiqindi aralashib ketadi.\n2. **Ma'lumot:** 3 xil chiqindining har biridan 300 tadan rasm (turli yorug'lik va burchakda — xilma-xillik!). Belgilar: \"plastik\", \"qog'oz\", \"organik\".\n3. **Usul:** o'qituvchili o'qitish, rasm tasniflash (neyron tarmoq).\n4. **O'qitish:** 720 ta rasm o'qitishga, 180 tasi sinovga.\n5. **Baholash:** sinovda 91% aniqlik. Shaffof plastikda xato ko'p → shunday rasmlarni ko'proq qo'shamiz.\n6. **Etika:** odamlar yuzi rasmga tushmaydi (maxfiylik); xato bo'lsa, odam qayta tekshiradi." },
        { t: "text", md: "### Qayerda amalda sinab ko'rish mumkin?\n- **Teachable Machine** (Google) — brauzerda, kodsiz, kamera orqali rasm yoki ovoz tanuvchi model o'qitish mumkin.\n- **UniBilim Python kursi** — keyingi qadamda haqiqiy kod bilan SI yozish uchun asos.\n- **AI ustoz** — loyiha rejangizni ko'rsatib, fikr-mulohaza so'rang." },
        { t: "warn", md: "Loyiha uchun boshqa odamlarning rasm yoki ovozini yig'sangiz, albatta **ulardan ruxsat** oling. Bu — 6-modulda o'rgangan maxfiylik tamoyili." },
      ],
      terms: [
        { term: "Loyiha sikli", def: "Muammo → ma'lumot → usul → o'qitish → baholash → etika." },
        { term: "Tasniflash", def: "Misolni oldindan belgilangan guruhlardan biriga ajratish vazifasi." },
        { term: "Aniqlik (accuracy)", def: "Sinov misollarining necha foizi to'g'ri topilgani." },
      ],
      quiz: [
        { q: "SI loyihasining birinchi bosqichi nima?", options: ["Muammoni aniqlash", "Modelni o'qitish", "Natijani e'lon qilish", "Kompyuter sotib olish"], answer: 0, why: "Avval qanday muammoni hal qilishni aniqlash kerak.", level: 1 },
        { q: "Chiqindi saralagichda nega turli yorug'likdagi rasmlar yig'iladi?", options: ["Ma'lumot xilma-xil bo'lishi uchun", "Rasmlar chiroyli bo'lishi uchun", "Ko'proq joy egallashi uchun", "Sababsiz"], answer: 0, why: "Xilma-xillik modelni real sharoitga tayyorlaydi.", level: 2 },
        { q: "900 ta rasmning 80/20 bo'linishi qanday?", options: ["720 o'qitish, 180 sinov", "450 va 450", "800 va 100", "900 va 0"], answer: 0, why: "900 × 0.8 = 720, qolgani 180.", level: 3 },
        { q: "Sinovda shaffof plastikda xato ko'p. To'g'ri qadam?", options: ["Shaffof plastik rasmlarini ko'proq qo'shib qayta o'qitish", "Bu xatoni e'tiborsiz qoldirish", "Loyihani to'xtatish", "Sinov to'plamini o'chirish"], answer: 0, why: "Kuchsiz joy uchun ko'proq va xilma-xil ma'lumot.", level: 3 },
        { q: "Rasmlarni belgilar bilan tasniflash qaysi o'qitish usuli?", options: ["O'qituvchili", "O'qituvchisiz", "Mukofotli", "Hech qaysi"], answer: 0, why: "Har rasm uchun to'g'ri javob (belgi) bor.", level: 2 },
        { q: "Loyihaning etika bosqichida nima tekshiriladi?", options: ["Maxfiylik, adolat va kimga zarar yetishi mumkinligi", "Kompyuter rangi", "Model nomi", "Internet tezligi"], answer: 0, why: "Mas'uliyatli SI tamoyillari.", level: 1 },
      ],
      remedial: [
        { t: "text", md: "Loyihani **taom pishirish**ga o'xshatamiz:\n1. ❓ **Muammo** — \"Bugun nima pishiramiz va kim uchun?\"\n2. 🗂️ **Ma'lumot** — masalliqlar (sifatli va yetarli bo'lsin!).\n3. 🧪 **Usul** — retsept tanlash.\n4. 🏋️ **O'qitish** — pishirish jarayoni.\n5. 📏 **Baholash** — tatib ko'rish: tuzi yetarlimi?\n6. 🛡️ **Etika** — hamma yeya oladimi? Allergiyasi borlar bormi?\n\nHar bir bosqichni o'tkazib yuborsangiz, \"taom\" chiqmaydi!" },
        { t: "example", title: "Mini-loyiha: \"Kayfiyat aniqlagich\"", md: "1. Muammo: sinf xabarlarida kim xafa ekanini erta sezish.\n2. Ma'lumot: 500 ta jumla, belgilar \"xursand/xafa/neytral\" (bir necha kishi belgilaydi).\n3. Usul: o'qituvchili, matn tasniflash.\n4. O'qitish: 400/100.\n5. Baholash: 84% aniqlik.\n6. Etika: xabarlar faqat rozilik bilan; natija faqat o'qituvchiga, hech kimni jazolash uchun emas." },
      ],
      remedialQuiz: [
        { q: "Taom misolida \"tatib ko'rish\" qaysi bosqichga mos?", options: ["Baholash", "Ma'lumot", "Muammo", "Etika"], answer: 0, why: "Natija sifatini tekshirish.", level: 1 },
        { q: "\"Kayfiyat aniqlagich\"da 500 ta jumlaning 80/20 bo'linishi?", options: ["400/100", "250/250", "450/50", "500/0"], answer: 0, why: "500 × 0.8 = 400.", level: 2 },
        { q: "Nega mini-loyihada xabarlar faqat rozilik bilan olinadi?", options: ["Maxfiylik tamoyili tufayli", "Tezroq bo'lishi uchun", "Model shuni talab qiladi", "Sababsiz"], answer: 0, why: "Shaxsiy xabarlar — shaxsiy ma'lumot.", level: 2 },
      ],
      challenge: {
        title: "Haqiqiy loyiha: Teachable Machine",
        md: "Teachable Machine'da (brauzerda, bepul) 3 ta sinfli model o'qiting — masalan, qo'l ishoralari (✊ ✋ ✌️). Har sinfga kamida 50 ta rasm yig'ing. Keyin modelni do'stingiz qo'lida sinab ko'ring: aniqlik o'zgardimi? Nima uchun?",
        quiz: [
          { q: "Model sizning qo'lingizda zo'r, do'stingiz qo'lida yomon ishladi. Sabab?", options: ["Ma'lumot faqat bitta odamning qo'lidan yig'ilgan — xilma-xillik yo'q", "Do'stingiz noto'g'ri ishora qildi", "Kamera buzilgan", "Model charchadi"], answer: 0, why: "Overfitting/bias: model faqat sizning qo'lingizni ko'rgan.", level: 3 },
          { q: "Buni tuzatishning eng yaxshi yo'li?", options: ["Turli odamlar, fonlar va yorug'likda rasm qo'shib qayta o'qitish", "Faqat o'zingiz ishlatish", "Kamroq rasm yig'ish", "Sinfni o'chirish"], answer: 0, why: "Xilma-xil ma'lumot — umumlashtirish kaliti.", level: 3 },
        ],
      },
    },
  ],
};
