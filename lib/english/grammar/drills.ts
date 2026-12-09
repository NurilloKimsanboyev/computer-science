// Gapni o'zgartirish mashqlari: tizimning o'zi tekshiradi (AI kerak emas).
// a — qabul qilinadigan javoblar (qisqartma/to'liq shakl avtomatik tenglashtiriladi).
export type Drill = { task: string; src: string; a: string[] };
const d = (task: string, src: string, ...a: string[]): Drill => ({ task, src, a });
const NEG = "Inkor qiling", Q = "So'roq qiling", PAST = "O'tgan zamonga o'tkazing";

export const DRILLS: Record<string, Drill[]> = {
  "a1-01": [d(NEG, "She is a doctor.", "She isn't a doctor."), d(Q, "They are at home.", "Are they at home?"), d("«He» bilan qayta yozing", "I am tired.", "He is tired."), d(NEG, "I am hungry.", "I am not hungry."), d(Q, "Your brother is a student.", "Is your brother a student?")],
  "a1-02": [d("Egani olmosh bilan almashtiring", "Madina is my friend.", "She is my friend."), d("Egani olmosh bilan almashtiring", "Akmal and I are students.", "We are students."), d("Bo'sh joyga «they» ning egalik shaklini qo'yib yozing", "___ house is big.", "Their house is big."), d("Bo'sh joyga «he» ning egalik shaklini qo'yib yozing", "___ car is new.", "His car is new."), d("Egani olmosh bilan almashtiring", "The dog and the cat are hungry.", "They are hungry.")],
  "a1-03": [d("Ko'plikka o'tkazing", "This is a book.", "These are books."), d("Ko'plikka o'tkazing", "That is a box.", "Those are boxes."), d("Birlikka o'tkazing", "These are apples.", "This is an apple."), d("Ko'plikka o'tkazing", "This is a child.", "These are children."), d("a yoki an qo'yib, gapni to'liq yozing", "It is ___ umbrella.", "It is an umbrella.")],
  "a1-04": [d("«two parks» bilan qayta yozing", "There is a park near my house.", "There are two parks near my house."), d(NEG, "There is a bank here.", "There isn't a bank here."), d(Q + " (any bilan)", "There are some eggs.", "Are there any eggs?"), d(NEG + " (any bilan)", "There are some chairs in the room.", "There aren't any chairs in the room."), d(Q, "There is a hospital in the village.", "Is there a hospital in the village?")],
  "a1-05": [d("«She» bilan qayta yozing", "I work in a bank.", "She works in a bank."), d("«He» bilan qayta yozing", "I watch TV every evening.", "He watches TV every evening."), d("«My sister» bilan qayta yozing", "I study English.", "My sister studies English."), d("«Tom» bilan qayta yozing", "I have a car.", "Tom has a car."), d("«usually» so'zini to'g'ri joyga qo'ying", "She gets up at 7.", "She usually gets up at 7.")],
  "a1-06": [d(NEG, "I drink coffee.", "I don't drink coffee."), d(NEG, "He plays football.", "He doesn't play football."), d(Q, "You speak English.", "Do you speak English?"), d(Q, "She lives in Tashkent.", "Does she live in Tashkent?"), d("«Where» bilan so'roq qiling", "They live in Bukhara.", "Where do they live?")],
  "a1-07": [d("Present Continuous'ga o'tkazing", "She cooks dinner.", "She is cooking dinner."), d("Present Continuous'ga o'tkazing", "They play football.", "They are playing football."), d(NEG, "He is working today.", "He isn't working today."), d(Q, "You are listening.", "Are you listening?"), d("Present Continuous'ga o'tkazing", "We swim in the sea.", "We are swimming in the sea.")],
  "a1-08": [d(NEG, "He can drive.", "He can't drive."), d(Q, "You can help me.", "Can you help me?"), d("«can» bilan qayta yozing", "She speaks three languages.", "She can speak three languages."), d(NEG, "I can swim.", "I can't swim."), d(Q, "She can play the piano.", "Can she play the piano?")],
  "a1-09": [d("Predlog qo'yib, gapni to'liq yozing", "The lesson starts ___ 9 o'clock.", "The lesson starts at 9 o'clock."), d("Predlog qo'yib, gapni to'liq yozing", "My birthday is ___ May.", "My birthday is in May."), d("Predlog qo'yib, gapni to'liq yozing", "We have English ___ Monday.", "We have English on Monday."), d("Predlog qo'yib, gapni to'liq yozing", "The keys are ___ the table.", "The keys are on the table."), d("Predlog qo'yib, gapni to'liq yozing", "She lives ___ Samarkand.", "She lives in Samarkand.")],
  "a2-01": [d(PAST, "I am at home.", "I was at home."), d(PAST, "They are happy.", "They were happy."), d(NEG, "She was tired.", "She wasn't tired."), d(Q, "You were at school yesterday.", "Were you at school yesterday?"), d("«yesterday» bilan o'tgan zamonga o'tkazing", "It is cold today.", "It was cold yesterday.")],
  "a2-02": [d("«yesterday» bilan o'tgan zamonga o'tkazing", "I watch TV every day.", "I watched TV yesterday."), d(PAST, "She plays tennis.", "She played tennis."), d(NEG, "He called me.", "He didn't call me."), d(Q, "They visited Samarkand.", "Did they visit Samarkand?"), d(PAST, "We study English.", "We studied English.")],
  "a2-03": [d(PAST, "I go to Bukhara.", "I went to Bukhara."), d(PAST, "She buys a new phone.", "She bought a new phone."), d(NEG, "We saw the film.", "We didn't see the film."), d(Q, "He ate breakfast.", "Did he eat breakfast?"), d(PAST, "They have a party.", "They had a party.")],
  "a2-04": [d("much yoki many qo'yib, to'liq yozing", "There isn't ___ milk.", "There isn't much milk."), d("much yoki many qo'yib, to'liq yozing", "How ___ apples do you want?", "How many apples do you want?"), d("much yoki many qo'yib, to'liq yozing", "I don't have ___ money.", "I don't have much money."), d("«How many» bilan so'roq qiling", "He has three brothers.", "How many brothers does he have?"), d("much yoki many qo'yib, to'liq yozing", "How ___ water do you drink?", "How much water do you drink?")],
  "a2-05": [d("Qiyoslang («than me»)", "My brother is tall.", "My brother is taller than me."), d("Qiyoslang («than that bag»)", "This bag is expensive.", "This bag is more expensive than that bag.", "This bag is more expensive than that one."), d("Orttirma darajaga o'tkazing («in Uzbekistan»)", "Tashkent is a big city.", "Tashkent is the biggest city in Uzbekistan."), d("Qiyoslang («than mine»)", "Your phone is good.", "Your phone is better than mine."), d("Orttirma darajaga o'tkazing", "This is an interesting book.", "This is the most interesting book.")],
  "a2-06": [d("«going to» bilan qayta yozing", "I visit my aunt on Sunday.", "I am going to visit my aunt on Sunday."), d(NEG, "I will forget.", "I won't forget."), d(Q, "She is going to buy a car.", "Is she going to buy a car?"), d("«will» bilan qayta yozing", "I help you.", "I will help you."), d(Q, "They will come.", "Will they come?")],
  "a2-07": [d("Present Perfect'ga o'tkazing", "I visit Khiva.", "I have visited Khiva."), d("Present Perfect'ga o'tkazing", "She finishes her homework.", "She has finished her homework."), d(NEG, "I have seen that film.", "I haven't seen that film."), d(Q, "You have been to London.", "Have you been to London?"), d("«just» so'zini to'g'ri joyga qo'ying", "I have eaten.", "I have just eaten.")],
  "a2-08": [d("«should» bilan maslahat bering", "You go to the doctor.", "You should go to the doctor."), d("«has to» bilan qayta yozing", "She wakes up early.", "She has to wake up early."), d(NEG, "You should stay up late.", "You shouldn't stay up late."), d(Q, "You have to work on Saturday.", "Do you have to work on Saturday?"), d("«must» bilan qayta yozing", "You wear a seat belt.", "You must wear a seat belt.")],
};

/* ───────── tekshirish ───────── */
const CONTR: [RegExp, string][] = [
  [/\bcan't\b|\bcan not\b/g, "cannot"], [/\bwon't\b/g, "will not"], [/\bain't\b/g, "is not"],
  [/n't\b/g, " not"], [/'m\b/g, " am"], [/'re\b/g, " are"], [/'ll\b/g, " will"], [/'ve\b/g, " have"], [/'d\b/g, " would"],
];
const base = (s: string) => {
  let x = s.toLowerCase().replace(/[‘’ʼ`]/g, "'").replace(/[.!?,]+/g, " ").replace(/\s+/g, " ").trim();
  for (const [r, t] of CONTR) x = x.replace(r, t);
  return x.replace(/\s+/g, " ").trim();
};
/** 's ikki xil o'qiladi (is / has) — ikkala variant */
const forms = (s: string) => { const b = base(s); return b.includes("'s") ? [b.replace(/'s\b/g, " is"), b.replace(/'s\b/g, " has"), b] : [b]; };
export const toks = (s: string) => base(s).replace(/'s\b/g, " is").split(" ").filter(Boolean);
export function drillOk(dr: Drill, v: string) {
  const u = forms(v).map((x) => x.replace(/\s+/g, " "));
  return dr.a.some((a) => forms(a).some((x) => u.includes(x.replace(/\s+/g, " "))));
}

/** So'z darajasida farq: «ortiqcha» va «yetishmayotgan» so'zlar (LCS) */
export function diff(user: string, right: string) {
  const a = toks(user), b = toks(right);
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: { t: string; k: "same" | "extra" | "miss" }[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push({ t: a[i], k: "same" }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: a[i++], k: "extra" });
    else out.push({ t: b[j++], k: "miss" });
  }
  while (i < a.length) out.push({ t: a[i++], k: "extra" });
  while (j < b.length) out.push({ t: b[j++], k: "miss" });
  return out;
}
