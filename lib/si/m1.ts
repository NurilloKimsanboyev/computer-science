import type { SiModule } from "./types";

export const m1: SiModule = {
  id: "m1",
  title: "Sun'iy intellekt bilan tanishuv",
  emoji: "🤖",
  color: "#6366F1",
  about: "SI nima, u qayerda ishlaydi va oddiy dasturdan nimasi bilan farq qiladi.",
  lessons: [
    {
      id: "m1-l1",
      title: "SI nima va u qayerda yashaydi?",
      emoji: "🌍",
      minutes: 10,
      goal: "Sun'iy intellekt nima ekanini o'z so'zlaringiz bilan tushuntira olasiz va kundalik hayotdan 5 ta misol keltirasiz.",
      blocks: [
        { t: "text", md: "**Sun'iy intellekt (SI)** — kompyuterga odatda inson aqli talab qiladigan ishlarni bajarishni o'rgatish sohasi. Bunday ishlarga **ko'rish** (rasmda nima borligini aniqlash), **eshitish** (nutqni tanish), **tilni tushunish**, **o'rganish** va **qaror qabul qilish** kiradi.\n\nInglizcha nomi — **Artificial Intelligence**, qisqacha **AI**. O'zbek tilida **SI** deb yozamiz." },
        { t: "text", md: "### SI har kuni yoningizda\nSiz SI bilan har kuni uchrashasiz, lekin ko'pincha sezmaysiz:\n- 📱 **Telefon kamerasi** yuzingizni topib, fokusni o'zi to'g'rilaydi.\n- 🎬 **YouTube va TikTok** keyingi videoni sizga yoqadiganini taxmin qilib taklif qiladi.\n- 🗺️ **Xarita ilovasi** tirbandlikni hisobga olib eng tez yo'lni topadi.\n- 🔤 **Klaviatura** keyingi so'zni taxmin qiladi va xatoni tuzatadi.\n- 🛡️ **Elektron pochta** spam xatlarni o'zi ajratadi.\n- 💬 **ChatGPT, Claude, Gemini** kabi yordamchilar savollarga javob yozadi." },
        { t: "anim", spec: { kind: "flow", title: "SI qanday ishlaydi (eng sodda ko'rinishda)", items: [
          { icon: "📥", label: "Ma'lumot kiradi", text: "Rasm, ovoz, matn yoki raqamlar." },
          { icon: "🧠", label: "Model qayta ishlaydi", text: "Avval ko'plab misollardan o'rgangan qonuniyatlarni qo'llaydi." },
          { icon: "🎯", label: "Natija chiqadi", text: "Javob, taxmin yoki qaror: \"bu mushuk\", \"bu spam\", \"o'ngga buriling\"." },
        ] } },
        { t: "analogy", md: "SI'ni **ko'p mashq qilgan o'quvchi**ga o'xshatish mumkin. U minglab misol yechgan, shuning uchun yangi masalani ko'rganda \"bu shunga o'xshaydi\" deb tez javob beradi. Lekin u masalani hayotda his qilmaydi — faqat ko'rgan misollariga tayanadi." },
        { t: "text", md: "### SI emas narsalar\nHar qanday dastur ham SI emas. **Kalkulyator** 2+2=4 ni hisoblaydi, lekin hech narsani o'rganmaydi — unga qoidalar oldindan yozilgan. SI esa **misollardan o'zi qonuniyat topadi**. Bu — eng muhim farq." },
        { t: "fact", md: "\"Sun'iy intellekt\" atamasini 1956-yilda olim **Jon Makkarti** (John McCarthy) Amerikadagi Dartmut konferensiyasida birinchi bo'lib ishlatgan." },
        { t: "warn", md: "SI juda foydali, lekin **xato qiladi**. U ishonch bilan noto'g'ri javob ham berishi mumkin. Shuning uchun muhim ma'lumotni doim tekshiring — bu haqda 6-modulda batafsil gaplashamiz." },
      ],
      terms: [
        { term: "Sun'iy intellekt (SI)", def: "Kompyuterga inson aqli talab qiladigan ishlarni bajarishni o'rgatish sohasi." },
        { term: "Model", def: "Misollardan o'rgangan va yangi ma'lumotga javob beradigan dastur \"miyasi\"." },
        { term: "Qonuniyat (naqsh)", def: "Ma'lumotlarda takrorlanadigan bog'liqlik, masalan \"bulut + shamol → yomg'ir\"." },
      ],
      quiz: [
        { q: "Sun'iy intellekt nima?", options: ["Kompyuterga inson aqli talab qiladigan ishlarni o'rgatish sohasi", "Juda tez ishlaydigan kalkulyator", "Faqat robotlar haqidagi fan", "Internetning boshqa nomi"], answer: 0, why: "SI — ko'rish, eshitish, til tushunish va qaror qabul qilish kabi \"aqlli\" ishlarni kompyuterga o'rgatish sohasi.", level: 1 },
        { q: "Qaysi biri SI'ga misol EMAS?", options: ["Oddiy kalkulyatorda 25 × 4 ni hisoblash", "YouTube'ning video tavsiya qilishi", "Telefon kamerasining yuzni topishi", "Pochta spam xatlarni ajratishi"], answer: 0, why: "Kalkulyator oldindan yozilgan qoida bo'yicha hisoblaydi va hech narsani o'rganmaydi. Qolganlari misollardan o'rgangan SI'dan foydalanadi.", level: 2, hint: "Qaysi biri misollardan o'rganmaydi?" },
        { q: "SI'ning oddiy dasturdan asosiy farqi nimada?", options: ["SI misollardan o'zi qonuniyat topadi", "SI har doim to'g'ri javob beradi", "SI elektr tokisiz ishlaydi", "SI faqat ingliz tilida ishlaydi"], answer: 0, why: "Oddiy dasturga qoidalar yoziladi, SI esa qoidalarni ko'p misollardan o'zi \"o'rganadi\".", level: 2 },
        { q: "SI ishlashining to'g'ri tartibi qaysi?", options: ["Ma'lumot → model → natija", "Natija → model → ma'lumot", "Model → natija → ma'lumot", "Faqat natija"], answer: 0, why: "Avval ma'lumot kiradi, model uni qayta ishlaydi, keyin natija (javob yoki taxmin) chiqadi.", level: 1 },
        { q: "\"Sun'iy intellekt\" atamasi qachon paydo bo'lgan?", options: ["1956-yilda", "2022-yilda", "1800-yilda", "2010-yilda"], answer: 0, why: "Atamani 1956-yilda Jon Makkarti Dartmut konferensiyasida taklif qilgan.", level: 1 },
        { q: "Navigator tirbandlikni hisobga olib yo'l tanlasa, bu qanday ish?", options: ["Ma'lumotdan qonuniyat topib qaror qabul qilish", "Shunchaki xaritani chizish", "Telefonni zaryadlash", "Rasmni chiroyli qilish"], answer: 0, why: "Navigator ko'plab mashinalarning harakat ma'lumotidan qayerda tirbandlik bo'lishini taxmin qilib, eng yaxshi yo'lni tanlaydi.", level: 3 },
        { q: "SI javobiga qanday munosabatda bo'lish kerak?", options: ["Foydalanish, lekin muhim ma'lumotni tekshirish", "Hech qachon ishlatmaslik", "Har doim ko'r-ko'rona ishonish", "Faqat kechasi ishlatish"], answer: 0, why: "SI foydali, lekin xato qilishi mumkin — muhim faktlarni ishonchli manbadan tekshirish kerak.", level: 2 },
      ],
      remedial: [
        { t: "text", md: "Keling, boshqacha tushuntiramiz. Bitta savol beraylik: **kompyuter qanday qilib \"bu mushuk\" deb biladi?**\n\nOddiy dasturda dasturchi qoida yozishi kerak bo'lardi: \"agar 4 ta oyog'i, mo'ylovi va dumi bo'lsa — mushuk\". Lekin it ham shunday-ku! Qoidalarni yozib tugatib bo'lmaydi.\n\nSI'da boshqacha yo'l tutiladi: kompyuterga **10 000 ta mushuk rasmi** va **10 000 ta boshqa rasm** ko'rsatiladi. U o'zi farqlarni (quloq shakli, ko'z, yuz tuzilishi) topib oladi. Mana shu — **o'rganish**." },
        { t: "example", title: "Ishlangan misol: spam filtri", md: "1. Pochta 1 million xatni ko'radi, odamlar ulardan qaysilari spam ekanini belgilagan.\n2. SI spam xatlarda ko'p uchraydigan belgilarni topadi: \"BEPUL!!!\", \"yutuq\", noma'lum havolalar.\n3. Yangi xat kelganda shu belgilarga qarab \"spam\" yoki \"oddiy\" deb ajratadi.\n\n**Xulosa:** hech kim unga qoida yozmadi — u misollardan o'rgandi. Shuning uchun bu SI." },
        { t: "anim", spec: { kind: "compare", title: "Oddiy dastur va SI", a: "Oddiy dastur", b: "Sun'iy intellekt", items: [
          { icon: "📏", label: "Qoidalar", a: "Dasturchi yozadi", b: "Misollardan o'zi topadi" },
          { icon: "🆕", label: "Yangi holat", a: "Qoida bo'lmasa — ishlamaydi", b: "O'xshashini topib taxmin qiladi" },
          { icon: "✅", label: "Aniqlik", a: "Har doim bir xil", b: "Ko'pincha to'g'ri, ba'zan xato" },
        ] } },
      ],
      remedialQuiz: [
        { q: "Kompyuterga 10 000 ta mushuk rasmini ko'rsatib, mushukni tanishni o'rgatish — bu…", options: ["SI'ning misollardan o'rganishi", "Kalkulyatorning ishi", "Internetga ulanish", "Rasmni saqlash"], answer: 0, why: "SI qoidani misollardan o'zi topadi — bu o'rganish.", level: 2 },
        { q: "Spam filtri spamni qanday ajratadi?", options: ["Ko'p spam misollaridagi belgilarni o'rganib", "Har bir xatni odam o'qib", "Tasodifan tanlab", "Faqat xat uzunligiga qarab"], answer: 0, why: "U belgilangan minglab xatlardan spamga xos belgilarni o'rgangan.", level: 2 },
        { q: "Yangi, hech ko'rilmagan holatda oddiy dastur va SI qanday ishlaydi?", options: ["Oddiy dastur qoida bo'lmasa ishlamaydi, SI o'xshashiga qarab taxmin qiladi", "Ikkalasi ham ishlamaydi", "Ikkalasi ham har doim to'g'ri javob beradi", "SI ishlamaydi, oddiy dastur taxmin qiladi"], answer: 0, why: "SI'ning kuchi — yangi holatni ko'rgan misollariga o'xshatib taxmin qilishida.", level: 3 },
      ],
      challenge: {
        title: "Tadqiqotchi topshirig'i: uyingizdagi SI",
        md: "Uyingizda yoki telefoningizda **SI ishlatadigan 3 ta narsani** toping (masalan, kamera, tarjimon, ovozli yordamchi). Har biri uchun yozing: 1) qanday ma'lumot kiradi, 2) qanday natija chiqadi.",
        quiz: [
          { q: "Ovozli yordamchiga \"Ertaga ob-havo qanday?\" deysiz. Kiruvchi ma'lumot nima?", options: ["Sizning ovozingiz", "Ob-havo bashorati", "Telefon ekrani", "Internet tezligi"], answer: 0, why: "Kiruvchi ma'lumot — ovoz. Natija esa ob-havo haqidagi javob.", level: 3 },
          { q: "Telefon tarjimoni rasmdagi yozuvni tarjima qilsa, u qaysi ikki SI qobiliyatini birlashtiradi?", options: ["Ko'rish (matnni tanish) va til tushunish (tarjima)", "Faqat eshitish", "Faqat hisoblash", "Faqat xotira"], answer: 0, why: "Avval rasmdan matn tanib olinadi (kompyuter ko'rishi), keyin u tarjima qilinadi (til modeli).", level: 3 },
        ],
      },
    },
    {
      id: "m1-l2",
      title: "Inson aqli va mashina \"aqli\"",
      emoji: "🧠",
      minutes: 10,
      goal: "Inson va SI qaysi ishlarda kuchli ekanini taqqoslay olasiz.",
      blocks: [
        { t: "text", md: "SI ba'zi ishlarda insondan **tezroq va aniqroq**: bir soniyada millionlab rasmni ko'rib chiqadi, shaxmatda jahon chempionini yutadi, minglab tilni tarjima qiladi.\n\nLekin u inson kabi **his qilmaydi, tushunmaydi va o'zi xohlamaydi**. SI'da sog'lom fikr, hayotiy tajriba va axloqiy hukm yo'q — u faqat ko'rgan ma'lumotlariga tayanadi." },
        { t: "anim", spec: { kind: "compare", title: "Kim nimada kuchli?", a: "Inson", b: "SI", items: [
          { icon: "⚡", label: "Tezlik", a: "Sekinroq", b: "Juda tez" },
          { icon: "📚", label: "Ko'p ma'lumot bilan ishlash", a: "Charchaydi", b: "Charchamaydi" },
          { icon: "❤️", label: "His-tuyg'u va hamdardlik", a: "Bor", b: "Yo'q (faqat taqlid qiladi)" },
          { icon: "🧩", label: "Kam misoldan o'rganish", a: "1–2 misol yetadi", b: "Minglab misol kerak" },
          { icon: "⚖️", label: "Axloqiy qaror", a: "Qadriyatlarga tayanadi", b: "O'zi hukm chiqara olmaydi" },
        ] } },
        { t: "analogy", md: "Bola **bir marta** issiq choynakka tegib, umrbod ehtiyot bo'ladi. SI'ga esa xuddi shu narsani o'rgatish uchun **minglab** misol kerak. Inson kam misoldan o'rganishda hali ham ancha ustun." },
        { t: "text", md: "### \"Aqlli\" ko'rinadi, lekin tushunadimi?\nChatbot siz bilan juda tabiiy gaplashadi. Ammo u gapning ma'nosini inson kabi his qilmaydi — u **ehtimoli eng yuqori so'zlarni** tanlab gap tuzadi. Bu haqda 5-modulda chuqurroq bilib olasiz.\n\nShuning uchun to'g'ri yondashuv: **SI — kuchli yordamchi, inson esa qaror qabul qiluvchi**." },
        { t: "fact", md: "1997-yilda IBM kompyuteri **Deep Blue** shaxmat bo'yicha jahon chempioni Garri Kasparovni yutgan. 2016-yilda esa **AlphaGo** dasturi qadimiy \"Go\" o'yinida jahon chempionlaridan birini yutdi." },
      ],
      terms: [
        { term: "Sog'lom fikr", def: "Hayotiy tajribaga tayangan oddiy mantiq — SI'da yo'q." },
        { term: "Hamdardlik", def: "Boshqaning his-tuyg'usini tushunish; SI uni faqat so'z bilan taqlid qiladi." },
      ],
      quiz: [
        { q: "Qaysi ishda SI odatda insondan kuchliroq?", options: ["Millionlab rasmni tez ko'rib chiqishda", "Do'stiga hamdardlik ko'rsatishda", "Bir misoldan o'rganishda", "Axloqiy qaror qabul qilishda"], answer: 0, why: "Katta hajmdagi ma'lumotni tez qayta ishlash — SI'ning kuchli tomoni.", level: 1 },
        { q: "Bola issiq choynakka bir marta tegib o'rganadi. Bu misol nimani ko'rsatadi?", options: ["Inson kam misoldan o'rganishda ustun", "SI bir misoldan o'rganadi", "Choynak ham SI", "Inson faqat kitobdan o'rganadi"], answer: 0, why: "Inson 1–2 misoldan o'rganadi, SI'ga esa minglab misol kerak.", level: 2 },
        { q: "Chatbot tabiiy gaplashsa, demak u…", options: ["ehtimolli so'zlarni tanlab gap tuzmoqda, inson kabi his qilmaydi", "albatta inson kabi his qiladi", "ichida yashirin odam o'tiribdi", "hech qachon xato qilmaydi"], answer: 0, why: "Til modellari keyingi ehtimolli so'zni tanlaydi — tushunish va his qilish insondagidek emas.", level: 2 },
        { q: "SI va inson birga ishlaganda eng to'g'ri taqsimot qaysi?", options: ["SI yordam beradi, muhim qarorni inson qabul qiladi", "Barcha qarorni SI qabul qiladi", "SI'dan umuman foydalanmaslik", "Inson faqat SI'ni o'chirib-yoqadi"], answer: 0, why: "SI — kuchli yordamchi, mas'uliyat va yakuniy qaror insonda.", level: 3 },
        { q: "1997-yilda Kasparovni yutgan kompyuter qaysi?", options: ["Deep Blue", "AlphaGo", "ChatGPT", "Siri"], answer: 0, why: "Deep Blue (IBM) 1997-yilda shaxmatda jahon chempionini yutgan.", level: 1 },
        { q: "SI'da nima YO'Q?", options: ["O'z xohishi va his-tuyg'ulari", "Tezlik", "Hisoblash qobiliyati", "Xotira"], answer: 0, why: "SI o'zi biror narsani xohlamaydi va his qilmaydi.", level: 1 },
      ],
      remedial: [
        { t: "text", md: "Keling, ikki \"o'quvchi\"ni tasavvur qilaylik: **Aziz** (inson) va **Robot** (SI).\n\n- Ikkalasiga 1 000 000 ta raqamni qo'shish berildi: Robot 1 soniyada tugatadi, Aziz esa bir necha yilda ham ulgurmaydi. ➜ **Tezlikda Robot ustun.**\n- Ikkalasiga sinfdoshining xafa ekani aytildi: Aziz uni yupatadi, Robot esa faqat \"xafa bo'lmang\" degan so'zlarni yozadi, lekin hech narsa his qilmaydi. ➜ **Hamdardlikda Aziz ustun.**\n- Ikkalasiga bitta yangi o'yin qoidasi ko'rsatildi: Aziz darhol o'ynaydi, Robotga esa minglab o'yin kerak. ➜ **Kam misoldan o'rganishda Aziz ustun.**" },
        { t: "example", title: "Esda qolishi uchun", md: "**SI = tez va charchamas**\n**Inson = tushunadi, his qiladi, mas'uliyatni oladi**\nEng zo'r natija — ikkalasi birga ishlaganda." },
      ],
      remedialQuiz: [
        { q: "Robot 1 000 000 ta raqamni 1 soniyada qo'shdi. Bu SI'ning qaysi kuchi?", options: ["Tezlik", "Hamdardlik", "Axloq", "Sog'lom fikr"], answer: 0, why: "Hisoblash tezligi — SI'ning kuchli tomoni.", level: 1 },
        { q: "Sinfdoshingiz xafa. Kim uni haqiqatan tushunib yupata oladi?", options: ["Inson", "Kalkulyator", "SI, chunki u his qiladi", "Hech kim"], answer: 0, why: "His qilish va hamdardlik — insonga xos.", level: 2 },
        { q: "Yangi o'yin qoidasini bir marta ko'rib o'rganish kimga oson?", options: ["Insonga", "SI'ga", "Ikkalasiga ham qiyin", "Faqat robotlarga"], answer: 0, why: "Inson kam misoldan o'rganadi.", level: 2 },
      ],
      challenge: {
        title: "Munozara: SI o'qituvchini almashtira oladimi?",
        md: "2 ta \"ha\" va 2 ta \"yo'q\" dalil yozing. Keyin o'z fikringizni bitta gap bilan bildiring. (Javobni AI ustozga ham ko'rsatib, fikr so'rashingiz mumkin.)",
        quiz: [
          { q: "Qaysi dalil \"SI o'qituvchini to'liq almashtira olmaydi\" fikrini eng yaxshi qo'llaydi?", options: ["O'qituvchi o'quvchining kayfiyatini sezib, motivatsiya beradi", "SI tez javob beradi", "SI arzon", "SI 24 soat ishlaydi"], answer: 0, why: "Hamdardlik va motivatsiya — inson o'qituvchining SI bera olmaydigan qismi.", level: 3 },
          { q: "SI ta'limda qaysi vazifani eng yaxshi bajaradi?", options: ["Har o'quvchiga mos mashqlarni tez tanlab berish", "O'quvchilarni tarbiyalash", "Ota-onalar bilan uchrashish", "Maktabni boshqarish"], answer: 0, why: "Moslashuvchan mashq tanlash — SI'ning kuchli tomoni (xuddi shu kurs kabi!).", level: 3 },
        ],
      },
    },
    {
      id: "m1-l3",
      title: "SI tarixi va turlari",
      emoji: "⏳",
      minutes: 12,
      goal: "SI qanday rivojlanganini va \"tor\" hamda \"umumiy\" SI farqini bilasiz.",
      blocks: [
        { t: "anim", spec: { kind: "timeline", title: "SI tarixidan muhim sanalar", items: [
          { icon: "🧮", label: "1950", text: "Alan Tyuring \"Mashina fikrlay oladimi?\" savolini berib, Tyuring testini taklif qildi." },
          { icon: "🏷️", label: "1956", text: "\"Sun'iy intellekt\" atamasi paydo bo'ldi (Dartmut konferensiyasi)." },
          { icon: "♟️", label: "1997", text: "Deep Blue shaxmatda jahon chempionini yutdi." },
          { icon: "🖼️", label: "2012", text: "Chuqur neyron tarmoqlar rasm tanishda katta sakrash qildi." },
          { icon: "💬", label: "2022", text: "ChatGPT chiqdi — SI bilan oddiy tilda gaplashish ommaviylashdi." },
          { icon: "🚀", label: "Bugun", text: "SI matn, rasm, ovoz va videoni birga tushunadi va yaratadi." },
        ] } },
        { t: "text", md: "### Tyuring testi\nOlim **Alan Tyuring** shunday sinovni taklif qilgan: inson ekran orqali ikki suhbatdosh bilan yozishadi — biri inson, biri mashina. Agar u qaysi biri mashina ekanini ajrata olmasa, mashina testdan o'tgan hisoblanadi. Bugungi chatbotlar bu testga juda yaqin keldi, lekin bu ular haqiqatan \"fikrlaydi\" degani emas." },
        { t: "text", md: "### SI turlari\n- **Tor SI** (zaif SI) — **bitta** ishni juda yaxshi bajaradi: shaxmat o'ynash, yuzni tanish, tarjima. Bugungi barcha SI'lar shu turga kiradi.\n- **Umumiy SI** (AGI) — inson kabi **har qanday** aqliy ishni o'rganib bajara oladigan SI. U hali yaratilmagan, olimlar bu ustida bahslashmoqda.\n- **Super-SI** — insondan har jihatdan aqlliroq bo'ladi deb taxmin qilinadigan SI. Hozircha bu faqat nazariya va ilmiy-fantastika mavzusi." },
        { t: "anim", spec: { kind: "layers", title: "SI turlari (bugun → kelajak)", items: [
          { icon: "🎯", label: "Tor SI — bugun bor", text: "Bitta vazifa: tarjima, yuz tanish, tavsiya." },
          { icon: "🌐", label: "Umumiy SI — hali yo'q", text: "Inson kabi har qanday ishni o'rganadi." },
          { icon: "🌌", label: "Super-SI — nazariya", text: "Insondan har jihatdan aqlliroq." },
        ] } },
        { t: "analogy", md: "Tor SI — **faqat bitta fanda olimpiada g'olibi** bo'lgan o'quvchi. Matematikada daho, lekin undan ovqat pishirishni so'rasangiz, hech narsa qila olmaydi. Umumiy SI esa **hamma fanni o'rgana oladigan** o'quvchi bo'lardi." },
      ],
      terms: [
        { term: "Tyuring testi", def: "Mashina suhbatda o'zini insondan ajratib bo'lmaydigan darajada tuta oladimi — degan sinov." },
        { term: "Tor SI", def: "Faqat bitta aniq vazifani bajaradigan SI. Bugungi SI'larning barchasi." },
        { term: "Umumiy SI (AGI)", def: "Inson kabi har qanday aqliy ishni o'rgana oladigan SI — hali yaratilmagan." },
      ],
      quiz: [
        { q: "Bugungi SI'lar (tarjimon, chatbot, yuz tanish) qaysi turga kiradi?", options: ["Tor SI", "Umumiy SI", "Super-SI", "Hech qaysi"], answer: 0, why: "Ularning har biri aniq vazifalar uchun yaratilgan — bu tor SI.", level: 1 },
        { q: "Tyuring testi nimani tekshiradi?", options: ["Suhbatda mashinani insondan ajratib bo'ladimi", "Kompyuter tezligini", "Internet sifatini", "Mashina rasm chiza oladimi"], answer: 0, why: "Agar inson suhbatdoshining mashina ekanini ajrata olmasa, mashina testdan o'tgan hisoblanadi.", level: 2 },
        { q: "Umumiy SI (AGI) hozir bormi?", options: ["Yo'q, u hali yaratilmagan", "Ha, har bir telefonda bor", "Ha, 1956-yildan beri", "Ha, faqat shaxmatda"], answer: 0, why: "Umumiy SI — hali ilmiy maqsad, mavjud emas.", level: 2 },
        { q: "ChatGPT qaysi yili chiqqan?", options: ["2022", "1997", "1956", "2012"], answer: 0, why: "ChatGPT 2022-yil oxirida chiqdi va SI'ni ommaviylashtirdi.", level: 1 },
        { q: "Faqat shaxmatda daho bo'lib, boshqa hech narsa qila olmaydigan dastur qaysi turga kiradi?", options: ["Tor SI", "Umumiy SI", "Super-SI", "Bu SI emas"], answer: 0, why: "Bitta vazifada kuchli — tor SI.", level: 3 },
        { q: "2012-yilda SI'da qanday sakrash bo'ldi?", options: ["Chuqur neyron tarmoqlar rasm tanishda juda yaxshi natija berdi", "Internet ixtiro qilindi", "Birinchi kompyuter yaratildi", "Robotlar Oyga uchdi"], answer: 0, why: "2012-yildan chuqur o'qitish (deep learning) davri boshlandi.", level: 2 },
      ],
      remedial: [
        { t: "text", md: "Tarixni **4 ta qadam** bilan eslab qolamiz:\n1. **Savol (1950)** — Tyuring: \"Mashina fikrlay oladimi?\"\n2. **Nom (1956)** — \"Sun'iy intellekt\" atamasi tug'ildi.\n3. **G'alaba (1997)** — kompyuter shaxmat chempionini yutdi.\n4. **Suhbat (2022)** — ChatGPT bilan hamma SI bilan gaplasha boshladi." },
        { t: "example", title: "Turlarni ajratish mashqi", md: "- 🗣️ \"Faqat tarjima qiladigan ilova\" → **Tor SI** (bitta ish)\n- 🧑‍🔬 \"O'zi biologiyani ham, musiqani ham, futbolni ham o'rganadigan robot\" → **Umumiy SI** (hali yo'q)\n- 🌌 \"Insoniyatning barcha olimlaridan aqlliroq mashina\" → **Super-SI** (nazariya)\n\n**Qoida:** \"bitta ish\" bo'lsa — tor SI. Bugun mavjud hamma SI shunday." },
      ],
      remedialQuiz: [
        { q: "Faqat yuzni taniydigan kamera qaysi SI turiga kiradi?", options: ["Tor SI", "Umumiy SI", "Super-SI", "Inson aqli"], answer: 0, why: "Bitta ish — tor SI.", level: 1 },
        { q: "\"Mashina fikrlay oladimi?\" savolini kim bergan?", options: ["Alan Tyuring", "Garri Kasparov", "Jon Makkarti", "Ilon Mask"], answer: 0, why: "1950-yilda Alan Tyuring shu savolni bergan.", level: 1 },
        { q: "Hamma narsani inson kabi o'rganadigan robot hozir bormi?", options: ["Yo'q, bu umumiy SI — hali yaratilmagan", "Ha, ko'p", "Ha, faqat bitta", "Ha, telefonlarda"], answer: 0, why: "Umumiy SI hali mavjud emas.", level: 2 },
      ],
      challenge: {
        title: "Tyuring testini o'zingiz o'tkazing",
        md: "Do'stingiz bilan o'ynang: siz 3 ta savol yozasiz, javoblarning bir qismini do'stingiz, bir qismini chatbot beradi. Qaysi javob mashinaniki ekanini topa olasizmi? Qanday belgilar yordam berdi?",
        quiz: [
          { q: "Tyuring testida mashinani ko'pincha qanday belgi fosh qiladi?", options: ["Shaxsiy tajriba haqidagi savolga umumiy, \"yaltiroq\" javob berishi", "Tez yozishi", "Imlo xatosi yo'qligi", "Hammasi"], answer: 3, why: "Ko'p hollarda uchala belgi birga mashinani fosh qiladi: juda tez, xatosiz va shaxsiy tajribasiz javob.", level: 3 },
          { q: "Mashina Tyuring testidan o'tsa, bu nimani ANGLATMAYDI?", options: ["Mashina inson kabi his qiladi va tushunadi", "Mashina suhbatda inson kabi ko'rinadi", "Mashina yaxshi matn yozadi", "Mashina savolga javob beradi"], answer: 0, why: "Testdan o'tish — insonga o'xshash gapirish, lekin his qilish yoki tushunish degani emas.", level: 3 },
        ],
      },
    },
  ],
};
