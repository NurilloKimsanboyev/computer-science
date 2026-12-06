import type { SiModule } from "./types";

export const m4: SiModule = {
  id: "m4",
  title: "Neyron tarmoqlar",
  emoji: "🧠",
  color: "#F59E0B",
  about: "Sun'iy neyron, og'irliklar, qatlamlar va chuqur o'qitish — zamonaviy SI'ning yuragi.",
  lessons: [
    {
      id: "m4-l1",
      title: "Sun'iy neyron: kichik qaror qabul qiluvchi",
      emoji: "⚪",
      minutes: 14,
      goal: "Sun'iy neyron kirishlar, og'irliklar va chegara orqali qanday qaror qabul qilishini hisoblab ko'rsata olasiz.",
      blocks: [
        { t: "text", md: "Inson miyasida **86 milliardga** yaqin nerv hujayrasi — **neyron** bor. Har bir neyron boshqa neyronlardan signal oladi va yetarlicha kuchli signal kelsa, o'zi ham signal yuboradi (\"yonadi\").\n\nOlimlar shu g'oyadan ilhomlanib, **sun'iy neyron**ni o'ylab topishgan. U — juda oddiy matematik formula." },
        { t: "anim", spec: { kind: "flow", title: "Sun'iy neyron ichida", items: [
          { icon: "📥", label: "Kirishlar (x)", text: "Bir nechta raqam: masalan, \"quyoshli?\" = 1, \"uy vazifasi bor?\" = 0." },
          { icon: "⚖️", label: "Og'irliklar (w)", text: "Har bir kirish qanchalik muhim: quyosh ×3, uy vazifasi ×(−4)." },
          { icon: "➕", label: "Yig'indi + siljish (b)", text: "Hammasi qo'shiladi: 1×3 + 0×(−4) + b." },
          { icon: "🚦", label: "Faollashtirish", text: "Yig'indi 0 dan katta bo'lsa → 1 (\"ha\"), aks holda → 0 (\"yo'q\")." },
        ] } },
        { t: "example", title: "Hisoblab ko'ramiz: \"Sayrga chiqamanmi?\"", md: "Kirishlar: quyoshli = **1**, do'stim keladi = **1**, uy vazifasi bor = **1**.\nOg'irliklar: quyosh **+2**, do'st **+3**, uy vazifasi **−4**. Siljish b = **−0.5**.\n\nYig'indi: 1×2 + 1×3 + 1×(−4) − 0.5 = **0.5**\n0.5 > 0 → neyron **yonadi** → **Ha, sayrga chiqaman!** 🚶\n\nAgar do'stim kelmasa: 2 + 0 − 4 − 0.5 = **−2.5** → **Yo'q**, uyda qolaman." },
        { t: "widget", kind: "neuron", title: "Tajriba: neyronni o'zingiz sozlang" },
        { t: "text", md: "### O'qitish nimani o'zgartiradi?\nNeyron **og'irliklar** va **siljish**ni o'zi tanlamaydi — ular o'qitish paytida 3-modulda ko'rgan **xato → tuzatish** sikli orqali topiladi. Ya'ni og'irliklar — aynan o'sha **parametrlar**." },
        { t: "analogy", md: "Neyron — **ovoz beruvchi komissiya**. Har a'zo (kirish) o'z fikrini aytadi, lekin ba'zi a'zolarning ovozi og'irroq (og'irlik). Umumiy ball chegaradan oshsa — qaror qabul qilinadi." },
        { t: "fact", md: "Birinchi sun'iy neyron — **perseptron**ni 1958-yilda Frank Rozenblatt yaratgan. U oddiy shakllarni ajrata olgan." },
      ],
      terms: [
        { term: "Neyron", def: "Kirishlarni og'irliklar bilan qo'shib, natija chiqaradigan kichik hisoblash birligi." },
        { term: "Og'irlik (weight)", def: "Kirishning qanchalik muhimligini bildiruvchi son; manfiy bo'lsa — qarshi ta'sir." },
        { term: "Faollashtirish funksiyasi", def: "Yig'indini yakuniy natijaga aylantiruvchi qoida (masalan: >0 bo'lsa 1)." },
      ],
      quiz: [
        { q: "Sun'iy neyron nimadan ilhomlangan?", options: ["Inson miyasidagi nerv hujayralaridan", "Kompyuter sichqonchasidan", "Daraxt shoxlaridan", "Internet tarmog'idan"], answer: 0, why: "Biologik neyronlar g'oyasidan.", level: 1 },
        { q: "Kirishlar: 1 va 1. Og'irliklar: 2 va −3. Siljish 0. Yig'indi nechaga teng?", options: ["−1", "5", "1", "0"], answer: 0, why: "1×2 + 1×(−3) + 0 = −1.", level: 3, hint: "Har kirishni o'z og'irligiga ko'paytirib qo'shing." },
        { q: "Yig'indi −1, qoida \">0 bo'lsa 1\". Neyron natijasi?", options: ["0 (yonmaydi)", "1 (yonadi)", "−1", "2"], answer: 0, why: "−1 nol'dan katta emas.", level: 2 },
        { q: "Manfiy og'irlik nimani bildiradi?", options: ["Bu kirish qarorga qarshi ta'sir qiladi", "Kirish muhim emas", "Xato bor", "Neyron o'chgan"], answer: 0, why: "Manfiy og'irlik yig'indini kamaytiradi — qarshi \"ovoz\".", level: 2 },
        { q: "Og'irliklar qanday topiladi?", options: ["O'qitish davomida xatoni kamaytirib", "Dasturchi qo'lda yozadi", "Tasodifan va o'zgarmaydi", "Internetdan olinadi"], answer: 0, why: "Og'irliklar — parametrlar, ular o'qitishda sozlanadi.", level: 2 },
        { q: "Birinchi sun'iy neyron (perseptron) qachon yaratilgan?", options: ["1958", "2012", "1997", "2022"], answer: 0, why: "Frank Rozenblatt, 1958.", level: 1 },
        { q: "Og'irligi 0 bo'lgan kirish…", options: ["natijaga umuman ta'sir qilmaydi", "eng muhim kirish", "neyronni o'chiradi", "yig'indini ikki baravar qiladi"], answer: 0, why: "Har qanday son × 0 = 0.", level: 3 },
      ],
      remedial: [
        { t: "text", md: "Neyronni **tarozi** deb tasavvur qiling. Bir pallasida \"ha\" sabablari, boshqasida \"yo'q\" sabablari.\n\n- ☀️ Quyosh — \"ha\" pallasiga **2 kg**\n- 👫 Do'st — \"ha\" pallasiga **3 kg**\n- 📚 Uy vazifasi — \"yo'q\" pallasiga **4 kg**\n\n\"Ha\" = 5 kg, \"Yo'q\" = 4 kg → tarozi \"ha\" tomonga og'adi → sayrga chiqasiz. Og'irliklar — har sababning \"kilogrami\". Neyron aynan shu tarozini raqamlar bilan hisoblaydi." },
        { t: "example", title: "Qadam-baqadam hisoblash", md: "1. Har kirishni og'irligiga ko'paytiring: 1×2 = 2, 1×3 = 3, 1×(−4) = −4\n2. Hammasini qo'shing: 2 + 3 − 4 = 1\n3. Siljishni qo'shing: 1 + (−0.5) = 0.5\n4. Tekshiring: 0.5 > 0? **Ha** → natija **1**" },
        { t: "widget", kind: "neuron", title: "Og'irliklarni o'zgartirib, tarozini kuzating" },
      ],
      remedialQuiz: [
        { q: "Tarozi misolida og'irlik nimaga to'g'ri keladi?", options: ["Har sababning \"kilogrami\" (muhimligi)", "Tarozining rangi", "Sabablar soni", "Natija"], answer: 0, why: "Og'irlik — kirishning muhimligi.", level: 1 },
        { q: "Kirishlar 1, 0, 1. Og'irliklar 2, 3, −4. Siljish 0. Yig'indi?", options: ["−2", "1", "5", "−4"], answer: 0, why: "2 + 0 − 4 = −2.", level: 3 },
        { q: "Yig'indi 3, qoida \">0 bo'lsa 1\". Natija?", options: ["1", "0", "3", "−3"], answer: 0, why: "3 > 0.", level: 1 },
      ],
      challenge: {
        title: "Neyron-sudya",
        md: "\"Bu xat spammi?\" uchun neyron loyihalang: 3 ta kirish (masalan, \"BEPUL\" so'zi bor, noma'lum yuboruvchi, havola bor) tanlang, har biriga og'irlik bering va 2 ta misol xatni hisoblab ko'ring.",
        quiz: [
          { q: "Spam neyronida \"yuboruvchi do'stingiz\" kirishiga qanday og'irlik berish mantiqiy?", options: ["Manfiy (spam ehtimolini kamaytiradi)", "Katta musbat", "Nol", "Farqi yo'q"], answer: 0, why: "Do'stdan kelgan xat spam bo'lish ehtimoli past — qarshi ta'sir.", level: 3 },
          { q: "Siljish (b) ni katta manfiy qilsak, neyron…", options: ["kamroq yonadi (\"ha\" deyish qiyinlashadi)", "ko'proq yonadi", "umuman o'zgarmaydi", "o'chib qoladi"], answer: 0, why: "Manfiy siljish yig'indini kamaytirib, chegarani yuqori qiladi.", level: 3 },
        ],
      },
    },
    {
      id: "m4-l2",
      title: "Qatlamlar va chuqur o'qitish",
      emoji: "🏗️",
      minutes: 14,
      goal: "Neyron tarmoq qatlamlari qanday ishlashini va kompyuter rasmni qanday \"tanishini\" tushuntira olasiz.",
      blocks: [
        { t: "text", md: "Bitta neyron juda oddiy ishlarni qila oladi. Lekin minglab neyronlarni **qatlamlarga** joylab, bir-biriga ulasak — **neyron tarmoq** hosil bo'ladi. U juda murakkab narsalarni o'rgana oladi." },
        { t: "anim", spec: { kind: "layers", title: "Neyron tarmoq tuzilishi", items: [
          { icon: "📥", label: "Kirish qatlami", text: "Xom ma'lumot: masalan, rasmning har bir pikseli." },
          { icon: "🔲", label: "Yashirin qatlam 1", text: "Oddiy belgilar: chiziqlar, qirralar, ranglar." },
          { icon: "🔷", label: "Yashirin qatlam 2", text: "Murakkabroq shakllar: ko'z, quloq, g'ildirak." },
          { icon: "🧩", label: "Yashirin qatlam 3", text: "Butun obyektlar: yuz, mushuk, mashina." },
          { icon: "🎯", label: "Chiqish qatlami", text: "Javob: \"mushuk — 94%\"." },
        ] } },
        { t: "text", md: "### Chuqur o'qitish (deep learning)\nYashirin qatlamlar ko'p bo'lsa (o'nlab, hatto yuzlab), tarmoq **chuqur** deyiladi. Har bir qatlam oldingisi topgan belgilardan **yanada murakkab** belgilar yasaydi. Hech kim unga \"ko'zni qidir\" demaydi — u buni ma'lumotdan **o'zi** o'rganadi." },
        { t: "analogy", md: "Bu **lego** qurishga o'xshaydi. Birinchi qatlam — alohida g'ishtchalar (chiziqlar). Keyingisi — ulardan devor va g'ildiraklar (shakllar). Oxirgisi — butun mashina (obyekt). Har bosqich oldingi bosqichdagi qismlardan foydalanadi." },
        { t: "text", md: "### Natija ehtimollik bilan chiqadi\nTarmoq odatda **\"aniq mushuk\"** demaydi. U har bir javob uchun ehtimollik beradi: mushuk 94%, it 5%, tulki 1%. Eng katta ehtimollik tanlanadi. Bu muhim: SI har doim **ishonch darajasi** bilan ishlaydi va 94% ham xato bo'lishi mumkin." },
        { t: "example", title: "Kompyuter ko'rishi hayotda", md: "- 🚗 O'zi yuradigan mashinalar piyoda, svetofor va chiziqlarni taniydi.\n- 🏥 Rentgen va MRT rasmlarida kasallik belgilarini topishga yordam beradi.\n- 🌾 Dronlar dalada kasal o'simliklarni aniqlaydi.\n- 📱 Telefon yuzingizni tanib qulfni ochadi." },
        { t: "warn", md: "Chuqur tarmoqlar ba'zan **\"qora quti\"** bo'ladi: ular to'g'ri javob beradi, lekin **nima uchun** — tushuntirish qiyin. Shuning uchun muhim sohalarda (tibbiyot, sud) ularning qarorlarini inson tekshirishi kerak." },
      ],
      terms: [
        { term: "Neyron tarmoq", def: "Qatlam-qatlam joylashgan va bir-biriga ulangan ko'p neyronlar." },
        { term: "Yashirin qatlam", def: "Kirish va chiqish o'rtasidagi, belgilarni topadigan qatlamlar." },
        { term: "Chuqur o'qitish", def: "Ko'p yashirin qatlamli neyron tarmoqlar bilan o'qitish." },
        { term: "Kompyuter ko'rishi", def: "Kompyuterga rasm va videoni tushunishni o'rgatish sohasi." },
      ],
      quiz: [
        { q: "\"Chuqur\" o'qitishdagi \"chuqur\" so'zi nimani bildiradi?", options: ["Ko'p yashirin qatlamlar borligini", "Kompyuter yer ostida turishini", "Juda qiyin ekanini", "Ko'p ma'lumot borligini"], answer: 0, why: "Qatlamlar soni ko'p — tarmoq chuqur.", level: 1 },
        { q: "Rasm tanuvchi tarmoqning birinchi qatlamlari odatda nimani topadi?", options: ["Oddiy chiziq va qirralarni", "Butun yuzlarni", "Odam ismini", "Rasm sanasini"], answer: 0, why: "Avval oddiy belgilar, keyingi qatlamlarda murakkablari.", level: 2 },
        { q: "Tarmoq javobi: mushuk 70%, it 25%, tulki 5%. Qaysi javob tanlanadi?", options: ["Mushuk", "It", "Tulki", "Hech qaysi"], answer: 0, why: "Eng yuqori ehtimollik.", level: 1 },
        { q: "\"Qora quti\" muammosi nima?", options: ["Tarmoq nima uchun shunday javob berganini tushuntirish qiyin", "Kompyuter qora rangda", "Ma'lumot yo'qolgan", "Tarmoq ishlamaydi"], answer: 0, why: "Chuqur tarmoq qarorining sababi ko'pincha ko'rinmaydi.", level: 2 },
        { q: "Tarmoqqa \"ko'zni qidir\" deb kim o'rgatadi?", options: ["Hech kim — u buni ma'lumotdan o'zi o'rganadi", "Dasturchi har bir qadamni yozadi", "Foydalanuvchi", "Internet"], answer: 0, why: "Belgilar o'qitish davomida avtomatik topiladi.", level: 3 },
        { q: "Kasallikni rentgendan aniqlovchi SI 97% ishonch bilan \"sog'lom\" dedi. To'g'ri yondashuv?", options: ["Shifokor baribir tekshiradi — 97% ham xato bo'lishi mumkin", "Hech qanday tekshiruv kerak emas", "SI'ni o'chirish", "Natijani e'tiborsiz qoldirish"], answer: 0, why: "Muhim qarorlarda inson nazorati zarur.", level: 3 },
      ],
      remedial: [
        { t: "text", md: "Tasavvur qiling, siz rasmdagi narsani **zavod konveyeri** orqali aniqlaysiz:\n\n1. 👷 **1-ishchi** faqat chiziqlarni topadi: \"bu yerda tik chiziq, bu yerda egri\".\n2. 👷 **2-ishchi** chiziqlardan shakl yasaydi: \"ikki egri chiziq — bu ko'z\".\n3. 👷 **3-ishchi** shakllardan obyekt yig'adi: \"ikki ko'z + mo'ylov + uchburchak quloq — bu mushuk yuzi\".\n4. 📢 **Oxirgi ishchi** e'lon qiladi: \"Mushuk, 94% ishonch\".\n\nHar bir ishchi — bitta **qatlam**. Ishchilar qancha ko'p bo'lsa, tarmoq shuncha **chuqur**." },
        { t: "example", title: "Bitta neyron va ko'p neyron", md: "Bitta neyron = bitta tarozi (oddiy \"ha/yo'q\").\nMinglab neyron, qatlam-qatlam = minglab tarozilar bir-biriga natija uzatadi → murakkab vazifa: yuz tanish, nutq tushunish." },
      ],
      remedialQuiz: [
        { q: "Konveyer misolida har bir ishchi nimaga to'g'ri keladi?", options: ["Bitta qatlamga", "Bitta pikselga", "Butun tarmoqqa", "Ma'lumotga"], answer: 0, why: "Har ishchi — bitta qatlam.", level: 1 },
        { q: "Qaysi tartib to'g'ri?", options: ["Chiziqlar → shakllar → obyekt", "Obyekt → chiziqlar → shakllar", "Shakllar → obyekt → chiziqlar", "Faqat obyekt"], answer: 0, why: "Oddiydan murakkabga.", level: 2 },
        { q: "Tarmoq oxirida nima chiqadi?", options: ["Javob va uning ehtimolligi", "Faqat rasm", "Hech narsa", "Barcha piksellar"], answer: 0, why: "Chiqish qatlami — javob va ishonch darajasi.", level: 1 },
      ],
      challenge: {
        title: "Tarmoqni aldab ko'ring",
        md: "Telefoningizdagi rasm tanish (masalan, Google Lens) bilan tajriba qiling: narsani g'alati burchakdan, qorong'ida yoki qisman yopib suratga oling. Qachon SI adashdi? Nima uchun deb o'ylaysiz?",
        quiz: [
          { q: "SI narsani g'alati burchakdan tanimadi. Eng ehtimolli sabab?", options: ["O'qitish ma'lumotida bunday burchakdagi rasmlar kam bo'lgan", "Telefon buzilgan", "SI charchagan", "Rasm juda chiroyli"], answer: 0, why: "Ma'lumot xilma-xilligi yetishmasa, model notanish holatlarda adashadi.", level: 3 },
          { q: "Rasmga ko'zga deyarli ko'rinmaydigan maxsus \"shovqin\" qo'shilsa, ba'zan SI pandani gibbon deb o'ylaydi. Bu nima deyiladi?", options: ["Raqib (adversarial) hujum", "Overfitting", "Klasterlash", "Underfitting"], answer: 0, why: "Adversarial misollar — tarmoqni ataylab chalg'itish; bu SI xavfsizligidagi muhim muammo.", level: 3 },
        ],
      },
    },
  ],
};
