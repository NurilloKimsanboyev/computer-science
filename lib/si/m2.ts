import type { SiModule } from "./types";

export const m2: SiModule = {
  id: "m2",
  title: "Ma'lumot — SI'ning yoqilg'isi",
  emoji: "📊",
  color: "#0EA5E9",
  about: "Ma'lumot turlari, belgilash (label), sifatli va sifatsiz ma'lumot.",
  lessons: [
    {
      id: "m2-l1",
      title: "Ma'lumot nima va uning turlari",
      emoji: "🗂️",
      minutes: 10,
      goal: "Ma'lumot turlarini (raqam, matn, rasm, ovoz) ajrata olasiz va kompyuter ularni qanday \"ko'rishini\" tushunasiz.",
      blocks: [
        { t: "text", md: "**Ma'lumot** — dunyo haqidagi yozib olingan har qanday fakt: harorat, baho, rasm, ovoz yozuvi, xabar matni. SI'ning \"oziq-ovqati\" — ma'lumot. Avtomobilga benzin qanday kerak bo'lsa, SI'ga ma'lumot shunday kerak." },
        { t: "anim", spec: { kind: "steps", title: "Ma'lumotning 4 asosiy turi", items: [
          { icon: "🔢", label: "Raqamlar (jadval)", text: "Bo'y, vazn, baho, narx. Masalan Excel jadvali." },
          { icon: "📝", label: "Matn", text: "Xabarlar, kitoblar, sharhlar, savollar." },
          { icon: "🖼️", label: "Rasm va video", text: "Fotosuratlar, rentgen, kamera yozuvlari." },
          { icon: "🔊", label: "Ovoz", text: "Nutq, musiqa, shovqin." },
        ] } },
        { t: "text", md: "### Kompyuter hamma narsani raqam sifatida ko'radi\nKompyuter rasmni biz kabi ko'rmaydi. Rasm mayda kvadratchalar — **piksellar**dan iborat. Har bir pikselning yorqinligi raqam bilan yoziladi: **0 = qora**, **255 = oq**. Demak, rasm kompyuter uchun — **raqamlar jadvali**.\n\nMatn ham raqamga aylanadi: har bir so'z yoki so'z bo'lagi o'z raqamiga ega. Ovoz esa har soniyada minglab marta o'lchangan tebranish kuchi — yana raqamlar." },
        { t: "widget", kind: "pixels", title: "Tajriba: rasmni raqamlarga aylantiring" },
        { t: "analogy", md: "Shaxmat taxtasini tasavvur qiling: har bir katakka raqam yozilgan. Agar kichik raqamlarni qora, kattalarini oq rang bilan bo'yasangiz — rasm paydo bo'ladi. Kompyuter rasmni aynan shunday \"ko'radi\"." },
        { t: "fact", md: "Telefoningizdagi oddiy 12 megapikselli rasmda **12 million** piksel bor. Rangli rasmda har bir piksel uchun 3 ta raqam (qizil, yashil, ko'k) saqlanadi — jami **36 million** raqam!" },
      ],
      terms: [
        { term: "Ma'lumot (data)", def: "Yozib olingan faktlar: raqam, matn, rasm, ovoz." },
        { term: "Piksel", def: "Rasmning eng kichik nuqtasi; uning rangi raqam bilan saqlanadi." },
        { term: "Ma'lumotlar to'plami (dataset)", def: "SI o'rgatish uchun yig'ilgan ko'p misollar." },
      ],
      quiz: [
        { q: "Kompyuter rasmni qanday saqlaydi?", options: ["Piksellar raqamlari jadvali sifatida", "Kichik rasmchalar sifatida", "So'zlar sifatida", "Ovoz sifatida"], answer: 0, why: "Rasm piksellardan iborat, har birining rangi raqam bilan yoziladi.", level: 1 },
        { q: "Oq-qora rasmda 0 qiymatli piksel qanday rangda?", options: ["Qora", "Oq", "Qizil", "Kulrang"], answer: 0, why: "0 — eng qorong'i (qora), 255 — eng yorug' (oq).", level: 1 },
        { q: "Mijozlarning mahsulot haqidagi sharhlari qaysi turdagi ma'lumot?", options: ["Matn", "Rasm", "Ovoz", "Video"], answer: 0, why: "Sharhlar — yozma so'zlar, ya'ni matn.", level: 2 },
        { q: "Nima uchun SI'ga ma'lumot kerak?", options: ["U misollardan o'rganadi — ma'lumotsiz o'rgana olmaydi", "Ma'lumot uni chiroyli qiladi", "Ma'lumot elektr beradi", "Kerak emas"], answer: 0, why: "SI qonuniyatlarni ma'lumotdagi misollardan topadi.", level: 2 },
        { q: "O'quvchilarning bo'yi va vazni yozilgan jadval qaysi tur?", options: ["Raqamli (jadval) ma'lumot", "Matn", "Ovoz", "Rasm"], answer: 0, why: "Bo'y va vazn — raqamlar, jadvalda saqlanadi.", level: 2 },
        { q: "Rangli rasmda har bir piksel uchun nechta raqam saqlanadi?", options: ["3 ta (qizil, yashil, ko'k)", "1 ta", "10 ta", "Hech qancha"], answer: 0, why: "RGB — Red, Green, Blue: 3 ta kanal.", level: 3 },
        { q: "Kompyuter ovozni qanday \"eshitadi\"?", options: ["Tebranish kuchini soniyasiga minglab marta o'lchab, raqamlar sifatida", "Quloq orqali", "Rasm sifatida", "Uni umuman qabul qilmaydi"], answer: 0, why: "Ovoz to'lqini juda tez-tez o'lchanadi va raqamlar ketma-ketligiga aylanadi.", level: 3 },
      ],
      remedial: [
        { t: "text", md: "Keling, qadam-baqadam ko'ramiz. Tasavvur qiling, siz **5×5 kvadrat** qog'ozga \"+\" belgisini chizdingiz.\n\nQora kataklarga **0**, oq kataklarga **255** yozamiz:\n```\n255 255  0  255 255\n255 255  0  255 255\n 0   0   0   0   0\n255 255  0  255 255\n255 255  0  255 255\n```\nKompyuter mana shu raqamlarni oladi. U \"+\" belgisini emas, **raqamlar jadvalini** ko'radi. SI esa raqamlardagi naqshni (o'rtada 0 lar chizig'i) o'rganadi." },
        { t: "example", title: "Hamma narsa raqam", md: "- 🖼️ Rasm → piksel raqamlari\n- 📝 \"Salom\" so'zi → masalan 4821 raqami (so'zlar lug'atidagi o'rni)\n- 🔊 Ovoz → har soniyada 44 100 ta o'lchov\n- 🌡️ Harorat → 23" },
        { t: "widget", kind: "pixels", title: "Yana bir bor: o'zingiz chizing va raqamlarni ko'ring" },
      ],
      remedialQuiz: [
        { q: "5×5 rasmda o'rtadagi qator hammasi 0. Bu qator qanday ko'rinadi?", options: ["Qora chiziq", "Oq chiziq", "Ko'rinmaydi", "Qizil chiziq"], answer: 0, why: "0 — qora, demak o'rtada qora chiziq bor.", level: 2 },
        { q: "Kompyuter \"+\" rasmini olganda aslida nimani ko'radi?", options: ["Raqamlar jadvalini", "Plyus belgisini", "Rang nomlarini", "So'zni"], answer: 0, why: "Kompyuter uchun rasm — raqamlar.", level: 1 },
        { q: "Qaysi biri ma'lumot EMAS?", options: ["Hali hech qayerda yozilmagan xayol", "Harorat yozuvi", "Fotosurat", "Ovozli xabar"], answer: 0, why: "Ma'lumot — yozib olingan fakt. Yozilmagan xayolni kompyuter ishlata olmaydi.", level: 3 },
      ],
      challenge: {
        title: "Piksel san'atkori",
        md: "Daftaringizga 8×8 katak chizing va 0 hamda 255 raqamlari bilan oddiy rasm (yurakcha, tabassum) kodlang. Do'stingiz raqamlarga qarab rasmni topa oladimi?",
        quiz: [
          { q: "8×8 oq-qora rasmda nechta raqam bor?", options: ["64", "8", "16", "255"], answer: 0, why: "8 × 8 = 64 piksel, har biriga bitta raqam.", level: 3 },
          { q: "Xuddi shu rasm rangli bo'lsa (RGB) nechta raqam kerak?", options: ["192", "64", "128", "8"], answer: 0, why: "64 piksel × 3 kanal = 192 ta raqam.", level: 3 },
        ],
      },
    },
    {
      id: "m2-l2",
      title: "Belgilash: SI'ga javoblarni ko'rsatish",
      emoji: "🏷️",
      minutes: 10,
      goal: "Belgilangan (label) ma'lumot nima ekanini va nima uchun u muhimligini tushunasiz.",
      blocks: [
        { t: "text", md: "SI'ni o'rgatish uchun ko'pincha ma'lumot bilan birga **to'g'ri javob** ham beriladi. Bu javob **belgi** (inglizcha **label**) deyiladi.\n\nMasalan: 🐱 rasm + belgi \"mushuk\", 🐶 rasm + belgi \"it\". SI minglab shunday juftlikni ko'rib, rasm va belgi o'rtasidagi bog'liqlikni o'rganadi." },
        { t: "anim", spec: { kind: "flow", title: "Belgilangan ma'lumot bilan o'qitish", items: [
          { icon: "🖼️", label: "Misol", text: "Rasm, matn yoki raqamlar." },
          { icon: "🏷️", label: "Belgi", text: "Odam qo'ygan to'g'ri javob: \"mushuk\"." },
          { icon: "🧠", label: "O'rganish", text: "Model ko'p juftlikdan qonuniyat topadi." },
          { icon: "❓", label: "Yangi misol", text: "Belgisiz rasm beriladi — model o'zi javob topadi." },
        ] } },
        { t: "widget", kind: "classify", title: "Tajriba: SI'ni o'zingiz o'rgating" },
        { t: "text", md: "### Belgilarni kim qo'yadi?\nKo'pincha **odamlar**. Dunyoda minglab kishi rasmlarga \"bu mashina\", \"bu svetofor\" deb belgi qo'yib ishlaydi. Saytlardagi **\"svetoforli rasmlarni tanlang\"** kabi sinovlar ham ba'zan SI uchun belgi yig'ishga yordam beradi." },
        { t: "warn", md: "Belgi **noto'g'ri** qo'yilsa, SI ham noto'g'ri o'rganadi. Agar itlarning yarmiga \"mushuk\" deb yozilsa, model chalkashib ketadi. **Axlat kirsa — axlat chiqadi** (Garbage in, garbage out)." },
        { t: "fact", md: "Mashhur **ImageNet** to'plamida 14 milliondan ortiq rasm bor va ularni ko'p yillar davomida minglab odamlar qo'lda belgilagan. Aynan shu to'plam 2012-yilgi SI sakrashiga sabab bo'lgan." },
      ],
      terms: [
        { term: "Belgi (label)", def: "Misolga biriktirilgan to'g'ri javob, masalan \"mushuk\"." },
        { term: "O'qitish (training)", def: "Modelga ko'p misol ko'rsatib, qonuniyat topishga majbur qilish jarayoni." },
        { term: "Garbage in, garbage out", def: "Sifatsiz ma'lumot berilsa, natija ham sifatsiz bo'ladi." },
      ],
      quiz: [
        { q: "Belgi (label) nima?", options: ["Misolga qo'yilgan to'g'ri javob", "Rasmning o'lchami", "Kompyuter nomi", "Internet manzili"], answer: 0, why: "Label — masalan rasmga yozilgan \"mushuk\" javobi.", level: 1 },
        { q: "Agar ko'p belgilar noto'g'ri bo'lsa nima bo'ladi?", options: ["Model ham noto'g'ri o'rganadi", "Model o'zi tuzatadi", "Hech narsa o'zgarmaydi", "Model tezlashadi"], answer: 0, why: "Garbage in, garbage out — xato ma'lumot xato modelga olib keladi.", level: 2 },
        { q: "Spam filtrini o'rgatish uchun qanday belgilar kerak?", options: ["Har bir xatga \"spam\" yoki \"oddiy\"", "Har xatga uning uzunligi", "Har xatga yuborilgan vaqti", "Belgi kerak emas"], answer: 0, why: "Model aynan nimani ajratishi kerak bo'lsa, o'sha javob belgi bo'ladi.", level: 3, hint: "Model natijada nimani aytishi kerak?" },
        { q: "O'qitishdan keyin modelga belgisiz yangi rasm berilsa…", options: ["Model o'zi belgini taxmin qiladi", "Model ishlamaydi", "Model rasmni o'chiradi", "Odam javob beradi"], answer: 0, why: "O'qitishning maqsadi — yangi misollarga o'zi javob topish.", level: 2 },
        { q: "ImageNet nima?", options: ["Millionlab belgilangan rasmlar to'plami", "Ijtimoiy tarmoq", "Kompyuter o'yini", "Brauzer"], answer: 0, why: "ImageNet — 14 mln+ belgilangan rasmdan iborat mashhur to'plam.", level: 1 },
        { q: "Kasallikni rentgendan aniqlaydigan SI uchun belgilarni kim qo'ygani ma'qul?", options: ["Tajribali shifokorlar", "Tasodifiy odamlar", "SI'ning o'zi", "Hech kim"], answer: 0, why: "Belgi sifati muhim — mutaxassis qo'ygan belgilar ishonchliroq.", level: 3 },
      ],
      remedial: [
        { t: "text", md: "Belgini **o'qituvchining javoblar kalitiga** o'xshatamiz. Siz mashq ishlaysiz (misol), keyin kalitdan to'g'ri javobni (belgi) ko'rasiz va xatoingizni tushunasiz. Ko'p mashqdan keyin kalitsiz ham to'g'ri ishlaysiz.\n\nSI ham shunday: **misol + javob** → ko'p takror → **javobsiz yangi misolni yechish**." },
        { t: "example", title: "Mevalar misoli", md: "Belgilangan ma'lumot:\n- 🍎 qizil, dumaloq, kichik → **olma**\n- 🍌 sariq, uzun → **banan**\n- 🍎 yashil, dumaloq → **olma**\n- 🍌 sariq, egilgan → **banan**\n\nYangi meva: sariq va uzun → model: **banan**. U qoidani (\"uzun va sariq bo'lsa — banan\") belgilardan o'zi topdi." },
      ],
      remedialQuiz: [
        { q: "Belgini maktabdagi nimaga o'xshatish mumkin?", options: ["Javoblar kalitiga", "Sinf xonasiga", "Qo'ng'iroqqa", "Ruchkaga"], answer: 0, why: "Kalit — to'g'ri javob, belgi ham shunday.", level: 1 },
        { q: "Yangi meva: qizil va dumaloq. Yuqoridagi misol bo'yicha model nima deydi?", options: ["Olma", "Banan", "Bilmayman", "Uzum"], answer: 0, why: "Qizil va dumaloq belgilari olma misollariga mos.", level: 2 },
        { q: "Agar barcha olmalarga \"banan\" deb belgi qo'yilsa?", options: ["Model olmalarni banan deb ataydi", "Model baribir to'g'ri topadi", "Model o'chadi", "Hech narsa bo'lmaydi"], answer: 0, why: "Model belgilarga ishonadi — xato belgi xato o'rganishga olib keladi.", level: 2 },
      ],
      challenge: {
        title: "Belgilovchi bo'lib ko'ring",
        md: "Sinfdoshlaringizdan 10 ta jumla yig'ing va har biriga \"xursand\", \"xafa\" yoki \"neytral\" belgi qo'ying. Keyin boshqa do'stingiz ham alohida belgilasin. Necha jumlada fikringiz to'g'ri kelmadi? Bu belgilashning qiyinligini ko'rsatadi.",
        quiz: [
          { q: "Ikki odam bir jumlaga turli belgi qo'ysa, bu nimani ko'rsatadi?", options: ["Ba'zi vazifalarda belgi subyektiv, ma'lumot \"shovqinli\" bo'ladi", "Biri albatta yolg'onchi", "SI kerak emas", "Jumla xato yozilgan"], answer: 0, why: "His-tuyg'u kabi mavzularda odamlar ham turlicha fikrlaydi — bu SI uchun ham qiyinchilik.", level: 3 },
          { q: "Bunday qiyinchilikni kamaytirish uchun nima qilinadi?", options: ["Har misolni bir necha kishi belgilaydi va ko'pchilik fikri olinadi", "Belgilarni tasodifan qo'yiladi", "Faqat bitta kishi belgilaydi", "Belgilash to'xtatiladi"], answer: 0, why: "Bir necha belgilovchining ko'pchilik ovozi ishonchliroq.", level: 3 },
        ],
      },
    },
    {
      id: "m2-l3",
      title: "Yaxshi va yomon ma'lumot",
      emoji: "⚖️",
      minutes: 12,
      goal: "Ma'lumot sifati (hajm, xilma-xillik, aniqlik) SI natijasiga qanday ta'sir qilishini tushuntira olasiz.",
      blocks: [
        { t: "text", md: "Yaxshi SI uchun shunchaki ko'p ma'lumot emas, **sifatli** ma'lumot kerak. Sifatli ma'lumotning **4 belgisi** bor:" },
        { t: "anim", spec: { kind: "steps", title: "Sifatli ma'lumotning 4 belgisi", items: [
          { icon: "📦", label: "Yetarli hajm", text: "Har bir tur uchun ko'p misol bo'lishi kerak." },
          { icon: "🌈", label: "Xilma-xillik", text: "Turli joy, odam, yorug'lik, burchakdan olingan misollar." },
          { icon: "✅", label: "Aniqlik", text: "Belgilar to'g'ri, xatolar kam." },
          { icon: "⚖️", label: "Muvozanat", text: "Har bir guruh yetarlicha va teng ko'rsatilgan." },
        ] } },
        { t: "example", title: "Haqiqiy hayotdan: tanqislik muammosi", md: "Tasavvur qiling, yuz tanish tizimi faqat **yorug' xonada** olingan rasmlarda o'qitilgan. Kechasi yoki qorong'i joyda u yuzlarni yomon taniydi. Sabab — ma'lumot **xilma-xil bo'lmagan**.\n\nYana bir misol: agar o'qitish rasmlarida bir guruh odamlar juda kam bo'lsa, tizim aynan shu odamlarda ko'proq xato qiladi. Bunday adolatsizlik **bias** (tarafkashlik) deyiladi." },
        { t: "analogy", md: "Agar siz faqat **qishda** ko'chaga chiqqan bo'lsangiz va kimdir \"daraxtlar qanday?\" deb so'rasa, \"yaproqsiz va qorli\" deysiz. Siz yolg'on gapirmadingiz — shunchaki **ko'rgan misollaringiz bir tomonlama** edi. SI ham aynan shunday xato qiladi." },
        { t: "text", md: "### O'qitish va sinov to'plamlari\nModel adolatli baholanishi uchun ma'lumot ikkiga bo'linadi:\n- **O'qitish to'plami** (taxminan 80%) — model shundan o'rganadi.\n- **Sinov to'plami** (taxminan 20%) — model hech ko'rmagan misollar, faqat imtihon uchun.\n\nBu xuddi maktabdagi kabi: imtihon savollari darsda yechilgan misollarning **aynan o'zi** bo'lsa, haqiqiy bilimni bilib bo'lmaydi." },
      ],
      terms: [
        { term: "Bias (tarafkashlik)", def: "Ma'lumot bir tomonlama bo'lgani uchun modelning ba'zi guruhlarga nisbatan adolatsiz ishlashi." },
        { term: "O'qitish to'plami", def: "Model o'rganadigan misollar (odatda ~80%)." },
        { term: "Sinov to'plami", def: "Modelni baholash uchun saqlangan, u ko'rmagan misollar (odatda ~20%)." },
      ],
      quiz: [
        { q: "Model faqat kunduzgi rasmlarda o'qitildi. Kechasi nima bo'lishi mumkin?", options: ["Ko'proq xato qiladi", "Yaxshiroq ishlaydi", "Hech narsa o'zgarmaydi", "O'zi o'chadi"], answer: 0, why: "Kechki misollar bo'lmagani uchun model ular bilan tanish emas — xilma-xillik yetishmaydi.", level: 3 },
        { q: "Bias (tarafkashlik) nima?", options: ["Bir tomonlama ma'lumot tufayli adolatsiz natija", "Kompyuter virusi", "Tez ishlash", "Rasm o'lchami"], answer: 0, why: "Bias — ma'lumotdagi nomuvozanat tufayli modelning ayrim guruhlarga yomonroq ishlashi.", level: 1 },
        { q: "Nima uchun sinov to'plami model ko'rmagan misollardan iborat bo'lishi kerak?", options: ["Model yodlab olganmi yoki haqiqatan o'rganganmi — bilish uchun", "Tezroq ishlashi uchun", "Joy tejash uchun", "Sababi yo'q"], answer: 0, why: "Ko'rgan misollarda tekshirsak, model yodlab olgan bo'lishi mumkin.", level: 2 },
        { q: "Sifatli ma'lumotning belgisi EMAS:", options: ["Hamma misollar bir xil sharoitda olingan", "Yetarli hajm", "To'g'ri belgilar", "Guruhlar muvozanati"], answer: 0, why: "Bir xil sharoit — xilma-xillik yo'qligi, bu kamchilik.", level: 2 },
        { q: "1000 ta misolni qanday bo'lish odatiy?", options: ["800 o'qitish, 200 sinov", "100 o'qitish, 900 sinov", "Hammasi sinovga", "Hammasi o'qitishga"], answer: 0, why: "Odatda ~80% o'qitish, ~20% sinov.", level: 2 },
        { q: "\"Garbage in, garbage out\" nimani anglatadi?", options: ["Yomon ma'lumot — yomon natija", "Axlatni tashlash kerak", "Kompyuterni tozalash", "Ma'lumot keraksiz"], answer: 0, why: "Kiruvchi ma'lumot sifati natija sifatini belgilaydi.", level: 1 },
      ],
      remedial: [
        { t: "text", md: "Keling, oddiy tajriba qilamiz. Siz modelga **\"mevalarni tanish\"**ni o'rgatyapsiz:\n- **A to'plam:** 500 ta olma, 5 ta nok.\n- **B to'plam:** 250 ta olma, 250 ta nok, turli yorug'likda.\n\nA to'plamdagi model deyarli hamma narsani \"olma\" deydi — chunki u nokni deyarli ko'rmagan. Bu **nomuvozanat**. B to'plam esa muvozanatli va xilma-xil — undan yaxshi model chiqadi." },
        { t: "example", title: "Yodlash va tushunish", md: "Ahmad imtihonga faqat 10 ta javobni yodladi. Imtihonda aynan o'sha 10 ta savol tushsa — 100%. Lekin yangi savol tushsa — 0%.\n\nSI ham shunday \"yodlab\" olishi mumkin. Buni tekshirish uchun unga **yangi** (sinov) savollar beriladi." },
      ],
      remedialQuiz: [
        { q: "500 olma va 5 nokdan o'rgangan model qanday xato qiladi?", options: ["Nokni ham olma deb aytadi", "Olmani nok deydi", "Xato qilmaydi", "Faqat nokni taniydi"], answer: 0, why: "Nok misollari juda kam — model uni deyarli tanimaydi.", level: 2 },
        { q: "Model yodlab olganini qanday bilamiz?", options: ["U ko'rmagan yangi misollar bilan tekshiramiz", "Undan so'raymiz", "Tezligini o'lchaymiz", "Bilib bo'lmaydi"], answer: 0, why: "Sinov to'plami aynan shu uchun kerak.", level: 2 },
        { q: "Qaysi to'plam yaxshiroq?", options: ["Turli sharoitdagi va muvozanatli misollar", "Bir xil sharoitdagi ko'p misol", "Juda kam misol", "Belgisiz misollar"], answer: 0, why: "Xilma-xillik va muvozanat — sifat belgisi.", level: 1 },
      ],
      challenge: {
        title: "Bias detektivi",
        md: "Rasm qidiruvida \"shifokor\", \"oshpaz\", \"muhandis\" so'zlarini qidiring. Natijalarda qaysi guruh ko'proq va qaysi biri kam? Bu SI'ga qanday ta'sir qilishi mumkinligini yozing.",
        quiz: [
          { q: "Agar \"muhandis\" rasmlarida asosan erkaklar bo'lsa, shu rasmlarda o'qitilgan SI qanday tarafkashlik ko'rsatishi mumkin?", options: ["Ayol muhandisni muhandis deb tanimasligi", "Erkaklarni tanimasligi", "Hech qanday", "Rasmni o'chirishi"], answer: 0, why: "Kam ko'rsatilgan guruhda model ko'proq xato qiladi.", level: 3 },
          { q: "Bias'ni kamaytirishning eng to'g'ri yo'li:", options: ["Ma'lumotni muvozanatli va xilma-xil qilish, natijani guruhlar bo'yicha tekshirish", "SI'ni o'chirish", "Ko'proq bir xil ma'lumot qo'shish", "E'tibor bermaslik"], answer: 0, why: "Muvozanatli ma'lumot va guruhlar bo'yicha sinov — asosiy usullar.", level: 3 },
        ],
      },
    },
  ],
};
