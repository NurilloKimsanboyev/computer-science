export type Tool = { n: string; i: string; d: string; k?: string };
export type Group = { name: string; tools: Tool[] };
export type Tab = { name: string; groups: Group[] };
export type GStep = { title: string; body: string; hl?: [string, string?]; keys?: string; tip?: string };
export type Guide = { title: string; level: "Boshlang'ich" | "O'rta" | "Ilg'or"; intro: string; steps: GStep[] };
export type Formula = { f: string; name: string; desc: string; data: string[][]; formula: string; result: string };
export type OfficeApp = {
  slug: string;
  title: string;
  emoji: string;
  color: string;
  tagline: string;
  intro: string;
  uses: string[];
  tabs: Tab[];
  guides: Guide[];
  formulas?: Formula[];
};

const word: OfficeApp = {
  slug: "word",
  title: "Microsoft Word",
  emoji: "📘",
  color: "#2b7cd3",
  tagline: "Matnli hujjatlar: referat, hisobot, xat, rezyume",
  intro:
    "Word — eng keng tarqalgan matn muharriri. Unda matn yozish, formatlash, rasm va jadval qo'shish, mundarija va sahifa raqamlari bilan professional hujjat tayyorlash mumkin. Fayl kengaytmasi: .docx.",
  uses: ["Referat va kurs ishlari", "Rasmiy xat va ariza", "Rezyume (CV)", "Hisobot va shartnomalar"],
  tabs: [
    {
      name: "Bosh sahifa",
      groups: [
        { name: "Bufer", tools: [
          { n: "Qo'yish", i: "📋", d: "Buferdagi nusxani hujjatga qo'yadi.", k: "Ctrl + V" },
          { n: "Kesish", i: "✂️", d: "Tanlanganni kesib buferga oladi.", k: "Ctrl + X" },
          { n: "Nusxa", i: "📄", d: "Tanlanganni nusxalaydi.", k: "Ctrl + C" },
          { n: "Format bo'yicha", i: "🖌️", d: "Matn formatini boshqa matnga ko'chiradi.", k: "Ctrl + Shift + C" },
        ] },
        { name: "Shrift", tools: [
          { n: "Shrift turi", i: "🔤", d: "Times New Roman, Arial va boshqa shrift tanlash." },
          { n: "Hajm", i: "🔢", d: "Matn o'lchami (pt). Odatda 12–14.", k: "Ctrl + ]" },
          { n: "Qalin", i: "𝐁", d: "Matnni qalin qiladi.", k: "Ctrl + B" },
          { n: "Kursiv", i: "𝐼", d: "Og'ma matn.", k: "Ctrl + I" },
          { n: "Shrift rangi", i: "🎨", d: "Matn rangini o'zgartiradi." },
        ] },
        { name: "Abzats", tools: [
          { n: "Ro'yxat", i: "•", d: "Markerli yoki raqamli ro'yxat.", k: "Ctrl + Shift + L" },
          { n: "Tekislash", i: "☰", d: "Chap, markaz, o'ng yoki ikki tomonga.", k: "Ctrl + E" },
          { n: "Qator oralig'i", i: "↕", d: "Qatorlar orasidagi masofa (1,5 odatiy)." },
        ] },
        { name: "Uslublar", tools: [
          { n: "Sarlavha 1", i: "H1", d: "Asosiy sarlavha uslubi — mundarija uchun kerak.", k: "Ctrl + Alt + 1" },
          { n: "Oddiy matn", i: "¶", d: "Asosiy matn uslubi." },
        ] },
      ],
    },
    {
      name: "Qo'shish",
      groups: [
        { name: "Sahifalar", tools: [
          { n: "Titul sahifa", i: "📑", d: "Tayyor titul sahifa shabloni." },
          { n: "Sahifa uzilishi", i: "⤓", d: "Yangi sahifadan boshlash.", k: "Ctrl + Enter" },
        ] },
        { name: "Jadvallar", tools: [{ n: "Jadval", i: "▦", d: "Qator va ustunlar soni bilan jadval qo'shadi." }] },
        { name: "Tasvirlar", tools: [
          { n: "Rasm", i: "🖼️", d: "Kompyuterdan rasm qo'shadi." },
          { n: "Shakllar", i: "⬟", d: "To'rtburchak, strelka, chiziq va boshqalar." },
          { n: "SmartArt", i: "🔀", d: "Tayyor diagramma va sxemalar." },
        ] },
        { name: "Havolalar", tools: [{ n: "Giperhavola", i: "🔗", d: "Matnga veb-manzil bog'laydi.", k: "Ctrl + K" }] },
        { name: "Sarlavha va oyoq", tools: [
          { n: "Sahifa raqami", i: "#", d: "Sahifa yuqorisi yoki pastiga raqam qo'yadi." },
          { n: "Header / Footer", i: "▭", d: "Har sahifada takrorlanadigan matn." },
        ] },
      ],
    },
    {
      name: "Dizayn",
      groups: [
        { name: "Hujjat formati", tools: [
          { n: "Mavzular", i: "🎨", d: "Hujjat ranglari va shriftlar to'plami." },
          { n: "Suv belgisi", i: "💧", d: "'Namuna' kabi fon yozuvi qo'shadi." },
          { n: "Sahifa chegarasi", i: "▢", d: "Sahifa atrofiga ramka chizadi." },
        ] },
      ],
    },
    {
      name: "Maket",
      groups: [
        { name: "Sahifa sozlamalari", tools: [
          { n: "Maydonlar (Margins)", i: "↔", d: "Sahifa chetlaridan masofa. Odatda 2 sm." },
          { n: "Yo'nalish", i: "🔄", d: "Kitob (portret) yoki albom (landscape)." },
          { n: "Hajm (Size)", i: "📐", d: "A4, A5, Letter va h.k." },
          { n: "Ustunlar", i: "▥", d: "Matnni gazeta kabi ustunlarga bo'ladi." },
        ] },
      ],
    },
    {
      name: "Havolalar",
      groups: [
        { name: "Mundarija", tools: [{ n: "Mundarija", i: "📚", d: "Sarlavha uslublaridan avtomatik mundarija yaratadi." }] },
        { name: "Izohlar", tools: [{ n: "Izoh qo'shish", i: "¹", d: "Sahifa pastida izoh (footnote) yaratadi." }] },
        { name: "Adabiyotlar", tools: [{ n: "Iqtibos", i: "❝", d: "Manba va adabiyotlar ro'yxatini boshqaradi." }] },
      ],
    },
    {
      name: "Retsenziya",
      groups: [
        { name: "Tekshiruv", tools: [
          { n: "Imlo va grammatika", i: "✔", d: "Xatolarni topadi.", k: "F7" },
          { n: "Statistika", i: "🔢", d: "So'z, belgi va sahifalar soni." },
        ] },
        { name: "Izohlar va o'zgarishlar", tools: [
          { n: "Yangi izoh", i: "💬", d: "Hujjat chetiga izoh qoldiradi." },
          { n: "O'zgarishlarni kuzatish", i: "👁", d: "Kim nimani o'zgartirganini ko'rsatadi." },
        ] },
      ],
    },
    {
      name: "Ko'rinish",
      groups: [
        { name: "Rejimlar", tools: [
          { n: "O'qish rejimi", i: "📖", d: "Tahrirlashsiz qulay o'qish." },
          { n: "Chop etish ko'rinishi", i: "🖨", d: "Sahifa qanday chiqishini ko'rsatadi." },
        ] },
        { name: "Masshtab", tools: [{ n: "Masshtab", i: "🔍", d: "Hujjatni kattalashtirish yoki kichraytirish.", k: "Ctrl + Mouse g'ildiragi" }] },
      ],
    },
  ],
  guides: [
    {
      title: "Birinchi hujjat va formatlash",
      level: "Boshlang'ich",
      intro: "Bo'sh hujjat yaratib, unga matn yozamiz va chiroyli formatlaymiz.",
      steps: [
        { title: "Yangi hujjat yarating", body: "Word ni oching va 'Bo'sh hujjat (Blank document)' ni tanlang yoki Ctrl + N bosing.", keys: "Ctrl + N" },
        { title: "Matn yozing va tilni tekshiring", body: "Klaviatura tilini Alt + Shift yoki Win + Space bilan almashtiring. Yozishda abzatsni Enter bilan tugating.", keys: "Alt + Shift" },
        { title: "Shrift va o'lchamni tanlang", body: "Matnni belgilang (Ctrl + A — hammasi), Bosh sahifa > Shrift guruhidan Times New Roman, 14 pt tanlang.", hl: ["Bosh sahifa", "Hajm"] },
        { title: "Sarlavhani qalin qiling", body: "Sarlavhani belgilab Ctrl + B bosing, so'ng Markazga tekislang (Ctrl + E).", hl: ["Bosh sahifa", "Qalin"], keys: "Ctrl + B" },
        { title: "Qator oralig'ini sozlang", body: "Matnni belgilab, Qator oralig'i > 1,5 ni tanlang. Referatlar uchun odatiy talab.", hl: ["Bosh sahifa", "Qator oralig'i"], tip: "Ko'pgina o'quv yurtlarida: Times New Roman 14, 1,5 oraliq, chapdan 3 sm." },
        { title: "Saqlang", body: "Ctrl + S bosing, joyni tanlang va nom bering. Fayl .docx formatida saqlanadi.", keys: "Ctrl + S" },
      ],
    },
    {
      title: "Sahifa raqami va mundarija",
      level: "O'rta",
      intro: "Katta hujjat (referat, kurs ishi) uchun sahifa raqamlari va avtomatik mundarija.",
      steps: [
        { title: "Sarlavhalarga uslub bering", body: "Har bir bo'lim sarlavhasini belgilab, Bosh sahifa > Uslublar > Sarlavha 1 ni tanlang. Kichik bo'limlar uchun Sarlavha 2.", hl: ["Bosh sahifa", "Sarlavha 1"], keys: "Ctrl + Alt + 1" },
        { title: "Sahifa raqamini qo'shing", body: "Qo'shish > Sahifa raqami > Sahifa pastidan > Oddiy raqam 2 (markazda).", hl: ["Qo'shish", "Sahifa raqami"] },
        { title: "Titul sahifada raqamni yashiring", body: "Sarlavha va oyoq (Header/Footer) faol bo'lganda 'Birinchi sahifa boshqacha' ni belgilang.", tip: "Header/Footer ni sichqonchani sahifa pastiga ikki marta bosib ochish mumkin." },
        { title: "Mundarija yarating", body: "Kursorni mundarija bo'ladigan joyga qo'ying. Havolalar > Mundarija > Avtomatik jadval 1.", hl: ["Havolalar", "Mundarija"] },
        { title: "Mundarijani yangilang", body: "Matnni o'zgartirgach, mundarija ustini o'ng tugma > 'Maydonni yangilash' yoki F9 bosing.", keys: "F9" },
      ],
    },
    {
      title: "Jadval va rasm qo'shish",
      level: "Boshlang'ich",
      intro: "Hujjatga jadval va rasm joylashtirish, o'lchamini sozlash.",
      steps: [
        { title: "Jadval qo'shing", body: "Qo'shish > Jadval ni bosib, kerakli kataklar sonini sichqoncha bilan belgilang.", hl: ["Qo'shish", "Jadval"] },
        { title: "Jadval ichida harakat", body: "Tab — keyingi katakcha, Shift + Tab — oldingi. Oxirgi katakchada Tab yangi qator qo'shadi.", keys: "Tab" },
        { title: "Rasm qo'shing", body: "Qo'shish > Rasm > Bu qurilmadan. Rasmni tanlang va Ochish ni bosing.", hl: ["Qo'shish", "Rasm"] },
        { title: "Rasm o'lchamini o'zgartiring", body: "Rasmning burchak nuqtasidan tortib o'lchamini o'zgartiring. Burchakdan tortsangiz, nisbat saqlanadi.", tip: "Yon tomondagi nuqtalar nisbatni buzadi — burchaklardan foydalaning." },
        { title: "Matn bilan joylashuvi", body: "Rasmni tanlab, Maket parametrlari tugmasidan 'Kvadrat' yoki 'Matn ustida' ni tanlang." },
      ],
    },
  ],
};

const excel: OfficeApp = {
  slug: "excel",
  title: "Microsoft Excel",
  emoji: "📗",
  color: "#1f8f55",
  tagline: "Jadvallar, hisob-kitoblar, formulalar va diagrammalar",
  intro:
    "Excel — elektron jadval dasturi. Katakchalarga ma'lumot yozib, formulalar yordamida avtomatik hisoblash, saralash, filtrlash va diagramma qurish mumkin. Fayl kengaytmasi: .xlsx.",
  uses: ["Byudjet va hisob-kitob", "Baholar jadvali", "Ombor hisobi", "Statistika va diagrammalar"],
  tabs: [
    {
      name: "Bosh sahifa",
      groups: [
        { name: "Shrift", tools: [
          { n: "Qalin", i: "𝐁", d: "Katakcha matnini qalin qiladi.", k: "Ctrl + B" },
          { n: "Chegaralar", i: "▦", d: "Katakchalarga chiziq (border) chizadi.", k: "Ctrl + Shift + &" },
          { n: "To'ldirish rangi", i: "🎨", d: "Katakcha fonini bo'yaydi." },
        ] },
        { name: "Tekislash", tools: [
          { n: "Birlashtirish va markazlash", i: "⇔", d: "Bir nechta katakchani bittaga birlashtiradi." },
          { n: "Matnni o'rash", i: "↩", d: "Uzun matn katakcha ichida bir necha qatorga bo'linadi." },
        ] },
        { name: "Raqam", tools: [
          { n: "Pul formati", i: "$", d: "Sonni valyuta ko'rinishida ko'rsatadi.", k: "Ctrl + Shift + 4" },
          { n: "Foiz", i: "%", d: "Sonni foizda ko'rsatadi.", k: "Ctrl + Shift + 5" },
        ] },
        { name: "Tahrirlash", tools: [
          { n: "Avto-yig'indi (Σ)", i: "Σ", d: "Tanlangan sonlar yig'indisini darhol hisoblaydi.", k: "Alt + =" },
          { n: "Saralash va filtr", i: "⇅", d: "Ma'lumotlarni o'sish/kamayish bo'yicha tartiblaydi.", k: "Ctrl + Shift + L" },
        ] },
      ],
    },
    {
      name: "Qo'shish",
      groups: [
        { name: "Jadvallar", tools: [
          { n: "Jadval", i: "▦", d: "Diapazonni 'aqlli' jadvalga aylantiradi.", k: "Ctrl + T" },
          { n: "Svodnaya (PivotTable)", i: "📊", d: "Katta ma'lumotlardan umumlashtirilgan hisobot." },
        ] },
        { name: "Diagrammalar", tools: [
          { n: "Ustunli diagramma", i: "📊", d: "Qiymatlarni solishtirish uchun." },
          { n: "Chiziqli", i: "📈", d: "Vaqt bo'yicha o'zgarish uchun." },
          { n: "Doiraviy", i: "🥧", d: "Ulushlarni ko'rsatish uchun." },
        ] },
      ],
    },
    {
      name: "Formulalar",
      groups: [
        { name: "Funksiyalar kutubxonasi", tools: [
          { n: "Avto-yig'indi", i: "Σ", d: "SUM, AVERAGE, COUNT, MAX, MIN funksiyalari.", k: "Alt + =" },
          { n: "Mantiqiy", i: "?", d: "IF, AND, OR — shartli hisoblash." },
          { n: "Matn", i: "Aa", d: "LEFT, RIGHT, CONCAT — matn bilan ishlash." },
          { n: "Sana va vaqt", i: "📅", d: "TODAY, NOW, DATEDIF." },
        ] },
        { name: "Formulalarni tekshirish", tools: [{ n: "Formulalarni ko'rsatish", i: "ƒx", d: "Natija o'rniga formulani ko'rsatadi.", k: "Ctrl + `" }] },
      ],
    },
    {
      name: "Ma'lumotlar",
      groups: [
        { name: "Saralash va filtr", tools: [
          { n: "Saralash", i: "⇅", d: "A→Z yoki kichikdan kattagacha tartiblaydi." },
          { n: "Filtr", i: "⏷", d: "Faqat shartga mos qatorlarni ko'rsatadi.", k: "Ctrl + Shift + L" },
        ] },
        { name: "Ma'lumot vositalari", tools: [
          { n: "Dublikatlarni o'chirish", i: "⧉", d: "Takrorlanuvchi qatorlarni olib tashlaydi." },
          { n: "Ma'lumotni tekshirish", i: "✔", d: "Katakchaga faqat ruxsat etilgan qiymat kiritish." },
        ] },
      ],
    },
    {
      name: "Ko'rinish",
      groups: [
        { name: "Oyna", tools: [
          { n: "Qatorni qotirish", i: "❄", d: "Sarlavha qatorini yuqorida qotirib qo'yadi (Freeze Panes)." },
          { n: "Setka chiziqlari", i: "▦", d: "Katakcha chiziqlarini ko'rsatadi/yashiradi." },
        ] },
      ],
    },
  ],
  guides: [
    {
      title: "Jadval yaratish va formatlash",
      level: "Boshlang'ich",
      intro: "Oddiy narxlar jadvalini yaratib, uni chiroyli formatlaymiz.",
      steps: [
        { title: "Interfeysni taniting", body: "Ustunlar harflar (A, B, C), qatorlar raqamlar (1, 2, 3) bilan belgilanadi. Katakcha manzili: ustun + qator, masalan B3. Formula satri (fx) tanlangan katakcha mazmunini ko'rsatadi." },
        { title: "Sarlavhalarni yozing", body: "A1 ga 'Mahsulot', B1 ga 'Narx', C1 ga 'Soni', D1 ga 'Jami' yozing. Katakchadan keyingisiga Tab, pastga Enter bilan o'tiladi.", keys: "Tab" },
        { title: "Ma'lumot kiriting", body: "A2:C6 oralig'iga mahsulot nomi, narx va sonini yozing. Sonlar katakcha o'ng tomoniga, matn chap tomoniga tekislanadi." },
        { title: "Sarlavhani formatlang", body: "A1:D1 ni belgilab, Qalin (Ctrl + B) va fon rangi tanlang.", hl: ["Bosh sahifa", "To'ldirish rangi"], keys: "Ctrl + B" },
        { title: "Chegara chizing", body: "Jadvalni belgilab, Chegaralar > Hamma chegaralar ni tanlang.", hl: ["Bosh sahifa", "Chegaralar"], keys: "Ctrl + Shift + &" },
        { title: "Ustun kengligini moslang", body: "Ustun harflari orasidagi chiziqqa sichqonchani olib kelib ikki marta bosing — kenglik matnga moslashadi (AutoFit)." },
      ],
    },
    {
      title: "Formulalar bilan hisoblash",
      level: "O'rta",
      intro: "Formula doim = belgisi bilan boshlanadi. Excel natijani avtomatik hisoblaydi va ma'lumot o'zgarsa yangilaydi.",
      steps: [
        { title: "Oddiy formula", body: "D2 ga =B2*C2 yozib Enter bosing — narx × soni. Katakcha manzillari bilan ishlash formulaning kuchi.", keys: "F2" },
        { title: "Formulani pastga nusxalash", body: "D2 ni tanlang, o'ng pastki burchakdagi kvadratchani pastga sudrang (Fill Handle). Formula D3, D4… uchun avtomatik moslashadi.", keys: "Ctrl + D" },
        { title: "SUM funksiyasi", body: "D7 ni tanlab, Alt + = bosing — Excel =SUM(D2:D6) ni o'zi yozadi. Enter bilan tasdiqlang.", hl: ["Bosh sahifa", "Avto-yig'indi (Σ)"], keys: "Alt + =" },
        { title: "Absolyut havola", body: "Formulani nusxalaganda ma'lum katak qotib turishi kerak bo'lsa, F4 bilan $ belgisini qo'shing: $B$1.", keys: "F4", tip: "A1 — nisbiy, $A$1 — to'liq qotgan, A$1 — qator qotgan, $A1 — ustun qotgan." },
        { title: "IF funksiyasi", body: "=IF(D2>100000;\"Qimmat\";\"Arzon\") — shart to'g'ri bo'lsa birinchi, aks holda ikkinchi qiymat chiqadi.", hl: ["Formulalar", "Mantiqiy"], tip: "Argumentlar ajratgichi kompyuter til sozlamasiga bog'liq: o'zbek/rus sozlamasida nuqtali vergul (;), ingliz (AQSh) sozlamasida vergul (,) ishlatiladi." },
      ],
    },
    {
      title: "Diagramma qurish",
      level: "Boshlang'ich",
      intro: "Jadvaldagi sonlardan ko'rgazmali diagramma yasaymiz.",
      steps: [
        { title: "Ma'lumotlarni belgilang", body: "Sarlavhalari bilan birga A1:B6 oralig'ini belgilang." },
        { title: "Diagramma turini tanlang", body: "Qo'shish > Diagrammalar > Ustunli diagramma. Tezkor: Alt + F1.", hl: ["Qo'shish", "Ustunli diagramma"], keys: "Alt + F1" },
        { title: "Sarlavha va yozuvlar", body: "Diagramma sarlavhasini ikki marta bosib o'zgartiring. + tugmasi orqali o'q nomlari, ma'lumot yorliqlari va afsonani yoqing." },
        { title: "Rang va uslub", body: "Diagramma tanlanganda 'Diagramma dizayni' tabida tayyor uslublar va ranglar chiqadi." },
      ],
    },
    {
      title: "Saralash va filtrlash",
      level: "O'rta",
      intro: "Katta jadvalda kerakli ma'lumotni tez topish.",
      steps: [
        { title: "Filtrni yoqing", body: "Jadval ichida katakchani tanlab Ctrl + Shift + L bosing. Sarlavhalarda ▼ tugmalari paydo bo'ladi.", hl: ["Ma'lumotlar", "Filtr"], keys: "Ctrl + Shift + L" },
        { title: "Saralang", body: "▼ ni bosib 'A dan Z gacha' yoki 'Kichikdan kattagacha' ni tanlang." },
        { title: "Filtrlang", body: "▼ da faqat kerakli qiymatlarga belgi qo'ying — qolganlar vaqtincha yashiriladi." },
        { title: "Qatorni qotiring", body: "Ko'rinish > Qatorni qotirish — pastga aylantirganda sarlavha ko'rinib turadi.", hl: ["Ko'rinish", "Qatorni qotirish"] },
      ],
    },
  ],
  formulas: [
    { f: "SUM", name: "SUM — yig'indi", desc: "Tanlangan katakchalardagi sonlarni qo'shadi.", data: [["Mahsulot", "Narx"], ["Non", "5000"], ["Sut", "12000"], ["Tuxum", "18000"]], formula: "=SUM(B2:B4)", result: "35000" },
    { f: "AVERAGE", name: "AVERAGE — o'rtacha", desc: "Sonlarning o'rtacha qiymatini hisoblaydi.", data: [["Talaba", "Ball"], ["Ali", "80"], ["Vali", "90"], ["Sara", "70"]], formula: "=AVERAGE(B2:B4)", result: "80" },
    { f: "MAX / MIN", name: "MAX va MIN", desc: "Eng katta va eng kichik qiymatni topadi.", data: [["Kun", "Harorat"], ["Du", "12"], ["Se", "18"], ["Chor", "9"]], formula: "=MAX(B2:B4)", result: "18" },
    { f: "COUNT", name: "COUNT — sanash", desc: "Son kiritilgan katakchalar sonini hisoblaydi (COUNTA — bo'sh bo'lmaganlarni).", data: [["Talaba", "Ball"], ["Ali", "80"], ["Vali", ""], ["Sara", "70"]], formula: "=COUNT(B2:B4)", result: "2" },
    { f: "IF", name: "IF — shart", desc: "Shart to'g'ri bo'lsa bir, aks holda boshqa natija beradi.", data: [["Talaba", "Ball"], ["Ali", "80"], ["Vali", "40"]], formula: "=IF(B2>=55;\"O'tdi\";\"Yiqildi\")", result: "O'tdi" },
    { f: "SUMIF", name: "SUMIF — shartli yig'indi", desc: "Faqat shartga mos qatorlar yig'indisi.", data: [["Toifa", "Summa"], ["Oziq", "100"], ["Kiyim", "200"], ["Oziq", "300"]], formula: "=SUMIF(A2:A4;\"Oziq\";B2:B4)", result: "400" },
    { f: "VLOOKUP", name: "VLOOKUP — qidirish", desc: "Jadvalning chap ustunidan qiymat topib, o'ng ustundan javob qaytaradi.", data: [["Kod", "Nomi"], ["101", "Olma"], ["102", "Nok"], ["103", "Anor"]], formula: "=VLOOKUP(102;A2:B4;2;0)", result: "Nok" },
    { f: "CONCAT", name: "CONCAT — matn qo'shish", desc: "Bir necha katakcha matnini birlashtiradi.", data: [["Ism", "Familiya"], ["Ali", "Valiyev"]], formula: "=CONCAT(A2;\" \";B2)", result: "Ali Valiyev" },
  ],
};

const powerpoint: OfficeApp = {
  slug: "powerpoint",
  title: "Microsoft PowerPoint",
  emoji: "📙",
  color: "#d24726",
  tagline: "Taqdimotlar: slaydlar, animatsiya, namoyish",
  intro:
    "PowerPoint — taqdimot (prezentatsiya) yaratish dasturi. Slaydlarga matn, rasm, diagramma, video va animatsiya qo'shib, auditoriya oldida namoyish qilinadi. Fayl kengaytmasi: .pptx.",
  uses: ["Dars va ma'ruzalar", "Loyiha himoyasi", "Biznes taqdimotlari", "Rasmli hisobotlar"],
  tabs: [
    {
      name: "Bosh sahifa",
      groups: [
        { name: "Slaydlar", tools: [
          { n: "Yangi slayd", i: "➕", d: "Yangi slayd qo'shadi (maket tanlash mumkin).", k: "Ctrl + M" },
          { n: "Maket (Layout)", i: "▤", d: "Slayd tuzilishi: sarlavha, ikki ustun, bo'sh va h.k." },
        ] },
        { name: "Shrift va abzats", tools: [
          { n: "Shrift", i: "🔤", d: "Shrift turi, o'lchami, rangi." },
          { n: "Ro'yxat", i: "•", d: "Markerli yoki raqamli ro'yxat." },
          { n: "Tekislash", i: "☰", d: "Matnni slayd ichida tekislash.", k: "Ctrl + E" },
        ] },
        { name: "Chizish", tools: [
          { n: "Shakllar", i: "⬟", d: "To'rtburchak, strelka, doira kabi shakllar." },
          { n: "Tartiblash", i: "⧉", d: "Obyektlarni old/orqa planga olish va tekislash." },
        ] },
      ],
    },
    {
      name: "Qo'shish",
      groups: [
        { name: "Tasvirlar", tools: [
          { n: "Rasm", i: "🖼️", d: "Kompyuter yoki internetdan rasm qo'shadi." },
          { n: "Skrinshot", i: "📷", d: "Ochiq oynalardan rasm olib qo'yadi." },
        ] },
        { name: "Matn", tools: [{ n: "Matn maydoni", i: "🅰", d: "Slaydning istalgan joyiga yozuv qo'yadi." }] },
        { name: "Media", tools: [
          { n: "Video", i: "🎬", d: "Video fayl qo'shadi." },
          { n: "Audio", i: "🎵", d: "Musiqa yoki ovoz qo'shadi." },
        ] },
        { name: "Jadval va diagramma", tools: [
          { n: "Jadval", i: "▦", d: "Slaydga jadval qo'shadi." },
          { n: "Diagramma", i: "📊", d: "Excel ma'lumotli diagramma." },
        ] },
      ],
    },
    {
      name: "Dizayn",
      groups: [
        { name: "Mavzular", tools: [
          { n: "Mavzu (Theme)", i: "🎨", d: "Butun taqdimot uchun tayyor rang va shrift to'plami." },
          { n: "Variantlar", i: "◐", d: "Tanlangan mavzuning rang variantlari." },
        ] },
        { name: "Moslashtirish", tools: [
          { n: "Slayd o'lchami", i: "📐", d: "16:9 (keng ekran) yoki 4:3." },
          { n: "Fon formati", i: "🌄", d: "Slayd foni: rang, gradient yoki rasm." },
        ] },
      ],
    },
    {
      name: "O'tishlar",
      groups: [
        { name: "Slaydga o'tish", tools: [
          { n: "Fade (so'nish)", i: "◌", d: "Yumshoq o'tish. Eng xavfsiz tanlov." },
          { n: "Push / Wipe", i: "➡", d: "Slayd bir chetdan siljib kiradi." },
        ] },
        { name: "Vaqt", tools: [
          { n: "Davomiylik", i: "⏱", d: "O'tish tezligi (soniya)." },
          { n: "Avtomatik o'tish", i: "⏭", d: "Belgilangan vaqtdan keyin keyingi slaydga o'tadi." },
        ] },
      ],
    },
    {
      name: "Animatsiyalar",
      groups: [
        { name: "Animatsiya", tools: [
          { n: "Paydo bo'lish (Appear)", i: "✨", d: "Obyekt ekranga paydo bo'ladi." },
          { n: "Uchib kirish (Fly In)", i: "🛫", d: "Obyekt chetdan uchib kiradi." },
          { n: "Chiqish (Exit)", i: "🚪", d: "Obyekt ekrandan yo'qoladi." },
        ] },
        { name: "Kengaytirilgan", tools: [
          { n: "Animatsiya paneli", i: "☷", d: "Barcha animatsiyalar tartibi va vaqtini boshqaradi." },
          { n: "Trigger", i: "🎯", d: "Animatsiya bosish orqali ishga tushadi." },
        ] },
      ],
    },
    {
      name: "Slayd-shou",
      groups: [
        { name: "Namoyish", tools: [
          { n: "Boshidan", i: "▶", d: "Birinchi slayddan namoyish boshlaydi.", k: "F5" },
          { n: "Joriy slayddan", i: "⏵", d: "Hozirgi slayddan boshlaydi.", k: "Shift + F5" },
        ] },
        { name: "Sozlash", tools: [
          { n: "Taqdimotchi ko'rinishi", i: "🧑‍🏫", d: "Qaydlar va taymerni faqat o'zingiz ko'rasiz.", k: "Alt + F5" },
          { n: "Vaqtni yozib borish", i: "🎙", d: "Slaydlar vaqti va ovozni yozib oladi." },
        ] },
      ],
    },
  ],
  guides: [
    {
      title: "Taqdimot yaratish",
      level: "Boshlang'ich",
      intro: "Bo'sh taqdimotdan boshlab 5 slaydli dars taqdimotini tayyorlaymiz.",
      steps: [
        { title: "Mavzu tanlang", body: "Yangi taqdimot yarating va Dizayn > Mavzu dan mos uslub tanlang. Butun taqdimot uchun bitta mavzu ishlating.", hl: ["Dizayn", "Mavzu (Theme)"] },
        { title: "Titul slaydni to'ldiring", body: "'Sarlavha qo'shish' maydoniga mavzu nomi, pastiga muallif ismini yozing." },
        { title: "Yangi slayd qo'shing", body: "Ctrl + M bosing yoki Bosh sahifa > Yangi slayd. 'Sarlavha va mazmun' maketini tanlang.", hl: ["Bosh sahifa", "Yangi slayd"], keys: "Ctrl + M" },
        { title: "Rasm joylashtiring", body: "Qo'shish > Rasm orqali rasm qo'shing. Slaydda juda ko'p matn yozmang — 1 slayd = 1 g'oya.", hl: ["Qo'shish", "Rasm"], tip: "Qoida: 6×6 — slaydda 6 tadan ortiq qator va qatorda 6 tadan ortiq so'z bo'lmasin." },
        { title: "Slaydlar tartibini o'zgartiring", body: "Chap paneldagi slaydni sichqoncha bilan boshqa joyga sudrang." },
        { title: "Saqlang", body: "Ctrl + S. .pptx formati tahrirlash uchun, PDF esa tarqatish uchun qulay (Fayl > Eksport).", keys: "Ctrl + S" },
      ],
    },
    {
      title: "Animatsiya va o'tishlar",
      level: "O'rta",
      intro: "Slaydlar orasida o'tish effektlari va obyektlarga animatsiya qo'shish.",
      steps: [
        { title: "O'tish effekti tanlang", body: "O'tishlar tabida 'Fade' ni tanlang. 'Hammasiga qo'llash' orqali butun taqdimotga tatbiq eting.", hl: ["O'tishlar", "Fade (so'nish)"] },
        { title: "Obyektni belgilang", body: "Animatsiya qo'shiladigan matn yoki rasmni bosing." },
        { title: "Animatsiyani tanlang", body: "Animatsiyalar > 'Uchib kirish' yoki 'Paydo bo'lish'.", hl: ["Animatsiyalar", "Uchib kirish (Fly In)"] },
        { title: "Tartibni sozlang", body: "Animatsiya panelini oching: har bir effektni 'Bosishda', 'Oldingi bilan' yoki 'Oldingidan keyin' ga sozlash mumkin.", hl: ["Animatsiyalar", "Animatsiya paneli"] },
      ],
    },
    {
      title: "Taqdimotni namoyish qilish",
      level: "Boshlang'ich",
      intro: "Auditoriya oldida to'g'ri ishlatish.",
      steps: [
        { title: "Namoyishni boshlang", body: "F5 — boshidan, Shift + F5 — joriy slayddan.", hl: ["Slayd-shou", "Boshidan"], keys: "F5" },
        { title: "Slaydlar orasida yuring", body: "→ yoki bo'sh joy (Space) — oldinga, ← — orqaga. Aniq slaydga: raqam + Enter." },
        { title: "Ekranni vaqtincha o'chiring", body: "B — qora ekran, W — oq ekran. Savol-javob paytida foydali.", keys: "B" },
        { title: "Qalam bilan belgilang", body: "Ctrl + P — qalam. Slayd ustida chizib ko'rsatishingiz mumkin. Esc bilan chiqing.", keys: "Ctrl + P" },
        { title: "Taqdimotchi ko'rinishi", body: "Ikkinchi monitor bo'lsa, qaydlar va taymerni faqat o'zingiz ko'rasiz.", hl: ["Slayd-shou", "Taqdimotchi ko'rinishi"], keys: "Alt + F5" },
      ],
    },
  ],
};

export const officeApps: OfficeApp[] = [word, excel, powerpoint];
export const officeBySlug = (s: string) => officeApps.find((a) => a.slug === s);
export const slugToShortcutTab: Record<string, string> = { word: "word", excel: "excel", powerpoint: "ppt" };
