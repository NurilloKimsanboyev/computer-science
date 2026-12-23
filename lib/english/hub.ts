// 3D o'quv markazi (/english): zonalar va ularning mashqlari. Barcha matn va savollar UniBilim tomonidan yozilgan.
import type { Level } from "./types";

export type ZoneId = "teacher" | "library" | "speaking" | "listening" | "reading" | "writing" | "course" | "plan";
export type Zone = { id: ZoneId; en: string; uz: string; icon: string; about: string };
/** Yurish tartibi: markaz, keyin chapdan o'ngga */
export const ZONES: Zone[] = [
  { id: "teacher", en: "AI Teacher", uz: "AI ustoz", icon: "👩‍🏫", about: "Savol bering, suhbatlashing" },
  { id: "library", en: "Library", uz: "Kutubxona", icon: "📚", about: "Inglizcha kitoblar" },
  { id: "speaking", en: "Speaking", uz: "Gapirish", icon: "🎙️", about: "Takrorlang va gapiring" },
  { id: "listening", en: "Listening", uz: "Tinglash", icon: "🎧", about: "Eshiting va yozing" },
  { id: "writing", en: "Writing", uz: "Yozish", icon: "✍️", about: "Yozing, AI tuzatadi" },
  { id: "reading", en: "Reading", uz: "O'qish", icon: "📖", about: "Qisqa matn va savollar" },
  { id: "course", en: "Grammar & Words", uz: "Darslar", icon: "🔤", about: "Grammatika va lug'at" },
  { id: "plan", en: "Today's plan", uz: "Reja va testlar", icon: "💻", about: "Bugungi reja, natijalar" },
];

/* ───────── Reading: qisqa matnlar ───────── */
export type RQ = { q: string; o: string[]; a: number; why: string };
export type RText = { id: string; level: Level; title: string; icon: string; p: string[]; qs: RQ[] };
export const READINGS: RText[] = [
  {
    id: "r-family", level: "A1", title: "My family", icon: "👨‍👩‍👧‍👦",
    p: ["My name is Madina. I am twelve years old. I live in Samarkand with my family.", "My father is a driver and my mother is a nurse. I have two brothers. Aziz is seven and Jasur is sixteen. Our grandmother lives with us too.", "We have a small house and a big garden. There are apple trees in the garden. In the evening we drink tea together and talk about our day."],
    qs: [
      { q: "How old is Madina?", o: ["Twelve", "Seven", "Sixteen", "Twenty"], a: 0, why: "“I am twelve years old.”" },
      { q: "What is her mother's job?", o: ["A driver", "A nurse", "A teacher", "A cook"], a: 1, why: "“my mother is a nurse”" },
      { q: "Who lives with the family?", o: ["Her uncle", "Her teacher", "Her grandmother", "Her friend"], a: 2, why: "“Our grandmother lives with us too.”" },
      { q: "What do they do in the evening?", o: ["Watch football", "Go to the park", "Cook plov", "Drink tea and talk"], a: 3, why: "“In the evening we drink tea together and talk about our day.”" },
    ],
  },
  {
    id: "r-morning", level: "A1", title: "Jasur's morning", icon: "⏰",
    p: ["Jasur gets up at half past six every day. First he washes his face and brushes his teeth. Then he has breakfast. He usually eats bread, eggs and honey.", "His school is not far, so he walks there with his friend Bek. The first lesson starts at eight o'clock.", "On Sunday Jasur does not go to school. He sleeps until nine and then plays football."],
    qs: [
      { q: "What time does Jasur get up on school days?", o: ["At six o'clock", "At six thirty", "At eight o'clock", "At nine o'clock"], a: 1, why: "half past six = 6:30" },
      { q: "How does he go to school?", o: ["By bus", "By car", "On foot", "By bicycle"], a: 2, why: "“he walks there” — piyoda, on foot" },
      { q: "Who goes with him?", o: ["Bek", "His brother", "His father", "His teacher"], a: 0, why: "“with his friend Bek”" },
      { q: "What does he do on Sunday?", o: ["He goes to school", "He gets up at six", "He visits a museum", "He plays football"], a: 3, why: "“He sleeps until nine and then plays football.”" },
    ],
  },
  {
    id: "r-cafe", level: "A1", title: "At the café", icon: "☕",
    p: ["Waiter: Good afternoon! Can I help you?", "Nilufar: Yes, please. I would like a green tea and a piece of cake.", "Waiter: Chocolate cake or apple cake?", "Nilufar: Apple cake, please. How much is it?", "Waiter: The tea is five thousand soums and the cake is fifteen thousand.", "Nilufar: Here you are. Is there a table near the window?", "Waiter: Yes, there is one over there. Enjoy!"],
    qs: [
      { q: "What does Nilufar drink?", o: ["Coffee", "Water", "Green tea", "Juice"], a: 2, why: "“I would like a green tea”" },
      { q: "Which cake does she choose?", o: ["Apple cake", "Chocolate cake", "Honey cake", "No cake"], a: 0, why: "“Apple cake, please.”" },
      { q: "How much does she pay in total?", o: ["Five thousand", "Ten thousand", "Fifteen thousand", "Twenty thousand"], a: 3, why: "5 000 + 15 000 = 20 000" },
      { q: "Where does she want to sit?", o: ["Near the door", "Near the window", "Outside", "Near the kitchen"], a: 1, why: "“Is there a table near the window?”" },
    ],
  },
  {
    id: "r-bukhara", level: "A2", title: "A weekend in Bukhara", icon: "🕌",
    p: ["Last weekend Dilnoza and her cousin travelled to Bukhara by fast train. The journey from Tashkent took about four hours, but it was comfortable and they played cards all the way.", "On Saturday they visited the old city. They climbed to the top of the city wall and took a lot of photos. The weather was hotter than they expected, so they bought two hats at the market.", "In the evening they ate plov in a small restaurant beside a pool. An old man at the next table told them stories about the city. “That was better than any guidebook,” Dilnoza said later. They want to go back in spring."],
    qs: [
      { q: "How did they travel to Bukhara?", o: ["By plane", "By train", "By bus", "By car"], a: 1, why: "“by fast train”" },
      { q: "Why did they buy hats?", o: ["Because it was hot", "Because they were cheap", "Because it was raining", "Because they were presents"], a: 0, why: "“The weather was hotter than they expected, so they bought two hats”" },
      { q: "Who told them stories?", o: ["A guide", "Their grandfather", "A train driver", "An old man in the restaurant"], a: 3, why: "“An old man at the next table told them stories”" },
      { q: "What do they plan to do?", o: ["Move to Bukhara", "Buy a guidebook", "Return in spring", "Travel by plane next time"], a: 2, why: "“They want to go back in spring.”" },
    ],
  },
  {
    id: "r-phone", level: "A2", title: "The lost phone", icon: "📱",
    p: ["Sardor was waiting for the bus when he saw a phone on the bench. Nobody was sitting there. He looked around, but the street was empty.", "The phone was locked, so he could not call anyone. He decided to wait. After ten minutes it rang. “Hello,” said a worried voice, “I think you have my phone.”", "It was a doctor from the hospital across the road. She had been in a hurry that morning. When Sardor gave her the phone, she wanted to pay him, but he said no. “Then let me at least buy you an ice cream,” she laughed. He missed his bus, but he did not mind at all."],
    qs: [
      { q: "Where did Sardor find the phone?", o: ["On the bus", "In a hospital", "On a bench", "In a shop"], a: 2, why: "“he saw a phone on the bench”" },
      { q: "Why couldn't he call anyone?", o: ["The phone was locked", "The phone was broken", "He was too shy", "There was no signal"], a: 0, why: "“The phone was locked, so he could not call anyone.”" },
      { q: "Who did the phone belong to?", o: ["A teacher", "A doctor", "A bus driver", "A student"], a: 1, why: "“It was a doctor from the hospital”" },
      { q: "How did Sardor feel at the end?", o: ["Angry", "Worried", "Bored", "Happy"], a: 3, why: "“he did not mind at all” — u xafa bo'lmadi, xursand edi" },
    ],
  },
  {
    id: "r-sleep", level: "A2", title: "Why sleep matters", icon: "😴",
    p: ["Many students go to bed late before an exam. They think that more hours with a book mean a better result. In fact, sleep is part of learning.", "When you sleep, your brain goes over the things you did during the day and keeps the important ones. If you sleep only four or five hours, you remember less and make more mistakes.", "Here is some simple advice. Go to bed at the same time every day. Do not use your phone in the last half hour. And study new words in the evening, then repeat them in the morning."],
    qs: [
      { q: "What do many students believe?", o: ["Exams are easy", "Sleep is important", "Phones help them learn", "Studying longer gives better results"], a: 3, why: "“They think that more hours with a book mean a better result.”" },
      { q: "What happens when you sleep too little?", o: ["You learn faster", "You make more mistakes", "You eat less", "Your brain rests better"], a: 1, why: "“you remember less and make more mistakes”" },
      { q: "When should you stop using your phone?", o: ["Thirty minutes before bed", "Two hours before bed", "In the morning", "At lunch"], a: 0, why: "“in the last half hour” — yarim soat" },
      { q: "When is it good to repeat new words?", o: ["Before lunch", "At midnight", "The next morning", "Once a month"], a: 2, why: "“then repeat them in the morning”" },
    ],
  },
  {
    id: "r-job", level: "B1", title: "Her first job", icon: "💼",
    p: ["When Kamola finished university, she applied for eleven jobs and received ten rejections. The eleventh company, a small software studio, invited her to an interview. She was so nervous that she arrived an hour early and walked around the block six times.", "The interviewer did not ask about her marks. Instead, he put a broken coffee machine on the table and said, “How would you find out what is wrong with it?” Kamola asked questions for ten minutes: when it had stopped working, who had used it last, whether the light came on. She never repaired it, but she got the job.", "Two years later she interviews new people herself. The coffee machine is still in the office, and it still does not work. “I am not looking for people who know the answer,” she says. “I am looking for people who are not afraid to ask.”"],
    qs: [
      { q: "How many companies invited Kamola to an interview?", o: ["None", "One", "Ten", "Eleven"], a: 1, why: "11 ta arizadan 10 tasi rad etilgan, faqat o'n birinchisi taklif qilgan" },
      { q: "What did the coffee machine test?", o: ["How she solves problems", "Her knowledge of coffee", "Her patience with customers", "Her repair skills"], a: 0, why: "U tuzatmagan, lekin to'g'ri savollar bergani uchun ishga olingan" },
      { q: "What does Kamola do now?", o: ["She repairs machines", "She owns the company", "She looks for a new job", "She interviews candidates"], a: 3, why: "“Two years later she interviews new people herself.”" },
      { q: "What quality does she value most?", o: ["High marks", "Arriving early", "Asking questions", "Speaking quickly"], a: 2, why: "“people who are not afraid to ask”" },
    ],
  },
  {
    id: "r-water", level: "B1", title: "A city that saves water", icon: "💧",
    p: ["Ten years ago the town of Green Valley was running out of water. The river had become narrower every summer, and wells that had never been empty were suddenly dry.", "Instead of building an expensive pipeline, the council tried something cheaper. Every house got a simple meter showing how much water it used, compared with the neighbours. Nobody was punished. Yet within a year the town was using a quarter less water.", "Not everyone was pleased. Some people said the meters made them feel watched. The council listened, and now families can hide their results from others. Most of them, however, choose not to."],
    qs: [
      { q: "What was the problem in Green Valley?", o: ["Floods", "Dirty rivers", "A lack of water", "High taxes"], a: 2, why: "“running out of water” — suv tugab borayotgan edi" },
      { q: "What did the meters show?", o: ["How much families used compared with neighbours", "The price of water", "The quality of water", "The temperature of the river"], a: 0, why: "“how much water it used, compared with the neighbours”" },
      { q: "How much did water use fall?", o: ["By ten per cent", "By a half", "By a third", "By twenty-five per cent"], a: 3, why: "a quarter = chorak = 25%" },
      { q: "What did the council change after complaints?", o: ["It removed the meters", "It let families hide their results", "It built a pipeline", "It punished people"], a: 1, why: "“now families can hide their results from others”" },
    ],
  },
  {
    id: "r-robots", level: "B2", title: "Will robots teach us?", icon: "🤖",
    p: ["Few questions divide teachers as sharply as the role of artificial intelligence in the classroom. Supporters point out that a program never loses patience: it can explain the same rule a hundred times, at any hour, and adapt each exercise to the learner.", "Sceptics do not deny this. What worries them is subtler. Learning, they argue, is a social act; we work harder for people whose opinion matters to us. A student may ignore a notification, but it is far more difficult to ignore a teacher who has noticed that you were absent.", "Perhaps the choice is a false one. In several schools that have combined the two, software deals with practice and correction, which leaves teachers free to do what they do best: to encourage, to question and, occasionally, to surprise."],
    qs: [
      { q: "What advantage of AI do supporters mention?", o: ["It is cheaper than books", "It replaces exams", "It adapts to each learner", "It is entertaining"], a: 2, why: "“adapt each exercise to the learner”" },
      { q: "What is the sceptics' main concern?", o: ["The loss of human motivation", "The cost of software", "Technical mistakes", "Too much homework"], a: 0, why: "“we work harder for people whose opinion matters to us”" },
      { q: "“Perhaps the choice is a false one” means that…", o: ["AI is a lie", "teachers are wrong", "schools must choose quickly", "we do not have to choose only one"], a: 3, why: "Muallif ikkalasini birga ishlatish mumkin deb hisoblaydi" },
      { q: "In mixed schools, what do teachers have more time for?", o: ["Marking tests", "Encouraging and questioning", "Writing programs", "Repeating rules"], a: 1, why: "“to encourage, to question and, occasionally, to surprise”" },
    ],
  },
  {
    id: "r-silk", level: "B2", title: "More than silk", icon: "🐪",
    p: ["The Silk Road was never a single road, and silk was only one of the things that travelled along it. Merchants rarely crossed the entire distance; goods passed from hand to hand, growing more expensive with every stop.", "What moved most easily weighed nothing at all. Ideas about medicine, mathematics and faith reached cities such as Samarkand, where they were translated, questioned and improved. Paper-making, which had come from China, spread westwards from here and made books cheaper than ever before.", "It would be a mistake to remember the route only for its luxury. Its lasting gift was not what people bought, but what they learned from strangers while they were bargaining."],
    qs: [
      { q: "Why did goods become more expensive?", o: ["Because silk was rare", "Because they were sold on many times", "Because roads were dangerous", "Because of taxes in China"], a: 1, why: "“goods passed from hand to hand, growing more expensive with every stop”" },
      { q: "“What moved most easily weighed nothing” refers to…", o: ["silk", "paper", "gold", "ideas"], a: 3, why: "Keyingi gap g'oyalar haqida: “Ideas about medicine, mathematics and faith…”" },
      { q: "What effect did paper-making have?", o: ["Books became cheaper", "Silk lost its value", "Trade stopped", "Cities became smaller"], a: 0, why: "“made books cheaper than ever before”" },
      { q: "According to the writer, the route's greatest gift was…", o: ["luxury goods", "new roads", "knowledge from others", "military power"], a: 2, why: "“what they learned from strangers”" },
    ],
  },
];

/* ───────── Speaking: AI ustoz bilan suhbat mavzulari ───────── */
export type Topic = { id: string; icon: string; uz: string; level: Level; role: string; first: string };
export const TOPICS: Topic[] = [
  { id: "meet", icon: "👋", uz: "Tanishuv", level: "A1", role: "a friendly new classmate", first: "Hi! I'm Emma. What's your name, and where are you from?" },
  { id: "cafe", icon: "☕", uz: "Kafeda buyurtma", level: "A1", role: "a waiter in a café", first: "Good afternoon! Welcome to our café. What would you like to drink?" },
  { id: "shop", icon: "🛍️", uz: "Do'konda", level: "A2", role: "a shop assistant in a clothes shop", first: "Hello! Are you looking for anything special today?" },
  { id: "way", icon: "🗺️", uz: "Yo'l so'rash", level: "A2", role: "a tourist in the learner's city who asks for directions and advice", first: "Excuse me! I'm a tourist. What is the best place to visit in your city?" },
  { id: "doctor", icon: "🩺", uz: "Shifokor qabulida", level: "B1", role: "a doctor talking to a patient (language practice only, no real medical advice)", first: "Good morning. Please sit down. What seems to be the problem?" },
  { id: "job", icon: "💼", uz: "Ish suhbati", level: "B1", role: "an interviewer at a company", first: "Thanks for coming. Could you tell me a little about yourself?" },
  { id: "debate", icon: "⚖️", uz: "Bahs-munozara", level: "B2", role: "a polite debate partner who disagrees and asks for reasons", first: "I think homework should be banned in schools. Do you agree with me?" },
];
export const topicById = (id: unknown) => TOPICS.find((t) => t.id === id);

/* ───────── Writing: mavzular ───────── */
export type WTask = { id: string; level: Level; uz: string; en: string; min: number; tips: string[] };
export const WRITINGS: WTask[] = [
  { id: "w-me", level: "A1", uz: "O'zingiz haqingizda yozing", en: "Write about yourself: your name, age, city and family.", min: 25, tips: ["My name is…", "I live in…", "I have…", "I like…"] },
  { id: "w-day", level: "A1", uz: "Bir kuningiz", en: "Write about your usual day. What do you do in the morning, afternoon and evening?", min: 30, tips: ["I get up at…", "Then I…", "After lunch…", "In the evening…"] },
  { id: "w-weekend", level: "A2", uz: "O'tgan dam olish kuningiz", en: "Write about your last weekend. Where did you go and what did you do?", min: 45, tips: ["Last weekend…", "I went to…", "It was…", "because"] },
  { id: "w-friend", level: "A2", uz: "Do'stingizga xat", en: "Write a message to a friend and invite them to your city. Say what you can do together.", min: 45, tips: ["How are you?", "Why don't you…?", "We can…", "Let me know"] },
  { id: "w-phone", level: "B1", uz: "Telefon va o'qish", en: "Should students use mobile phones at school? Give your opinion and two reasons.", min: 80, tips: ["In my opinion…", "Firstly…", "For example…", "To sum up…"] },
  { id: "w-place", level: "B1", uz: "Eng yoqqan joyingiz", en: "Describe a place that is special to you. Explain why it is important.", min: 80, tips: ["It is located in…", "What I like most is…", "It reminds me of…"] },
  { id: "w-online", level: "B2", uz: "Onlayn ta'lim", en: "Online learning will replace traditional schools. To what extent do you agree?", min: 130, tips: ["While it is true that…", "On the other hand…", "This suggests that…", "Overall…"] },
];
export const writingById = (id: unknown) => WRITINGS.find((t) => t.id === id);
export const wordCount = (s: string) => s.trim().split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;

/** Zalga kirganda AI ustozning salomi (ovozi oldindan yozilgan) */
export const TEACHER_HELLO = "Hello! Welcome to our English centre. Ask me anything, or choose a zone to start.";
