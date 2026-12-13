// Grammatika · B2 (o'rtadan yuqori). Barcha tushuntirish, misol va mashqlar UniBilim tomonidan noldan yozilgan.
import type { GUnit } from "../types";
import { mc, tp } from "../q";

export const B2: GUnit[] = [
  {
    id: "b2-01", level: "B2", title: "Past Perfect va Past Perfect Continuous", en: "Past Perfect (Simple & Continuous)", minutes: 30,
    goal: "O'tmishdagi ikki voqeadan qaysi biri oldinroq bo'lganini aniq ko'rsatish: «Men kelganimda poyezd allaqachon jo'nab ketgan edi».",
    blocks: [
      { t: "table", title: "Shakllar", head: ["Zamon", "Formula", "Misol"], rows: [
        ["Past Perfect", "had + III shakl", "The train had left."],
        ["Past Perfect Continuous", "had been + -ing", "She had been waiting for an hour."],
      ] },
      { t: "rule", title: "Qachon kerak", md: "O'tmishdagi bir nuqtaga nisbatan **undan oldin** bo'lgan voqea uchun:\n- When we arrived, the film **had** already **started**. (film avval boshlangan)\n- Solishtiring: When we arrived, the film **started**. (biz kelgach boshlandi)\n- **Continuous** — o'sha nuqtagacha *qancha vaqt davom etganini* ta'kidlaydi: He was tired because he **had been driving** all night." },
      { t: "example", items: [
        { en: "I had never seen snow before I moved to Moscow.", uz: "Moskvaga ko'chishimdan oldin hech qachon qor ko'rmagan edim." },
        { en: "By the time the police came, the thief had escaped.", uz: "Politsiya kelguncha o'g'ri qochib ulgurgan edi." },
        { en: "Her eyes were red. She had been crying.", uz: "Ko'zlari qizarib ketgan edi. U yig'lagan edi." },
      ] },
      { t: "tip", md: "**before, after, already, by the time, never … before** — Past Perfect'ning eng ko'p hamrohlari. Agar ketma-ketlik **after/before** bilan aniq bo'lsa, Past Simple ham qabul qilinadi." },
      { t: "trap", md: "Past Perfect o'zi yolg'iz emas — unga nisbatan o'tmishdagi boshqa voqea kerak. «I had visited Khiva last year» — ma'nosiz → **I visited Khiva last year.**" },
    ],
    quiz: [
      mc("When I got to the station, the train ___.", ["already left", "had already left", "has already left", "was leaving already"], 1, "Mening kelishimdan oldin → had left."),
      mc("She was exhausted because she ___ all day.", ["had been working", "has worked", "worked", "is working"], 0, "Davomiylik o'tmishdagi nuqtagacha → had been working."),
      mc("By the time we arrived, they ___ dinner.", ["finished", "had finished", "have finished", "were finishing"], 1, "by the time → had + III."),
      tp("To'ldiring: I ___ never ___ a camel before that trip. (ride)", ["had ridden"], "had + ridden."),
      mc("Which sentence shows that the film started BEFORE we came?", ["When we came, the film started.", "When we came, the film had started.", "When we came, the film was starting.", "When we came, the film starts."], 1, "had started — oldinroq."),
      mc("How long ___ you been waiting when the bus finally came?", ["have", "had", "did", "were"], 1, "Past Perfect Continuous so'rog'i → had."),
    ],
  },
  {
    id: "b2-02", level: "B2", title: "Future Continuous va Future Perfect", en: "Future Continuous & Future Perfect", minutes: 25,
    goal: "Kelajakdagi ma'lum paytda nima davom etayotganini va nima tugagan bo'lishini aytish.",
    blocks: [
      { t: "table", title: "Shakllar", head: ["Zamon", "Formula", "Misol"], rows: [
        ["Future Continuous", "will be + -ing", "This time tomorrow I'll be flying to Dubai."],
        ["Future Perfect", "will have + III shakl", "By June I will have finished university."],
      ] },
      { t: "rule", title: "Farqi", md: "- **will be doing** — kelajakdagi nuqtada *jarayon davom etadi*: At 10 am I **will be sitting** an exam.\n- **will have done** — kelajakdagi nuqtagacha *tugagan bo'ladi*: By 12 I **will have finished** the exam.\n- **by** + vaqt (… gacha) — Future Perfect'ning eng ko'p hamrohi." },
      { t: "example", items: [
        { en: "Don't call at eight — we'll be having dinner.", uz: "Soat sakkizda qo'ng'iroq qilmang — kechki ovqat qilayotgan bo'lamiz." },
        { en: "By next year, they will have built the new bridge.", uz: "Kelasi yilgacha ular yangi ko'prikni qurib bo'lishadi." },
        { en: "Will you be using the car this evening?", uz: "Bugun kechqurun mashinadan foydalanasizmi? (muloyim so'rash)" },
      ] },
      { t: "trap", md: "«By 2030 I will finish» — ma'no noaniq. «… gacha tugatgan bo'laman» → **By 2030 I will have finished.**" },
    ],
    quiz: [
      mc("This time next week I ___ on the beach.", ["will lie", "will be lying", "will have lain", "am lie"], 1, "Kelajakdagi paytda jarayon → will be lying."),
      mc("By the end of the month, I ___ 20 books.", ["will read", "will be reading", "will have read", "read"], 2, "by + tugagan bo'ladi → will have read."),
      tp("To'ldiring: At 9 pm tomorrow we ___ ___ watching the match.", ["will be"], "will be + -ing."),
      mc("Don't worry — by the time you arrive, I ___ the room.", ["will clean", "will have cleaned", "will be cleaning", "clean"], 1, "Kelishingizdan oldin tugagan bo'ladi."),
      mc("___ you be working late tonight?", ["Will", "Are", "Do", "Have"], 0, "Future Continuous so'rog'i."),
      tp("Future Perfect: She ___ ___ ___ the report by Friday. (finish)", ["will have finished"], "will have + III shakl."),
    ],
  },
  {
    id: "b2-03", level: "B2", title: "3-tur va aralash shart gaplar", en: "Third & Mixed Conditionals", minutes: 30,
    goal: "O'tmishdagi bo'lmagan voqea va uning natijasi haqida gapirish, afsus bildirish.",
    blocks: [
      { t: "table", title: "Formulalar", head: ["Tur", "If qismi", "Asosiy qism", "Ma'no"], rows: [
        ["3", "if + had + III", "would have + III", "o'tmish → o'tmishdagi natija"],
        ["Aralash", "if + had + III", "would + fe'l", "o'tmish → hozirgi natija"],
        ["Aralash", "if + Past Simple", "would have + III", "hozirgi holat → o'tmishdagi natija"],
      ] },
      { t: "example", items: [
        { en: "If I had left earlier, I wouldn't have missed the bus.", uz: "Ertaroq chiqqanimda avtobusdan qolib ketmagan bo'lardim." },
        { en: "If she had studied medicine, she would be a doctor now.", uz: "U tibbiyotni o'qiganida hozir shifokor bo'lardi." },
        { en: "If I spoke French, I would have understood the guide.", uz: "Fransuzcha bilganimda gidni tushungan bo'lardim." },
      ] },
      { t: "rule", title: "Qisqartma va modal", md: "**I'd** = I had (if qismida) yoki I would (asosiy qismda). Natijada **could have / might have** ham bo'ladi: *If we had booked, we **could have** got better seats.*" },
      { t: "trap", md: "If qismida **would** yo'q: «If I would have known…» — xato → **If I had known…**" },
    ],
    quiz: [
      mc("If you had told me, I ___ you.", ["would help", "would have helped", "will help", "had helped"], 1, "3-tur: would have + III."),
      mc("If we ___ the map, we wouldn't have got lost.", ["took", "had taken", "would take", "have taken"], 1, "if + had + III."),
      mc("If I had saved money, I ___ a car now.", ["would have", "would have had", "had", "will have"], 0, "O'tmish sabab → hozirgi natija: would + fe'l."),
      tp("To'ldiring: If she ___ ___ (know) about the party, she would have come.", ["had known"], "had + known."),
      mc("Which is correct?", ["If I would have seen him, I would have said hello.", "If I had seen him, I would have said hello.", "If I saw him, I would have said hello yesterday.", "If I had seen him, I will say hello."], 1, "If qismida had + III."),
      mc("If he weren't so shy, he ___ to her at the party yesterday.", ["would talk", "would have talked", "talked", "had talked"], 1, "Hozirgi xususiyat → o'tmishdagi natija."),
    ],
  },
  {
    id: "b2-04", level: "B2", title: "Passive: barcha zamonlar va have something done", en: "Passive in All Tenses; Causative «have/get something done»", minutes: 30,
    goal: "Majhul nisbatni istalgan zamonda ishlatish va xizmatni boshqaga bajartirganingizni aytish: «Sochimni oldirdim».",
    blocks: [
      { t: "table", title: "be + III — zamonni «be» ko'rsatadi", head: ["Zamon", "Majhul"], rows: [
        ["Present Continuous", "The road is being repaired."],
        ["Present Perfect", "The results have been published."],
        ["Past Continuous", "The house was being painted."],
        ["Past Perfect", "The tickets had been sold out."],
        ["Modal", "It must be done today. / It can be fixed."],
        ["going to", "A new school is going to be built."],
      ] },
      { t: "rule", title: "have / get something done", md: "Ishni o'zingiz emas, boshqa odam (usta) qiladi: **have + narsa + III shakl**\n- I **had my car repaired**. — Mashinamni tuzattirdim.\n- She **is having her hair cut**. — U sochini oldiryapti.\n- **get** — og'zaki: We **got the windows cleaned**." },
      { t: "example", items: [
        { en: "The documents are being checked right now.", uz: "Hujjatlar ayni paytda tekshirilmoqda." },
        { en: "Has the problem been solved?", uz: "Muammo hal qilindimi?" },
        { en: "We're having a new kitchen installed.", uz: "Yangi oshxona o'rnattiryapmiz." },
      ] },
      { t: "trap", md: "«I cut my hair» — o'zingiz kesdingiz. Sartaroshda bo'lsa → **I had my hair cut.** «I had cut my hair» — bu Past Perfect, boshqa ma'no." },
    ],
    quiz: [
      mc("The bridge ___ at the moment.", ["is repaired", "is being repaired", "has repaired", "repairs"], 1, "Hozir davom etayotgan majhul → is being repaired."),
      mc("All the tickets ___ already ___.", ["have / sold", "have / been sold", "has / been sold", "are / sold"], 1, "Present Perfect majhul: have been sold."),
      mc("I ___ my phone screen replaced yesterday.", ["had", "have", "did", "was"], 0, "have something done → had … replaced."),
      tp("Majhulga: They are building a new hospital. → A new hospital ___ ___ ___.", ["is being built"], "is being + III."),
      mc("This work must ___ by Monday.", ["finish", "be finished", "been finished", "finished"], 1, "Modal + be + III."),
      mc("«She had her photo taken» means:", ["U o'zini rasmga oldi", "Uni rasmga olishdi (u buyurtma qildi)", "U rasm oldi", "U rasm chizdi"], 1, "Ishni boshqa odam bajargan."),
      tp("To'ldiring: My bike ___ ___ stolen when I came out. (Past Perfect majhul)", ["had been"], "had been + III."),
    ],
  },
  {
    id: "b2-05", level: "B2", title: "Ko'chirma gap: so'roq va buyruqlar", en: "Reported Questions, Requests & Commands", minutes: 30,
    goal: "Berilgan savolni, iltimos va buyruqni ko'chirma gapda to'g'ri yetkazish.",
    blocks: [
      { t: "table", title: "So'roqlar", head: ["To'g'ri gap", "Ko'chirma gap"], rows: [
        ["«Where do you live?»", "He asked me where I lived."],
        ["«What are you doing?»", "She asked what I was doing."],
        ["«Are you ready?»", "He asked if/whether I was ready."],
        ["«Did you see Ali?»", "She asked if I had seen Ali."],
      ] },
      { t: "rule", title: "So'roq tartibi yo'qoladi", md: "Ko'chirma so'roqda **do/does/did** tushadi va so'z tartibi oddiy gapdagidek: ega + fe'l. So'roq belgisi qo'yilmaydi.\n«He asked me where did I live» — xato → **where I lived.**" },
      { t: "table", title: "Buyruq va iltimos: tell / ask + kim + (not) to", head: ["To'g'ri gap", "Ko'chirma gap"], rows: [
        ["«Sit down.»", "The teacher told us to sit down."],
        ["«Don't touch it.»", "She told me not to touch it."],
        ["«Could you help me?»", "He asked me to help him."],
      ] },
      { t: "rule", title: "Boshqa fe'llar", md: "suggest, offer, promise, refuse, advise:\n- «Let's go by train.» → He **suggested going** by train.\n- «I'll carry it.» → She **offered to carry** it.\n- «You should rest.» → The doctor **advised me to rest.**" },
    ],
    quiz: [
      mc("«Where is the museum?» → She asked me where ___.", ["is the museum", "the museum was", "was the museum", "the museum is it"], 1, "Oddiy tartib + zamon orqaga."),
      mc("«Do you like jazz?» → He asked ___ I liked jazz.", ["that", "if", "what", "do"], 1, "Ha/yo'q → if/whether."),
      mc("«Don't be late.» → Mum told me ___ late.", ["don't be", "not be", "not to be", "to not being"], 2, "Inkor buyruq → not to + fe'l."),
      tp("«Close the window, please.» → She asked me ___ ___ the window.", ["to close"], "ask + kim + to."),
      mc("«Let's eat out.» → He suggested ___ out.", ["to eat", "eating", "eat", "that eat"], 1, "suggest + -ing."),
      mc("Which is correct?", ["He asked me what time was it.", "He asked me what time it was.", "He asked me what time is it?", "He asked to me what time it was."], 1, "Ko'chirma so'roqda oddiy tartib."),
      tp("«Have you finished?» → The teacher asked if we ___ finished.", ["had"], "Present Perfect → Past Perfect."),
    ],
  },
  {
    id: "b2-06", level: "B2", title: "wish va if only", en: "Wish & If only", minutes: 25,
    goal: "Hozirgi holatdan norozilik, o'tmishdagi afsus va boshqalardan istakni bildirish.",
    blocks: [
      { t: "table", title: "Uch ma'no", head: ["Nima haqida", "Formula", "Misol"], rows: [
        ["Hozirgi holat", "wish + Past Simple", "I wish I had more free time."],
        ["O'tmishdagi afsus", "wish + had + III", "I wish I had listened to you."],
        ["Boshqaning harakati (norozilik)", "wish + would + fe'l", "I wish you would stop talking."],
      ] },
      { t: "example", items: [
        { en: "I wish I lived closer to the sea.", uz: "Qaniydi dengizga yaqinroq yashasam." },
        { en: "If only I hadn't sent that message!", uz: "Qaniydi o'sha xabarni yubormaganimda!" },
        { en: "I wish it would stop raining.", uz: "Qaniydi yomg'ir to'xtasa." },
        { en: "She wishes she could speak Korean.", uz: "U koreyscha gapira olishni juda xohlaydi." },
      ] },
      { t: "tip", md: "**If only** — wish'ning kuchliroq, his-hayajonli shakli, formula bir xil. Hozirgi holatda **were** ham ishlatiladi: *I wish I **were** taller.*" },
      { t: "trap", md: "O'zingiz haqida **would** ishlatilmaydi: «I wish I would be rich» — xato → **I wish I were rich.**" },
    ],
    quiz: [
      mc("I wish I ___ a bigger flat. (hozir kichik)", ["have", "had", "would have", "had had"], 1, "Hozirgi holat → Past Simple."),
      mc("I wish I ___ that cake. Now I feel sick.", ["didn't eat", "hadn't eaten", "wouldn't eat", "don't eat"], 1, "O'tmishdagi afsus → had + III."),
      mc("I wish my neighbours ___ so much noise.", ["don't make", "wouldn't make", "hadn't made", "not make"], 1, "Boshqaning harakatidan norozilik → would."),
      tp("To'ldiring: If only I ___ (can) drive!", ["could"], "can → could."),
      mc("She wishes she ___ to the party last week.", ["went", "had gone", "would go", "goes"], 1, "O'tmish → had gone."),
      mc("Which is correct?", ["I wish I would be taller.", "I wish I were taller.", "I wish I am taller.", "I wish I had been taller now."], 1, "Hozirgi holat → were."),
    ],
  },
  {
    id: "b2-07", level: "B2", title: "Modal perfect: should have, must have", en: "Modal Perfects", minutes: 25,
    goal: "O'tmish haqida afsus, tanqid va taxmin bildirish: «Ertaroq chiqishim kerak edi», «U unutgan bo'lsa kerak».",
    blocks: [
      { t: "table", title: "modal + have + III shakl", head: ["Modal", "Ma'no", "Misol"], rows: [
        ["should have", "qilish kerak edi (qilinmadi) — afsus/tanqid", "You should have told me."],
        ["shouldn't have", "qilmaslik kerak edi (qilindi)", "I shouldn't have eaten so much."],
        ["must have", "o'tmish haqida kuchli taxmin (ha)", "She must have forgotten."],
        ["can't / couldn't have", "o'tmish haqida kuchli taxmin (yo'q)", "He can't have seen us."],
        ["might / may / could have", "o'tmish haqida ehtimol", "They might have missed the bus."],
        ["could have", "imkon bor edi, lekin bo'lmadi", "You could have won!"],
      ] },
      { t: "example", items: [
        { en: "The ground is wet. It must have rained at night.", uz: "Yer ho'l. Kechasi yomg'ir yog'gan bo'lsa kerak." },
        { en: "I should have booked a table — the restaurant is full.", uz: "Stol band qilishim kerak edi — restoran to'la." },
        { en: "She can't have left already; her bag is here.", uz: "U hali ketgan bo'lishi mumkin emas, sumkasi shu yerda." },
      ] },
      { t: "trap", md: "«should of», «must of» — talaffuzdan kelib chiqqan xato yozuv → **should have, must have** (qisqasi: should've)." },
    ],
    quiz: [
      mc("You failed the test. You ___ harder.", ["should study", "should have studied", "must have studied", "can't have studied"], 1, "O'tmishdagi tanqid → should have + III."),
      mc("Nobody answered. They ___ out.", ["must have gone", "should have gone", "must go", "can't have gone"], 0, "Kuchli taxmin (ha) → must have."),
      mc("He ___ the email — he never checks his inbox.", ["must have read", "can't have read", "should have read", "has read"], 1, "Taxmin (yo'q) → can't have."),
      tp("To'ldiring: I'm so tired. I ___ ___ gone to bed so late. (qilmasligim kerak edi)", ["shouldn't have", "should not have"], "shouldn't have + III."),
      mc("I'm not sure why she's late. She ___ got stuck in traffic.", ["must have", "might have", "should have", "can't have"], 1, "Ehtimol → might have."),
      mc("Which is spelled correctly?", ["You should of called.", "You should have called.", "You should had called.", "You should called."], 1, "should have + III."),
    ],
  },
  {
    id: "b2-08", level: "B2", title: "Aniqlamaydigan nisbiy gaplar", en: "Non-defining Relative Clauses", minutes: 20,
    goal: "Ma'lum narsa yoki odam haqida qo'shimcha ma'lumotni vergul bilan qo'shish: «Samarqand, u yerda men tug'ilganman, …»",
    blocks: [
      { t: "rule", title: "Aniqlovchi va qo'shimcha", md: "- **Aniqlovchi** (defining) — qaysi biri ekanini aytadi, vergul yo'q: *The man **who called** is my uncle.*\n- **Qo'shimcha** (non-defining) — allaqachon ma'lum narsa haqida qo'shimcha, **vergul bilan**: *My uncle, **who lives in Andijan**, is a pilot.*" },
      { t: "table", title: "Qoidalar", head: ["Qoida", "Misol"], rows: [
        ["that ishlatilmaydi", "Tashkent, which is the capital, is huge."],
        ["who/which tushirilmaydi", "My phone, which I bought last year, is broken."],
        ["which butun gapga ishora qila oladi", "He didn't come, which surprised everyone."],
        ["whose, where, when ham bo'ladi", "Khiva, where we spent a week, is beautiful."],
      ] },
      { t: "example", items: [
        { en: "My sister, who is a teacher, lives in Navoi.", uz: "Opam — u o'qituvchi — Navoiyda yashaydi." },
        { en: "The Amu Darya, which flows into the Aral Sea, is very long.", uz: "Orol dengiziga quyiladigan Amudaryo juda uzun." },
        { en: "She passed the exam, which made her parents very happy.", uz: "U imtihondan o'tdi, bu ota-onasini juda xursand qildi." },
      ] },
      { t: "trap", md: "«My father, that is a doctor, …» — xato → **My father, who is a doctor, …** Vergullar ma'noni o'zgartiradi, ularni tushirib qoldirmang." },
    ],
    quiz: [
      mc("My best friend, ___ lives in Bukhara, is visiting me.", ["that", "who", "which", "whose"], 1, "Odam, qo'shimcha → who (that emas)."),
      mc("The Registan, ___ was built centuries ago, attracts many tourists.", ["who", "that", "which", "where"], 2, "Narsa, qo'shimcha → which."),
      mc("He forgot my birthday, ___ really upset me.", ["that", "what", "which", "who"], 2, "Butun gapga ishora → which."),
      mc("Which sentence is correct?", ["Tashkent, that is the capital, is big.", "Tashkent, which is the capital, is big.", "Tashkent which is the capital is big.", "Tashkent, is the capital, is big."], 1, "Qo'shimcha → vergul + which."),
      tp("To'ldiring: My grandmother, ___ garden is full of roses, loves flowers.", ["whose"], "Egalik → whose."),
      mc("In which sentence can «that» be used?", ["My mother, ___ is a nurse, works nights.", "The book ___ I'm reading is great.", "Samarkand, ___ is old, is famous.", "He smiled, ___ surprised me."], 1, "Faqat aniqlovchi gapda that bo'ladi."),
    ],
  },
  {
    id: "b2-09", level: "B2", title: "Bog'lovchi so'zlar va zidlik", en: "Linking Words: Contrast, Reason, Result", minutes: 25,
    goal: "Fikrlarni mantiqiy bog'lab, insho va nutqda zidlik, sabab va natijani aniq ifodalash.",
    blocks: [
      { t: "table", title: "Zidlik (contrast)", head: ["So'z", "Undan keyin", "Misol"], rows: [
        ["although / even though", "to'liq gap", "Although it was cold, we went out."],
        ["despite / in spite of", "ot yoki -ing", "Despite the cold, we went out."],
        ["however", "yangi gap, vergul bilan", "It was cold. However, we went out."],
        ["whereas / while", "ikki narsani qiyoslash", "I like tea, whereas my wife prefers coffee."],
      ] },
      { t: "table", title: "Sabab va natija", head: ["Ma'no", "So'zlar", "Misol"], rows: [
        ["sabab", "because, since, as / because of, due to + ot", "The flight was cancelled due to fog."],
        ["natija", "so, therefore, as a result, consequently", "He missed the bus; therefore, he was late."],
        ["maqsad", "to, in order to, so that", "I saved money so that I could travel."],
      ] },
      { t: "rule", title: "Qo'shimcha fikr", md: "**moreover, furthermore, in addition, besides** — rasmiy yozuvda yangi dalil qo'shadi: *The flat is cheap. **Moreover**, it is close to the metro.*" },
      { t: "trap", md: "**despite** dan keyin gap emas: «Despite it was raining» — xato → **Despite the rain** / **Despite the fact that it was raining** / **Although it was raining.**\n«because of» dan keyin ham ot: *because of **the traffic***." },
    ],
    quiz: [
      mc("___ it was late, we continued working.", ["Despite", "Although", "However", "Because of"], 1, "To'liq gap oldidan → Although."),
      mc("___ the rain, the match wasn't cancelled.", ["Although", "Despite", "Even though", "Whereas"], 1, "Ot oldidan → Despite."),
      mc("The tickets were expensive. ___, we bought them.", ["Although", "Despite", "However", "Because"], 2, "Yangi gap boshida → However,"),
      mc("The road was closed ___ an accident.", ["because", "due to", "so", "although"], 1, "Ot oldidan sabab → due to / because of."),
      tp("To'ldiring: She studied hard; ___, she got the highest score. (shuning uchun)", ["therefore", "as a result", "consequently"], "Natija."),
      mc("I live in a village, ___ my brother lives in the city.", ["whereas", "despite", "because", "therefore"], 0, "Qiyoslash → whereas."),
      mc("Which is correct?", ["Despite it was cold, we swam.", "In spite of the cold, we swam.", "Despite of the cold, we swam.", "Although the cold, we swam."], 1, "in spite of + ot."),
    ],
  },
];
