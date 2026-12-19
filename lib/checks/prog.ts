// Dasturlash darslari uchun testlar
import { q, type CheckDef } from "./types";

export const PROG_CHECKS: Record<string, CheckDef> = {
  "/programming/algorithm": {
    points: [
      "Algoritm — masalani hal qilish uchun aniq, tartibli va oxiri bor qadamlar ketma-ketligi.",
      "Turlari: chiziqli (birin-ketin), tarmoqlanuvchi (shartga qarab), takrorlanuvchi (sikl).",
      "Xossalari: aniqlik, cheklilik (albatta tugaydi), natijaviylik, ommaviylik.",
      "Blok-sxemada oval — boshlash/tugash, to'rtburchak — amal, romb — shart.",
      "«Algoritm» so'zi al-Xorazmiy nomidan kelib chiqqan; kod yozishdan oldin yechimni qadamlarga bo'lish kerak.",
    ],
    qs: [
      q("Blok-sxemada shart (tanlov) qaysi shakl bilan belgilanadi?", ["Oval", "To'rtburchak", "Romb", "Doira"], 2, "Romb ichida savol yoziladi, undan «ha» va «yo'q» yo'llari chiqadi."),
      q("«Agar yomg'ir yog'sa — soyabon ol, aks holda — ko'zoynak» qaysi turdagi algoritm?", ["Chiziqli", "Tarmoqlanuvchi", "Takrorlanuvchi", "Cheksiz"], 1, "Shartga qarab yo'l ikkiga ajraladi."),
      q("Algoritmning «cheklilik» xossasi nimani bildiradi?", ["Algoritm qisqa bo'lishi kerak", "Algoritm albatta ma'lum qadamdan keyin tugashi kerak", "Faqat bitta kirish bo'lishi kerak", "Faqat sonlar bilan ishlashi kerak"], 1, "Tugamaydigan qadamlar ketma-ketligi algoritm hisoblanmaydi."),
      q("«Algoritm» so'zi qaysi olim nomidan kelib chiqqan?", ["Ibn Sino", "Muhammad al-Xorazmiy", "Mirzo Ulug'bek", "Abu Rayhon Beruniy"], 1, "Al-Xorazmiy asarlarining lotincha tarjimalarida uning nomi «Algoritmi» deb yozilgan."),
      q("Muammoni dasturlashtirishda to'g'ri tartib qaysi?", ["Darhol kod yozish", "Masalani tushunish → qadamlarga bo'lish → qo'lda tekshirish → kodga o'girish", "Avval dizayn, keyin masala", "Faqat AI ga yozdirish"], 1, "Yechim avval so'z yoki blok-sxema bilan tuziladi — bu xatolarni kamaytiradi."),
    ],
  },
  "/programming/variables": {
    points: [
      "O'zgaruvchi — qiymat saqlanadigan nomlangan «quti»; JavaScript'da let (o'zgaradi) va const (o'zgarmaydi).",
      "Asosiy turlar: number (son), string (matn, qo'shtirnoqda), boolean (true/false); typeof turini aytadi.",
      "+ sonlarni qo'shadi, matnlarni ulaydi: \"5\" + 2 = \"52\"; Number(\"5\") matnni songa aylantiradi.",
      "Nom harf bilan boshlanadi, bo'sh joysiz; ism va Ism — har xil nomlar.",
      "console.log(...) qiymatni natija oynasiga chiqaradi; // — izoh.",
    ],
    qs: [
      q("console.log(\"5\" + 2) nima chiqaradi?", ["7", "\"52\" (matn)", "Xato", "10"], 1, "Matnga son qo'shilganda ular ulanadi — natija matn."),
      q("Keyin o'zgartirilmaydigan qiymat (masalan, PI) uchun qaysi kalit so'z ishlatiladi?", ["let", "const", "var", "change"], 1, "const bilan e'lon qilingan qiymatni qayta tayinlab bo'lmaydi."),
      q("typeof true nima qaytaradi?", ["\"number\"", "\"string\"", "\"boolean\"", "\"true\""], 2, "true va false — mantiqiy (boolean) tur."),
      q("Qaysi o'zgaruvchi nomi to'g'ri?", ["2narx", "talaba soni", "talabaSoni", "let"], 2, "Nom raqam bilan boshlanmaydi, bo'sh joy bo'lmaydi va kalit so'z bo'la olmaydi."),
      q("Matnli \"25\" ni songa aylantirib, 5 qo'shish uchun qanday yoziladi?", ["\"25\" + 5", "Number(\"25\") + 5", "String(25) + 5", "\"25\" * \"\""], 1, "Number() matnni songa aylantiradi: natija 30."),
    ],
  },
  "/programming/conditions": {
    points: [
      "if (shart) { … } — shart rost bo'lsa bajariladi; else — aks holda; else if — bir nechta variant.",
      "Taqqoslash: === (teng), !== (teng emas), >, <, >=, <=; natija true yoki false.",
      "= — qiymat berish, === — tenglikni tekshirish; ularni adashtirmaslik kerak.",
      "&& — ikkala shart rost; || — kamida bittasi rost; ! — inkor.",
      "Shartlar yuqoridan pastga tekshiriladi va birinchi rost tarmoq bajariladi; chegaraviy qiymatlarni sinash muhim.",
    ],
    qs: [
      q("let ball = 71; quyidagi koddan nima chiqadi? if (ball >= 86) A'lo; else if (ball >= 71) Yaxshi; else Qoniqarli", ["A'lo", "Yaxshi", "Qoniqarli", "Hech narsa"], 1, "71 >= 86 yolg'on, 71 >= 71 rost — «Yaxshi» tanlanadi."),
      q("(yosh >= 18 && ruxsatnoma) — yosh = 20, ruxsatnoma = false bo'lsa natija?", ["true", "false", "20", "Xato"], 1, "&& ikkala shart ham rost bo'lishini talab qiladi; ruxsatnoma yolg'on."),
      q("JavaScript'da «teng» tekshiruvi qaysi?", ["=", "===", "=>", "!="], 1, "Bitta = qiymat beradi; === qiymat va turni solishtiradi."),
      q("(a > 10 || b > 10) — a = 3, b = 15 bo'lsa natija?", ["true", "false", "Xato", "15"], 0, "|| uchun kamida bitta shart rost bo'lishi yetarli."),
      q("Shart yozilgan dasturni sinashda qaysi qiymatlarni albatta tekshirish kerak?", ["Faqat bitta tasodifiy qiymat", "Chegaraviy qiymatlar (masalan, aynan 56, 71, 86)", "Faqat juda katta sonlar", "Hech qanday"], 1, "Xatolar ko'pincha >= va > farqi bo'lgan chegaralarda chiqadi."),
    ],
  },
  "/programming/loops": {
    points: [
      "Sikl bir xil kodni ko'p marta bajaradi: for — soni ma'lum bo'lsa, while — shart rost ekan.",
      "for (let i = 1; i <= 5; i++) — boshlanish; shart; qadam.",
      "Sikl ichida o'zgaruvchi o'zgarmasa — cheksiz sikl va dastur qotadi.",
      "Yig'uvchi o'zgaruvchi: summa = summa + i; break — siklni darhol to'xtatadi.",
      "i++ — i = i + 1; teskari sanash i--; juft son: i % 2 === 0.",
    ],
    qs: [
      q("for (let i = 1; i <= 5; i++) sikli necha marta aylanadi?", ["4", "5", "6", "Cheksiz"], 1, "i = 1, 2, 3, 4, 5 — besh marta."),
      q("Quyidagi sikl nega xavfli? let n = 1; while (n > 0) { console.log(n); }", ["Hech narsa chiqmaydi", "n o'zgarmaydi — sikl hech qachon tugamaydi", "Sintaksis xato bor", "Faqat bir marta ishlaydi"], 1, "Shart doim rost qoladi — cheksiz sikl."),
      q("1 dan 100 gacha sonlar yig'indisini hisoblovchi siklda summa boshlang'ich qiymati qanday bo'ladi?", ["summa = 1", "summa = 0", "summa = 100", "summa = undefined"], 1, "Yig'indi 0 dan boshlanib, har aylanishda i qo'shiladi."),
      q("Siklni shart bajarilganda darhol to'xtatuvchi buyruq qaysi?", ["stop", "break", "return 0", "exit"], 1, "break eng yaqin siklni to'xtatadi."),
      q("Qaysi shart sonning juftligini tekshiradi?", ["i / 2 === 0", "i % 2 === 0", "i * 2 === 0", "i - 2 === 0"], 1, "% — bo'lishdagi qoldiq; juft sonlarda 2 ga bo'lganda qoldiq 0."),
    ],
  },
  "/programming/functions": {
    points: [
      "Funksiya — nomlangan, qayta ishlatiladigan kod bo'lagi: function nom(parametr) { … }.",
      "return natijani qaytaradi va funksiyani tugatadi; return bo'lmasa — undefined.",
      "Parametr — funksiyadagi nom (x), argument — chaqirishda beriladigan qiymat (4).",
      "Funksiya ichidagi o'zgaruvchi tashqarida ko'rinmaydi.",
      "Qisqa (arrow) yozuv: const kv = (x) => x * x; qoida — bitta funksiya, bitta vazifa.",
    ],
    qs: [
      q("function kvadrat(x) { return x * x; } — kvadrat(6) nima qaytaradi?", ["12", "36", "6", "undefined"], 1, "Funksiya x * x ni qaytaradi, ya'ni 6 × 6 = 36."),
      q("kvadrat(4) chaqiruvida 4 nima deb ataladi?", ["Parametr", "Argument", "Qaytariluvchi qiymat", "O'zgaruvchi turi"], 1, "Parametr — e'londagi nom (x), argument — chaqirishda berilgan aniq qiymat."),
      q("Funksiyada return yozilmasa, natija nima bo'ladi?", ["0", "null", "undefined", "Xato"], 2, "JavaScript'da qaytarilmagan natija undefined bo'ladi."),
      q("Qaysi yozuv arrow funksiya?", ["function (x) => x", "const yarmi = (x) => x / 2;", "def yarmi(x):", "yarmi => function"], 1, "Arrow funksiya: (parametrlar) => ifoda."),
      q("Bir xil kodni dasturda uchinchi marta ko'chirib yozayapsiz. Eng to'g'ri yo'l?", ["Yana ko'chirish", "Uni funksiyaga aylantirib, chaqirish", "Kodni o'chirish", "Izoh bilan belgilash"], 1, "Funksiya takrorlanishni yo'qotadi va xatoni bir joyda tuzatish imkonini beradi."),
    ],
  },
  "/programming/arrays": {
    points: [
      "Massiv — tartiblangan qiymatlar ro'yxati: let a = [\"olma\", \"nok\"].",
      "Indeks 0 dan boshlanadi: a[0] — birinchi, a[a.length - 1] — oxirgi element.",
      "length — elementlar soni; push / pop — oxiriga qo'shish / oxiridan olish; includes — bormi?",
      "for…of — har bir elementni aylanib chiqish.",
      "Eng ko'p xato: a[a.length] — bunday element yo'q (undefined).",
    ],
    qs: [
      q("let m = [\"olma\", \"nok\", \"uzum\"]; m[1] nima?", ["\"olma\"", "\"nok\"", "\"uzum\"", "undefined"], 1, "Indeks 0 dan boshlanadi: 0 — olma, 1 — nok."),
      q("5 elementli massivning oxirgi elementi qaysi indeksda?", ["5", "4", "1", "-1"], 1, "Indeks 0 dan boshlanadi, shuning uchun oxirgi indeks har doim length - 1, ya'ni 5 - 1 = 4."),
      q("Massiv oxiriga yangi element qo'shuvchi metod qaysi?", ["pop", "push", "length", "includes"], 1, "push oxiriga qo'shadi, pop oxirgisini olib tashlaydi."),
      q("[\"Ali\", \"Vali\"].includes(\"Vali\") nima qaytaradi?", ["true", "false", "1", "\"Vali\""], 0, "includes element bor-yo'qligini true/false bilan aytadi."),
      q("let a = [2, 4, 6]; console.log(a[a.length]) nima chiqaradi?", ["6", "3", "undefined", "Xato bilan to'xtaydi"], 2, "a[3] mavjud emas — oxirgi element a[2]."),
    ],
  },
  "/programming/html": {
    points: [
      "HTML — veb-sahifa tuzilmasini belgilovchi til (dasturlash emas, belgilash tili).",
      "Teg: <h1> ochiladi, </h1> yopiladi; teglar ichma-ich joylashadi.",
      "Asosiy teglar: h1–h6 (sarlavha), p, a href (havola), img src alt (rasm), ul/ol/li (ro'yxat), div, button, input.",
      "Atributlar qo'shimcha ma'lumot beradi; <img>, <br>, <input> yopilmaydi.",
      "Fayl .html, istalgan brauzerda ochiladi.",
    ],
    qs: [
      q("Boshqa sahifaga havola qaysi teg bilan yoziladi?", ["<link>", "<a href=\"…\">", "<p>", "<img>"], 1, "<a> (anchor) teg href atributidagi manzilga olib boradi."),
      q("Raqamli ro'yxat qaysi teg bilan yaratiladi?", ["<ul>", "<ol>", "<li>", "<list>"], 1, "<ol> — ordered (raqamli), <ul> — belgili; bandlar <li>."),
      q("<img> tegidagi alt atributi nima uchun?", ["Rasm o'lchami", "Rasm ochilmasa yoki ekran o'quvchi uchun izoh matni", "Rasm manzili", "Rasm rangi"], 1, "alt matni ko'zi ojiz foydalanuvchilar va rasm yuklanmagan holat uchun muhim."),
      q("Qaysi teg yopuvchi tegsiz yoziladi?", ["<p>", "<h1>", "<br>", "<ul>"], 2, "<br>, <img>, <input> — bo'sh (void) elementlar."),
      q("HTML haqida qaysi gap to'g'ri?", ["U dasturlash tili, sikl va shart yoziladi", "U belgilash tili — sahifa tuzilmasini teglar bilan bildiradi", "U faqat rang beradi", "U serverda ishlaydi"], 1, "Tuzilma — HTML, ko'rinish — CSS, harakat — JavaScript."),
    ],
  },
  "/programming/html-forms": {
    points: [
      "Jadval: <table> ichida <tr> — qator, <th> — sarlavha katakchasi, <td> — oddiy katakcha.",
      "Forma: <form> ichida <input>, <select>/<option>, <textarea>, <button>.",
      "type atributi maydon turini belgilaydi: text, email, password, number, date, checkbox, radio.",
      "<label for=\"id\"> — maydon nomi, bosilganda maydon faollashadi (qulaylik va ko'zi ojizlar uchun).",
      "required — majburiy maydon; placeholder — ichidagi xira yordamchi matn; type=\"email\" @ ni o'zi tekshiradi.",
    ],
    qs: [
      q("Jadvalda bitta qatorni qaysi teg bildiradi?", ["<td>", "<tr>", "<th>", "<table>"], 1, "tr — table row; td va th — undagi katakchalar."),
      q("Ko'p qatorli izoh yozish maydoni qaysi teg?", ["<input type=\"text\">", "<textarea>", "<select>", "<label>"], 1, "textarea bir necha qatorli matn kiritish uchun."),
      q("Maydon to'ldirilmasa forma yuborilmasligi uchun qaysi atribut qo'shiladi?", ["placeholder", "required", "value", "name"], 1, "required bo'sh maydonni brauzer darajasida to'xtatadi."),
      q("Ro'yxatdan bittasini tanlash uchun (ochiladigan) maydon qaysi?", ["<select> va <option>", "<table>", "<textarea>", "<ol>"], 0, "select ichida variantlar option teglari bilan beriladi."),
      q("Nega har maydonga <label> qo'yish tavsiya etiladi?", ["Sahifa tezlashadi", "Nomni bosganda maydon faollashadi va ekran o'quvchilar uchun tushunarli bo'ladi", "Ma'lumot shifrlanadi", "Rang chiroyli bo'ladi"], 1, "Label qulaylik (accessibility) uchun muhim."),
    ],
  },
  "/programming/css": {
    points: [
      "CSS elementlar ko'rinishini belgilaydi: rang, shrift, o'lcham, chegara, joylashuv.",
      "Yozilishi: selektor { xususiyat: qiymat; }; selektorlar: h1 (teg), .karta (class), #menyu (id).",
      "padding — ichki bo'sh joy, margin — tashqi bo'sh joy; border-radius — yumaloq burchak.",
      "<style> ichida yoki alohida .css faylda yoziladi; :hover — sichqoncha ustida.",
      "Bitta CSS faylini almashtirib butun sayt dizaynini o'zgartirish mumkin; kontrastga e'tibor.",
    ],
    qs: [
      q("class=\"karta\" bo'lgan elementlarni CSS'da qanday tanlaymiz?", ["#karta", ".karta", "karta()", "*karta"], 1, "Nuqta — class, panjara (#) — id."),
      q("Element chegarasi ichidagi (matn atrofidagi) bo'sh joy qaysi xususiyat?", ["margin", "padding", "border", "gap"], 1, "padding — ichki, margin — tashqi bo'sh joy."),
      q("Sichqoncha ustiga kelganda ko'rinishni o'zgartirish uchun qaysi yozuv ishlatiladi?", [".tugma:hover { … }", ".tugma:click { … }", ".tugma.mouse { … }", "hover(.tugma)"], 0, ":hover psevdo-klassi sichqoncha ustida bo'lgan holat uchun."),
      q("color: #2563eb; qanday rang yozuvi?", ["RGB foizda", "O'n oltilik (HEX) #RRGGBB", "Rang nomi", "HSL"], 1, "#RRGGBB — har kanal 00–FF."),
      q("HTML va CSS vazifasi to'g'ri ajratilgan javob?", ["HTML — ko'rinish, CSS — tuzilma", "HTML — tuzilma (nima), CSS — ko'rinish (qanday)", "Ikkalasi bir xil", "CSS — server kodi"], 1, "HTML mazmun va tuzilmani, CSS tashqi ko'rinishni belgilaydi."),
    ],
  },
  "/programming/css-layout": {
    points: [
      "display: flex — ota element ichidagi elementlarni yonma-yon joylashtiradi.",
      "justify-content — asosiy o'q bo'yicha taqsimlash (start, center, space-between); align-items — ko'ndalang o'q.",
      "flex-direction: row yoki column; gap — oradagi masofa; flex-wrap: wrap — joy yetmasa keyingi qatorga.",
      "flex: 1 — element bo'sh joyni egallab kengayadi.",
      "Box model: content + padding + border + margin; tushunish uchun vaqtincha border berish foydali.",
    ],
    qs: [
      q("Konteyner ichidagi elementlarni yonma-yon joylashtirish uchun nima yoziladi?", ["display: block", "display: flex", "position: absolute", "float: none"], 1, "Flex konteyner bolalarini bir qatorga tizadi."),
      q("Flex qatorda elementlarni ikki chetga va teng oraliqda taqsimlash uchun?", ["justify-content: space-between", "align-items: center", "flex-direction: column", "gap: 0"], 0, "space-between birinchi va oxirgi elementni chetlarga, qolganlarini teng taqsimlaydi."),
      q("Flex qatorda elementlarni vertikal bo'yicha markazlash uchun?", ["justify-content: center", "align-items: center", "text-align: center", "margin: 0"], 1, "Qator rejimida align-items ko'ndalang (vertikal) o'qni boshqaradi."),
      q("Joy yetmasa elementlar keyingi qatorga o'tishi uchun?", ["flex-wrap: wrap", "flex: 1", "gap: 10px", "display: inline"], 0, "Odatda flex hamma elementni bitta qatorga siqadi; wrap ko'chirishga ruxsat beradi."),
      q("Box model tartibi (ichkaridan tashqariga) qaysi?", ["margin → border → padding → content", "content → padding → border → margin", "padding → content → margin → border", "border → content → margin → padding"], 1, "Mazmun atrofida ichki bo'sh joy, keyin chegara, eng tashqarida margin."),
    ],
  },
  "/programming/responsive": {
    points: [
      "Moslashuvchan dizayn — bitta sahifa kompyuterda ham, telefonda ham to'g'ri ko'rinishi.",
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> telefonga haqiqiy kenglikni aytadi.",
      "@media (max-width: 600px) { … } — faqat tor ekranlarda qo'llanadigan qoidalar (breakpoint).",
      "Qat'iy piksel o'rniga %, max-width, rem; rasmlarga max-width: 100%.",
      "Mobile first — avval telefon uchun yozish; F12 → qurilma rejimida sinash; Google mobilga mos saytlarni yuqoriroq qo'yadi.",
    ],
    qs: [
      q("Telefon sahifani kichraytirib ko'rsatmasligi uchun HTML'ga nima qo'shiladi?", ["<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">", "<title>", "<link rel=\"icon\">", "<script>"], 0, "viewport meta brauzerga qurilmaning haqiqiy kengligidan foydalanishni aytadi."),
      q("Faqat 600px dan tor ekranlarda ishlaydigan CSS qanday yoziladi?", ["@media (min-width: 600px)", "@media (max-width: 600px)", "@screen 600", ":mobile"], 1, "max-width: 600px — kenglik 600px yoki undan kam bo'lsa."),
      q("Rasm kichik ekranda chetdan chiqib ketmasligi uchun?", ["width: 2000px", "max-width: 100%", "position: fixed", "display: none"], 1, "max-width: 100% rasmni konteynerdan kengaymaydigan qiladi."),
      q("«Mobile first» yondashuvi nima?", ["Faqat telefon uchun sayt", "Avval telefon uchun yozib, keyin @media bilan katta ekranlarga qo'shish", "Saytni faqat ilova qilish", "Kompyuter versiyasini yashirish"], 1, "Oddiy (tor) ko'rinishdan boshlab, kenggaytirib borish."),
      q("Sahifani turli telefon o'lchamlarida tez sinab ko'rish uchun brauzerda nima qilinadi?", ["F12 → qurilma (telefon) rejimi", "Ctrl + D", "F5 ni 10 marta bosish", "Inkognito ochish"], 0, "Developer tools qurilma emulyatsiyasini beradi."),
    ],
  },
  "/programming/js-web": {
    points: [
      "DOM — sahifaning JavaScript ko'radigan daraxti: har bir teg — obyekt.",
      "document.querySelector(\"#id\" / \".class\") — elementni topadi.",
      "element.addEventListener(\"click\", funksiya) — hodisaga javob beradi.",
      "textContent — element matni; input.value — maydondagi qiymat; style — ko'rinish.",
      "Xatoni topish uchun console.log va brauzerda F12 → Console.",
    ],
    qs: [
      q("id=\"son\" bo'lgan elementni JavaScript'da qanday topamiz?", ["document.querySelector(\"#son\")", "document.querySelector(\".son\")", "document.son", "find(son)"], 0, "# — id, . — class bo'yicha tanlash."),
      q("Tugma bosilganda funksiya ishlashi uchun nima yoziladi?", ["tugma.onload(f)", "tugma.addEventListener(\"click\", f)", "tugma.click = true", "tugma.run(f)"], 1, "addEventListener hodisaga «quloq soluvchi» biriktiradi."),
      q("<input id=\"ism\"> ga yozilgan matnni qanday olamiz?", ["ism.textContent", "document.querySelector(\"#ism\").value", "ism.innerColor", "input.text()"], 1, "Kiritish maydonlarida qiymat value xususiyatida."),
      q("Element ichidagi matnni o'zgartirish uchun qaysi xususiyat ishlatiladi?", ["value", "textContent", "src", "href"], 1, "textContent elementning matn mazmunini o'qiydi va yozadi."),
      q("JavaScript kodi kutilganidek ishlamayapti. Xatoni ko'rish uchun qayerga qaraladi?", ["Brauzerda F12 → Console", "Windows Sozlamalari", "Task Manager", "Explorer"], 0, "Console'da xato xabarlari va console.log natijalari chiqadi."),
    ],
  },
  "/programming/dom-lists": {
    points: [
      "document.createElement(\"li\") — yangi element yaratadi (hali sahifada emas).",
      "ro'yxat.append(element) — sahifaga qo'shadi; element.remove() — o'chiradi.",
      "classList.add / remove / toggle — CSS klasslarni boshqaradi (masalan, «bajarildi»).",
      "Hodisa obyekti (e): e.key === \"Enter\" — Enter bosilganini tekshirish.",
      "Bo'sh qiymat qo'shilmasligi uchun: if (matn.trim() === \"\") return;",
    ],
    qs: [
      q("Yangi <li> element yaratish uchun qaysi metod?", ["document.querySelector(\"li\")", "document.createElement(\"li\")", "li.new()", "append(\"li\")"], 1, "createElement elementni xotirada yaratadi; keyin append bilan sahifaga qo'shiladi."),
      q("Yaratilgan elementni ro'yxat oxiriga qo'shish uchun?", ["royxat.append(el)", "royxat.remove(el)", "el.toggle()", "royxat.value = el"], 0, "append elementni ota element ichiga, oxiriga qo'yadi."),
      q("Vazifani bosganda «bajarildi» klassini qo'shib/olib tashlash uchun?", ["el.classList.toggle(\"bajarildi\")", "el.remove()", "el.textContent = \"bajarildi\"", "el.style = null"], 0, "toggle klass bo'lsa olib tashlaydi, bo'lmasa qo'shadi."),
      q("Maydonda Enter bosilganini qanday aniqlaymiz?", ["e.key === \"Enter\"", "e.value === \"Enter\"", "e.click === 13", "e.enter()"], 0, "keydown hodisasida e.key bosilgan tugma nomini beradi."),
      q("Foydalanuvchi faqat bo'sh joy yozib qo'shsa, vazifa qo'shilmasligi uchun nima tekshiriladi?", ["matn.length > 100", "matn.trim() === \"\"", "matn === null", "matn.includes(\" \")"], 1, "trim() boshi va oxiridagi bo'sh joylarni olib tashlaydi."),
    ],
  },
  "/programming/objects": {
    points: [
      "Obyekt — kalit: qiymat juftliklari: const talaba = { ism: \"Ali\", ball: 85 }.",
      "Xususiyatga nuqta orqali murojaat: talaba.ism; o'zgartirish: talaba.ball = 90.",
      "filter — shartga mosini ajratadi, map — har birini o'zgartiradi, find — birinchisini topadi, reduce — bitta qiymatga yig'adi.",
      "Ko'pincha ma'lumot obyektlar massivi bo'ladi (mahsulotlar, talabalar).",
      "JSON — obyektlarni matn ko'rinishida saqlash/uzatish formati; JSON.stringify(obj, null, 2) — chiroyli ko'rish.",
    ],
    qs: [
      q("const t = { ism: \"Ali\", ball: 85 }; t.ball nima?", ["\"Ali\"", "85", "undefined", "\"ball\""], 1, "Nuqta orqali kalit bo'yicha qiymat olinadi."),
      q("Ball 60 dan yuqori talabalarni ajratib olish uchun qaysi metod?", ["map", "filter", "find", "push"], 1, "filter shartga mos elementlardan yangi massiv yaratadi."),
      q("Talabalar massividan faqat ismlar ro'yxatini olish uchun?", ["talabalar.map(t => t.ism)", "talabalar.filter(t => t.ism)", "talabalar.find(t => t.ism)", "talabalar.push(ism)"], 0, "map har bir elementni boshqa qiymatga aylantiradi."),
      q("Shartga mos BIRINCHI elementni qaysi metod qaytaradi?", ["filter", "find", "map", "reduce"], 1, "find bitta element (yoki undefined), filter esa massiv qaytaradi."),
      q("Serverdan keladigan ma'lumot ko'pincha qaysi formatda bo'ladi?", ["JSON", "MP3", "DOCX", "PNG"], 0, "JSON — obyekt va massivlarni matn ko'rinishida uzatish standarti."),
    ],
  },
  "/programming/project": {
    points: [
      "Portfolio sayti — o'rganilgan HTML, CSS va JavaScript'ni birlashtirgan loyiha.",
      "Reja: bo'limlar (header, section'lar, footer) va ranglar oldindan belgilanadi.",
      "CSS: flex bilan joylashuv, telefon uchun @media; CSS o'zgaruvchilar (--asosiy-rang) ranglarni bir joyda saqlaydi.",
      "JavaScript bilan jonlantirish: masalan, yorug'/qorong'i mavzu (body ga klass qo'shish).",
      "Avval oddiy ishlaydigan variant, keyin bezash; har bosqichda tekshirish.",
    ],
    qs: [
      q("Portfolio sahifasining yuqori qismi (ism, kasb, menyu) qaysi semantik teg bilan belgilanadi?", ["<footer>", "<header>", "<aside>", "<table>"], 1, "header — sahifa yoki bo'lim boshi; footer — oxiri (aloqa)."),
      q("Ranglarni bir joyda saqlab, butun saytda ishlatish uchun CSS'da nima qo'llanadi?", ["CSS o'zgaruvchilar (--asosiy-rang)", "Har joyda rangni qayta yozish", "HTML atributlari", "JavaScript massivlari"], 0, "Bir o'zgaruvchini o'zgartirsangiz, hamma joyda rang yangilanadi."),
      q("Qorong'i mavzuga o'tkazishning oddiy usuli qaysi?", ["Har elementni qo'lda bo'yash", "body ga klass qo'shib, shu klass uchun ranglarni CSS'da yozish", "Sahifani qayta yaratish", "Rasmni qorong'i qilish"], 1, "classList.toggle(\"dark\") va .dark { … } qoidalari."),
      q("Loyiha ustida ishlashning to'g'ri tartibi?", ["Darhol eng murakkab effektlar", "Reja → HTML skelet → CSS bezash → JS jonlantirish → tekshirish", "Avval JS, keyin HTML", "Faqat CSS"], 1, "Tuzilmadan ko'rinishga, so'ng harakatga — bosqichma-bosqich."),
      q("Sayt telefonda ham chiroyli bo'lishi uchun portfolio'da nima albatta bo'lishi kerak?", ["viewport meta va @media qoidalari", "Faqat katta rasmlar", "Jadval bilan joylashuv", "Avtomatik musiqa"], 0, "Moslashuvchan dizayn bo'lmasa, telefonda sahifa kichrayib qoladi."),
    ],
  },
  "/programming/publish": {
    points: [
      "Xosting — sayt fayllari turadigan, doim yoqiq server; GitHub Pages — bepul xosting.",
      "Git — kod tarixini saqlovchi tizim; GitHub — Git loyihalarini saqlash va ulashish sayti.",
      "Repository (repo) — loyiha jildi va tarixi; commit — o'zgarishlarni izoh bilan saqlash.",
      "Repo nomi ism.github.io, index.html yuklanadi, Settings → Pages → Branch: main; manzil https://ism.github.io.",
      "Public repo'ni hamma ko'radi — parol va shaxsiy ma'lumot yuklanmaydi; fayl nomlarida bo'sh joy va kirill yo'q.",
    ],
    qs: [
      q("Sayt ochilganda birinchi ko'rsatiladigan fayl nomi qanday bo'lishi kerak?", ["main.html", "index.html", "home.htm", "site.css"], 1, "Serverlar odatda jilddagi index.html ni avtomatik ochadi."),
      q("GitHub'da o'zgarishlarni izoh bilan saqlash qanday ataladi?", ["Branch", "Commit", "Fork", "Pages"], 1, "Commit — loyiha tarixidagi bitta saqlangan holat."),
      q("Shaxsiy GitHub Pages sayti uchun repository nomi qanday bo'ladi?", ["mysite", "foydalanuvchi-nomi.github.io", "index.html", "github-pages"], 1, "Shunda sayt https://foydalanuvchi-nomi.github.io manzilida ochiladi."),
      q("Public repository'ga qaysi narsani yuklash mumkin EMAS?", ["index.html", "style.css", "Parol va API kalitlar", "rasm1.png"], 2, "Public repo'ni hamma ko'radi — maxfiy ma'lumot o'g'irlanadi."),
      q("Fayl nomlari uchun qaysi tavsiya to'g'ri?", ["«Mening saytim.html» — bo'sh joy bilan", "Kirill harflari bilan", "Lotin harflari, bo'sh joysiz: style.css, rasm1.png", "Faqat katta harflar"], 2, "Bo'sh joy va kirill harflari manzillarda muammo tug'diradi."),
    ],
  },
};
