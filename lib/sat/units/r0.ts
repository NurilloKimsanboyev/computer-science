// READING & WRITING · 0-daraja: ingliz tili gap tuzilishi asoslari
import type { SatUnit } from "../types";
import { mc, rw } from "../q";

export const R0: SatUnit = {
  id: "r0", section: "rw", level: 0,
  title: "Gap tuzilishi asoslari", en: "Sentence Foundations",
  about: "So'z turkumlari, ega va kesim, to'liq gap va SAT R&W savollarini qanday o'qish. Grammatika savollarining 80% shu poydevorga tayanadi.",
  lessons: [
    {
      id: "r0-1", title: "So'z turkumlari: ega va kesim", en: "Parts of Speech, Subject & Verb", minutes: 25,
      goal: "Gapdagi egani (subject) va kesimni (verb) tez topish — barcha grammatika savollarining kaliti.",
      blocks: [
        { t: "vocab", items: [
          { en: "noun", uz: "ot (scientist, river, idea)" },
          { en: "verb", uz: "fe'l (discovered, is, runs)" },
          { en: "adjective", uz: "sifat — otni tasvirlaydi (rare, ancient)" },
          { en: "adverb", uz: "ravish — fe'lni tasvirlaydi (quickly, carefully)" },
          { en: "pronoun", uz: "olmosh (she, it, they, which)" },
          { en: "preposition", uz: "predlog (of, in, on, with, by)" },
          { en: "subject", uz: "ega — ish-harakatni kim/nima bajaradi" },
        ] },
        { t: "text", md: "Har bir to'liq ingliz gapida kamida bitta **ega (subject)** va bitta **kesim — tuslangan fe'l (verb)** bo'ladi.\n\n*The **bees** **collect** nectar.* — kim? bees (ega). Nima qiladi? collect (kesim)." },
        { t: "rule", title: "Egani topish usuli", md: "1. Fe'lni toping (harakat yoki holat: *is, was, discovered, has shown*)\n2. «Kim/nima shu ishni qildi?» deb so'rang — javob ega\n3. **Predlogli birikmalarni** (*of the…, in the…, with…*) qavsga oling — ega hech qachon ular ichida bo'lmaydi" },
        { t: "example", title: "Predlogli birikmani olib tashlash", md: "*The **collection** (of ancient coins) (in the museum) **is** valuable.*\n\nQavslarni olib tashlasak: *The collection is valuable.* Ega — **collection** (birlik), shuning uchun **is** (are emas)." },
        { t: "trap", md: "*-ing* va *to + fe'l* shakllari o'z-o'zidan kesim bo'la olmaydi: *The scientist **studying** bacteria.* — bu to'liq gap emas. Kerak: *The scientist **is studying** bacteria.*" },
      ],
      quiz: [
        mc("r0-1-q1", "conventions", "Subject identification", 1, "In the sentence \"The paintings in the east wing of the gallery attract many visitors,\" what is the subject?", ["gallery", "east wing", "paintings", "visitors"], 2, "Predlogli birikmalarni olib tashlaymiz: *in the east wing*, *of the gallery*. Qoladi: *The paintings attract…* → ega **paintings**."),
        mc("r0-1-q2", "conventions", "Parts of speech", 1, "In \"The engineer carefully tested the bridge,\" which word is an adverb?", ["engineer", "carefully", "tested", "bridge"], 1, "*carefully* — fe'lni (tested) qanday bajarilganini tasvirlaydi → ravish (adverb). Ko'pincha *-ly* bilan tugaydi."),
        rw("r0-1-q3", "conventions", "Subject-verb agreement", 1, "The list of required materials for the chemistry lab ______ posted on the classroom door.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["are", "were", "is", "have been"], 2, "Ega — **list** (birlik). *of required materials for the chemistry lab* — predlogli birikma, e'tibor bermaymiz. Birlik ega → **is**."),
        mc("r0-1-q4", "conventions", "Complete verbs", 2, "Which of the following is a complete sentence?", ["The students preparing for the exam.", "The students preparing for the exam all week.", "The students have been preparing for the exam.", "The students, who were preparing for the exam."], 2, "Faqat C da tuslangan kesim bor: *have been preparing*. A va B da faqat *-ing* shakl, D da esa *who…* qism — asosiy kesim yo'q."),
        rw("r0-1-q5", "conventions", "Subject-verb agreement", 2, "Each of the three proposals submitted to the city council ______ a plan to reduce traffic near the old bazaar.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["include", "includes", "are including", "have included"], 1, "Ega — **Each** (har biri) — doim birlik. *of the three proposals* chalg'itadi. Birlik → **includes**."),
      ],
      remedial: [
        { t: "text", md: "Boshqacha tushuntiramiz. Gapni **skelet**ga aylantiring: barcha qo'shimcha so'zlarni (sifatlar, predlogli birikmalar, vergullar orasidagi qismlar) o'chirib, faqat «kim — nima qildi» qoldiring." },
        { t: "example", title: "Skeletga aylantirish", md: "*The **students** (from the small village) (near Samarkand) **win** many awards.*\n→ Skelet: *students win*\n\n*One (of the oldest trees) (in the park) **is** dying.*\n→ Skelet: *One is* (ega **One**, birlik!)" },
        { t: "rule", title: "Har doim birlik bo'lgan so'zlar", md: "**each, every, one, either, neither, everyone, somebody, nobody, the number of** → birlik fe'l (*is, has, -s*)\n\n**the number of students *is*…**, lekin **a number of students *are*…**" },
      ],
      remedialQuiz: [
        mc("r0-1-r1", "conventions", "Subject identification", 1, "In \"A box of old letters was found in the attic,\" what is the subject?", ["letters", "box", "attic", "old"], 1, "Skelet: *A box was found*. *of old letters* — predlogli birikma."),
        rw("r0-1-r2", "conventions", "Subject-verb agreement", 1, "One of the river's tributaries ______ dry every summer.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["run", "runs", "are running", "have run"], 1, "Ega **One** — birlik → **runs**."),
        rw("r0-1-r3", "conventions", "Subject-verb agreement", 2, "The number of students taking online courses ______ increased sharply over the past decade.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["have", "has", "are", "were"], 1, "*The number of* — birlik → **has**."),
      ],
    },
    {
      id: "r0-2", title: "To'liq gap, fragment va run-on", en: "Complete Sentences, Fragments & Run-ons", minutes: 30,
      goal: "Mustaqil (independent) va tobe (dependent) qismni ajratish; fragment va run-on xatolarini topish.",
      blocks: [
        { t: "vocab", items: [
          { en: "independent clause", uz: "mustaqil gap — o'zi alohida tura oladi" },
          { en: "dependent clause", uz: "tobe gap — because, although, when, which… bilan boshlanadi, yolg'iz turolmaydi" },
          { en: "fragment", uz: "chala gap — ega yoki kesim yetishmaydi, yoki faqat tobe qism" },
          { en: "run-on / comma splice", uz: "ikki mustaqil gap noto'g'ri qo'shilgan (vergul bilan yoki hech narsasiz)" },
          { en: "FANBOYS", uz: "bog'lovchilar: for, and, nor, but, or, yet, so" },
        ] },
        { t: "rule", title: "Mustaqil va tobe", md: "- **Mustaqil (IC):** *The museum opened in 1998.* — to'liq fikr\n- **Tobe (DC):** *Although the museum opened in 1998* — fikr tugamadi, «xo'sh, nima bo'ldi?» degan savol qoladi\n\nTobe qismni boshlovchi so'zlar: *although, because, since, when, while, if, which, who, that, whereas*" },
        { t: "rule", title: "Ikki mustaqil gapni qo'shishning 4 to'g'ri yo'li", md: "1. Nuqta: *IC. IC.*\n2. Nuqtali vergul: *IC; IC.*\n3. Vergul + FANBOYS: *IC, and IC.*\n4. Birini tobe qilish: *Although IC, IC.*\n\n❌ **Faqat vergul** — xato (comma splice): *The rain stopped, we went outside.*" },
        { t: "example", title: "Comma splice'ni tuzatish", md: "❌ *The experiment failed, the team tried again.*\n✅ *The experiment failed; the team tried again.*\n✅ *The experiment failed, so the team tried again.*\n✅ *When the experiment failed, the team tried again.*" },
        { t: "trap", md: "*however, therefore, moreover* — bular FANBOYS **emas**! Ikki mustaqil gapni vergul + however bilan qo'shib bo'lmaydi.\n❌ *It rained, however, we played.*\n✅ *It rained; however, we played.*" },
      ],
      quiz: [
        mc("r0-2-q1", "conventions", "Fragments", 1, "Which of the following is a sentence fragment?", ["The library closes at nine.", "Because the library closes at nine.", "The library closes at nine, so we should hurry.", "We should hurry; the library closes at nine."], 1, "*Because…* — tobe qism, yolg'iz turolmaydi → fragment."),
        rw("r0-2-q2", "conventions", "Boundaries", 1, "The Aral Sea was once the fourth-largest lake in the ______ the 2000s, it had lost most of its volume.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["world, by", "world; however, by", "world, however, by", "world however, by"], 1, "Ikki mustaqil gap: *The Aral Sea was once…* va *by the 2000s, it had lost…*. However — FANBOYS emas, shuning uchun oldidan nuqtali vergul kerak: **; however,**."),
        rw("r0-2-q3", "conventions", "Boundaries", 2, "Ulugh Beg built an observatory in Samarkand in the ______ giant meridian arc allowed astronomers to measure star positions with remarkable precision.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["1420s, and its", "1420s, its", "1420s its", "1420s and, its"], 0, "Ikki mustaqil gap. To'g'ri yo'l: vergul + FANBOYS → **, and**. Faqat vergul — comma splice; hech narsa — run-on; «and,» — vergul noto'g'ri joyda."),
        rw("r0-2-q4", "conventions", "Boundaries", 2, "Although honeybees are famous for making ______ wild bee species never produce it at all.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["honey; many", "honey, many", "honey. Many", "honey, but many"], 1, "*Although…honey* — tobe qism; undan keyin mustaqil qism keladi. DC, IC → oddiy **vergul**. Nuqta yoki nuqtali vergul tobe qismni yolg'iz qoldiradi; «but» esa ortiqcha (although bor)."),
        rw("r0-2-q5", "conventions", "Boundaries", 3, "The desert tortoise can survive a year or more without drinking ______ stores water in its bladder and absorbs much of the moisture it needs from the plants it eats.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["water, it", "water; it", "water it", "water, because, it"], 1, "Bo'sh joydan keyin *it stores…* — mustaqil gap. Ikki IC → **;**. «, it» — comma splice, « it» — run-on."),
      ],
      remedial: [
        { t: "text", md: "Oddiy test: gapni **ikki bo'lakka** bo'ling (bo'sh joy bo'yicha). Har bir bo'lakni alohida o'qing va so'rang: **«Bu o'zi to'liq gapmi?»**\n\n- Ikkalasi ham to'liq → kerak: **. yoki ; yoki , + FANBOYS**\n- Biri to'liq emas → kerak: **vergul** yoki hech narsa" },
        { t: "example", title: "Testni qo'llash", md: "*The Aral Sea was once the fourth-largest lake ___ by the 2000s, it had lost most of its volume.*\n\n1-bo'lak: *The Aral Sea was once the fourth-largest lake.* — to'liq ✓\n2-bo'lak: *By the 2000s, it had lost most of its volume.* — to'liq ✓\nIkkalasi to'liq → **;** kerak (yoki **; however,**)" },
        { t: "tip", md: "Nuqta (.) va nuqtali vergul (;) SAT'da **bir xil** vazifa bajaradi: ikki mustaqil gapni ajratadi. Agar ikki variantda biri nuqta, biri nuqtali vergul bo'lsa va boshqa farq bo'lmasa — ikkalasi ham to'g'ri bo'lolmaydi, demak, ikkalasi ham noto'g'ri." },
      ],
      remedialQuiz: [
        mc("r0-2-r1", "conventions", "Fragments", 1, "Which of the following is a complete sentence?", ["When the bell rang.", "The students who finished early.", "The bell rang.", "Running to the door."], 2, "Faqat *The bell rang.* — ega va kesim bor, fikr tugagan."),
        rw("r0-2-r2", "conventions", "Boundaries", 1, "The concert was ______ singer was ill.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["cancelled, the", "cancelled; because the", "cancelled because the", "cancelled, because, the"], 2, "*because the singer was ill* — tobe qism, asosiy gapdan keyin kelsa vergul shart emas → **because**."),
        rw("r0-2-r3", "conventions", "Boundaries", 2, "Cotton has been grown in the Fergana Valley for ______ region's rivers provide the water this thirsty crop needs.", "Which choice completes the text so that it conforms to the conventions of Standard English?", ["centuries, the", "centuries the", "centuries; the", "centuries, which the"], 2, "Ikki to'liq gap → **;**."),
      ],
    },
    {
      id: "r0-3", title: "SAT Reading & Writing: savol turlari va o'qish usuli", en: "How R&W Questions Work", minutes: 20,
      goal: "R&W bo'limining tuzilishini bilish va har bir qisqa matnni 60–70 soniyada tahlil qilish usulini o'rganish.",
      blocks: [
        { t: "rule", title: "Bo'lim tuzilishi", md: "- 2 modul × **27 savol** × **32 daqiqa** (bir savolga ≈ 71 soniya)\n- Har savolda **bitta qisqa matn** (25–150 so'z) va bitta savol\n- 4 soha: **Craft & Structure** (so'z, tuzilish, ikki matn), **Information & Ideas** (asosiy fikr, dalil, xulosa), **Standard English Conventions** (grammatika, tinish belgilari), **Expression of Ideas** (bog'lovchilar, sintez)\n- Savollar modul ichida turlar bo'yicha guruhlangan va har guruhda osondan qiyinga" },
        { t: "rule", title: "3 qadamli usul", md: "1. **Avval savolni o'qing** — nimani qidirish kerakligini bilasiz\n2. **Matnni o'qing** va bitta gapda «bu matn nima haqida?» deb o'zingizga ayting\n3. **Variantlarni ko'rishdan oldin** taxminiy javobni o'ylab qo'ying, keyin eng yaqinini tanlang va qolganlarini **dalil** bilan chiqarib tashlang" },
        { t: "tip", md: "To'g'ri javob doim **matnda** asoslangan. Agar variant to'g'ri tuyulsa-yu, lekin matnda unga dalil bo'lmasa — u noto'g'ri. SAT o'z fikringizni emas, matnni o'qiy olishingizni tekshiradi." },
        { t: "trap", md: "Tipik noto'g'ri variantlar:\n- **Too broad** — matndan kengroq da'vo qiladi\n- **Too extreme** — *always, never, all, proves* kabi kuchli so'zlar\n- **True but irrelevant** — to'g'ri gap, lekin savolga javob emas\n- **Half right** — yarmi to'g'ri, yarmi matnga zid" },
      ],
      quiz: [
        mc("r0-3-q1", "info", "Test format", 1, "How many questions are in one Reading and Writing module, and how much time do you have?", ["22 questions, 35 minutes", "27 questions, 32 minutes", "27 questions, 35 minutes", "54 questions, 64 minutes"], 1, "Har bir R&W moduli: 27 savol, 32 daqiqa. (22 savol / 35 daqiqa — Math moduli.)"),
        rw("r0-3-q2", "info", "Central ideas", 1, "Many people assume that deserts are lifeless, but the Kyzylkum Desert supports a surprising variety of animals. Saiga antelopes, desert monitors, and dozens of bird species have adapted to its hot summers and cold winters, often by being active only at night or during cooler seasons.", "Which choice best states the main idea of the text?", ["Deserts are too harsh for most animals to survive.", "The Kyzylkum Desert is home to many animals that have adapted to its conditions.", "Saiga antelopes are the most important animals in the Kyzylkum Desert.", "Animals in all deserts are active only at night."], 1, "Matn: «sahro jonsiz degan fikr bor, lekin Qizilqumda ko'p hayvonlar moslashgan». A — matnga zid; C — tafsilot (asosiy fikr emas); D — *all deserts* va *only* — haddan tashqari keng/kuchli."),
        rw("r0-3-q3", "info", "Inferences", 2, "In a study, researchers gave one group of students a ten-minute walk before a memory test and asked another group to sit quietly for ten minutes. The walking group recalled, on average, 15 percent more words than the sitting group. The researchers caution, however, that all participants were university students in their twenties.", "Based on the text, which conclusion is most reasonable?", ["Walking improves memory for people of all ages.", "Sitting quietly damages memory.", "A short walk may help young adults remember words, but the result may not apply to other groups.", "The memory test used in the study was too easy."], 2, "Tadqiqotchilar o'zlari ogohlantiradi: ishtirokchilar faqat 20 yoshdagi talabalar. Demak, natijani hammaga tatbiq qilib bo'lmaydi. A — too broad; B — too extreme; D — matnda dalil yo'q."),
        mc("r0-3-q4", "info", "Strategy", 1, "Which answer choice is most likely to be a trap on a SAT reading question?", ["A choice that restates the text in different words", "A choice that uses words like \"always\" or \"proves\" when the text is cautious", "A choice that is supported by a specific sentence in the text", "A choice that matches your prediction before reading the options"], 1, "Ehtiyotkor matnga *always, proves* kabi kuchli so'zli variant — tipik «too extreme» tuzoq."),
      ],
      remedial: [
        { t: "text", md: "Asosiy g'oya (main idea) topishning eng oddiy usuli: matnni o'qib bo'lgach, **ko'zingizni yumib**, uni do'stingizga **bir gapda** aytib bergandek tasavvur qiling. Shu gap — sizning taxminingiz." },
        { t: "rule", title: "Variantni tekshirish uchun 2 savol", md: "1. **«Matnning qaysi gapi buni isbotlaydi?»** — barmog'ingiz bilan ko'rsata olmasangiz, variant noto'g'ri\n2. **«Bu matnning hammasini qamraydimi yoki faqat bir qismini?»** — main idea savollarida faqat bir tafsilotni aytgan variant noto'g'ri" },
      ],
      remedialQuiz: [
        rw("r0-3-r1", "info", "Central ideas", 1, "Silk was once so valuable that it was used as money along trade routes. Merchants in cities such as Bukhara and Samarkand traded it for spices, metals, and horses, and some rulers even paid soldiers in bolts of silk.", "Which choice best states the main idea of the text?", ["Silk was valuable enough to serve as a form of money.", "Bukhara was the largest city on the trade routes.", "Soldiers preferred silk to horses.", "Spices were more valuable than silk."], 0, "Matnning hamma gaplari bitta fikrni qo'llaydi: ipak pul o'rnida ishlatilgan. Qolganlari — matnda dalili yo'q da'volar."),
        rw("r0-3-r2", "info", "Inferences", 2, "A city added bicycle lanes to one main street. In the following year, bicycle traffic on that street doubled, while bicycle traffic on nearby streets without new lanes stayed about the same.", "Which conclusion is best supported by the text?", ["Bicycle lanes always double bicycle traffic.", "The new lanes likely encouraged more people to cycle on that street.", "Nobody cycled on the nearby streets.", "Car traffic in the city decreased by half."], 1, "Taqqoslash (yo'lak bor ko'chada ikki barobar, yo'qlarida o'zgarmagan) yo'laklar ta'sir qilganini ko'rsatadi. *likely* — ehtiyotkor so'z, to'g'ri. A — *always*; C, D — dalil yo'q."),
      ],
    },
  ],
};
