import { toNew } from "@/lib/i18n/translit";

export type Lang = "uz" | "en";

export const wordsEn = "the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us keyboard mouse screen file folder typing speed practice finger letter word learn computer internet window button simple quick smart super power focus skill".split(" ");

/** O'zbekcha so'zlar (manba — amaldagi lotin; eksport — YANGI alifboda: Ö, Ğ, Ş, Ç, ʼ) */
const wordsUzOld = "salom kitob maktab o'qish yozish kompyuter klaviatura sichqoncha dastur internet tarmoq fayl jild ekran tugma harf so'z gap matn tez aniq yaxshi katta kichik uy oila do'st ona ota bola shahar qishloq yo'l mashina suv non choy osh quyosh oy yulduz osmon yer daryo tog' bog' dala gul daraxt bahor yoz kuz qish kun tun soat daqiqa hafta yil o'quvchi o'qituvchi talaba dars imtihon baho savol javob bilim fan ish vazifa maqsad orzu g'alaba mehnat sabr halol to'g'ri ma'lumot ma'no ko'p bo'sh o'rta g'oya bo'lim o'zgarish to'liq qo'l ko'z o'yin o'rnatish ishga tushirish saqlash nusxa qidirish ochish yopish kiritish tezlik mashq barmoq tugmalar ekranga qarang xatosiz yozing".split(" ");

export const wordsUz = wordsUzOld.map(toNew);

export const wordsHome = "add ask all fall fad flask salad glass hash half hall shall dash gas had has lad lag flag sag dad sad jag ash gash slash flash glad lass alfalfa".split(" ");

export const sentencesEn = [
  "Practice makes perfect, so keep your fingers on the home row.",
  "A quick brown fox jumps over the lazy dog.",
  "Look at the screen, not at the keyboard.",
  "Accuracy comes first, speed will follow.",
  "Every expert was once a beginner.",
  "Typing without looking is a skill you will use every day.",
  "Learning to type fast saves hours of work each week.",
  "Stay relaxed, breathe, and let your fingers find the keys.",
  "Small daily practice beats long rare sessions.",
  "Good posture helps you type longer without pain.",
];

const sentencesUzOld = [
  "Mashq qilish mukammallik sari yo'l ochadi.",
  "Barmoqlaringizni bosh qatorda tuting va ekranga qarang.",
  "Avval aniqlik, keyin tezlik: shunda xatolar kamayadi.",
  "Har kuni 15 daqiqa mashq qilsangiz, tez natija ko'rasiz.",
  "Klaviaturaga qaramasdan yozish juda foydali ko'nikma.",
  "Kompyuter savodxonligi bugungi kunda hammaga zarur.",
  "O'zbekiston go'zal va qadimiy mamlakatdir.",
  "Bilim olish — eng yaxshi sarmoya.",
  "Sabr qilgan kishi maqsadiga yetadi.",
  "Ish boshlashdan oldin rejani tuzib oling.",
  "O'qituvchi darsni tushuntirdi, o'quvchilar vazifani bajardi.",
  "Ma'lumotlarni saqlashdan oldin faylga nom bering.",
  "Tez yozish uchun barmoqlar to'g'ri joylashishi kerak.",
  "Bugun yangi harflarni o'rganamiz va ularni takrorlaymiz.",
];

export const sentencesUz = sentencesUzOld.map(toNew);

export const codeSnippets = [
  "const sum = (a, b) => a + b;",
  "for (let i = 0; i < 10; i++) { console.log(i); }",
  "if (x > 5 && y < 3) { return true; }",
  "<div class=\"box\">Salom</div>",
  "SELECT name, age FROM users WHERE age >= 18;",
  "def hello(name): return f\"Hello, {name}!\"",
  "git commit -m \"first commit\"",
  "npm install && npm run dev",
  "background: #0b1020; color: #e7ecff;",
  "const items = [1, 2, 3].map((n) => n * 2);",
  "import React from \"react\";",
  "while (true) { if (done) break; }",
];

const proParagraphsRaw = {
  en: [
    "In 2024, over 5,000 people joined the course; 87% finished all lessons (a great result!). Remember: speed isn't everything - accuracy, rhythm & focus matter too.",
    "Q: How fast can you type? A: With daily practice, 60-80 WPM is realistic. Keep your wrists straight, shoulders relaxed, and eyes on the screen.",
  ],
  uz: [
    "2024-yilda 5 000 dan ortiq kishi kursga yozildi; ularning 87% barcha darslarni tugatdi (ajoyib natija!). Esda tuting: tezlik hammasi emas - aniqlik, ritm va diqqat ham muhim.",
    "Savol: Qanchalik tez yoza olasiz? Javob: Kundalik mashq bilan 60-80 so'z/daqiqa haqiqiy maqsad. Bilaklarni tekis, yelkalarni bo'sh, ko'zni ekranda tuting.",
  ],
};

export const proParagraphs = { en: proParagraphsRaw.en, uz: proParagraphsRaw.uz.map(toNew) };
