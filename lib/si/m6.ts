import type { SiModule } from "./types";

export const m6: SiModule = {
  id: "m6",
  title: "Mas'uliyatli SI: etika va xavfsizlik",
  emoji: "🛡️",
  color: "#EF4444",
  about: "Gallyutsinatsiya va fakt tekshirish, maxfiylik, adolat va SI'dan halol foydalanish.",
  lessons: [
    {
      id: "m6-l1",
      title: "SI xato qiladi: faktlarni tekshirish",
      emoji: "🔎",
      minutes: 12,
      goal: "SI javobidagi xatolarni sezish va faktni ishonchli manbadan tekshirishning aniq qadamlarini qo'llay olasiz.",
      blocks: [
        { t: "text", md: "5-modulda bildingizki, til modeli **ehtimolli** so'zlarni yozadi. Shuning uchun u ba'zan:\n- mavjud bo'lmagan kitob yoki maqolani \"keltiradi\";\n- sanalar va raqamlarni chalkashtiradi;\n- eskirgan ma'lumot beradi (o'qitilgandan keyingi voqealarni bilmaydi);\n- hisob-kitobda xato qiladi.\n\nVa eng xavflisi — bularning hammasini **juda ishonchli ohangda** aytadi." },
        { t: "anim", spec: { kind: "flow", title: "Fakt tekshirishning 4 qadami", items: [
          { icon: "🚩", label: "Shubhalaning", text: "Raqam, sana, ism, iqtibos yoki manba bormi? Bular eng ko'p xato qilinadigan joylar." },
          { icon: "🔍", label: "Manbani toping", text: "Rasmiy sayt, darslik, ensiklopediya yoki ishonchli yangiliklar." },
          { icon: "⚖️", label: "Solishtiring", text: "Kamida 2 ta mustaqil manba bir xil deydimi?" },
          { icon: "✅", label: "Xulosa", text: "Tasdiqlansa — foydalaning. Topilmasa — ishlatmang yoki \"tasdiqlanmagan\" deb belgilang." },
        ] } },
        { t: "widget", kind: "factcheck", title: "O'yin: ishonsa bo'ladimi yoki tekshirish kerakmi?" },
        { t: "example", title: "Haqiqiy holat", md: "Bir advokat sudga hujjat tayyorlashda chatbotdan o'xshash ishlar ro'yxatini so'radi. SI bir nechta \"sud ishlari\"ni keltirdi — ular **umuman mavjud emas edi**. Advokat ularni tekshirmagani uchun jarimaga tortildi.\n\n**Saboq:** SI qanchalik ishonchli ko'rinmasin, muhim faktlarni har doim tekshiring." },
        { t: "analogy", md: "SI — **juda ko'p kitob o'qigan, lekin ba'zan adashadigan do'st**. U bilan maslahatlashish foydali, lekin imtihon yoki muhim qaror oldidan uning gapini darslik bilan solishtirasiz." },
        { t: "text", md: "### SI'dan to'g'ri so'rash ham yordam beradi\n- \"Ishonching komil bo'lmasa, 'bilmayman' de\" deb yozing.\n- \"Manbalarini ko'rsat\" deng — va o'sha manbalar haqiqatan mavjudligini tekshiring.\n- Hisob-kitobni \"qadam-baqadam ko'rsat\" deng — xatoni topish oson bo'ladi." },
      ],
      terms: [
        { term: "Fakt tekshirish", def: "Ma'lumot to'g'riligini ishonchli manbalar bilan solishtirish." },
        { term: "Birlamchi manba", def: "Ma'lumotning asl manbasi: rasmiy hujjat, ilmiy maqola, rasmiy sayt." },
        { term: "Bilim chegarasi", def: "Model o'qitilgan sana; undan keyingi voqealarni u bilmaydi." },
      ],
      quiz: [
        { q: "SI javobining qaysi qismini birinchi navbatda tekshirish kerak?", options: ["Raqamlar, sanalar, ismlar va manbalar", "Salomlashish so'zlarini", "Gap uzunligini", "Tinish belgilarini"], answer: 0, why: "Aynan aniq faktlarda gallyutsinatsiya ko'p uchraydi.", level: 2 },
        { q: "SI \"Mana bu mavzuda 3 ta kitob\" deb ro'yxat berdi. Nima qilasiz?", options: ["Kitoblar haqiqatan mavjudligini qidirib tekshiraman", "Darhol referatga yozaman", "Ro'yxatni o'chiraman", "SI'ga ishonaman, chunki ishonch bilan aytdi"], answer: 0, why: "SI mavjud bo'lmagan manbalarni ham to'qishi mumkin.", level: 3 },
        { q: "Faktni tasdiqlash uchun nechta mustaqil manba tavsiya qilinadi?", options: ["Kamida 2 ta", "Hech qancha", "Faqat SI'ning o'zi", "Faqat ijtimoiy tarmoq"], answer: 0, why: "Mustaqil manbalar bir-birini tasdiqlasa, ishonch oshadi.", level: 1 },
        { q: "Nima uchun SI kechagi yangilikni bilmasligi mumkin?", options: ["U ma'lum sanagacha bo'lgan ma'lumotda o'qitilgan (bilim chegarasi)", "U yangiliklarni yoqtirmaydi", "U sekin ishlaydi", "Bu mumkin emas"], answer: 0, why: "Model o'qitilgan sanadan keyingi voqealarni bilmaydi (internet qidiruvi bo'lmasa).", level: 2 },
        { q: "Qaysi manba eng ishonchli?", options: ["Rasmiy davlat sayti yoki darslik", "Noma'lum blog izohi", "Anonim xabar", "Reklama"], answer: 0, why: "Birlamchi va rasmiy manbalar ishonchliroq.", level: 1 },
        { q: "SI'ga qaysi qo'shimcha ko'rsatma gallyutsinatsiyani kamaytiradi?", options: ["\"Ishonching komil bo'lmasa, bilmayman de\"", "\"Har doim aniq javob ber\"", "\"Tezroq yoz\"", "\"Manbasiz yoz\""], answer: 0, why: "Modelga noaniqlikni tan olishga ruxsat berish foydali.", level: 3 },
      ],
      remedial: [
        { t: "text", md: "Oddiy qoida — **\"SVET\"** (svetofor kabi):\n- 🔴 **S**hubha: raqam, sana, ism, iqtibos ko'rsangiz — to'xtang.\n- 🟡 **V**ariant izlang: boshqa manbada ham shundaymi?\n- 🟢 **E**ng ishonchlisini tanlang: darslik, rasmiy sayt.\n- ✅ **T**asdiqlangandan keyin foydalaning.\n\nSvetoforning qizil chirog'ida to'xtaganingiz kabi, **aniq faktda ham to'xtab tekshiring**." },
        { t: "example", title: "Mashq", md: "SI aytdi: \"Amir Temur 1336-yilda tug'ilgan va 1505-yilda vafot etgan.\"\n1. 🔴 Sanalar bor — to'xtaymiz.\n2. 🟡 Darslik va ensiklopediyaga qaraymiz: tug'ilgan yili **1336** ✅, vafoti **1405** ❗\n3. ✅ Xulosa: vafot yili **xato** (1505 emas, 1405). SI bitta raqamda adashgan." },
        { t: "widget", kind: "factcheck", title: "Yana mashq qilamiz" },
      ],
      remedialQuiz: [
        { q: "\"SVET\" qoidasida birinchi qadam nima?", options: ["Aniq faktni ko'rganda to'xtab shubhalanish", "Darhol ishonish", "Matnni o'chirish", "Do'stga yuborish"], answer: 0, why: "Avval shubhalanish kerak.", level: 1 },
        { q: "Mashqda SI qaysi xatoni qildi?", options: ["Vafot yilini noto'g'ri aytdi", "Tug'ilgan yilini noto'g'ri aytdi", "Ismni noto'g'ri yozdi", "Xato qilmadi"], answer: 0, why: "1405 o'rniga 1505 dedi.", level: 2 },
        { q: "SI ishonch bilan gapirsa, demak…", options: ["Bu baribir xato bo'lishi mumkin", "Albatta to'g'ri", "Tekshirish kerak emas", "U inson"], answer: 0, why: "Ishonchli ohang to'g'rilik kafolati emas.", level: 2 },
      ],
      challenge: {
        title: "SI'ni xatoda tuting",
        md: "AI ustozdan o'z shahringiz yoki maktabingiz haqida juda aniq savol so'rang (masalan, tashkil topgan yili). Javobni rasmiy manba bilan solishtiring. SI to'g'ri topdimi yoki gallyutsinatsiya qildimi?",
        quiz: [
          { q: "SI kam ma'lum mavzularda (kichik shahar tarixi) nega ko'proq xato qiladi?", options: ["O'qitish ma'lumotida bu haqda matn kam bo'lgan", "Kichik shaharlarni yoqtirmaydi", "Bunday savollar taqiqlangan", "Xato qilmaydi"], answer: 0, why: "Kam ma'lumot — kuchsiz bilim va ko'proq to'qish.", level: 3 },
          { q: "SI'ga internet qidiruvi berilsa, gallyutsinatsiya…", options: ["kamayishi mumkin, lekin to'liq yo'qolmaydi", "butunlay yo'qoladi", "ko'payadi", "o'zgarmaydi"], answer: 0, why: "Manbalar yordam beradi, ammo SI ularni noto'g'ri talqin qilishi ham mumkin.", level: 3 },
        ],
      },
    },
    {
      id: "m6-l2",
      title: "Maxfiylik, adolat va halollik",
      emoji: "⚖️",
      minutes: 12,
      goal: "SI'dan xavfsiz va halol foydalanish qoidalarini bilasiz va adolatsiz SI misollarini tahlil qila olasiz.",
      blocks: [
        { t: "text", md: "SI kuchli vosita, va har qanday kuchli vosita kabi uni **mas'uliyat bilan** ishlatish kerak. Uchta asosiy masalani ko'rib chiqamiz: **maxfiylik**, **adolat** va **halollik**." },
        { t: "anim", spec: { kind: "steps", title: "Mas'uliyatli SI'ning 5 tamoyili", items: [
          { icon: "🔒", label: "Maxfiylik", text: "Shaxsiy ma'lumotlar himoyalanadi va ruxsatsiz ishlatilmaydi." },
          { icon: "⚖️", label: "Adolat", text: "SI hech kimni jinsi, millati yoki boshqa belgisi uchun kamsitmaydi." },
          { icon: "🔍", label: "Shaffoflik", text: "SI ishlatilganini va qaror qanday qabul qilinganini aytish." },
          { icon: "🧑‍⚖️", label: "Javobgarlik", text: "Yakuniy qaror va mas'uliyat — insonda." },
          { icon: "🛡️", label: "Xavfsizlik", text: "SI zarar yetkazish uchun ishlatilmaydi." },
        ] } },
        { t: "text", md: "### 🔒 Maxfiylik: nimani yozmaslik kerak\nSI'ga yozgan matningiz serverlarda saqlanishi mumkin. Hech qachon yozmang:\n- parollar, bank kartasi ma'lumotlari;\n- uy manzili, telefon raqami, pasport ma'lumotlari;\n- do'stlaringiz haqidagi sir va shaxsiy rasmlar." },
        { t: "example", title: "⚖️ Adolat: real misol", md: "Bir yirik kompaniya ishga nomzodlarni saralash uchun SI yaratdi. SI o'tgan 10 yillik rezyumelarda o'qitilgan edi — o'sha davrda asosan erkaklar ishga olingan. Natijada SI **ayollar rezyumelarini past baholay boshladi**. Kompaniya bu tizimdan voz kechdi.\n\nSabab — 2-modulda o'rgangan **bias**: SI o'tmishdagi adolatsizlikni o'rganib, uni davom ettirdi." },
        { t: "text", md: "### 🎓 Halollik: SI va o'qish\n✅ **Yaxshi:** mavzuni tushuntirishni so'rash, o'zingizni tekshirish, insho rejasini muhokama qilish, xatolaringizni topishni so'rash.\n❌ **Yomon:** butun uy vazifasini SI'ga yozdirib o'zingiznikidek topshirish, imtihonda SI ishlatish.\n\nNega? Chunki maqsad — **baho emas, bilim**. SI yozgan inshodan sizning miyangiz hech narsa o'rganmaydi." },
        { t: "analogy", md: "SI — **sport zalidagi trenajer**. U mashq qilishga yordam beradi. Lekin trenajer sizning o'rningizga shtanga ko'tarsa, sizning mushaklaringiz o'smaydi." },
      ],
      terms: [
        { term: "Maxfiylik", def: "Shaxsiy ma'lumotlarni himoya qilish huquqi." },
        { term: "Shaffoflik", def: "SI ishlatilganini va uning qanday qaror qilganini ochiq aytish." },
        { term: "Akademik halollik", def: "O'qishda o'z ishini halol bajarish va boshqalar (jumladan SI) hissasini ko'rsatish." },
      ],
      quiz: [
        { q: "Qaysi ma'lumotni chatbotga yozish xavfli?", options: ["Bank kartasi raqami", "Biologiya savoli", "Insho mavzusi", "Sevimli fan"], answer: 0, why: "Moliyaviy va shaxsiy ma'lumotlarni hech qachon yozmang.", level: 1 },
        { q: "Ishga olish SI'si ayollarni past baholadi. Asosiy sabab?", options: ["O'tmishdagi bir tomonlama ma'lumotda o'qitilgan (bias)", "SI ayollarni yoqtirmaydi", "Kompyuter buzilgan", "Tasodif"], answer: 0, why: "SI ma'lumotdagi tarixiy adolatsizlikni o'rgangan.", level: 2 },
        { q: "SI'dan o'qishda qaysi foydalanish halol?", options: ["Mavzuni tushuntirib, meni savollar bilan tekshirishni so'rash", "Inshoni to'liq yozdirib o'zimnikidek topshirish", "Imtihonda javob so'rash", "Do'stimning vazifasini SI bilan yozish"], answer: 0, why: "SI'ni o'rganish quroli sifatida ishlatish — halol.", level: 2 },
        { q: "\"Javobgarlik\" tamoyili nimani anglatadi?", options: ["Yakuniy qaror va mas'uliyat insonda qoladi", "SI hamma narsaga javobgar", "Hech kim javobgar emas", "Kompyuter javob beradi"], answer: 0, why: "SI yordamchi, mas'uliyatni inson oladi.", level: 2 },
        { q: "Trenajer misoli nimani tushuntiradi?", options: ["SI siz o'rningizga ishlasa, siz o'rganmaysiz", "Sport foydali", "SI kuchli", "Trenajer SI'dan yaxshi"], answer: 0, why: "Bilim o'z mehnatingiz bilan hosil bo'ladi.", level: 3 },
        { q: "Shaffoflikka misol:", options: ["Taqdimotda \"rasmlar SI bilan yaratilgan\" deb yozish", "SI ishlatganini yashirish", "Manbani o'chirish", "Boshqaning ishini o'ziniki deyish"], answer: 0, why: "SI hissasini ochiq aytish.", level: 1 },
      ],
      remedial: [
        { t: "text", md: "Uch qoidani **\"3 ta savol\"** bilan eslab qolamiz. SI ishlatishdan oldin o'zingizdan so'rang:\n1. 🔒 **\"Men shaxsiy narsamni berib qo'ymayapmanmi?\"** — parol, manzil, rasm.\n2. ⚖️ **\"Bu SI kimgadir adolatsiz bo'lishi mumkinmi?\"** — ayniqsa odamlar haqida qaror chiqarsa.\n3. 🎓 **\"Men o'rganyapmanmi yoki shunchaki ko'chiryapmanmi?\"**\n\nUchala javob ham to'g'ri bo'lsa — davom eting!" },
        { t: "example", title: "Vaziyatlarni tahlil qilamiz", md: "- Nodira SI'dan matematik masalani **qadam-baqadam tushuntirishni** so'radi, keyin o'zi o'xshash masala yechdi → ✅ halol, o'rganyapti.\n- Jasur SI'ga sinfdoshining **rasmi va ismini** yuklab, hazil video yasadi → ❌ maxfiylik va hurmat buzildi.\n- Maktab SI orqali o'quvchilarni faqat **familiyasiga qarab** guruhlarga ajratdi → ❌ adolatsiz mezon." },
      ],
      remedialQuiz: [
        { q: "Nodiraning harakati qanday?", options: ["Halol — u tushunib, o'zi mashq qildi", "Noto'g'ri", "Xavfli", "Taqiqlangan"], answer: 0, why: "SI'dan o'rganish uchun foydalandi.", level: 1 },
        { q: "Jasurning harakati qaysi tamoyilni buzdi?", options: ["Maxfiylik va hurmat", "Shaffoflik", "Tezlik", "Hech qaysi"], answer: 0, why: "Boshqaning tasviri ruxsatsiz ishlatildi.", level: 2 },
        { q: "SI ishlatishdan oldin o'zingizga beradigan uchinchi savol?", options: ["\"Men o'rganyapmanmi yoki ko'chiryapmanmi?\"", "\"Telefon zaryadi bormi?\"", "\"Internet tezmi?\"", "\"SI qancha turadi?\""], answer: 0, why: "Halollik savoli.", level: 1 },
      ],
      challenge: {
        title: "SI qoidalari: maktabingiz uchun",
        md: "Maktabingiz uchun \"SI'dan foydalanish qoidalari\"ni yozing: 5 ta \"mumkin\" va 5 ta \"mumkin emas\". Har biriga qisqa sabab qo'shing. Uni o'qituvchingizga ko'rsating!",
        quiz: [
          { q: "Qaysi qoida eng muvozanatli?", options: ["\"SI'dan o'rganish uchun foydalanish mumkin, lekin topshiriladigan ishda SI hissasi ko'rsatilishi shart\"", "\"SI butunlay taqiqlanadi\"", "\"SI bilan hamma narsa mumkin\"", "\"Faqat o'qituvchi ishlatadi\""], answer: 0, why: "Foydani saqlab, halollikni ta'minlaydi.", level: 3 },
          { q: "SI yuz tanish bilan maktabda davomatni kuzatsa, qaysi masala eng muhim?", options: ["O'quvchilar va ota-onalar roziligi hamda ma'lumot himoyasi", "Kameraning rangi", "Tezlik", "Hech qanday masala yo'q"], answer: 0, why: "Biometrik ma'lumot juda shaxsiy — rozilik va himoya zarur.", level: 3 },
        ],
      },
    },
  ],
};
