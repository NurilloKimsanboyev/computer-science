import type { AnimSpec } from "./anim";

/**
 * Kodda yozilgan va tayyor to'plamlardan yuklangan darslar uchun animatsion infografikalar.
 * Kalit — dars manzili (lock key). Dars sahifasi bu yerdan topsa, infografikani o'zi chiqaradi
 * (dashboarddagi darsda o'zining "Animatsion infografika" bloki bo'lsa — o'sha ishlatiladi).
 */
export const INFOGRAPHICS: Record<string, AnimSpec> = {
  /* ───────────── AI va prompt engineering ───────────── */
  "/ai/what": {
    kind: "flow",
    title: "Til modeli javobni qanday yozadi",
    items: [
      { icon: "⌨️", label: "Savolingiz", text: "Siz yozgan matn modelga kiradi." },
      { icon: "🧩", label: "Tokenlarga bo'linadi", text: "Matn so'z bo'laklariga (tokenlarga) ajratiladi — model raqamlar bilan ishlaydi." },
      { icon: "🧠", label: "Ehtimollik hisobi", text: "Model milliardlab matnlardan o'rgangan qonuniyatlar asosida keyingi eng mos tokenni taxmin qiladi." },
      { icon: "🔁", label: "Token-token", text: "Har yangi token oldingilariga qo'shilib, jarayon takrorlanadi — javob shunday \"yoziladi\"." },
      { icon: "💬", label: "Tayyor javob", text: "Model fikrlamaydi, balki ehtimoliy matn yaratadi — shuning uchun faktlarni tekshirish kerak." },
    ],
  },
  "/ai/tools": {
    kind: "compare",
    title: "Vazifaga qarab vosita tanlash",
    a: "Nimaga yaxshi",
    b: "Misol vazifa",
    items: [
      { icon: "💬", label: "Chat-yordamchilar", a: "Matn, tushuntirish, reja", b: "Referat rejasi tuzish" },
      { icon: "🔎", label: "Qidiruvli AI", a: "Manbali, yangi ma'lumot", b: "So'nggi statistika topish" },
      { icon: "🎨", label: "Rasm generatorlari", a: "Tasvir yaratish", b: "Taqdimot uchun illyustratsiya" },
      { icon: "💻", label: "Kod yordamchilari", a: "Kod yozish va tuzatish", b: "Xatoni topish" },
      { icon: "🎙️", label: "Ovoz/transkripsiya", a: "Nutqni matnga", b: "Ma'ruzani yozib olish" },
    ],
  },
  "/ai/prompt-basics": {
    kind: "layers",
    title: "Yaxshi promptning 5 qismi",
    items: [
      { icon: "🎭", label: "Rol", text: "\"Sen tajribali matematika o'qituvchisisan\" — model qaysi nuqtai nazardan javob berishini belgilaydi." },
      { icon: "🎯", label: "Vazifa", text: "Aniq fe'l bilan: tushuntir, solishtir, 5 ta savol tuz…" },
      { icon: "📚", label: "Kontekst", text: "Kim uchun, qaysi darajada, nima allaqachon ma'lum." },
      { icon: "🧾", label: "Format", text: "Jadval, ro'yxat, 100 so'z, 3 bo'lim — javob shaklini aytasiz." },
      { icon: "🚧", label: "Cheklovlar", text: "Nima qilmaslik kerak: atamalarsiz, faqat o'zbekcha, manbasiz faktsiz." },
    ],
  },
  "/ai/prompt-examples": {
    kind: "flow",
    title: "Few-shot: namuna orqali o'rgatish",
    items: [
      { icon: "📝", label: "1-namuna", text: "Kirish → kerakli natija juftligini ko'rsatasiz." },
      { icon: "📝", label: "2-namuna", text: "Yana bitta juftlik — model qonuniyatni ilg'aydi." },
      { icon: "❓", label: "Yangi kirish", text: "Endi o'zingizning ma'lumotingizni berasiz." },
      { icon: "✅", label: "Shu uslubda javob", text: "Model namunalardagi format va ohangni takrorlaydi." },
    ],
  },
  "/ai/prompt-steps": {
    kind: "steps",
    title: "Murakkab vazifani bosqichlab so'rash",
    items: [
      { icon: "🗺️", label: "Reja so'rang", text: "Avval faqat reja yoki tuzilma tuzdiring." },
      { icon: "🔍", label: "Rejani tekshiring", text: "Keraksiz qismini olib tashlang, yetishmaganini qo'shing." },
      { icon: "✍️", label: "Qismma-qism", text: "Har bo'limni alohida so'rang — sifat oshadi." },
      { icon: "🧪", label: "Tekshirtiring", text: "\"Xatolarni va zaif joylarni top\" deb qayta tahlil qildiring." },
      { icon: "🧷", label: "Yig'ing", text: "Yakuniy matnni o'zingiz birlashtirib, tahrir qiling." },
    ],
  },
  "/ai/text": {
    kind: "cycle",
    title: "Matn bilan ishlash sikli",
    items: [
      { icon: "📄", label: "Xulosa", text: "Uzun matnni asosiy fikrlarga qisqartirish." },
      { icon: "✏️", label: "Tahrir", text: "Imlo, uslub va ravonlikni yaxshilash." },
      { icon: "🌐", label: "Tarjima", text: "Mazmunni saqlagan holda boshqa tilga o'girish." },
      { icon: "✉️", label: "Xat", text: "Rasmiy yoki do'stona ohangda xat yozish." },
      { icon: "👀", label: "O'zingiz tekshiring", text: "Har natijani o'qib, faktlar va ohangni tasdiqlang." },
    ],
  },
  "/ai/study": {
    kind: "steps",
    title: "AI bilan o'qish — to'g'ri tartib",
    items: [
      { icon: "📖", label: "Avval o'zingiz o'qing", text: "AI darslik o'rnini bosmaydi — u yordamchi." },
      { icon: "❓", label: "Tushunmaganni so'rang", text: "\"Oddiy misol bilan tushuntir\" — eng foydali so'rov." },
      { icon: "🧠", label: "O'zingizni sinang", text: "\"Menga 5 ta savol ber, javoblarimni tekshir\"." },
      { icon: "🔗", label: "Manbani tekshiring", text: "AI to'qib chiqarishi (gallyutsinatsiya) mumkin — rasmiy manbada tasdiqlang." },
    ],
  },
  "/ai/office": {
    kind: "flow",
    title: "Ishda AI: g'oyadan hujjatgacha",
    items: [
      { icon: "💡", label: "Vazifa", text: "Masalan: oylik hisobot tayyorlash." },
      { icon: "🤖", label: "AI qoralama", text: "Tuzilma, formula yoki slaydlar rejasini so'raysiz." },
      { icon: "📊", label: "Excel / Word / PowerPoint", text: "Natijani dasturga ko'chirib, real ma'lumot bilan to'ldirasiz." },
      { icon: "✅", label: "Tekshiruv", text: "Raqamlar va xulosalarni o'zingiz tasdiqlaysiz — mas'uliyat sizda." },
    ],
  },
  "/ai/images": {
    kind: "layers",
    title: "Rasm prompti qatlamlari",
    items: [
      { icon: "🧍", label: "Asosiy obyekt", text: "Nima tasvirlanadi: \"tog' etagidagi kichik uy\"." },
      { icon: "🏞️", label: "Muhit", text: "Qayerda, qachon: kuz, tong, tuman." },
      { icon: "🎨", label: "Uslub", text: "Akvarel, 3D, fotorealistik, multfilm." },
      { icon: "💡", label: "Yorug'lik va rang", text: "Iliq quyosh nuri, pastel ranglar." },
      { icon: "📐", label: "Kompozitsiya", text: "Yaqin plan, yuqoridan ko'rinish, 16:9." },
    ],
  },
  "/ai/code": {
    kind: "cycle",
    title: "AI bilan kod yozish sikli",
    items: [
      { icon: "📝", label: "Vazifani aniq yozing", text: "Til, kirish, chiqish va cheklovlar." },
      { icon: "🤖", label: "Kod oling", text: "AI taklif qilgan kodni nusxalang." },
      { icon: "▶️", label: "Ishga tushiring", text: "Har doim o'zingiz sinab ko'ring." },
      { icon: "🐞", label: "Xatoni qaytaring", text: "Xato matnini AI ga bering — tuzatishni so'rang." },
      { icon: "🧠", label: "Tushunib oling", text: "\"Har qatorni tushuntir\" — kodni o'zlashtirmasangiz, o'rganmaysiz." },
    ],
  },
  "/ai/safety": {
    kind: "compare",
    title: "AI ga nima yozsa bo'ladi?",
    a: "✅ Mumkin",
    b: "⛔ Mumkin emas",
    items: [
      { icon: "🪪", label: "Shaxsiy ma'lumot", a: "Umumiy holat tavsifi", b: "Pasport, karta, parol" },
      { icon: "🏢", label: "Ish ma'lumoti", a: "Ochiq, umumiy savollar", b: "Maxfiy hujjat va mijoz bazasi" },
      { icon: "📚", label: "O'qish", a: "Tushuntirish, mashq so'rash", b: "Topshiriqni tayyor ko'chirib topshirish" },
      { icon: "📰", label: "Faktlar", a: "Manbada tekshirilgan", b: "Tekshirmasdan tarqatish" },
    ],
  },
  "/ai/project": {
    kind: "steps",
    title: "Shaxsiy prompt kutubxonasi",
    items: [
      { icon: "🗂️", label: "Vazifalarni yig'ing", text: "Tez-tez takrorlanadigan 5–10 ta ishingizni yozing." },
      { icon: "🧱", label: "Shablon tuzing", text: "Har biriga rol-vazifa-kontekst-format-cheklov shabloni." },
      { icon: "🧪", label: "Sinab yaxshilang", text: "Natijaga qarab promptni tahrir qiling." },
      { icon: "📌", label: "Saqlang", text: "Hujjat yoki eslatmada tartib bilan saqlab, qayta ishlating." },
    ],
  },

  /* ───────────── Dasturlash asoslari ───────────── */
  "/programming/algorithm": {
    kind: "flow",
    title: "Algoritm: choy damlash misolida",
    items: [
      { icon: "🚰", label: "Suv quy", text: "Har qadam aniq va bir ma'noli bo'lishi kerak." },
      { icon: "🔥", label: "Qaynat", text: "Qadamlar tartibi muhim — avval qaynatamiz." },
      { icon: "❓", label: "Qaynadimi?", text: "Shart: yo'q bo'lsa — kutamiz (takrorlash)." },
      { icon: "🫖", label: "Choy sol", text: "Keyingi qadam faqat shart bajarilganda." },
      { icon: "✅", label: "Tayyor", text: "Algoritm albatta tugashi kerak (cheksiz davom etmaydi)." },
    ],
  },
  "/programming/variables": {
    kind: "compare",
    title: "Ma'lumot turlari",
    a: "Misol",
    b: "Nimaga ishlatiladi",
    items: [
      { icon: "🔢", label: "number (son)", a: "17, 3.5", b: "Hisob-kitob" },
      { icon: "🔤", label: "string (matn)", a: "\"Ali\"", b: "Ism, xabar" },
      { icon: "☑️", label: "boolean", a: "true / false", b: "Shart va belgi" },
      { icon: "📦", label: "o'zgaruvchi", a: "let yosh = 17", b: "Qiymatni nom bilan saqlash" },
    ],
  },
  "/programming/conditions": {
    kind: "flow",
    title: "if / else qanday tanlaydi",
    items: [
      { icon: "📥", label: "Qiymat", text: "Masalan: ball = 74" },
      { icon: "❓", label: "Shart: ball ≥ 60?", text: "Shart true yoki false bo'ladi." },
      { icon: "✅", label: "true → if bloki", text: "\"O'tdingiz\" chiqadi." },
      { icon: "↩️", label: "false → else bloki", text: "Aks holda \"Qayta topshiring\" chiqadi." },
    ],
  },
  "/programming/loops": {
    kind: "cycle",
    title: "for sikli qanday aylanadi",
    items: [
      { icon: "🏁", label: "Boshlanish: i = 0", text: "Hisoblagich bir marta beriladi." },
      { icon: "❓", label: "Shart: i < 5?", text: "true bo'lsa — tana bajariladi, false bo'lsa sikl tugaydi." },
      { icon: "⚙️", label: "Tana", text: "Takrorlanadigan buyruqlar." },
      { icon: "➕", label: "Qadam: i++", text: "Hisoblagich oshadi va yana shart tekshiriladi." },
    ],
  },
  "/programming/functions": {
    kind: "flow",
    title: "Funksiya — qayta ishlatiladigan mashina",
    items: [
      { icon: "📥", label: "Argument", text: "Funksiyaga beriladigan qiymat: kvadrat(4)." },
      { icon: "⚙️", label: "Tana", text: "Ichidagi buyruqlar bajariladi: 4 * 4." },
      { icon: "📤", label: "return", text: "Natija qaytariladi: 16." },
      { icon: "♻️", label: "Qayta chaqirish", text: "Bir marta yozib, istalgancha ishlatasiz." },
    ],
  },
  "/programming/arrays": {
    kind: "steps",
    title: "Massiv: tartiblangan qutilar",
    items: [
      { icon: "0️⃣", label: "[0] \"olma\"", text: "Indekslash 0 dan boshlanadi." },
      { icon: "1️⃣", label: "[1] \"nok\"", text: "arr[1] — ikkinchi element." },
      { icon: "2️⃣", label: "[2] \"uzum\"", text: "arr.length = 3." },
      { icon: "➕", label: "push(\"anor\")", text: "Oxiriga yangi element qo'shiladi." },
    ],
  },
  "/programming/html": {
    kind: "layers",
    title: "HTML sahifa tuzilishi",
    items: [
      { icon: "📄", label: "<!DOCTYPE html>", text: "Brauzerga: bu HTML5 hujjat." },
      { icon: "🌳", label: "<html>", text: "Butun sahifaning ildizi." },
      { icon: "🧠", label: "<head>", text: "Sarlavha, kodlash, stil — ko'rinmaydigan qism." },
      { icon: "🖼️", label: "<body>", text: "Ko'rinadigan qism: h1, p, img, a…" },
    ],
  },
  "/programming/css": {
    kind: "layers",
    title: "Box model: har element — quti",
    items: [
      { icon: "🔲", label: "margin", text: "Tashqi bo'shliq — boshqa elementlardan masofa." },
      { icon: "🟫", label: "border", text: "Chegara chizig'i." },
      { icon: "⬜", label: "padding", text: "Ichki bo'shliq — chegara va matn orasida." },
      { icon: "📝", label: "content", text: "Matn yoki rasm." },
    ],
  },
  "/programming/js-web": {
    kind: "flow",
    title: "Tugma bosilganda nima bo'ladi",
    items: [
      { icon: "👆", label: "Foydalanuvchi bosadi", text: "click hodisasi yuz beradi." },
      { icon: "👂", label: "addEventListener", text: "Oldindan ulab qo'yilgan funksiya \"eshitib\" turadi." },
      { icon: "⚙️", label: "Funksiya ishlaydi", text: "Masalan, hisoblagich 1 ga oshadi." },
      { icon: "🖥️", label: "Sahifa yangilanadi", text: "textContent orqali yangi qiymat ko'rsatiladi." },
    ],
  },
  "/programming/html-forms": {
    kind: "flow",
    title: "Forma qanday ishlaydi",
    items: [
      { icon: "🏷️", label: "<label>", text: "Maydon nomi — bosilganda maydon faollashadi." },
      { icon: "⌨️", label: "<input type>", text: "text, email, number… — brauzer turini tekshiradi." },
      { icon: "✔️", label: "required", text: "Bo'sh maydon bilan yuborib bo'lmaydi." },
      { icon: "📨", label: "Yuborish", text: "submit — ma'lumot serverga yoki JS ga boradi." },
    ],
  },
  "/programming/css-layout": {
    kind: "compare",
    title: "Flexbox asosiy xossalari",
    a: "Nima qiladi",
    b: "Masalan",
    items: [
      { icon: "↔️", label: "display: flex", a: "Elementlarni qatorga tizadi", b: "Menyu tugmalari" },
      { icon: "⇔", label: "justify-content", a: "Asosiy o'q bo'ylab joylash", b: "space-between" },
      { icon: "⇕", label: "align-items", a: "Ko'ndalang o'q bo'ylab", b: "center" },
      { icon: "↩️", label: "flex-wrap", a: "Sig'masa keyingi qatorga", b: "wrap" },
      { icon: "📏", label: "gap", a: "Elementlar orasidagi masofa", b: "16px" },
    ],
  },
  "/programming/responsive": {
    kind: "steps",
    title: "Moslashuvchan dizayn",
    items: [
      { icon: "📱", label: "Telefon (avval)", text: "Mobile-first: dizaynni kichik ekrandan boshlang." },
      { icon: "📐", label: "viewport meta", text: "width=device-width — telefon sahifani kichraytirmaydi." },
      { icon: "📏", label: "% va rem", text: "Qat'iy px o'rniga nisbiy o'lchamlar." },
      { icon: "🖥️", label: "@media", text: "Keng ekranda qo'shimcha ustunlar ochiladi." },
    ],
  },
  "/programming/dom-lists": {
    kind: "cycle",
    title: "To-Do ilova sikli",
    items: [
      { icon: "⌨️", label: "Matn kiritish", text: "input.value dan vazifa olinadi." },
      { icon: "🧱", label: "createElement(\"li\")", text: "Yangi ro'yxat elementi yaratiladi." },
      { icon: "➕", label: "appendChild", text: "Element ro'yxatga qo'shiladi." },
      { icon: "🧹", label: "Maydonni tozalash", text: "input.value = \"\" — keyingi vazifaga tayyor." },
    ],
  },
  "/programming/objects": {
    kind: "flow",
    title: "Massiv metodlari zanjiri",
    items: [
      { icon: "📦", label: "Talabalar massivi", text: "[{ism, ball}, …] — obyektlar ro'yxati." },
      { icon: "🔍", label: "filter", text: "Faqat ball ≥ 60 bo'lganlar qoladi." },
      { icon: "🔁", label: "map", text: "Har biridan faqat ism olinadi." },
      { icon: "➕", label: "reduce", text: "Hammasini bitta qiymatga yig'adi (masalan, yig'indi)." },
    ],
  },
  "/programming/project": {
    kind: "steps",
    title: "Portfolio sayt rejasi",
    items: [
      { icon: "🗂️", label: "Bo'limlar", text: "Men haqimda, loyihalar, aloqa." },
      { icon: "🧱", label: "HTML skelet", text: "Avval mazmun va tuzilma." },
      { icon: "🎨", label: "CSS dizayn", text: "Ranglar, shrift, flexbox, moslashuvchanlik." },
      { icon: "⚡", label: "JS interaktiv", text: "Tugma, menyu, kichik effektlar." },
      { icon: "🚀", label: "Joylash", text: "GitHub Pages orqali internetga chiqarish." },
    ],
  },
  "/programming/publish": {
    kind: "flow",
    title: "Kompyuterdan internetgacha",
    items: [
      { icon: "💻", label: "index.html", text: "Sahifa fayllari kompyuteringizda." },
      { icon: "🐙", label: "GitHub repozitoriy", text: "Fayllarni yangi repozitoriyga yuklaysiz." },
      { icon: "⚙️", label: "Pages yoqish", text: "Settings → Pages → main branch." },
      { icon: "🌐", label: "username.github.io", text: "Sayt hammaga ochiq manzilda ishlaydi." },
    ],
  },

  /* ───────────── Kompyuter tarmoqlari (qo'shimcha) ───────────── */
  "/networks/cables": {
    kind: "compare",
    title: "Tarmoq kabellari",
    a: "Tezlik",
    b: "Masofa",
    items: [
      { icon: "🟦", label: "Cat5e", a: "1 Gbit/s gacha", b: "100 m" },
      { icon: "🟩", label: "Cat6", a: "10 Gbit/s (qisqa masofada)", b: "≈55 m (10G), 100 m (1G)" },
      { icon: "🟨", label: "Cat6a", a: "10 Gbit/s", b: "100 m" },
      { icon: "💡", label: "Optik tola", a: "10–100+ Gbit/s", b: "Kilometrlab" },
    ],
  },
  "/networks/router-setup": {
    kind: "steps",
    title: "Routerni xavfsiz sozlash",
    items: [
      { icon: "🔌", label: "Ulang", text: "Provayder kabeli WAN portga, kompyuter LAN portga." },
      { icon: "🌐", label: "192.168.0.1 / 1.1", text: "Brauzerda sozlash sahifasini oching." },
      { icon: "🔑", label: "Admin parolini almashtiring", text: "Zavod paroli (admin/admin) xavfli." },
      { icon: "📶", label: "Wi-Fi: WPA2/WPA3", text: "Kuchli parol, WPS ni o'chiring." },
      { icon: "♻️", label: "Proshivkani yangilang", text: "Xavfsizlik tuzatishlari uchun." },
    ],
  },
  "/networks/subnet": {
    kind: "compare",
    title: "Tarmoq maskasi va qurilmalar soni",
    a: "Maska",
    b: "Qurilma uchun manzil",
    items: [
      { icon: "🏠", label: "/24", a: "255.255.255.0", b: "254 ta" },
      { icon: "🏢", label: "/25", a: "255.255.255.128", b: "126 ta" },
      { icon: "🏬", label: "/23", a: "255.255.254.0", b: "510 ta" },
      { icon: "🔗", label: "/30", a: "255.255.255.252", b: "2 ta (ikki router orasida)" },
    ],
  },
  "/networks/ports": {
    kind: "compare",
    title: "Ko'p uchraydigan portlar",
    a: "Port",
    b: "Vazifasi",
    items: [
      { icon: "🌐", label: "HTTP", a: "80", b: "Shifrlanmagan veb" },
      { icon: "🔒", label: "HTTPS", a: "443", b: "Shifrlangan veb" },
      { icon: "📖", label: "DNS", a: "53", b: "Domen → IP manzili" },
      { icon: "🖥️", label: "SSH", a: "22", b: "Serverga xavfsiz ulanish" },
      { icon: "✉️", label: "SMTP", a: "25 / 587", b: "Xat yuborish" },
      { icon: "🪟", label: "RDP", a: "3389", b: "Windows masofaviy ish stoli" },
    ],
  },
  "/networks/troubleshoot": {
    kind: "steps",
    title: "Internet yo'q: pastdan yuqoriga tekshirish",
    items: [
      { icon: "🔌", label: "Kabel / Wi-Fi", text: "Fizik ulanish va chiroqlarni tekshiring." },
      { icon: "🪪", label: "ipconfig", text: "IP manzili olinganmi? 169.254.x.x — DHCP ishlamayapti." },
      { icon: "📡", label: "ping shlyuz", text: "ping 192.168.1.1 — routergacha yo'l bormi." },
      { icon: "🌍", label: "ping 8.8.8.8", text: "Internetgacha yo'l bormi." },
      { icon: "📖", label: "nslookup", text: "IP ishlasa-yu sayt ochilmasa — muammo DNS da." },
    ],
  },
  "/networks/sharing": {
    kind: "flow",
    title: "Jild va printerni ulashish",
    items: [
      { icon: "🏠", label: "Shaxsiy tarmoq profili", text: "Ulashish faqat \"Private\" tarmoqda yoqiladi." },
      { icon: "📁", label: "Jildni ulashish", text: "Xususiyatlar → Ulashish → kimga va qanday huquq." },
      { icon: "🔐", label: "Ruxsatlar", text: "O'qish yoki o'zgartirish — kerakligicha bering." },
      { icon: "🖨️", label: "Boshqa kompyuterdan", text: "\\\\KOMPYUTER-NOMI\\jild yoki printerni qo'shish." },
    ],
  },

  /* ───────────── Python asoslari ───────────── */
  "/yonalish/python-asoslari/python-nima": {
    kind: "flow",
    title: "Python kodi qanday bajariladi",
    items: [
      { icon: "✍️", label: "Kod yozasiz", text: "print(\"Salom!\") — oddiy matn fayl (.py)." },
      { icon: "🐍", label: "Interpretator", text: "Python kodni qatorma-qator o'qiydi." },
      { icon: "⚙️", label: "Bajaradi", text: "Har buyruqni kompyuter tushunadigan amallarga aylantiradi." },
      { icon: "🖥️", label: "Natija", text: "Ekranda: Salom!" },
    ],
  },
  "/yonalish/python-asoslari/ozgaruvchilar": {
    kind: "compare",
    title: "Python ma'lumot turlari",
    a: "Misol",
    b: "type()",
    items: [
      { icon: "🔢", label: "Butun son", a: "yosh = 17", b: "int" },
      { icon: "➗", label: "Kasr son", a: "narx = 12.5", b: "float" },
      { icon: "🔤", label: "Matn", a: "ism = \"Ali\"", b: "str" },
      { icon: "☑️", label: "Mantiqiy", a: "talaba = True", b: "bool" },
    ],
  },
  "/yonalish/python-asoslari/hisob-kitob": {
    kind: "compare",
    title: "Arifmetik amallar (17 va 5 bilan)",
    a: "Yozilishi",
    b: "Natija",
    items: [
      { icon: "➕", label: "Qo'shish", a: "17 + 5", b: "22" },
      { icon: "✖️", label: "Ko'paytirish", a: "17 * 5", b: "85" },
      { icon: "➗", label: "Bo'lish", a: "17 / 5", b: "3.4" },
      { icon: "🔻", label: "Butun bo'lish", a: "17 // 5", b: "3" },
      { icon: "🧮", label: "Qoldiq", a: "17 % 5", b: "2" },
      { icon: "⚡", label: "Daraja", a: "2 ** 5", b: "32" },
    ],
  },
  "/yonalish/python-asoslari/shartlar": {
    kind: "steps",
    title: "if → elif → else: birinchi to'g'ri shart",
    items: [
      { icon: "📥", label: "ball = 78", text: "Shartlar yuqoridan pastga tekshiriladi." },
      { icon: "❓", label: "if ball >= 86", text: "False — keyingisiga o'tiladi." },
      { icon: "❓", label: "elif ball >= 71", text: "True — shu blok bajariladi: \"4 baho\"." },
      { icon: "⏭️", label: "else", text: "Oldingi shart bajarilgani uchun tekshirilmaydi ham." },
    ],
  },
  "/yonalish/python-asoslari/sikllar": {
    kind: "compare",
    title: "for va while",
    a: "for",
    b: "while",
    items: [
      { icon: "🎯", label: "Qachon", a: "Necha marta — oldindan ma'lum", b: "Shart bajarilguncha" },
      { icon: "✍️", label: "Misol", a: "for i in range(5):", b: "while pul < 100:" },
      { icon: "⚠️", label: "Xavf", a: "Kam", b: "Cheksiz sikl (shart o'zgarmasa)" },
      { icon: "🛑", label: "To'xtatish", a: "break", b: "break yoki shart False" },
    ],
  },
  "/yonalish/python-asoslari/royxatlar": {
    kind: "steps",
    title: "Ro'yxat bilan asosiy amallar",
    items: [
      { icon: "📦", label: "mevalar = [\"olma\", \"nok\"]", text: "Ro'yxat kvadrat qavslarda." },
      { icon: "0️⃣", label: "mevalar[0]", text: "\"olma\" — indeks 0 dan boshlanadi." },
      { icon: "➕", label: ".append(\"uzum\")", text: "Oxiriga qo'shadi." },
      { icon: "🔃", label: ".sort()", text: "Alifbo yoki o'sish tartibida saralaydi." },
      { icon: "📏", label: "len(mevalar)", text: "Elementlar soni: 3." },
    ],
  },
  "/yonalish/python-asoslari/lugatlar": {
    kind: "flow",
    title: "Lug'at: kalit → qiymat",
    items: [
      { icon: "📒", label: "talaba = {\"ism\": \"Ali\"}", text: "Har qiymatning nomi (kaliti) bor." },
      { icon: "🔑", label: "talaba[\"ism\"]", text: "Kalit bo'yicha olish: \"Ali\"." },
      { icon: "✏️", label: "talaba[\"yosh\"] = 18", text: "Yangi kalit qo'shish yoki o'zgartirish." },
      { icon: "🔁", label: ".items()", text: "Barcha kalit–qiymat juftlarini aylanib chiqish." },
    ],
  },
  "/yonalish/python-asoslari/funksiyalar": {
    kind: "flow",
    title: "def → chaqirish → return",
    items: [
      { icon: "🛠️", label: "def salom(ism):", text: "Funksiya bir marta e'lon qilinadi." },
      { icon: "📞", label: "salom(\"Ali\")", text: "Chaqirilganda argument parametrga tushadi." },
      { icon: "⚙️", label: "Tana bajariladi", text: "Ichidagi buyruqlar ishlaydi." },
      { icon: "📤", label: "return", text: "Natija chaqirilgan joyga qaytadi." },
    ],
  },
  "/yonalish/python-asoslari/satrlar": {
    kind: "compare",
    title: "Satr metodlari (s = \"  Salom Dunyo  \")",
    a: "Kod",
    b: "Natija",
    items: [
      { icon: "✂️", label: "Bo'shliqni olib tashlash", a: "s.strip()", b: "\"Salom Dunyo\"" },
      { icon: "🔠", label: "Katta harf", a: "s.upper()", b: "\"  SALOM DUNYO  \"" },
      { icon: "🔁", label: "Almashtirish", a: "s.replace(\"Dunyo\", \"Do'st\")", b: "\"  Salom Do'st  \"" },
      { icon: "🧩", label: "Bo'lish", a: "s.split()", b: "[\"Salom\", \"Dunyo\"]" },
      { icon: "🧷", label: "f-satr", a: "f\"Yosh: {17}\"", b: "\"Yosh: 17\"" },
    ],
  },
  "/yonalish/python-asoslari/xatolar": {
    kind: "flow",
    title: "try / except: xato dasturni to'xtatmaydi",
    items: [
      { icon: "🧪", label: "try", text: "Xavfli kod: int(input()) — foydalanuvchi harf yozishi mumkin." },
      { icon: "💥", label: "ValueError", text: "Xato yuz berdi — try dagi qolgan qatorlar o'tkazib yuboriladi." },
      { icon: "🛟", label: "except ValueError", text: "Xato ushlanadi: \"Iltimos, son kiriting\"." },
      { icon: "▶️", label: "Dastur davom etadi", text: "Dastur yiqilmaydi." },
    ],
  },
  "/yonalish/python-asoslari/loyiha": {
    kind: "steps",
    title: "Mini-loyiha bosqichlari",
    items: [
      { icon: "🎯", label: "Vazifa", text: "Nima qiladi: masalan, xarajatlar hisobchisi." },
      { icon: "🧩", label: "Qismlarga bo'lish", text: "Kiritish, saqlash (ro'yxat/lug'at), hisoblash, chiqarish." },
      { icon: "🛠️", label: "Funksiyalar", text: "Har qism — alohida funksiya." },
      { icon: "🧪", label: "Sinash", text: "Noto'g'ri kiritishlarni try/except bilan ushlang." },
      { icon: "🚀", label: "Keyingi qadam", text: "Fayllar, kutubxonalar, veb yoki ma'lumotlar tahlili." },
    ],
  },

  /* ───────────── Kiberxavfsizlik asoslari ───────────── */
  "/yonalish/kiberxavfsizlik-asoslari/kiberxavfsizlik-nima": {
    kind: "cycle",
    title: "Axborot xavfsizligining 3 ustuni (CIA)",
    items: [
      { icon: "🔒", label: "Maxfiylik", text: "Ma'lumotni faqat ruxsati borlar ko'radi (parol, shifrlash)." },
      { icon: "🧾", label: "Yaxlitlik", text: "Ma'lumot bilmasdan o'zgartirilmaydi (imzo, zaxira)." },
      { icon: "🟢", label: "Mavjudlik", text: "Kerak paytda ishlaydi (zaxira, yangilanish, himoya)." },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/parollar": {
    kind: "layers",
    title: "Hisobni himoyalash qatlamlari",
    items: [
      { icon: "🔑", label: "Uzun parol (12+ belgi)", text: "Iborali parol: 4–5 tasodifiy so'z." },
      { icon: "🧬", label: "Har saytga boshqa parol", text: "Bitta sayt sizsa, qolganlari xavfsiz qoladi." },
      { icon: "🗄️", label: "Parol menejeri", text: "Hammasini eslab qolish shart emas." },
      { icon: "📲", label: "2FA", text: "Parol o'g'irlansa ham, ikkinchi kodsiz kira olmaydi." },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/fishing": {
    kind: "steps",
    title: "Fishing xatni tanish",
    items: [
      { icon: "⏰", label: "Shoshiltirish", text: "\"24 soatda hisobingiz yopiladi!\"" },
      { icon: "📧", label: "Soxta yuboruvchi", text: "Manzilda bitta harf farq: paypa1.com." },
      { icon: "🔗", label: "Shubhali havola", text: "Bosishdan oldin sichqonchani ustiga olib boring — haqiqiy manzilni ko'ring." },
      { icon: "🎁", label: "Juda yaxshi taklif", text: "Yutuq, bepul sovg'a, katta chegirma." },
      { icon: "🛑", label: "Nima qilish kerak", text: "Bosmang. Rasmiy sayt yoki raqam orqali o'zingiz tekshiring." },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/karta-xavfsizligi": {
    kind: "compare",
    title: "Karta ma'lumotlari: kimga nima",
    a: "Bersa bo'ladi",
    b: "Hech kimga bermang",
    items: [
      { icon: "💳", label: "Karta raqami", a: "Pul qabul qilish uchun", b: "—" },
      { icon: "📅", label: "Amal qilish muddati", a: "Faqat ishonchli saytda to'lovda", b: "Telefonda so'ralsa" },
      { icon: "🔢", label: "CVV / CVC", a: "—", b: "Bank xodimi ham so'ramaydi" },
      { icon: "💬", label: "SMS kod", a: "—", b: "Hech qachon, hech kimga" },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/telefon": {
    kind: "layers",
    title: "Telefon himoyasi",
    items: [
      { icon: "🔐", label: "Ekran qulfi", text: "PIN yoki biometrika." },
      { icon: "♻️", label: "Yangilanishlar", text: "Tizim va ilovalarni yangilab turing." },
      { icon: "🏪", label: "Rasmiy do'kon", text: "Ilovalarni faqat Play Market / App Store dan." },
      { icon: "🎚️", label: "Ruxsatlar", text: "Fonar ilovasiga kontaktlar kerak emas." },
      { icon: "📍", label: "Topish xizmati", text: "Yo'qolsa — topish va masofadan o'chirish." },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/zararli-dasturlar": {
    kind: "compare",
    title: "Zararli dastur turlari",
    a: "Nima qiladi",
    b: "Qanday keladi",
    items: [
      { icon: "🦠", label: "Virus", a: "Fayllarga yopishib tarqaladi", b: "Yuqtirilgan fayl" },
      { icon: "🐴", label: "Troyan", a: "Foydali dastur niqobida", b: "\"Bepul\" o'yin yoki crack" },
      { icon: "💰", label: "Ransomware", a: "Fayllarni shifrlab, pul talab qiladi", b: "Xatdagi ilova" },
      { icon: "👁️", label: "Spyware", a: "Josuslik: parol, xabarlar", b: "Shubhali ilova" },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/wifi-tarmoq": {
    kind: "compare",
    title: "Uy Wi-Fi va ochiq Wi-Fi",
    a: "🏠 Uy (WPA2/WPA3)",
    b: "☕ Ochiq (kafe, vokzal)",
    items: [
      { icon: "🔐", label: "Shifrlash", a: "Bor", b: "Ko'pincha yo'q" },
      { icon: "🏦", label: "Bank ilovasi", a: "Mumkin", b: "Mobil internetdan foydalaning" },
      { icon: "🎭", label: "Soxta nuqta xavfi", a: "Past", b: "Yuqori (bir xil nomli tarmoq)" },
      { icon: "🛡️", label: "Himoya", a: "Kuchli parol, WPS o'chiq", b: "HTTPS, VPN, avtoulanishni o'chirish" },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/maxfiylik": {
    kind: "steps",
    title: "Raqamli izingizni kamaytirish",
    items: [
      { icon: "🔎", label: "O'zingizni qidiring", text: "Ismingizni izlash tizimida tekshiring." },
      { icon: "👥", label: "Profil sozlamalari", text: "Postlarni faqat do'stlar ko'rsin." },
      { icon: "📸", label: "Ehtiyot bo'lib joylang", text: "Hujjat, chipta, uy manzili tushgan rasm — yo'q." },
      { icon: "🧹", label: "Eski hisoblarni o'chiring", text: "Ishlatilmaydigan akkauntlar — ortiqcha xavf." },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/hodisa": {
    kind: "steps",
    title: "Hisob buzilsa — tezkor reja",
    items: [
      { icon: "🔑", label: "Parolni almashtiring", text: "Shu parol ishlatilgan barcha joyda ham." },
      { icon: "📲", label: "2FA yoqing", text: "Va barcha seanslardan chiqing." },
      { icon: "🏦", label: "Bankka xabar bering", text: "Karta ma'lumoti chiqqan bo'lsa — kartani bloklang." },
      { icon: "📢", label: "Yaqinlarni ogohlantiring", text: "Sizning nomingizdan xabar kelishi mumkin." },
      { icon: "💾", label: "3-2-1 zaxira", text: "3 nusxa, 2 xil muhit, 1 tasi boshqa joyda — oldindan." },
    ],
  },
  "/yonalish/kiberxavfsizlik-asoslari/kasb": {
    kind: "flow",
    title: "Kiberxavfsizlikka yo'l",
    items: [
      { icon: "💻", label: "Kompyuter savodxonligi", text: "OS, fayllar, buyruq qatori." },
      { icon: "🕸️", label: "Tarmoqlar", text: "IP, portlar, protokollar." },
      { icon: "🐍", label: "Skript tili", text: "Python yoki Bash — avtomatlashtirish uchun." },
      { icon: "🛡️", label: "Xavfsizlik asoslari", text: "Hujum turlari, himoya vositalari." },
      { icon: "🏅", label: "Amaliyot va sertifikat", text: "CTF musobaqalari, laboratoriyalar, kirish darajasidagi sertifikatlar." },
    ],
  },

  /* ───────────── Excel (chuqurlashtirilgan) ───────────── */
  "/yonalish/excel-chuqurlashtirilgan/togri-jadval": {
    kind: "steps",
    title: "To'g'ri jadval qoidalari",
    items: [
      { icon: "🏷️", label: "1 qator — sarlavhalar", text: "Birlashtirilgan (merge) kataklarsiz." },
      { icon: "📋", label: "1 qator = 1 yozuv", text: "Har bitim, talaba yoki mahsulot — alohida qator." },
      { icon: "🔣", label: "1 ustun = 1 tur", text: "Sana ustunida faqat sana, summada faqat son." },
      { icon: "🚫", label: "Bo'sh qator yo'q", text: "Filtr va pivot butun jadvalni ko'rishi uchun." },
      { icon: "📊", label: "Ctrl + T", text: "Jadvalni \"Smart Table\" ga aylantiring — formulalar o'zi kengayadi." },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/formulalar-manzillar": {
    kind: "compare",
    title: "Manzil turlari (formulani pastga/o'ngga tortganda)",
    a: "Pastga tortsa",
    b: "O'ngga tortsa",
    items: [
      { icon: "↘️", label: "A1 (nisbiy)", a: "A2, A3… o'zgaradi", b: "B1, C1… o'zgaradi" },
      { icon: "📌", label: "$A$1 (absolyut)", a: "O'zgarmaydi", b: "O'zgarmaydi" },
      { icon: "↕️", label: "A$1 (qator qotgan)", a: "O'zgarmaydi", b: "B$1, C$1…" },
      { icon: "↔️", label: "$A1 (ustun qotgan)", a: "$A2, $A3…", b: "O'zgarmaydi" },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/mantiqiy": {
    kind: "flow",
    title: "IF qanday qaror qiladi",
    items: [
      { icon: "📥", label: "Shart", text: "=IF(B2>=60; …) — B2 60 dan katta yoki tengmi?" },
      { icon: "✅", label: "TRUE bo'lsa", text: "\"O'tdi\" qaytaradi." },
      { icon: "❌", label: "FALSE bo'lsa", text: "\"Yiqildi\" qaytaradi." },
      { icon: "🧷", label: "AND / OR", text: "Bir nechta shart: AND — hammasi, OR — kamida bittasi." },
      { icon: "🪜", label: "IFS", text: "Ko'p pog'onali: 86+ → 5, 71+ → 4, 56+ → 3." },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/shartli-hisob": {
    kind: "compare",
    title: "Shartli hisob funksiyalari",
    a: "Nima qiladi",
    b: "Misol",
    items: [
      { icon: "➕", label: "SUMIFS", a: "Shartlarga mos qatorlar yig'indisi", b: "Toshkent filiali, mart savdosi" },
      { icon: "🔢", label: "COUNTIFS", a: "Shartlarga mos qatorlar soni", b: "60 dan yuqori ball olganlar" },
      { icon: "➗", label: "AVERAGEIFS", a: "Shartlarga mos qatorlar o'rtachasi", b: "1-guruh o'rtacha bali" },
      { icon: "⚠️", label: "Tartib", a: "SUMIFS da avval yig'iladigan ustun", b: "=SUMIFS(C:C; A:A; \"Toshkent\")" },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/qidiruv": {
    kind: "compare",
    title: "Qidiruv funksiyalari",
    a: "Afzallik",
    b: "Kamchilik",
    items: [
      { icon: "🔍", label: "VLOOKUP", a: "Hamma versiyada bor", b: "Faqat o'ngga qidiradi, ustun raqami qattiq" },
      { icon: "🚀", label: "XLOOKUP", a: "Istalgan yo'nalish, topilmasa — o'z matningiz", b: "Excel 2021 / 365 dan" },
      { icon: "🧩", label: "INDEX + MATCH", a: "Moslashuvchan, eski versiyalarda ham", b: "Yozilishi murakkabroq" },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/matn-sana": {
    kind: "compare",
    title: "Matn va sana funksiyalari",
    a: "Misol",
    b: "Natija",
    items: [
      { icon: "✂️", label: "LEFT / RIGHT", a: "=LEFT(\"AB-123\"; 2)", b: "AB" },
      { icon: "🧷", label: "TEXTJOIN", a: "=TEXTJOIN(\" \"; TRUE; A2; B2)", b: "Ali Valiyev" },
      { icon: "🧹", label: "TRIM", a: "=TRIM(\"  Ali  \")", b: "Ali" },
      { icon: "📅", label: "TODAY", a: "=TODAY()", b: "Bugungi sana" },
      { icon: "⏳", label: "DATEDIF", a: "=DATEDIF(A2; TODAY(); \"Y\")", b: "To'liq yillar (yosh)" },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/saralash-format": {
    kind: "steps",
    title: "Ma'lumotni tartibga keltirish",
    items: [
      { icon: "🔃", label: "Saralash", text: "Bir nechta daraja: avval filial, keyin summa." },
      { icon: "🔽", label: "Filtr", text: "Ctrl + Shift + L — kerakli qatorlarni qoldirish." },
      { icon: "🎨", label: "Shartli formatlash", text: "60 dan pastni qizil, rejadan yuqorini yashil." },
      { icon: "✅", label: "Ma'lumotlarni tekshirish", text: "Ro'yxatdan tanlash, faqat son yoki sana kiritish." },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/pivot": {
    kind: "flow",
    title: "Pivot Table: 1000 qatordan 1 ta xulosaga",
    items: [
      { icon: "📋", label: "Toza jadval", text: "Sarlavhali, bo'sh qatorsiz manba." },
      { icon: "➕", label: "Insert → PivotTable", text: "Yangi varaqda yig'ma jadval." },
      { icon: "↕️", label: "Rows / Columns", text: "Masalan: qatorlarda filial, ustunlarda oy." },
      { icon: "Σ", label: "Values", text: "Summa yoki soni — avtomatik hisoblanadi." },
      { icon: "🔄", label: "Refresh", text: "Manba o'zgarsa — Yangilash tugmasi." },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/diagramma-dashboard": {
    kind: "compare",
    title: "Qaysi diagramma qachon",
    a: "Qachon ishlatiladi",
    b: "Misol",
    items: [
      { icon: "📊", label: "Ustunli", a: "Toifalarni solishtirish", b: "Filiallar savdosi" },
      { icon: "📈", label: "Chiziqli", a: "Vaqt bo'yicha o'zgarish", b: "12 oylik daromad" },
      { icon: "🥧", label: "Doiraviy", a: "Butunning ulushi (≤5 qism)", b: "Xarajat tarkibi" },
      { icon: "🔵", label: "Nuqtali", a: "Ikki ko'rsatkich bog'liqligi", b: "Reklama va savdo" },
    ],
  },
  "/yonalish/excel-chuqurlashtirilgan/loyiha-ai": {
    kind: "steps",
    title: "Yakuniy loyiha: xom ma'lumotdan dashboardgacha",
    items: [
      { icon: "🧹", label: "Tozalash", text: "TRIM, dublikatlarni o'chirish, turlarni to'g'rilash." },
      { icon: "🧮", label: "Hisoblash", text: "SUMIFS, XLOOKUP, IF bilan yordamchi ustunlar." },
      { icon: "📊", label: "Pivot", text: "Asosiy ko'rsatkichlar bo'yicha yig'ma jadvallar." },
      { icon: "📈", label: "Dashboard", text: "Diagrammalar + slicer filtrlari bitta varaqda." },
      { icon: "🤖", label: "AI yordami", text: "Formula tushuntirish va g'oya uchun — raqamlarni o'zingiz tekshiring." },
    ],
  },
};

/** Dars uchun infografika (bo'lmasa — undefined) */
export const infographicFor = (key: string): AnimSpec | undefined => INFOGRAPHICS[key];
