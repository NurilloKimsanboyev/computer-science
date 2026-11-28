import type { ProgLesson } from "./programming";

/** Web dasturlash paketi uchun qo'shimcha darslar */
export const webExtra: Record<string, ProgLesson> = {
  forms: {
    slug: "html-forms",
    title: "HTML: jadval va formalar",
    emoji: "📝",
    tagline: "Ma'lumotni jadvalda ko'rsatish va foydalanuvchidan olish",
    what:
      "Jadval (<table>) ma'lumotni qator va ustunlarda ko'rsatadi: dars jadvali, narxlar, baholar. Forma (<form>) esa foydalanuvchidan ma'lumot oladi: ro'yxatdan o'tish, qidiruv, buyurtma. Deyarli har bir saytda ikkalasi bor.",
    how: [
      "<table> ichida <tr> — qator, <th> — sarlavha katakchasi, <td> — oddiy katakcha.",
      "<form> ichiga maydonlar qo'yiladi: <input>, <select>, <textarea>, <button>.",
      "<label for=\"id\"> maydon nomini ko'rsatadi va bosilganda maydonni tanlaydi.",
      "type atributi maydon turini belgilaydi: text, email, password, number, date, checkbox, radio.",
      "required — to'ldirilishi shart, placeholder — maydon ichidagi xira yordamchi matn.",
    ],
    parts: [
      { name: "<table>, <tr>, <td>", desc: "Jadval, qator va katakcha." },
      { name: "<th>", desc: "Sarlavha katakchasi (qalin va markazda)." },
      { name: "<form>", desc: "Maydonlarni bir guruhga yig'adi va yuboradi." },
      { name: "<input type=…>", desc: "Matn, elektron pochta, parol, son, sana, belgi (checkbox) va boshqalar." },
      { name: "<select> / <option>", desc: "Ochiladigan ro'yxatdan tanlash." },
      { name: "<textarea>", desc: "Ko'p qatorli matn maydoni." },
      { name: "<label>", desc: "Maydon nomi; bosilganda maydon faollashadi." },
    ],
    specs: [
      { k: "Majburiy maydon", v: "required" },
      { k: "Elektron pochta tekshiruvi", v: "type=\"email\"" },
      { k: "Katakchalarni birlashtirish", v: "colspan / rowspan" },
      { k: "Parol yashirish", v: "type=\"password\"" },
    ],
    facts: ["Brauzer type=\"email\" maydonida @ belgisi yo'qligini o'zi tekshiradi, bir qator kod yozmasdan."],
    tips: ["Har bir maydonga albatta <label> qo'ying: telefonda bosish oson bo'ladi va ko'zi ojiz foydalanuvchilar uchun ham qulay."],
    mode: "web",
    starter: `<style>
  body { font-family: sans-serif; padding: 16px; }
  table { border-collapse: collapse; margin-bottom: 20px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 12px; }
  th { background: #e0e7ff; }
  label { display: block; margin-top: 10px; }
</style>

<h2>Dars jadvali</h2>
<table>
  <tr><th>Kun</th><th>Vaqt</th><th>Mavzu</th></tr>
  <tr><td>Dushanba</td><td>19:00</td><td>HTML</td></tr>
  <tr><td>Chorshanba</td><td>19:00</td><td>CSS</td></tr>
</table>

<h2>Kursga yozilish</h2>
<form>
  <label for="ism">Ism</label>
  <input id="ism" placeholder="Ali Valiyev" required>

  <label for="tel">Telefon</label>
  <input id="tel" type="tel" placeholder="90 123 45 67">

  <label for="kurs">Kurs</label>
  <select id="kurs">
    <option>Kompyuter savodxonligi</option>
    <option>Web dasturlash</option>
  </select>

  <label><input type="checkbox"> Qoidalarga roziman</label>
  <button style="margin-top:12px">Yuborish</button>
</form>`,
    task: "Haftalik dars jadvalingizni 5 qator va 3 ustunli jadval qilib yozing. Keyin \"Fikr bildirish\" formasini yarating: ism, elektron pochta (type=\"email\"), baho (1–5 select) va izoh (textarea).",
  },
  layout: {
    slug: "css-layout",
    title: "CSS: Flexbox bilan joylashtirish",
    emoji: "📐",
    tagline: "Elementlarni yonma-yon, markazda va teng taqsimlab joylashtirish",
    what:
      "Flexbox — elementlarni bir qatorda yoki ustunda tartibli joylashtirishning zamonaviy usuli. Menyu, kartochkalar qatori, sahifa sarlavhasi — hammasi flex bilan oson quriladi. Ota elementga display: flex beriladi, ichidagi elementlar avtomatik qatorga tiziladi.",
    how: [
      "Ota elementga display: flex yozing: ichidagi elementlar yonma-yon turadi.",
      "justify-content — asosiy o'q bo'yicha taqsimlash: start, center, space-between.",
      "align-items — ko'ndalang o'q bo'yicha tekislash (vertikal markazlash).",
      "gap — elementlar orasidagi masofa.",
      "flex-wrap: wrap — joy yetmasa elementlar keyingi qatorga o'tadi.",
    ],
    parts: [
      { name: "display: flex", desc: "Flex konteyner yaratadi." },
      { name: "flex-direction", desc: "row (qator) yoki column (ustun)." },
      { name: "justify-content", desc: "Gorizontal taqsimlash (qator rejimida)." },
      { name: "align-items", desc: "Vertikal tekislash (qator rejimida)." },
      { name: "gap", desc: "Elementlar orasidagi bo'sh joy." },
      { name: "flex: 1", desc: "Element bo'sh joyni egallab, kengayadi." },
      { name: "Box model", desc: "Har bir element: content + padding + border + margin." },
    ],
    specs: [
      { k: "Markazlash", v: "justify-content + align-items: center" },
      { k: "Chetlarga surish", v: "space-between" },
      { k: "Qatorga o'tish", v: "flex-wrap: wrap" },
      { k: "To'r (jadval) joylashuv", v: "display: grid" },
    ],
    facts: ["Flexbox paydo bo'lgunga qadar elementni vertikal markazlash veb-dizaynerlarning eng mashhur muammosi edi."],
    tips: ["Joylashuvni tushunish uchun vaqtincha har bir elementga border: 1px solid red bering — chegaralar ko'rinib qoladi."],
    mode: "web",
    starter: `<style>
  body { font-family: sans-serif; margin: 0; }
  .menyu {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 20px;
    background: #1e293b;
    color: white;
  }
  .menyu nav { display: flex; gap: 16px; }
  .kartalar { display: flex; gap: 12px; flex-wrap: wrap; padding: 20px; }
  .karta { flex: 1; min-width: 140px; background: #e0f2fe; padding: 16px; border-radius: 12px; }
  .markaz { display: flex; justify-content: center; align-items: center; height: 120px; background: #fef3c7; }
</style>

<div class="menyu">
  <b>💻 Akademiya</b>
  <nav><span>Bosh sahifa</span><span>Kurslar</span><span>Aloqa</span></nav>
</div>
<div class="kartalar">
  <div class="karta">HTML</div>
  <div class="karta">CSS</div>
  <div class="karta">JavaScript</div>
</div>
<div class="markaz">Men aynan markazdaman</div>`,
    task: "Sahifaning yuqori qismini (header) yasang: chapda logo, o'ngda 4 ta menyu bandi. Uning ostida 3 ta teng kenglikdagi kartochka bo'lsin. Faqat flex dan foydalaning.",
  },
  responsive: {
    slug: "responsive",
    title: "Moslashuvchan dizayn (telefon uchun)",
    emoji: "📱",
    tagline: "Bitta sahifa kompyuterda ham, telefonda ham chiroyli ko'rinsin",
    what:
      "Saytlarga tashriflarning katta qismi telefondan bo'ladi. Moslashuvchan (responsive) dizayn — sahifa ekran kengligiga qarab o'zgarishi: kompyuterda 3 ustun, telefonda 1 ustun. Buning asosiy vositasi — media so'rovlar (@media) va foizli o'lchamlar.",
    how: [
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> — telefon sahifani kichraytirmasligi uchun.",
      "Qat'iy piksel o'rniga %, max-width va rem kabi o'lchamlardan foydalaning.",
      "@media (max-width: 600px) { ... } — faqat tor ekranlarda ishlaydigan CSS qoidalari.",
      "Rasmlarga max-width: 100% bering — ular ekrandan chiqib ketmaydi.",
      "Brauzerda F12 → telefon belgisi orqali turli ekranlarni sinab ko'ring.",
    ],
    parts: [
      { name: "viewport meta", desc: "Telefonga sahifani haqiqiy kenglikda ko'rsatishni aytadi." },
      { name: "@media", desc: "Ekran o'lchamiga qarab qo'llanadigan CSS." },
      { name: "max-width", desc: "Element bundan kengaymaydi, lekin torayishi mumkin." },
      { name: "Breakpoint", desc: "Dizayn o'zgaradigan kenglik (masalan 600px, 900px)." },
      { name: "Mobile first", desc: "Avval telefon uchun yozib, keyin katta ekranga qo'shish usuli." },
    ],
    specs: [
      { k: "Telefon", v: "≈ 360–430 px" },
      { k: "Planshet", v: "≈ 768–1024 px" },
      { k: "Kompyuter", v: "1280 px va undan katta" },
      { k: "Sinash", v: "F12 → Toggle device" },
    ],
    facts: ["Google qidiruv natijalarida telefonga moslashgan saytlarni yuqoriroq ko'rsatadi."],
    tips: ["Natija oynachasining kengligini o'zgartirib ko'ring (sahifani torroq qilsangiz) — kartochkalar ustunga tushadi."],
    mode: "web",
    starter: `<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { font-family: sans-serif; margin: 0; padding: 16px; }
  .qator { display: flex; gap: 12px; }
  .blok { flex: 1; padding: 20px; border-radius: 12px; background: #dcfce7; }
  img { max-width: 100%; border-radius: 12px; }

  /* Tor ekranda (telefon) bloklar ustunga tushadi */
  @media (max-width: 500px) {
    .qator { flex-direction: column; }
    h1 { font-size: 22px; }
  }
</style>

<h1>Moslashuvchan sahifa</h1>
<div class="qator">
  <div class="blok">1-blok</div>
  <div class="blok">2-blok</div>
  <div class="blok">3-blok</div>
</div>`,
    task: "Oldingi darsdagi header va kartochkalarni moslashuvchan qiling: 600px dan tor ekranda menyu bandlari ustunga tushsin, kartochkalar esa bittadan bo'lsin.",
  },
  dom: {
    slug: "dom-lists",
    title: "JavaScript: ro'yxat yaratish (To-Do ilova)",
    emoji: "✅",
    tagline: "Sahifaga element qo'shish, o'chirish va belgilash",
    what:
      "Haqiqiy ilovalarda sahifadagi elementlar foydalanuvchi harakatiga qarab paydo bo'ladi va yo'qoladi: chatda xabar qo'shiladi, savatchadan mahsulot o'chiriladi. JavaScript yangi element yaratib (createElement), uni sahifaga qo'sha oladi (append). Bu darsda vazifalar ro'yxati (To-Do) ilovasini yasaymiz.",
    how: [
      "document.createElement(\"li\") — yangi element yaratadi (hali sahifada emas).",
      "element.textContent = \"...\" — unga matn yozamiz.",
      "ro'yxat.append(element) — sahifadagi ro'yxat oxiriga qo'shamiz.",
      "element.remove() — elementni sahifadan o'chiradi.",
      "element.classList.toggle(\"bajarildi\") — CSS klassni qo'shadi yoki olib tashlaydi.",
    ],
    parts: [
      { name: "createElement", desc: "Yangi HTML element yaratish." },
      { name: "append", desc: "Element ichiga (oxiriga) qo'shish." },
      { name: "remove", desc: "Elementni o'chirish." },
      { name: "classList", desc: "Klasslarni qo'shish (add), olish (remove), almashtirish (toggle)." },
      { name: "Hodisa obyekti (e)", desc: "Qaysi tugma bosilgani, qaysi klavish bosilgani haqida ma'lumot." },
      { name: "key === \"Enter\"", desc: "Enter bosilganini tekshirish." },
    ],
    specs: [
      { k: "Yaratish", v: "createElement" },
      { k: "Qo'shish", v: "append / prepend" },
      { k: "O'chirish", v: "remove()" },
      { k: "Saqlash", v: "localStorage (keyingi bosqich)" },
    ],
    facts: ["Telegram, Instagram kabi ilovalarning veb-versiyalari ham aynan shu usulda xabar va postlarni sahifaga qo'shadi."],
    tips: ["Bo'sh vazifa qo'shilmasligi uchun avval tekshiring: if (matn.trim() === \"\") return;"],
    mode: "web",
    starter: `<style>
  body { font-family: sans-serif; padding: 16px; max-width: 420px; }
  li { padding: 6px; cursor: pointer; }
  .bajarildi { text-decoration: line-through; color: gray; }
  input { padding: 6px; width: 70%; }
</style>

<h2>📋 Vazifalarim</h2>
<input id="matn" placeholder="Yangi vazifa…">
<button id="qosh">Qo'shish</button>
<ul id="royxat"></ul>
<p id="soni">0 ta vazifa</p>

<script>
  const input = document.querySelector("#matn");
  const royxat = document.querySelector("#royxat");

  function yangila() {
    document.querySelector("#soni").textContent = royxat.children.length + " ta vazifa";
  }

  function qosh() {
    const matn = input.value.trim();
    if (matn === "") return;
    const li = document.createElement("li");
    li.textContent = matn;
    li.addEventListener("click", function () {
      li.classList.toggle("bajarildi");
    });
    li.addEventListener("dblclick", function () {
      li.remove();
      yangila();
    });
    royxat.append(li);
    input.value = "";
    yangila();
  }

  document.querySelector("#qosh").addEventListener("click", qosh);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") qosh();
  });
</script>`,
    task: "To-Do ilovani kengaytiring: har bir vazifa yonida \"✕\" tugmasi bo'lsin (o'chirish uchun) va \"Bajarilganlarni tozalash\" tugmasini qo'shing.",
  },
  objects: {
    slug: "objects",
    title: "Obyektlar va massiv metodlari",
    emoji: "🗂️",
    tagline: "Murakkab ma'lumotlarni tartibli saqlash va qayta ishlash",
    what:
      "Obyekt — bitta narsaning bir nechta xususiyatini birga saqlaydi: talabaning ismi, yoshi, bahosi. Obyektlar massivi esa butun ro'yxat (masalan, guruhdagi barcha talabalar). Massiv metodlari (filter, map, find, sort) bunday ro'yxatlar bilan bir qatorda ishlash imkonini beradi.",
    how: [
      "const talaba = { ism: \"Ali\", ball: 85 }; — jingalak qavsda kalit: qiymat juftliklari.",
      "talaba.ism — xususiyatni o'qish; talaba.ball = 90 — o'zgartirish.",
      "filter — shartga mos elementlardan yangi massiv yaratadi.",
      "map — har bir elementni o'zgartirib, yangi massiv qaytaradi.",
      "find — shartga mos birinchi elementni topadi; sort — saralaydi.",
    ],
    parts: [
      { name: "Obyekt { }", desc: "Kalit-qiymat juftliklari to'plami." },
      { name: "Nuqta orqali murojaat", desc: "talaba.ism" },
      { name: "filter", desc: "Saralab olish: a.filter(t => t.ball >= 60)" },
      { name: "map", desc: "O'zgartirish: a.map(t => t.ism)" },
      { name: "find", desc: "Birinchisini topish." },
      { name: "reduce", desc: "Bitta qiymatga yig'ish (masalan, yig'indi)." },
      { name: "JSON", desc: "Obyektlarni matn ko'rinishida saqlash va yuborish formati." },
    ],
    specs: [
      { k: "Saralash (kamayish)", v: "a.sort((x, y) => y.ball - x.ball)" },
      { k: "Soni", v: "a.length" },
      { k: "Matnga aylantirish", v: "JSON.stringify(obj)" },
      { k: "Matndan obyekt", v: "JSON.parse(matn)" },
    ],
    facts: ["Serverdan keladigan deyarli barcha ma'lumot (ob-havo, yangiliklar, mahsulotlar) JSON ko'rinishidagi obyektlar massividir."],
    tips: ["Murakkab ma'lumotni ko'rish uchun console.log(JSON.stringify(obj, null, 2)) dan foydalaning."],
    mode: "js",
    starter: `const talabalar = [
  { ism: "Ali", ball: 85, guruh: 1 },
  { ism: "Dilnoza", ball: 92, guruh: 2 },
  { ism: "Jasur", ball: 58, guruh: 1 },
  { ism: "Madina", ball: 74, guruh: 2 },
];

console.log("Birinchi talaba:", talabalar[0].ism);

const otganlar = talabalar.filter((t) => t.ball >= 60);
console.log("O'tganlar soni:", otganlar.length);

const ismlar = talabalar.map((t) => t.ism);
console.log("Ismlar:", ismlar);

const alochi = talabalar.find((t) => t.ball >= 90);
console.log("A'lochi:", alochi.ism);

const reyting = [...talabalar].sort((a, b) => b.ball - a.ball);
reyting.forEach((t, i) => console.log(i + 1 + ".", t.ism, t.ball));

const ortacha = talabalar.reduce((s, t) => s + t.ball, 0) / talabalar.length;
console.log("O'rtacha:", ortacha);`,
    task: "5 ta mahsulotdan (nom, narx, soni) iborat massiv tuzing. 1) 50 000 so'mdan qimmatlarini chiqaring; 2) har birining umumiy summasini (narx × soni) hisoblang; 3) eng arzonini toping.",
  },
  project: {
    slug: "project",
    title: "Loyiha: shaxsiy portfolio sayti",
    emoji: "🚀",
    tagline: "O'rganganlarni birlashtirib, to'liq sahifa yasash",
    what:
      "Bu darsda HTML, CSS va JavaScript bilimlarini birlashtirib, o'zingiz haqingizdagi portfolio sahifasini yasaysiz: sarlavha, men haqimda, ko'nikmalar, loyihalar va aloqa formasi. Bu sahifani keyingi darsda internetga joylaysiz va ish yoki o'qishga topshirishda havolasini ko'rsatishingiz mumkin.",
    how: [
      "Reja tuzing: qaysi bo'limlar bo'ladi, qanday ranglar.",
      "HTML skeletini yozing: header, section'lar, footer.",
      "CSS bilan bezang: shriftlar, ranglar, flex bilan joylashuv, telefon uchun @media.",
      "JavaScript bilan jonlantiring: masalan, mavzuni (yorug'/qorong'i) almashtirish tugmasi.",
      "Har bosqichda natijani tekshiring va AI ustozdan fikr so'rang.",
    ],
    parts: [
      { name: "<header>", desc: "Ism, kasb va menyu." },
      { name: "<section>", desc: "Mazmunli bo'limlar: men haqimda, ko'nikmalar, loyihalar." },
      { name: "<footer>", desc: "Aloqa va ijtimoiy tarmoqlar." },
      { name: "CSS o'zgaruvchilar", desc: "--asosiy-rang kabi qiymatlarni bir joyda saqlash." },
      { name: "Mavzu almashtirish", desc: "body ga klass qo'shib, ranglarni o'zgartirish." },
    ],
    specs: [
      { k: "Hajm", v: "1 sahifa, 4–5 bo'lim" },
      { k: "Telefon", v: "Albatta moslashgan" },
      { k: "Rasm", v: "Ixtiyoriy (emoji ham bo'ladi)" },
      { k: "Vaqt", v: "1–2 dars" },
    ],
    facts: ["Ko'plab dasturchilar birinchi ishini aynan o'z portfoliosi va GitHub profili orqali topgan."],
    tips: ["Avval oddiy, ishlaydigan variantni tugating, keyin bezang. \"Mukammal\" qilishga urinib to'xtab qolmang."],
    mode: "web",
    starter: `<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { --asosiy: #2563eb; --fon: #ffffff; --matn: #0f172a; }
  body.qorongi { --fon: #0f172a; --matn: #e2e8f0; }
  body { margin: 0; font-family: sans-serif; background: var(--fon); color: var(--matn); }
  header { padding: 40px 20px; text-align: center; background: var(--asosiy); color: white; }
  section { max-width: 700px; margin: 24px auto; padding: 0 16px; }
  .skills { display: flex; flex-wrap: wrap; gap: 8px; }
  .skills span { background: var(--asosiy); color: white; padding: 4px 12px; border-radius: 99px; }
  footer { text-align: center; padding: 20px; opacity: .7; }
  #mavzu { position: fixed; top: 10px; right: 10px; }
</style>

<button id="mavzu">🌙</button>
<header>
  <h1>Ali Valiyev</h1>
  <p>Boshlovchi veb-dasturchi</p>
</header>
<section>
  <h2>Men haqimda</h2>
  <p>Men BilimHub'da web dasturlashni o'rganyapman.</p>
</section>
<section>
  <h2>Ko'nikmalar</h2>
  <div class="skills"><span>HTML</span><span>CSS</span><span>JavaScript</span></div>
</section>
<footer>Telegram: @username</footer>

<script>
  document.querySelector("#mavzu").addEventListener("click", function () {
    document.body.classList.toggle("qorongi");
  });
</script>`,
    task: "Namunani o'zingizniki qiling: haqiqiy ma'lumotlaringiz, kamida 3 ta \"loyiha\" kartochkasi (flex bilan), aloqa formasi va telefonda chiroyli ko'rinish. Tayyor kodni AI ustozga tekshirtiring.",
  },
  publish: {
    slug: "publish",
    title: "Saytni internetga joylash (GitHub Pages)",
    emoji: "🌍",
    tagline: "Sahifangizni bepul, haqiqiy havola bilan dunyoga ko'rsatish",
    what:
      "Siz yozgan sahifa hozircha faqat sizning kompyuteringizda. Uni hamma ko'rishi uchun serverga (xostingga) joylash kerak. GitHub Pages — bepul xosting: fayllaringizni GitHub'ga yuklaysiz va sayt ism.github.io manzilida ochiladi.",
    how: [
      "github.com da bepul akkaunt oching (elektron pochta va parol bilan).",
      "\"New repository\" → nomini ism.github.io qilib yozing (ism — GitHub foydalanuvchi nomingiz) → Public → Create.",
      "\"Add file\" → \"Upload files\" → index.html (va style.css bo'lsa) faylini yuklang → \"Commit changes\".",
      "Settings → Pages → Branch: main → Save. 1–2 daqiqa kuting.",
      "https://ism.github.io manzilini oching — saytingiz internetda!",
    ],
    parts: [
      { name: "Xosting", desc: "Saytingiz fayllari turadigan, doim yoqiq server." },
      { name: "Git", desc: "Kod o'zgarishlari tarixini saqlovchi tizim." },
      { name: "GitHub", desc: "Git loyihalarini saqlash va ulashish uchun sayt." },
      { name: "Repository (repo)", desc: "Bitta loyihaning jildi va tarixi." },
      { name: "Commit", desc: "O'zgarishlarni izoh bilan saqlash." },
      { name: "index.html", desc: "Sayt ochilganda birinchi ko'rsatiladigan fayl." },
      { name: "Domen", desc: "Saytning manzili; o'z domeningizni (masalan .uz) ham ulash mumkin." },
    ],
    specs: [
      { k: "Narxi", v: "Bepul" },
      { k: "Manzil", v: "ism.github.io" },
      { k: "Bosh fayl", v: "index.html" },
      { k: "Yangilash", v: "Faylni qayta yuklash → 1 daqiqa" },
    ],
    facts: ["Millionlab dasturchilar portfoliosi, hujjatlari va kichik loyihalari GitHub Pages'da turadi."],
    tips: ["Fayl nomlarida bo'sh joy va kirill harflaridan foydalanmang: index.html, style.css, rasm1.png."],
    warns: ["GitHub'ga parol, karta raqami yoki shaxsiy hujjatlarni hech qachon yuklamang — Public repo'ni hamma ko'radi."],
    mode: "web",
    starter: `<h1>Saytim internetda! 🎉</h1>
<p>Bu faylni index.html nomi bilan saqlang va GitHub'ga yuklang.</p>
<ol>
  <li>Kod maydonidagi kodni nusxalang (Ctrl + A, Ctrl + C)</li>
  <li>Notepad'ni oching, joylang (Ctrl + V)</li>
  <li>"Saqlash" → fayl nomi: index.html → kodlash: UTF-8</li>
</ol>`,
    task: "Portfolio sahifangizni GitHub Pages'ga joylang va havolasini \"Topshiriqlar\" bo'limiga yuboring.",
  },
};
