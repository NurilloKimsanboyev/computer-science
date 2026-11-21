import { webExtra } from "./programming2";
import type { Lesson } from "./topics";

export type CodeMode = "js" | "web";
export type ProgLesson = Lesson & {
  /** js — natija konsolda (console.log); web — HTML/CSS/JS sahifa ko'rinishida */
  mode: CodeMode;
  /** Kod maydonida dastlab turadigan misol */
  starter: string;
  /** Mustaqil mashq (darsdan keyin talaba o'zi bajaradi) */
  task: string;
};

const base: ProgLesson[] = [
  {
    slug: "algorithm",
    title: "Algoritm nima?",
    emoji: "🧭",
    tagline: "Har qanday dastur — kompyuterga berilgan aniq ketma-ket ko'rsatmalar",
    what:
      "Algoritm — masalani hal qilish uchun aniq, tartibli va oxiri bor qadamlar ketma-ketligi. Choy damlash retsepti ham algoritm. Dasturlash — algoritmni kompyuter tushunadigan tilda (masalan, JavaScript) yozish.",
    how: [
      "Masalani tushunamiz: nima beriladi (kirish) va nima olinishi kerak (natija).",
      "Yechimni kichik, aniq qadamlarga bo'lamiz.",
      "Qadamlarni to'g'ri tartibga qo'yamiz; kerak bo'lsa shart (agar…) va takrorlash qo'shamiz.",
      "Algoritmni blok-sxema yoki oddiy so'zlar bilan yozib, qo'lda tekshiramiz.",
      "Keyin uni dasturlash tiliga o'giramiz va kompyuterda ishga tushiramiz.",
    ],
    parts: [
      { name: "Kirish ma'lumoti", desc: "Algoritm ishlashi uchun beriladigan narsa (masalan, ikki son)." },
      { name: "Natija", desc: "Algoritm oxirida chiqaradigan javob (masalan, ularning yig'indisi)." },
      { name: "Chiziqli algoritm", desc: "Qadamlar birin-ketin, hech qanday tanlovsiz bajariladi." },
      { name: "Tarmoqlanuvchi", desc: "Shartga qarab yo'l ikkiga ajraladi: \"agar yomg'ir yog'sa — soyabon ol\"." },
      { name: "Takrorlanuvchi (sikl)", desc: "Bir xil qadam bir necha marta bajariladi: \"10 marta o'tirib tur\"." },
      { name: "Blok-sxema", desc: "Algoritmning rasmi: oval — boshlash/tugash, to'rtburchak — amal, romb — shart." },
      { name: "Dasturlash tili", desc: "Algoritmni kompyuterga tushuntirish tili: JavaScript, Python, C++ va boshqalar." },
    ],
    specs: [
      { k: "Aniqlik", v: "Har qadam bir xil tushunilsin" },
      { k: "Cheklilik", v: "Algoritm albatta tugashi kerak" },
      { k: "Natijaviylik", v: "Oxirida aniq javob bo'ladi" },
      { k: "Ommaviylik", v: "Har xil kirish ma'lumotlari uchun ishlaydi" },
    ],
    facts: [
      "\"Algoritm\" so'zi buyuk vatandoshimiz Muhammad al-Xorazmiy nomidan kelib chiqqan.",
      "Navigatordagi eng qisqa yo'l, YouTube tavsiyalari, kalkulyator — hammasi algoritmlar asosida ishlaydi.",
    ],
    tips: ["Kod yozishdan oldin yechimni qog'ozga 3–5 qadam qilib yozing. Bu xatolarni ancha kamaytiradi."],
    mode: "js",
    starter: `// Chiziqli algoritm: to'rtburchak yuzi va perimetri
let eni = 5;
let boyi = 3;

let yuza = eni * boyi;
let perimetr = 2 * (eni + boyi);

console.log("Yuza:", yuza);
console.log("Perimetr:", perimetr);`,
    task: "Uchburchak asosi va balandligini o'zgaruvchiga yozing va uning yuzini (asos × balandlik / 2) chiqaring. Avval qadamlarni so'z bilan yozing, keyin kodga o'giring.",
  },
  {
    slug: "variables",
    title: "O'zgaruvchilar va ma'lumot turlari",
    emoji: "📦",
    tagline: "Ma'lumotni nomlangan \"quti\"larda saqlash",
    what:
      "O'zgaruvchi — qiymat saqlanadigan nomlangan joy (quti). JavaScript'da u let yoki const so'zi bilan yaratiladi. Har bir qiymatning turi bor: son, matn (satr), mantiqiy (ha/yo'q) va boshqalar.",
    how: [
      "let ism = \"Ali\"; — \"ism\" nomli quti yaratib, ichiga \"Ali\" matnini qo'yamiz.",
      "const so'zi bilan yaratilgan qiymatni keyin o'zgartirib bo'lmaydi (masalan, const PI = 3.14).",
      "Matn qo'shtirnoq ichida yoziladi, son esa qo'shtirnoqsiz.",
      "+ amali sonlarni qo'shadi, matnlarni esa bir-biriga ulaydi.",
      "console.log(...) qiymatni natija oynasiga chiqaradi.",
    ],
    parts: [
      { name: "let", desc: "Keyin o'zgarishi mumkin bo'lgan o'zgaruvchi." },
      { name: "const", desc: "O'zgarmas qiymat (konstanta)." },
      { name: "number (son)", desc: "5, -12, 3.14 — butun va kasr sonlar." },
      { name: "string (matn)", desc: "\"Salom\", 'Toshkent' — qo'shtirnoq ichidagi matn." },
      { name: "boolean", desc: "true (rost) yoki false (yolg'on)." },
      { name: "typeof", desc: "Qiymat turini aniqlaydi: typeof 5 → \"number\"." },
      { name: "Izoh (//)", desc: "Kompyuter o'qimaydigan, odam uchun yozilgan tushuntirish." },
    ],
    specs: [
      { k: "Arifmetika", v: "+  -  *  /  % (qoldiq)" },
      { k: "Nom qoidasi", v: "Harf bilan boshlansin, bo'sh joysiz" },
      { k: "Katta-kichik harf", v: "ism va Ism — har xil nomlar" },
      { k: "Matn + son", v: "\"5\" + 2 = \"52\" (matn bo'ladi!)" },
    ],
    facts: ["Dasturchilar o'zgaruvchiga ma'noli nom berishadi: x emas, narx yoki talabaSoni. Bu kodni o'qishni osonlashtiradi."],
    tips: ["Matn bilan son qo'shilsa natija matn bo'ladi. Sonni matndan olish uchun Number(\"5\") dan foydalaning."],
    mode: "js",
    starter: `let ism = "Dilnoza";
let yosh = 19;
const kurs = "Kompyuter savodxonligi";
let talabami = true;

console.log("Ism:", ism);
console.log("Kelasi yil yoshi:", yosh + 1);
console.log(ism + " — " + kurs + " talabasi");
console.log(typeof yosh, typeof ism, typeof talabami);

console.log("5" + 2);          // matn bo'lib qoladi
console.log(Number("5") + 2);  // son: 7`,
    task: "O'zingiz haqingizda 4 ta o'zgaruvchi yarating (ism, tug'ilgan yil, shahar, talabami) va \"Men Aziz, 2005-yilda tug'ilganman, yoshim 21\" ko'rinishidagi gapni chiqaring. Yoshni kod o'zi hisoblasin.",
  },
  {
    slug: "conditions",
    title: "Shartlar: if / else",
    emoji: "🔀",
    tagline: "Dastur vaziyatga qarab qaror qabul qiladi",
    what:
      "Shart operatori dasturga tanlov qilish imkonini beradi: agar shart rost bo'lsa bir ish, aks holda boshqa ish bajariladi. Bu tarmoqlanuvchi algoritmning dasturdagi ko'rinishi.",
    how: [
      "if (shart) { ... } — shart rost (true) bo'lsa qavs ichidagi kod bajariladi.",
      "else { ... } — shart yolg'on bo'lsa shu qism bajariladi.",
      "else if — bir nechta variantni ketma-ket tekshirish uchun.",
      "Taqqoslash amallari natijasi doim true yoki false bo'ladi.",
      "&& (va), || (yoki) bilan bir nechta shartni birlashtirish mumkin.",
    ],
    parts: [
      { name: "===", desc: "Teng: 5 === 5 → true. (Bitta = — qiymat berish, uni adashtirmang!)" },
      { name: "!==", desc: "Teng emas." },
      { name: ">  <  >=  <=", desc: "Katta, kichik, katta yoki teng, kichik yoki teng." },
      { name: "&& (va)", desc: "Ikkala shart ham rost bo'lsa — rost." },
      { name: "|| (yoki)", desc: "Kamida bittasi rost bo'lsa — rost." },
      { name: "! (inkor)", desc: "Rostni yolg'onga, yolg'onni rostga aylantiradi." },
    ],
    specs: [
      { k: "Tuzilma", v: "if → else if → else" },
      { k: "Shart natijasi", v: "true / false" },
      { k: "Qavslar", v: "( ) — shart, { } — kod bloki" },
      { k: "Tekshirish tartibi", v: "Yuqoridan pastga, birinchi rost tanlanadi" },
    ],
    facts: ["Bankomat PIN kodni tekshirishi, o'yinda \"Game over\" chiqishi, saytga kirishda parol tekshiruvi — hammasi if bilan yoziladi."],
    tips: ["Har bir shartni turli qiymatlar bilan sinab ko'ring: chegaradagi qiymatlar (masalan, aynan 60 ball) eng ko'p xato chiqadigan joy."],
    mode: "js",
    starter: `let ball = 78;

if (ball >= 86) {
  console.log("A'lo (5)");
} else if (ball >= 71) {
  console.log("Yaxshi (4)");
} else if (ball >= 56) {
  console.log("Qoniqarli (3)");
} else {
  console.log("Qayta topshirish kerak");
}

let yosh = 17;
let ruxsatnoma = true;
if (yosh >= 18 && ruxsatnoma) {
  console.log("Mashina hayday oladi");
} else {
  console.log("Hali mumkin emas");
}`,
    task: "Haroratga qarab maslahat beradigan dastur yozing: 0 dan past — \"Qalin kiyining\", 0–20 — \"Kurtka oling\", 20 dan yuqori — \"Yengil kiyining\". Turli haroratlar bilan sinang.",
  },
  {
    slug: "loops",
    title: "Takrorlash: for va while",
    emoji: "🔁",
    tagline: "Bir xil ishni kompyuter charchamay ming marta qiladi",
    what:
      "Sikl (takrorlash) bir xil kod bo'lagini bir necha marta bajaradi. for — necha marta takrorlanishi oldindan ma'lum bo'lganda, while — shart rost ekan davom etganda ishlatiladi.",
    how: [
      "for (let i = 1; i <= 5; i++) — i 1 dan boshlanadi, 5 gacha, har safar 1 ga oshadi.",
      "Har bir aylanishda { } ichidagi kod bajariladi.",
      "while (shart) { ... } — shart yolg'on bo'lguncha takrorlanadi.",
      "Sikl ichida o'zgaruvchi o'zgarib borishi shart, aks holda sikl hech qachon tugamaydi.",
      "break — siklni darhol to'xtatadi.",
    ],
    parts: [
      { name: "Hisoblagich (i)", desc: "Nechanchi aylanish ekanini saqlaydigan o'zgaruvchi." },
      { name: "i++", desc: "i = i + 1 ning qisqa yozuvi." },
      { name: "for", desc: "Boshlanish; shart; qadam — hammasi bir qatorda." },
      { name: "while", desc: "Faqat shart bor; qadamni o'zingiz yozasiz." },
      { name: "Cheksiz sikl", desc: "Shart hech qachon yolg'on bo'lmasa, dastur qotib qoladi." },
      { name: "Yig'uvchi o'zgaruvchi", desc: "Sikl davomida natijani to'plab boradi (summa = summa + i)." },
    ],
    specs: [
      { k: "1 dan 10 gacha", v: "for (let i = 1; i <= 10; i++)" },
      { k: "Teskari sanash", v: "for (let i = 10; i >= 1; i--)" },
      { k: "2 qadam bilan", v: "i += 2" },
      { k: "To'xtatish", v: "break" },
    ],
    facts: ["Kompyuter bir soniyada yuz millionlab sikl aylanishini bajara oladi."],
    tips: ["Sikl to'g'ri ishlashini avval kichik son (3–5 marta) bilan tekshiring."],
    warns: ["Cheksiz sikl (masalan, while (true) to'xtatuvchisiz) natija oynasini qotirib qo'yadi. Shunday bo'lsa sahifani yangilang (F5)."],
    mode: "js",
    starter: `// 1 dan 5 gacha sanash
for (let i = 1; i <= 5; i++) {
  console.log("Qadam", i);
}

// 1 dan 100 gacha sonlar yig'indisi
let summa = 0;
for (let i = 1; i <= 100; i++) {
  summa = summa + i;
}
console.log("Yig'indi:", summa);

// while: pul ikki baravar bo'lguncha necha yil?
let pul = 1000;
let yil = 0;
while (pul < 2000) {
  pul = pul * 1.2;   // har yili +20%
  yil++;
}
console.log(yil, "yilda ikki baravar bo'ladi");`,
    task: "7 ga ko'paytirish jadvalini chiqaring (7 x 1 = 7 … 7 x 10 = 70). Keyin 1 dan 50 gacha faqat juft sonlarni chiqaring (yordam: i % 2 === 0).",
  },
  {
    slug: "functions",
    title: "Funksiyalar",
    emoji: "🧩",
    tagline: "Bir marta yozib, istalgancha qayta ishlatiladigan kod",
    what:
      "Funksiya — nom berilgan kod bo'lagi. U kirish qiymatlarini (parametrlar) qabul qiladi, ish bajaradi va natija qaytaradi (return). Funksiyalar katta dasturni kichik, tushunarli qismlarga bo'lish imkonini beradi.",
    how: [
      "function nom(parametr) { ... } — funksiyani e'lon qilamiz.",
      "return natija; — funksiya javobini qaytaradi va ishini tugatadi.",
      "nom(qiymat) — funksiyani chaqiramiz (ishga tushiramiz).",
      "Bir funksiyani turli qiymatlar bilan ko'p marta chaqirish mumkin.",
      "Funksiya ichida yaratilgan o'zgaruvchi tashqarida ko'rinmaydi.",
    ],
    parts: [
      { name: "E'lon qilish", desc: "Funksiyani yozish: function kvadrat(x) { return x * x; }" },
      { name: "Chaqirish", desc: "Funksiyani ishlatish: kvadrat(4) → 16." },
      { name: "Parametr", desc: "Funksiya qabul qiladigan qiymat nomi (x)." },
      { name: "Argument", desc: "Chaqirishda beriladigan aniq qiymat (4)." },
      { name: "return", desc: "Natijani qaytaradi. return bo'lmasa, natija undefined." },
      { name: "Tayyor funksiyalar", desc: "Math.round, Math.max, console.log — tilning o'zida bor." },
    ],
    specs: [
      { k: "Nomlash", v: "Fe'l bilan: hisobla, tekshir, chiqar" },
      { k: "Parametrlar soni", v: "0 tadan istalgancha" },
      { k: "Qisqa yozuv", v: "const kv = (x) => x * x;" },
      { k: "Qoida", v: "Bitta funksiya — bitta vazifa" },
    ],
    facts: ["console.log ham funksiya: siz uni ming marta chaqirgansiz, ichida nima borligini bilmasdan."],
    tips: ["Bir xil kodni ikki marta ko'chirib yozayotgan bo'lsangiz, uni funksiyaga aylantiring."],
    mode: "js",
    starter: `function kvadrat(x) {
  return x * x;
}

function salomlash(ism) {
  return "Assalomu alaykum, " + ism + "!";
}

function chegirma(narx, foiz) {
  return narx - narx * foiz / 100;
}

console.log(kvadrat(7));
console.log(salomlash("Jasur"));
console.log("Chegirmadan keyin:", chegirma(400000, 15), "so'm");

// Arrow (qisqa) funksiya
const juftmi = (n) => n % 2 === 0;
console.log(juftmi(10), juftmi(7));`,
    task: "kattasi(a, b) funksiyasini yozing: ikki sonning kattasini qaytarsin (if bilan, Math.max ishlatmasdan). Keyin yoshHisobla(tugilganYil) funksiyasini yozing.",
  },
  {
    slug: "arrays",
    title: "Massivlar (ro'yxatlar)",
    emoji: "📚",
    tagline: "Ko'p qiymatni bitta tartiblangan ro'yxatda saqlash",
    what:
      "Massiv — bir nechta qiymatni tartib bilan saqlaydigan ro'yxat. Har bir elementning tartib raqami (indeks) bor va u 0 dan boshlanadi. Massivlar sikllar bilan birga eng ko'p ishlatiladigan vosita.",
    how: [
      "let mevalar = [\"olma\", \"nok\", \"uzum\"]; — kvadrat qavs ichida, vergul bilan.",
      "mevalar[0] — birinchi element (\"olma\"). Indeks 0 dan boshlanadi!",
      "mevalar.length — elementlar soni.",
      "mevalar.push(\"anor\") — oxiriga element qo'shadi.",
      "for (const m of mevalar) { ... } — har bir elementni birma-bir ko'rib chiqadi.",
    ],
    parts: [
      { name: "Element", desc: "Massivdagi bitta qiymat." },
      { name: "Indeks", desc: "Element o'rni: 0, 1, 2 … Oxirgisi — length - 1." },
      { name: "length", desc: "Massivdagi elementlar soni." },
      { name: "push / pop", desc: "Oxiriga qo'shish / oxiridan olib tashlash." },
      { name: "includes", desc: "Massivda shu qiymat bormi? → true/false." },
      { name: "for…of", desc: "Massiv elementlarini aylanib chiqish uchun qulay sikl." },
    ],
    specs: [
      { k: "Birinchi element", v: "a[0]" },
      { k: "Oxirgi element", v: "a[a.length - 1]" },
      { k: "Saralash", v: "a.sort()" },
      { k: "Teskari", v: "a.reverse()" },
    ],
    facts: ["Telegramdagi chatlar ro'yxati, playlistdagi qo'shiqlar, do'kondagi savatcha — dasturda hammasi massiv."],
    tips: ["Eng ko'p uchraydigan xato: a[a.length] yozish. Oxirgi element a[a.length - 1] da turadi."],
    mode: "js",
    starter: `let baholar = [5, 4, 3, 5, 5, 4];

console.log("Birinchi baho:", baholar[0]);
console.log("Baholar soni:", baholar.length);

baholar.push(5);
console.log("Yangi ro'yxat:", baholar);

let summa = 0;
for (const b of baholar) {
  summa += b;
}
let ortacha = summa / baholar.length;
console.log("O'rtacha baho:", ortacha.toFixed(2));

let talabalar = ["Ali", "Vali", "Dilnoza"];
console.log(talabalar.includes("Vali") ? "Vali ro'yxatda bor" : "Yo'q");`,
    task: "5 ta shahar nomidan massiv tuzing. Har birini \"1. Toshkent\" ko'rinishida raqam bilan chiqaring. Keyin eng uzun nomli shaharni topadigan kod yozing.",
  },
  {
    slug: "html",
    title: "HTML: veb-sahifa skeleti",
    emoji: "🧱",
    tagline: "Har bir saytning asosi — teglardan tuzilgan matn",
    what:
      "HTML (HyperText Markup Language) — veb-sahifaning tuzilmasini belgilovchi til. U dasturlash tili emas, belgilash tili: teglar yordamida brauzerga \"bu sarlavha\", \"bu rasm\", \"bu havola\" deb aytamiz.",
    how: [
      "Teg burchakli qavsda yoziladi: <h1> ochiladi, </h1> yopiladi.",
      "Ochuvchi va yopuvchi teg orasidagi matn shu teg ma'nosini oladi.",
      "Teglar ichma-ich joylashadi: <ul> ichida <li> lar bo'ladi.",
      "Atributlar teg haqida qo'shimcha ma'lumot beradi: <a href=\"...\">.",
      "Brauzer HTML faylni o'qib, sahifani ekranda chizadi.",
    ],
    parts: [
      { name: "<h1> … <h6>", desc: "Sarlavhalar: h1 eng katta, h6 eng kichik." },
      { name: "<p>", desc: "Paragraf (oddiy matn)." },
      { name: "<a href>", desc: "Havola (boshqa sahifaga o'tish)." },
      { name: "<img src alt>", desc: "Rasm; alt — rasm ochilmasa chiqadigan izoh." },
      { name: "<ul> / <ol> / <li>", desc: "Belgili / raqamli ro'yxat va uning bandlari." },
      { name: "<button>", desc: "Tugma." },
      { name: "<input>", desc: "Ma'lumot kiritish maydoni." },
      { name: "<div>", desc: "Bo'limlarni guruhlash uchun \"quti\"." },
    ],
    specs: [
      { k: "Fayl kengaytmasi", v: ".html" },
      { k: "Ochish", v: "Istalgan brauzerda" },
      { k: "Muharrir", v: "Notepad, VS Code" },
      { k: "Yopilmaydigan teglar", v: "<img>, <br>, <input>" },
    ],
    facts: ["Dunyodagi birinchi veb-sahifa 1991-yilda Tim Berners-Li tomonidan yaratilgan va u hali ham ochiladi."],
    tips: ["Har bir ochilgan tegni yopishni unutmang va ichma-ich teglarni to'g'ri tartibda yoping."],
    mode: "web",
    starter: `<h1>Mening birinchi sahifam</h1>
<p>Salom! Men <b>Kompyuter Akademiyasi</b>da o'qiyman.</p>

<h2>Qiziqishlarim</h2>
<ul>
  <li>Kompyuter yig'ish</li>
  <li>Dasturlash</li>
  <li>Futbol</li>
</ul>

<h2>Foydali havola</h2>
<p><a href="https://uz.wikipedia.org" target="_blank">O'zbekcha Vikipediya</a></p>

<button>Bosing</button>`,
    task: "O'zingiz haqingizda sahifa yarating: sarlavha (ismingiz), 2 ta paragraf, 3 bandli raqamli ro'yxat (<ol>) va bitta havola.",
  },
  {
    slug: "css",
    title: "CSS: sahifani bezash",
    emoji: "🎨",
    tagline: "Rang, shrift, o'lcham va joylashuv",
    what:
      "CSS (Cascading Style Sheets) — HTML elementlarining tashqi ko'rinishini belgilaydi. HTML \"nima\" ekanini aytsa, CSS \"qanday ko'rinishini\" aytadi: rangi, kattaligi, chegarasi, joylashuvi.",
    how: [
      "Selektor qaysi elementlarni bezashni tanlaydi: h1, .karta, #menyu.",
      "Jingalak qavs ichida xususiyat: qiymat; juftliklari yoziladi.",
      "<style> tegi ichida yoki alohida .css faylda yoziladi.",
      "class atributi bir xil ko'rinishni ko'p elementga berish uchun ishlatiladi.",
      "Brauzer HTML ga CSS qoidalarini qo'llab, chiroyli sahifa chizadi.",
    ],
    parts: [
      { name: "color", desc: "Matn rangi: red, #2563eb, rgb(0,128,0)." },
      { name: "background", desc: "Fon rangi yoki rasmi." },
      { name: "font-size", desc: "Shrift o'lchami: 16px, 1.5rem." },
      { name: "padding / margin", desc: "Ichki / tashqi bo'sh joy." },
      { name: "border, border-radius", desc: "Chegara va burchaklarni yumaloqlash." },
      { name: ".class", desc: "Nuqta bilan — sinf bo'yicha tanlash." },
      { name: "display: flex", desc: "Elementlarni yonma-yon, tartibli joylashtirish." },
    ],
    specs: [
      { k: "Yozilish", v: "selektor { xususiyat: qiymat; }" },
      { k: "Rang formati", v: "#RRGGBB" },
      { k: "Fayl", v: ".css" },
      { k: "Sichqoncha ustida", v: ":hover" },
    ],
    facts: ["Bitta CSS faylini almashtirib, butun saytning dizaynini o'zgartirish mumkin — HTML'ga tegmasdan."],
    tips: ["Ranglarni tanlashda yetarli kontrast bo'lsin: och fon ustida to'q matn o'qilishi oson."],
    mode: "web",
    starter: `<style>
  body { font-family: sans-serif; background: #f1f5f9; padding: 20px; }
  h1 { color: #1d4ed8; }
  .karta {
    background: white;
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 12px;
    box-shadow: 0 4px 14px rgba(0,0,0,.08);
  }
  .karta:hover { transform: scale(1.02); }
  .narx { color: #16a34a; font-weight: bold; font-size: 20px; }
</style>

<h1>Kurslar</h1>
<div class="karta">
  <h3>Kompyuter savodxonligi</h3>
  <p class="narx">400 000 so'm</p>
</div>
<div class="karta">
  <h3>Dasturlash asoslari</h3>
  <p class="narx">Tez orada</p>
</div>`,
    task: "Oldingi darsda yasagan sahifangizga CSS qo'shing: fon rangi, sarlavha rangi, ro'yxatni oq kartochka ichiga oling (border-radius va padding bilan).",
  },
  {
    slug: "js-web",
    title: "JavaScript sahifada: tugma va hodisalar",
    emoji: "⚡",
    tagline: "Sahifani \"jonlantirish\": bosilganda nimadir sodir bo'lsin",
    what:
      "JavaScript HTML elementlarni topib, ularning matni va ko'rinishini o'zgartira oladi hamda foydalanuvchi harakatlariga (bosish, yozish) javob beradi. Shu tufayli saytlar interaktiv bo'ladi.",
    how: [
      "document.querySelector(\"#id\") — sahifadan elementni topadi.",
      "element.textContent = \"...\" — element matnini o'zgartiradi.",
      "element.addEventListener(\"click\", funksiya) — bosilganda funksiyani ishga tushiradi.",
      "input.value — kiritish maydonidagi matnni oladi.",
      "element.style.background = \"...\" — ko'rinishini o'zgartiradi.",
    ],
    parts: [
      { name: "DOM", desc: "Sahifaning JavaScript ko'radigan \"daraxti\": har bir teg — obyekt." },
      { name: "querySelector", desc: "CSS selektor bo'yicha birinchi elementni topadi." },
      { name: "Hodisa (event)", desc: "click, input, keydown — foydalanuvchi harakati." },
      { name: "addEventListener", desc: "Hodisaga \"quloq soluvchi\" funksiya biriktiradi." },
      { name: "textContent", desc: "Element ichidagi matn." },
      { name: "value", desc: "<input> ga yozilgan qiymat." },
    ],
    specs: [
      { k: "Skript joyi", v: "<script> … </script>" },
      { k: "id bo'yicha", v: "querySelector(\"#nom\")" },
      { k: "class bo'yicha", v: "querySelector(\".nom\")" },
      { k: "Bosish hodisasi", v: "\"click\"" },
    ],
    facts: ["\"Like\" tugmasi, chatdagi xabar yuborish, onlayn kalkulyator — hammasi aynan shu usulda ishlaydi."],
    tips: ["Xatoni topish uchun kod ichiga console.log qo'yib, nima bo'layotganini kuzating (brauzerda F12 → Console)."],
    mode: "web",
    starter: `<style>
  body { font-family: sans-serif; padding: 20px; }
  button { font-size: 18px; padding: 8px 16px; border-radius: 10px; }
  #son { font-size: 48px; font-weight: bold; color: #2563eb; }
</style>

<h2>Hisoblagich</h2>
<div id="son">0</div>
<button id="plus">+1</button>
<button id="reset">Nolga</button>

<h2>Salomlashish</h2>
<input id="ism" placeholder="Ismingiz">
<button id="salom">Salom ber</button>
<p id="javob"></p>

<script>
  let n = 0;
  const son = document.querySelector("#son");
  document.querySelector("#plus").addEventListener("click", function () {
    n++;
    son.textContent = n;
  });
  document.querySelector("#reset").addEventListener("click", function () {
    n = 0;
    son.textContent = n;
  });
  document.querySelector("#salom").addEventListener("click", function () {
    const ism = document.querySelector("#ism").value;
    document.querySelector("#javob").textContent = "Assalomu alaykum, " + ism + "!";
  });
</script>`,
    task: "Ikki son kiritiladigan oddiy kalkulyator yasang: ikkita <input>, \"+\" va \"−\" tugmalari va natija chiqadigan <p>. Yordam: Number(input.value).",
  },
];

const by = (slug: string) => base.find((l) => l.slug === slug)!;

/** Darslar tartibi: JavaScript asoslari → HTML/CSS → sahifada JS → loyiha */
export const progLessons: ProgLesson[] = [
  ...["algorithm", "variables", "conditions", "loops", "functions", "arrays"].map(by),
  by("html"),
  webExtra.forms,
  by("css"),
  webExtra.layout,
  webExtra.responsive,
  by("js-web"),
  webExtra.dom,
  webExtra.objects,
  webExtra.project,
  webExtra.publish,
];

export const progBySlug = (s: string) => progLessons.find((l) => l.slug === s);
