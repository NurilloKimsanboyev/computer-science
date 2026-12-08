// Faqat lokal ishlab chiqish uchun namunaviy natija (/speaking/r/demo) — serverda (production) ishlatilmaydi.
import type { Exam } from "./types";

export const demoExam = (): Exam => ({
  id: "20261205-demo000000",
  kind: "multilevel",
  userId: "demo",
  userName: "Nurillo",
  candidate: "Aziza Karimova",
  mode: "p11",
  status: "submitted",
  createdAt: new Date().toISOString(),
  submittedAt: new Date().toISOString(),
  items: [
    { idx: 0, part: "p11", n: 1, label: "Part 1.1 · 1", question: "What do you usually do at the weekend?", prep: 5, speak: 30, durationSec: 30, transcript: "at the weekend I usually go to my grandparents house and we are spending time together, sometimes I play football with my friends", asrConfidence: 0.88, words: 25 },
    { idx: 1, part: "p11", n: 2, label: "Part 1.1 · 2", question: "Do you prefer shopping online or in shops? Why?", prep: 5, speak: 30, durationSec: 30, transcript: "I prefer shopping online because it is more cheaper and I can compare prices easily", asrConfidence: 0.91, words: 16 },
  ],
  ai: { status: "done", provider: "claude" },
  telegram: { status: "not_linked" },
  assessment: {
    provider: "claude", total: 5.6, max: 8, scaled75: 52.5, level: "B2", approx: true,
    answers: [
      { idx: 0, transcript: "at the weekend I usually go to my grandparents house and we are spending time together, sometimes I play football with my friends", scores: { task: 2.5, fluency: 2.5, lexis: 3, grammar: 2.5, pronunciation: 3 }, reasons: { task: "Savolga to'g'ridan-to'g'ri javob berildi va ikkita misol bor (\"go to my grandparents house\", \"play football\"), lekin sabab va tafsilot yo'q.", fluency: "25 so'z, 50 so'z/daqiqa — vaqtning yarmi ishlatilmagan; bog'lovchi faqat \"sometimes\".", lexis: "Kundalik so'zlar to'g'ri ishlatilgan, lekin xilma-xillik kam: \"spend time\", \"play football\".", grammar: "Oddiy gaplar; \"we are spending\" — odatiy ish uchun Present Continuous noto'g'ri.", pronunciation: "Nutqni tanib olish ishonchi 88% — talaffuz shu bo'yicha 3/5 (taxminiy; AI ovozni eshitmaydi)." }, metrics: { words: 25, seconds: 30, wpm: 50, coverage: 0.46, variety: 0.88, linkers: 1, complex: 0, confidence: 0.88 }, caps: ["Kutilgan hajmning 46% i aytilgan — topshiriq va ravonlik 2.5 dan oshmaydi."], points: 2.5, max: 4, level: "B1", comment: "Savolga aniq javob berdingiz va ikkita misol keltirdingiz. Javob biroz qisqa — vaqtning hammasidan foydalaning.", strengths: ["Savolga to'g'ridan-to'g'ri javob", "Shaxsiy misollar"], improvements: ["Sabab va tafsilot qo'shing", "Present Simple'ni to'g'ri ishlating"], errors: [{ wrong: "we are spending time together", correct: "we spend time together", why: "Odatiy ish — Present Simple" }, { wrong: "grandparents house", correct: "grandparents' house", why: "Egalik shakli" }], betterAnswer: "At the weekend I usually visit my grandparents in the countryside. We spend the whole day together — my grandmother cooks plov and my grandfather tells me stories about his youth. If the weather is nice, I also play football with my friends in the evening, which helps me relax before the new week.", vocabulary: ["spend quality time", "unwind", "in the countryside"] },
      { idx: 1, transcript: "I prefer shopping online because it is more cheaper and I can compare prices easily", scores: { task: 3.5, fluency: 3, lexis: 3, grammar: 3, pronunciation: 4 }, points: 3.1, max: 4, level: "B2", comment: "Fikringizni sabab bilan asosladingiz. Qiyosiy darajada xato bor.", strengths: ["Aniq fikr", "Sabab keltirildi"], improvements: ["Ikkinchi sabab yoki misol qo'shing"], errors: [{ wrong: "more cheaper", correct: "cheaper", why: "Qisqa sifatlarda faqat -er" }], betterAnswer: "I definitely prefer shopping online. First of all, it saves a lot of time because I can order things from home in a few minutes. Moreover, it is usually cheaper, and I can easily compare prices and read reviews before I buy something.", vocabulary: ["save time", "compare prices", "read reviews"] },
    ],
    summary: { text: "Umuman olganda B1–B2 darajasi: fikrlaringiz aniq, lekin javoblar qisqa va grammatik xatolar bor.", strengths: ["Savollarga aniq javob", "Talaffuz tushunarli"], weaknesses: ["Javoblar qisqa", "Zamonlar va qiyosiy daraja"], plan: ["Har kuni 3 ta Part 1.1 savolga 30 soniyalik javob yozib oling", "Present Simple va Continuous farqini takrorlang", "Har javobga sabab + misol qo'shishni odat qiling"] },
  },
});
