import { fact, L, prompt, quiz, task, tip, txt, warn, type SeedPack } from "./types";

export const excelPack: SeedPack = {
  id: "excel",
  track: {
    slug: "excel-chuqurlashtirilgan",
    title: "Excel: formulalar, tahlil va hisobotlar",
    emoji: "📊",
    summary: "Ofis va buxgalteriya ishida eng kerakli Excel ko'nikmalari: formulalar, qidiruv funksiyalari, yig'ma jadval, diagramma va hisobot.",
    category: "Kompyuter va ofis",
    level: "o'rta",
    access: "open",
  },
  lessons: [
    L("togri-jadval", "To'g'ri tuzilgan jadval", "1-modul: Asos", [
      txt(`
Yaxshi hisobotning 80% — **to'g'ri tuzilgan jadval**. Qoidalar:
1. **Bitta qator — bitta yozuv** (bitta sotuv, bitta xodim, bitta to'lov).
2. **Bitta ustun — bitta ma'lumot turi**: sana ustunida faqat sana, summa ustunida faqat son.
3. **Birinchi qator — sarlavhalar**, bo'sh qator va birlashtirilgan (merge) kataklarsiz.
4. Raqamlarni **matn sifatida yozmang**: "1 500 000 so'm" emas, \`1500000\` va format orqali "so'm".
5. Jadval ichida bo'sh qator va ustun qoldirmang.
      `),
      txt(`
## Format as Table (Ctrl + T)
Ma'lumotlar ichida turib **Ctrl + T** bosing — oddiy diapazon **"aqlli jadval"**ga aylanadi:
- yangi qator qo'shsangiz, formulalar va formatlash avtomatik davom etadi;
- sarlavhada filtr tugmalari paydo bo'ladi;
- formulalarda ustun nomi bilan murojaat qilish mumkin: \`=[@Narx]*[@Soni]\`.

## Sarlavhani qotirish
**View (Вид) → Freeze Panes (Закрепить области) → Freeze Top Row** — pastga aylantirganda sarlavha ko'rinib turadi.
      `),
      tip("Sanalarni har doim bir xil formatda kiriting (masalan, 15.03.2026). Excel uni sana deb tanisa — katak o'ng tomonga tekislanadi; chapga tekislansa, u matn bo'lib qolgan."),
      txt(`
## Katta jadvalda tez ishlash uchun tugmalar
- **Ctrl + ↓ / ↑ / → / ←** — ma'lumotlar chegarasiga sakrash (10 000 qatorning oxiriga bir zumda)
- **Ctrl + Shift + ↓** — joriy katakdan ustun oxirigacha belgilash
- **Ctrl + Probel** — butun ustunni, **Shift + Probel** — butun qatorni belgilash
- **Alt + =** — AutoSum: belgilangan ustun tagiga =SUM(...) ni o'zi yozadi
- **F2** — katakdagi formulani tahrirlash, **Ctrl + ;** — bugungi sanani yozish
- **Ctrl + 1** — katak formati oynasi (son, sana, valyuta)
      `),
      quiz("Quyidagilardan qaysi biri jadval tuzishda XATO?", ["Har bir ustunda bitta turdagi ma'lumot", "Summalarni \"1 500 000 so'm\" ko'rinishida matn qilib yozish", "Birinchi qatorda sarlavhalar", "Bitta qator — bitta yozuv"], 1, "Matn ko'rinishidagi summani Excel qo'sha olmaydi. Son yozib, formatdan foydalaning."),
      quiz("Oddiy diapazonni \"aqlli jadval\"ga aylantiruvchi tugmalar:", ["Ctrl + J", "Ctrl + T", "Ctrl + E", "Alt + F4"], 1, "Ctrl + T — Format as Table."),
      task("O'zingiz uchun \"Oylik xarajatlar\" jadvalini tuzing: Sana, Toifa, Izoh, Summa ustunlari va kamida 15 ta yozuv. Ctrl + T bilan jadvalga aylantiring va sarlavhani qotiring."),
    ]),
    L("formulalar-manzillar", "Formulalar, nisbiy va absolyut manzillar", "1-modul: Asos", [
      txt(`
Formula doim **\`=\`** belgisidan boshlanadi: \`=B2*C2\`.

## Nisbiy va absolyut manzil
Formulani pastga cho'zganda manzillar o'zgaradi: \`=B2*C2\` → \`=B3*C3\`. Bu **nisbiy** manzil.
Ba'zan bitta katak o'zgarmasligi kerak (masalan, dollar kursi yoki soliq foizi). Buning uchun **\`$\`** qo'yiladi: \`=B2*$F$1\` — **absolyut** manzil. **F4** tugmasi \`$\` belgisini tez qo'yadi.
- \`$F$1\` — ustun ham, qator ham qotgan
- \`F$1\` — faqat qator qotgan
- \`$F1\` — faqat ustun qotgan
      `),
      warn("O'zbek yoki rus tilidagi Windows'da formulada argumentlar **nuqtali vergul (;)** bilan ajratiladi: `=SUM(A1;A10)`. Ingliz sozlamalarida vergul (,) ishlatiladi. Darslarda ; bilan yozamiz."),
      txt(`
## Ruscha Excel'da funksiya nomlari
Excel interfeysi rus tilida bo'lsa, funksiyalar ham ruscha yoziladi. Eng ko'p kerak bo'ladiganlari:
- SUM → **СУММ**, AVERAGE → **СРЗНАЧ**, ROUND → **ОКРУГЛ**
- IF → **ЕСЛИ**, IFS → **ЕСЛИМН**, AND → **И**, OR → **ИЛИ**, IFERROR → **ЕСЛИОШИБКА**
- COUNTIF → **СЧЁТЕСЛИ**, SUMIF → **СУММЕСЛИ**, COUNTIFS → **СЧЁТЕСЛИМН**, SUMIFS → **СУММЕСЛИМН**
- VLOOKUP → **ВПР**, XLOOKUP → **ПРОСМОТРX**, INDEX → **ИНДЕКС**, MATCH → **ПОИСКПОЗ**
- LEFT → **ЛЕВСИМВ**, RIGHT → **ПРАВСИМВ**, MID → **ПСТР**, TRIM → **СЖПРОБЕЛЫ**
- TODAY → **СЕГОДНЯ**, TEXT → **ТЕКСТ**, DATEDIF → **РАЗНДАТ**
      `),
      fact("Fayl boshqa tildagi Excel'da ochilsa, funksiya nomlari avtomatik tarjima qilinadi — formulani qayta yozish shart emas."),
      quiz("Formulani pastga cho'zganda F1 katagi o'zgarmasligi uchun qanday yoziladi?", ["F1", "$F$1", "#F#1", "F1!"], 1, "$ — manzilni qotiradi (F4 tugmasi)."),
      quiz("Rus tilidagi Excel'da VLOOKUP qanday ataladi?", ["ПОИСК", "ВПР", "ГПР", "НАЙТИ"], 1, "ВПР — вертикальный просмотр."),
      task("Jadval tuzing: Mahsulot, Narx (dollarda), Soni. F1 katagiga dollar kursini yozing. \"Summa (so'm)\" ustunida =B2*C2*$F$1 formulasini yozib, pastga cho'zing. Kursni o'zgartirib, hammasi qayta hisoblanishini tekshiring."),
    ]),
    L("mantiqiy", "Mantiqiy funksiyalar: IF, IFS, AND, OR", "2-modul: Funksiyalar", [
      txt(`
**IF (ЕСЛИ)** — shartga qarab ikki xil natija:
\`=IF(B2>=60; "O'tdi"; "Yiqildi")\`

**Ichma-ich IF** bilan bir nechta daraja:
\`=IF(B2>=86; 5; IF(B2>=71; 4; IF(B2>=56; 3; 2)))\`

**IFS (ЕСЛИМН)** — xuddi shu, lekin o'qishga osonroq (Excel 2019 va undan keyingi versiyalarda):
\`=IFS(B2>=86; 5; B2>=71; 4; B2>=56; 3; TRUE; 2)\`
      `),
      txt(`
## AND va OR
- \`=IF(AND(B2>=60; C2>=80%); "Ruxsat"; "Ruxsat yo'q")\` — ikkala shart ham bajarilsa
- \`=IF(OR(D2="VIP"; E2>10000000); "Chegirma 10%"; "")\` — kamida bittasi bajarilsa

## IFERROR — xatoni chiroyli ko'rsatish
\`=IFERROR(B2/C2; 0)\` — nolga bo'lish xatosi (#DIV/0!) o'rniga 0 chiqaradi.
      `),
      tip("Matnni formulada doim qo'shtirnoqda yozing: \"O'tdi\". Sonlar va mantiqiy qiymatlar (TRUE/FALSE) qo'shtirnoqsiz."),
      quiz("`=IF(A1>10; \"Ko'p\"; \"Kam\")` — A1 = 10 bo'lsa natija?", ["Ko'p", "Kam", "10", "Xato"], 1, "10 > 10 — yolg'on, shuning uchun \"Kam\"."),
      quiz("Ikkala shart ham bajarilishini tekshiruvchi funksiya:", ["OR", "AND", "NOT", "IFERROR"], 1, "AND — hammasi rost bo'lsa rost."),
      task("Xodimlar jadvali: Ism, Sotuv summasi, Kelgan kunlar. \"Bonus\" ustunini hisoblang: sotuv 50 mln dan ko'p VA kelgan kunlar 22 dan ko'p bo'lsa — sotuvning 3%, aks holda 0."),
    ]),
    L("shartli-hisob", "Shartli hisob: SUMIFS, COUNTIFS, AVERAGEIFS", "2-modul: Funksiyalar", [
      txt(`
Hisobotlarda eng ko'p beriladigan savollar: "Toshkent filialida qancha sotildi?", "Mart oyida nechta buyurtma?", "Har bir toifa bo'yicha o'rtacha chek?". Ularga shartli funksiyalar javob beradi.

- **COUNTIF(diapazon; shart)** — nechta: \`=COUNTIF(C:C; "Toshkent")\`
- **SUMIF(diapazon; shart; yig'indi_diapazoni)**: \`=SUMIF(C:C; "Toshkent"; E:E)\`
- **SUMIFS(yig'indi_diapazoni; diapazon1; shart1; diapazon2; shart2; ...)** — bir nechta shart bilan:
  \`=SUMIFS(E:E; C:C; "Toshkent"; D:D; "Telefon")\`
- **COUNTIFS** va **AVERAGEIFS** — xuddi shunday, nechta va o'rtacha uchun.
      `),
      txt(`
## Taqqoslash va sanalar bilan shartlar
- Sondan katta: \`">1000000"\`
- Katakdagi qiymatdan katta: \`">"&H1\`
- Sana oralig'i (mart oyi):
  \`=SUMIFS(E:E; A:A; ">="&DATE(2026;3;1); A:A; "<"&DATE(2026;4;1))\`
- Matnda bor: \`"*Samsung*"\` (yulduzcha — istalgan belgilar)
      `),
      warn("SUMIF va SUMIFS da argumentlar tartibi har xil: SUMIF da yig'indi ustuni OXIRIDA, SUMIFS da esa BIRINCHI turadi. Eng ko'p uchraydigan xato shu."),
      txt(`
## Natija 0 chiqsa — tekshiring
- Shartdagi matn jadvaldagidan farq qiladimi? ("Toshkent " — oxirida bo'sh joy, "Tashkent" — boshqa yozuv)
- Summa ustunidagi sonlar **matn** bo'lib qolmaganmi? (chapga tekislangan bo'lsa — matn)
- SUMIFS dagi barcha diapazonlar **bir xil o'lchamda**mi? (F2:F100 va B2:B90 — xato)
- Shart katakdan olinsa, taqqoslash belgisi \`&\` bilan ulanadi: \`">"&H1\`, \`">"H1\` emas.
      `),
      quiz("Bir nechta shart bo'yicha yig'indi uchun qaysi funksiya?", ["SUM", "SUMIF", "SUMIFS", "COUNT"], 2, "SUMIFS — bir nechta shart."),
      quiz("`=COUNTIF(B:B; \">=60\")` nimani hisoblaydi?", ["B ustunidagi sonlar yig'indisini", "B ustunida 60 va undan katta qiymatlar sonini", "60 ni", "Bo'sh kataklarni"], 1, "COUNTIF shartga mos kataklar sonini qaytaradi."),
      task("Savdo jadvali tuzing (Sana, Filial, Mahsulot, Soni, Summa — kamida 30 qator). Alohida hisobot bloki yarating: har bir filial bo'yicha jami summa va buyurtmalar soni, hamda faqat bitta oy uchun jami summa."),
    ]),
    L("qidiruv", "Qidiruv: VLOOKUP, XLOOKUP, INDEX + MATCH", "2-modul: Funksiyalar", [
      txt(`
Ikki jadvalni bog'lash — eng qadrli Excel ko'nikmasi: "Mahsulot kodiga qarab narxini boshqa jadvaldan olib kel".

## VLOOKUP (ВПР)
\`=VLOOKUP(nima_qidiramiz; qayerdan; nechanchi_ustun; FALSE)\`
\`=VLOOKUP(A2; Narxlar!A:C; 3; FALSE)\` — A2 dagi kodni "Narxlar" varag'ining A ustunidan topib, 3-ustundagi qiymatni qaytaradi.
- Oxirgi argument **FALSE (0)** — aniq moslik. Uni unutmang!
- Cheklov: qidiriladigan ustun jadvalning **eng chapida** bo'lishi kerak.
      `),
      txt(`
## XLOOKUP (ПРОСМОТРX) — zamonaviy usul
\`=XLOOKUP(A2; Narxlar!A:A; Narxlar!C:C; "Topilmadi")\`
- Chapga ham qidira oladi, ustun raqamini sanash shart emas.
- Topilmasa nima chiqishini o'zi belgilaydi.
- Excel 2021 va Microsoft 365 da bor; eski versiyalarda (2016, 2019) yo'q.

## INDEX + MATCH — barcha versiyalarda ishlaydigan moslashuvchan usul
\`=INDEX(Narxlar!C:C; MATCH(A2; Narxlar!A:A; 0))\`
      `),
      tip("#N/A xatosi — qiymat topilmadi. Ko'pincha sababi: ortiqcha bo'sh joy (TRIM bilan tozalang) yoki son matn ko'rinishida saqlangan."),
      {
        t: "anim",
        kind: "compare",
        title: "Qaysi qidiruv funksiyasini tanlash kerak",
        a: "Afzalligi",
        b: "Kamchiligi",
        items: [
          { icon: "🔎", label: "VLOOKUP (ВПР)", a: "Hamma versiyada bor, oddiy", b: "Faqat o'ngga qidiradi; ustun qo'shilsa raqam buziladi" },
          { icon: "⚡", label: "XLOOKUP (ПРОСМОТРX)", a: "Istalgan yo'nalish, \"topilmadi\" matni, aniq moslik standart", b: "Faqat Excel 2021 / 365" },
          { icon: "🧩", label: "INDEX + MATCH", a: "Hamma versiyada, chapga ham qidiradi", b: "Ikki funksiya — yozish biroz murakkab" },
        ],
      },
      txt(`
## Topilmasa chiroyli xabar
Eski Excel'da VLOOKUP ni **IFERROR** bilan o'rang:
\`=IFERROR(VLOOKUP(A2; Narxlar!A:C; 3; FALSE); "Topilmadi")\`

**Ustun raqami** jadval diapazonining birinchi ustunidan sanaladi, varaqning A ustunidan emas: \`C:F\` diapazonida F — 4-ustun.
      `),
      quiz("VLOOKUP da aniq moslik uchun oxirgi argument:", ["TRUE", "FALSE", "1", "\"aniq\""], 1, "FALSE (yoki 0) — aniq moslik."),
      quiz("VLOOKUP ning asosiy cheklovi:", ["Faqat sonlarni qidiradi", "Qidiriladigan ustun jadvalning chap tomonida bo'lishi kerak", "Faqat 10 qatorda ishlaydi", "Boshqa varaqdan ololmaydi"], 1, "Shu cheklov uchun XLOOKUP yoki INDEX+MATCH qulayroq."),
      task("Ikki varaq yarating: \"Mahsulotlar\" (Kod, Nomi, Narx) va \"Buyurtmalar\" (Kod, Soni). Buyurtmalar varag'ida nomi va narxini VLOOKUP (yoki XLOOKUP) bilan olib keling va summani hisoblang. Mavjud bo'lmagan kod uchun \"Topilmadi\" chiqsin."),
    ]),
    L("matn-sana", "Matn va sana funksiyalari", "3-modul: Ma'lumotni tozalash", [
      txt(`
Boshqa tizimlardan olingan ma'lumot ko'pincha "iflos" bo'ladi: ortiqcha bo'sh joylar, F.I.Sh. bitta katakda, sanalar matn ko'rinishida.

## Matn funksiyalari
- \`=TRIM(A2)\` — ortiqcha bo'sh joylarni olib tashlaydi
- \`=LEFT(A2; 3)\`, \`=RIGHT(A2; 4)\`, \`=MID(A2; 5; 2)\` — matn bo'lagi
- \`=UPPER(A2)\`, \`=LOWER(A2)\`, \`=PROPER(A2)\` — harf o'lchami
- \`=A2&" "&B2\` yoki \`=CONCAT(A2; " "; B2)\` — birlashtirish
- \`=TEXTJOIN(", "; TRUE; A2:A10)\` — ro'yxatni bitta katakka (Excel 2019+)
- \`=LEN(A2)\` — belgilar soni
      `),
      txt(`
## Sana funksiyalari
- \`=TODAY()\` — bugungi sana
- \`=YEAR(A2)\`, \`=MONTH(A2)\`, \`=DAY(A2)\`
- \`=DATEDIF(A2; TODAY(); "Y")\` — to'liq yillar (masalan, yosh yoki ish staji)
- \`=TEXT(A2; "mmmm yyyy")\` — sanani matn ko'rinishiga keltirish (ruscha Excel'da format kodi kirillcha: \`=ТЕКСТ(A2; "ММММ ГГГГ")\`, \`"ДД.ММ.ГГГГ"\`)
- \`=NETWORKDAYS(A2; B2)\` (ЧИСТРАБДНИ) — ikki sana orasidagi ish kunlari (shanba-yakshanbasiz)

## Tez usul: Flash Fill (Ctrl + E)
Yonidagi ustunga 1–2 ta namuna yozing (masalan, F.I.Sh. dan faqat familiya) va **Ctrl + E** bosing — Excel qolganini o'zi to'ldiradi.
      `),
      fact("Excel sanani ichida son sifatida saqlaydi: 1900-yil 1-yanvar — 1, 2026-yil 1-mart — 46082. Shuning uchun ikki sanani ayirib, kunlar farqini olish mumkin."),
      tip("**DATEDIF** (РАЗНДАТ) — «yashirin» funksiya: Excel uni yozayotganda taklif qilmaydi va yordam oynasida ko'rsatmaydi, lekin to'liq ishlaydi. Birliklar: \"Y\" — yil, \"M\" — oy, \"D\" — kun, \"YM\" — yildan ortgan oylar."),
      quiz("Ortiqcha bo'sh joylarni olib tashlaydigan funksiya:", ["CLEAN", "TRIM", "LEN", "MID"], 1, "TRIM (СЖПРОБЕЛЫ)."),
      quiz("Tug'ilgan sanadan to'liq yoshni hisoblash uchun:", ["=TODAY()-A2", "=DATEDIF(A2; TODAY(); \"Y\")", "=YEAR(A2)", "=DAY(A2)"], 1, "DATEDIF \"Y\" bilan to'liq yillarni beradi."),
      task("Xodimlar ro'yxatida \"Valiyev Ali Karimovich\" ko'rinishidagi F.I.Sh. va tug'ilgan sana bor. Familiya va ismni alohida ustunlarga ajrating (Ctrl + E yoki formulalar bilan) va har bir xodimning yoshini hisoblang."),
    ]),
    L("saralash-format", "Saralash, filtr, shartli formatlash va tekshiruv", "3-modul: Ma'lumotni tozalash", [
      txt(`
## Saralash va filtr
- **Data (Данные) → Sort (Сортировка)** — bir nechta daraja bo'yicha: avval filial, keyin summa (kamayish).
- **Ctrl + Shift + L** — filtrni yoqish/o'chirish. Filtrdan keyin pastki qatorda **SUBTOTAL** (ПРОМЕЖУТОЧНЫЕ.ИТОГИ) faqat ko'rinib turgan qatorlarni hisoblaydi:
  \`=SUBTOTAL(9; E2:E500)\` — 9 yig'indi, 1 o'rtacha, 2 soni, 4 eng katta, 5 eng kichik. **109** kabi kodlar qo'lda yashirilgan qatorlarni ham hisobdan chiqaradi.

## Shartli formatlash (Conditional Formatting)
Muhim qiymatlarni rang bilan ajratish:
- 0 dan kichik — qizil, rejadan katta — yashil
- **Data Bars** — katak ichida chiziqli diagramma
- **Color Scales** — kattadan kichikka rang o'tishi
- Formula bilan: \`=$E2>$F2\` — butun qatorni bo'yash

## Ma'lumotlarni tekshirish (Data Validation)
**Data → Data Validation (Проверка данных)**: katakka faqat ruxsat etilgan qiymat kiritilsin.
- Ochiladigan ro'yxat (List): "Toshkent; Samarqand; Buxoro"
- Faqat 0 dan katta son, faqat sana
- Xato kiritilganda chiqadigan xabar
      `),
      tip("Ochiladigan ro'yxat bir nechta odam bir faylni to'ldirganda juda foydali: \"Toshkent\", \"toshkent\", \"Tashkent\" kabi turli yozuvlar paydo bo'lmaydi va hisobot to'g'ri chiqadi."),
      quiz("Filtrlangan jadvalda faqat ko'rinib turgan qatorlar yig'indisini beruvchi funksiya:", ["SUM", "SUBTOTAL", "COUNT", "SUMIF"], 1, "SUBTOTAL yashirilgan qatorlarni hisobga olmaydi."),
      quiz("Katakka faqat ro'yxatdagi qiymatni kiritishga ruxsat beruvchi vosita:", ["Conditional Formatting", "Data Validation", "Freeze Panes", "Flash Fill"], 1, "Data Validation (Проверка данных)."),
      task("Savdo jadvalingizda: 1) \"Filial\" ustuniga ochiladigan ro'yxat qo'ying; 2) summasi 10 mln dan katta qatorlarni yashil rangda belgilang; 3) Summa ustuniga Data Bars qo'shing."),
    ]),
    L("pivot", "Yig'ma jadval (Pivot Table)", "4-modul: Tahlil va hisobot", [
      txt(`
**Pivot Table (Сводная таблица)** — minglab qatorli ma'lumotdan bir necha soniyada hisobot tuzadi, bitta ham formula yozmasdan.

## Yaratish
1. Jadval ichida turing → **Insert (Вставка) → PivotTable**.
2. O'ng paneldagi maydonlarni sudrab joylashtiring:
   - **Rows (Строки)** — qatorlar bo'yicha guruhlash (masalan, Filial)
   - **Columns (Столбцы)** — ustunlar bo'yicha (masalan, Oy)
   - **Values (Значения)** — hisoblanadigan qiymat (Summa → Sum)
   - **Filters (Фильтры)** — umumiy filtr (masalan, Mahsulot turi)
3. Values ustida o'ng tugma → **Summarize by** — Sum, Count, Average.
4. Sanalarni oy, chorak, yil bo'yicha **Group** qilish mumkin.
      `),
      txt(`
## Muhim
- Asl jadval o'zgarsa — Pivot ustida o'ng tugma → **Refresh (Обновить)**.
- Manba "aqlli jadval" (Ctrl + T) bo'lsa, yangi qatorlar ham avtomatik qo'shiladi.
- **Slicer (Срез)** — Pivot uchun chiroyli filtr tugmalari (Insert → Slicer).
- **Show Values As (Дополнительные вычисления) → % of Grand Total** — har bir filialning umumiy savdodagi ulushi foizda.
- Manba jadvalda **birlashtirilgan kataklar va bo'sh sarlavhalar bo'lmasin** — aks holda Pivot yaratilmaydi.
      `),
      fact("Pivot Table dagi istalgan son ustiga ikki marta bosilsa, Excel shu sonni tashkil qilgan barcha qatorlarni yangi varaqda ko'rsatadi."),
      quiz("Pivot Table da hisoblanadigan maydon qaysi hududga qo'yiladi?", ["Rows", "Columns", "Values", "Filters"], 2, "Values — yig'indi, soni, o'rtacha."),
      quiz("Asl ma'lumot o'zgargandan keyin Pivot Table ni yangilash uchun:", ["Faylni yopib ochish", "Refresh (Обновить)", "Ctrl + Z", "Qayta yaratish shart"], 1, "Refresh bosilmaguncha Pivot eski ma'lumotni ko'rsatadi."),
      task("Savdo jadvalidan Pivot Table yarating: qatorlarda Filial, ustunlarda Oy, qiymatlarda Summa. Mahsulot bo'yicha Slicer qo'shing va qaysi filial eng ko'p sotganini aniqlang."),
    ]),
    L("diagramma-dashboard", "Diagrammalar va dashboard", "4-modul: Tahlil va hisobot", [
      txt(`
## Qaysi diagramma qachon
- **Ustunli (Column/Bar)** — toifalarni solishtirish (filiallar savdosi)
- **Chiziqli (Line)** — vaqt bo'yicha o'zgarish (oylik dinamika)
- **Doiraviy (Pie)** — ulushlar, faqat 3–5 ta qism bo'lsa
- **Kombinatsiyalangan** — ustun + chiziq (summa va o'sish foizi)

## Yaxshi diagramma qoidalari
- Sarlavha xulosani aytsin: "Mart oyida savdo 18% o'sdi", "Savdo" emas.
- Keraksiz bezaklarni olib tashlang: 3D effekt, ortiqcha chiziqlar, soyalar.
- Ma'lumot belgilarini (Data Labels) faqat kerakli joyda qo'ying.
- Bir hisobotda ranglar bir xil ma'noni bildirsin.
      `),
      txt(`
## Oddiy dashboard (boshqaruv paneli)
1. Ma'lumotni alohida varaqda saqlang.
2. Pivot Table lar bilan kerakli ko'rsatkichlarni hisoblang.
3. Alohida "Dashboard" varag'iga: 3–4 ta asosiy raqam (jami savdo, buyurtmalar soni, o'rtacha chek), 2–3 ta diagramma va Slicer'lar joylashtiring.
4. Bitta Slicer bir nechta Pivot'ni boshqarishi mumkin: Slicer → **Report Connections**.
      `),
      tip("Pivot Table asosida yaratilgan diagramma (**PivotChart**) Slicer bilan birga avtomatik o'zgaradi — interaktiv hisobot uchun eng oson yo'l."),
      fact("Tez yo'llar: ma'lumotni belgilab **Alt + F1** — shu varaqda darhol diagramma, **F11** — alohida varaqda. Kichik trend uchun **Sparklines** (Insert → Sparklines) — katak ichidagi mini-grafik."),
      quiz("Oylar bo'yicha savdo dinamikasini ko'rsatish uchun eng mos diagramma:", ["Doiraviy", "Chiziqli", "3D konus", "Hech qaysi"], 1, "Vaqt bo'yicha o'zgarish — chiziqli diagramma."),
      quiz("Doiraviy diagramma qachon mos keladi?", ["20 ta toifani solishtirishda", "3–5 ta qismning ulushini ko'rsatishda", "Vaqt dinamikasida", "Har doim"], 1, "Qismlar ko'p bo'lsa doiraviy diagramma o'qilmaydi."),
      task("Savdo ma'lumotlaringizdan bitta varaqli dashboard yarating: 3 ta asosiy ko'rsatkich, filiallar bo'yicha ustunli diagramma, oylar bo'yicha chiziqli diagramma va Filial/Mahsulot Slicer'lari."),
    ]),
    L("loyiha-ai", "Yakuniy loyiha va AI bilan Excel", "5-modul: Amaliyot", [
      txt(`
## Yakuniy loyiha: kichik do'kon uchun oylik hisobot
Sizda 3 ta varaq bo'ladi:
1. **Mahsulotlar** — Kod, Nomi, Toifa, Kelish narxi, Sotuv narxi.
2. **Savdo** — Sana, Kod, Soni, Filial (aqlli jadval, Filial — ochiladigan ro'yxat).
3. **Hisobot (dashboard)**.

Bajarish:
- Savdo varag'ida XLOOKUP/VLOOKUP bilan nomi, toifa va narxlarni oling; **Tushum** = Soni × Sotuv narxi, **Foyda** = Soni × (Sotuv − Kelish).
- SUMIFS bilan toifalar bo'yicha tushum va foyda.
- Pivot Table + diagrammalar + Slicer.
- Shartli formatlash: foydasi manfiy qatorlar — qizil.
      `),
      txt(`
## AI'dan Excel'da yordam olish
AI formulani tez yozib beradi, lekin unga **ustunlar nima ekanini va kutilgan natijani** aniq aytish kerak. Formulani albatta haqiqiy faylda sinang.
      `),
      prompt(`Excel'da "Savdo" varag'ida A ustunida sana, B ustunida filial nomi, E ustunida summa bor. Rus tilidagi Excel ishlataman (argumentlar ; bilan ajratiladi). Toshkent filialining mart oyidagi jami savdosini hisoblaydigan formulani yoz va qanday ishlashini qisqa tushuntir.`, "Promptni o'zingizning jadvalingizga moslab o'zgartiring va natijani haqiqiy Excel'da sinab ko'ring."),
      warn("Ish fayllaridagi maxfiy ma'lumotlarni (mijozlar F.I.Sh., telefonlari, maoshlar) AI xizmatlariga yuklamang. Formulani so'rash uchun ustun nomlari va 2–3 qator o'ylab topilgan namuna yetarli."),
      task("Yakuniy loyihani bajaring va faylni ustozga yuboring. Hisobotda kamida: 2 ta qidiruv formulasi, SUMIFS, 1 ta Pivot Table, 2 ta diagramma va shartli formatlash bo'lsin."),
    ]),
  ],
};
