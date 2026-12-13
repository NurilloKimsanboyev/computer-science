// Grammatika · B1 (o'rta). Barcha tushuntirish, misol va mashqlar UniBilim tomonidan noldan yozilgan.
import type { GUnit } from "../types";
import { mc, tp } from "../q";

export const B1: GUnit[] = [
  {
    id: "b1-01", level: "B1", title: "Past Continuous va Past Simple", en: "Past Continuous vs Past Simple", minutes: 25,
    goal: "O'tmishda davom etayotgan harakat fonida bo'lgan qisqa voqeani aytish: «Men ovqat qilayotganimda telefon jiringladi».",
    blocks: [
      { t: "table", title: "Past Continuous shakli", head: ["Ega", "Tasdiq", "Inkor", "So'roq"], rows: [
        ["I / he / she / it", "was working", "wasn't working", "Was he working?"],
        ["you / we / they", "were working", "weren't working", "Were they working?"],
      ] },
      { t: "rule", title: "Qachon ishlatiladi", md: "- **Past Continuous** — o'tmishdagi ma'lum paytda *davom etayotgan* harakat: At 8 pm I **was watching** a film.\n- **Past Simple** — boshlanib tugagan qisqa voqea: The lights **went** out.\n- Ikkalasi birga: uzun harakat fon, qisqa voqea uni bo'ladi." },
      { t: "example", items: [
        { en: "I was cooking dinner when the phone rang.", uz: "Kechki ovqat tayyorlayotganimda telefon jiringladi." },
        { en: "While we were walking in the park, it started to rain.", uz: "Bog'da sayr qilayotganimizda yomg'ir yog'a boshladi." },
        { en: "What were you doing at ten o'clock last night?", uz: "Kecha soat o'nda nima qilayotgan edingiz?" },
        { en: "She was reading and her brother was playing games.", uz: "U kitob o'qiyotgan, ukasi esa o'yin o'ynayotgan edi." },
      ] },
      { t: "rule", title: "when va while", md: "**while** ko'pincha uzun harakat oldidan: *While I was driving…*\n**when** ko'pincha qisqa voqea oldidan: *…when I saw an accident.*" },
      { t: "trap", md: "Holat fe'llari (know, like, want, believe, need) odatda **-ing** olmaydi: «I was knowing him» — xato → **I knew him.**" },
    ],
    quiz: [
      mc("I ___ a shower when you called.", ["had", "was having", "were having", "have"], 1, "Davom etayotgan harakat (fon) → was having."),
      mc("While they ___ football, it began to snow.", ["played", "were playing", "was playing", "are playing"], 1, "they → were playing."),
      mc("She ___ her keys while she was running.", ["was losing", "lost", "loses", "were losing"], 1, "Qisqa voqea → Past Simple."),
      tp("To'ldiring: What ___ you doing at 9 o'clock yesterday?", ["were"], "you → were."),
      mc("Which is correct?", ["I was knowing the answer.", "I knew the answer.", "I were knowing the answer.", "I did knew the answer."], 1, "know — holat fe'li, -ing olmaydi."),
      mc("When the teacher came in, the students ___.", ["were talking", "talked", "was talking", "talk"], 0, "O'qituvchi kirgan paytda davom etayotgan harakat."),
      tp("Inkor: He was sleeping. → He ___ sleeping.", ["wasn't", "was not"], "was not = wasn't."),
    ],
  },
  {
    id: "b1-02", level: "B1", title: "Present Perfect Continuous", en: "Present Perfect Continuous", minutes: 25,
    goal: "O'tmishda boshlanib hozirgacha davom etayotgan harakat va uning davomiyligini aytish: «Ikki soatdan beri kutyapman».",
    blocks: [
      { t: "table", title: "Shakl", head: ["Ega", "Tasdiq", "Inkor", "So'roq"], rows: [
        ["I / you / we / they", "have been waiting", "haven't been waiting", "Have you been waiting?"],
        ["he / she / it", "has been waiting", "hasn't been waiting", "Has she been waiting?"],
      ] },
      { t: "rule", title: "for va since", md: "- **for** + davomiylik: for two hours, for three years, for a long time\n- **since** + boshlanish nuqtasi: since 9 o'clock, since Monday, since 2020\n- So'roq: **How long** have you been learning English?" },
      { t: "example", items: [
        { en: "I have been learning English for two years.", uz: "Ikki yildan beri ingliz tilini o'rganyapman." },
        { en: "It has been raining since the morning.", uz: "Ertalabdan beri yomg'ir yog'yapti." },
        { en: "Why are you tired? — I've been running.", uz: "Nega charchagansiz? — Yugurgan edim (hozir natijasi ko'rinib turibdi)." },
      ] },
      { t: "rule", title: "Perfect yoki Perfect Continuous?", md: "- Natija / soni muhim → **Present Perfect**: I **have read** three books this month.\n- Jarayon / davomiylik muhim → **Perfect Continuous**: I **have been reading** all afternoon." },
      { t: "trap", md: "O'zbekchada «ikki yildan beri o'qiyapman» — hozirgi zamon, lekin inglizchada Present Continuous emas: «I am learning English for two years» — xato → **I have been learning English for two years.**" },
    ],
    quiz: [
      mc("I ___ here since 8 o'clock.", ["am waiting", "have been waiting", "was waiting", "wait"], 1, "since + hozirgacha davom → Perfect Continuous."),
      mc("She has been working at the bank ___ five years.", ["since", "for", "from", "during"], 1, "Davomiylik → for."),
      mc("They have been living in Tashkent ___ 2019.", ["for", "since", "ago", "in"], 1, "Boshlanish nuqtasi → since."),
      tp("To'ldiring: How long ___ you been studying?", ["have"], "you → have been."),
      mc("Your eyes are red. ___ you been crying?", ["Have", "Has", "Did", "Were"], 0, "you → Have."),
      mc("I ___ five emails this morning. (natija — soni)", ["have been writing", "have written", "write", "am writing"], 1, "Natija va son → Present Perfect."),
      tp("«he» bilan: I have been working. → He ___ been working.", ["has"], "he → has been."),
    ],
  },
  {
    id: "b1-03", level: "B1", title: "used to va would", en: "Used to & Would (past habits)", minutes: 20,
    goal: "O'tmishdagi, hozir yo'q odat va holatlarni aytish: «Bolaligimda har kuni daryoga borardim».",
    blocks: [
      { t: "table", title: "used to", head: ["Tasdiq", "Inkor", "So'roq"], rows: [
        ["I used to play chess.", "I didn't use to play chess.", "Did you use to play chess?"],
      ] },
      { t: "rule", title: "would — faqat takrorlangan harakat", md: "**would** o'tmishdagi takrorlanuvchi *harakat* uchun: Every summer we **would go** to our grandparents' village.\n*Holat* uchun faqat **used to**: I **used to have** long hair. («I would have long hair» — bu ma'noda xato.)" },
      { t: "example", items: [
        { en: "There used to be a cinema in our street.", uz: "Ko'chamizda kinoteatr bor edi (hozir yo'q)." },
        { en: "My grandfather would tell us stories every evening.", uz: "Bobom har kecha bizga ertak aytib berardi." },
        { en: "Did you use to wear glasses?", uz: "Ilgari ko'zoynak taqarmidingiz?" },
      ] },
      { t: "trap", md: "did bilan **use to** (d siz): «Did you used to…?» — xato → **Did you use to…?** Hozirgi odat uchun used to ishlatilmaydi: «I use to get up at 7» → **I usually get up at 7.**" },
      { t: "tip", md: "**be used to + -ing** — boshqa ma'no: «ko'nikkan bo'lmoq». I **am used to getting** up early — erta turishga ko'nikkanman." },
    ],
    quiz: [
      mc("I ___ play the piano, but I stopped.", ["use to", "used to", "would to", "was use to"], 1, "Tugagan odat → used to."),
      mc("___ you use to live in Fergana?", ["Do", "Did", "Were", "Used"], 1, "So'roq → Did … use to."),
      mc("He didn't ___ like vegetables.", ["used to", "use to", "uses to", "using to"], 1, "didn't + use to."),
      mc("Which is NOT correct?", ["We would swim in the river.", "I used to have a bike.", "I would have a dog when I was small.", "She used to be shy."], 2, "Holat (have a dog) uchun would emas, used to."),
      tp("Yozing: There ___ ___ be a market here. (ilgari bor edi)", ["used to"], "There used to be…"),
      mc("I ___ to the noise now — it doesn't bother me.", ["used", "am used", "use", "would"], 1, "Ko'nikkan → be used to."),
    ],
  },
  {
    id: "b1-04", level: "B1", title: "Shart gaplar: 0, 1 va 2-tur", en: "Conditionals: Zero, First, Second", minutes: 30,
    goal: "Doimiy haqiqat, real kelajak va xayoliy (hozirgi) shartni farqlab gapirish.",
    blocks: [
      { t: "table", title: "Uch tur", head: ["Tur", "If qismi", "Asosiy qism", "Ma'no"], rows: [
        ["0", "if + Present Simple", "Present Simple", "har doim to'g'ri (fakt)"],
        ["1", "if + Present Simple", "will + fe'l", "real, ehtimoli bor kelajak"],
        ["2", "if + Past Simple", "would + fe'l", "xayoliy, hozir haqiqat emas"],
      ] },
      { t: "example", items: [
        { en: "If you heat ice, it melts.", uz: "Muzni isitsangiz, eriydi. (fakt)" },
        { en: "If it rains tomorrow, we will stay at home.", uz: "Ertaga yomg'ir yog'sa, uyda qolamiz. (real)" },
        { en: "If I had more time, I would learn Japanese.", uz: "Ko'proq vaqtim bo'lganida yapon tilini o'rganardim. (xayol)" },
        { en: "If I were you, I would call her.", uz: "Sizning o'rningizda bo'lsam, unga qo'ng'iroq qilardim." },
      ] },
      { t: "rule", title: "unless va vergul", md: "**unless** = if … not: *Unless you hurry, you'll be late.*\nIf qismi oldinda bo'lsa — vergul qo'yiladi; orqada bo'lsa — vergul shart emas: *We'll stay at home if it rains.*" },
      { t: "trap", md: "If qismida **will** ishlatilmaydi: «If it will rain, …» — xato → **If it rains, …**\n2-turda hamma shaxs uchun **were** tavsiya etiladi: *If I were rich…*" },
    ],
    quiz: [
      mc("If you mix red and white, you ___ pink.", ["will get", "get", "would get", "got"], 1, "Doimiy fakt → 0-tur: Present Simple."),
      mc("If she ___ the bus, she will be late.", ["will miss", "misses", "missed", "would miss"], 1, "1-tur: if + Present Simple."),
      mc("If I ___ a million dollars, I would travel the world.", ["have", "had", "will have", "would have"], 1, "2-tur: if + Past Simple."),
      mc("If I were you, I ___ that job.", ["will take", "would take", "take", "took"], 1, "2-tur: would + fe'l."),
      tp("To'ldiring: ___ you study, you won't pass. (agar … bo'lmasa)", ["unless"], "unless = if not."),
      mc("Which is correct?", ["If it will be sunny, we'll go out.", "If it is sunny, we'll go out.", "If it is sunny, we go out tomorrow.", "If it would be sunny, we'll go out."], 1, "If qismida will yo'q."),
      tp("2-tur: If I ___ (know) his number, I would call him.", ["knew"], "if + Past Simple → knew."),
    ],
  },
  {
    id: "b1-05", level: "B1", title: "Passive voice: oddiy zamonlar", en: "The Passive (Present & Past Simple)", minutes: 25,
    goal: "Harakatni kim qilgani emas, nima bo'lgani muhim bo'lganda majhul nisbatda gapirish: «Uy 1990-yilda qurilgan».",
    blocks: [
      { t: "table", title: "Formula: be + III shakl", head: ["Zamon", "Faol (active)", "Majhul (passive)"], rows: [
        ["Present Simple", "They make cars here.", "Cars are made here."],
        ["Past Simple", "Someone stole my bike.", "My bike was stolen."],
        ["will", "They will open the shop.", "The shop will be opened."],
      ] },
      { t: "rule", title: "by — kim tomonidan", md: "Bajaruvchi muhim bo'lsa **by** bilan: *This picture was painted **by** my sister.* Muhim bo'lmasa yoki ma'lum bo'lmasa — umuman aytilmaydi: *English is spoken all over the world.*" },
      { t: "example", items: [
        { en: "Plov is cooked in a big pot.", uz: "Palov katta qozonda pishiriladi." },
        { en: "The Registan was built in the 15th–17th centuries.", uz: "Registon XV–XVII asrlarda qurilgan." },
        { en: "Were you invited to the wedding?", uz: "Sizni to'yga taklif qilishdimi?" },
        { en: "The letters aren't delivered on Sundays.", uz: "Yakshanba kunlari xatlar yetkazilmaydi." },
      ] },
      { t: "trap", md: "III shaklni unutmang: «The window was break» — xato → **was broken**. Majhulda **be** zamonni ko'rsatadi, asosiy fe'l doim III shaklda." },
    ],
    quiz: [
      mc("English ___ in many countries.", ["speaks", "is spoken", "is speaking", "spoke"], 1, "Majhul, hozirgi: is + spoken."),
      mc("My phone ___ yesterday.", ["was stolen", "is stolen", "stole", "was stole"], 0, "O'tgan majhul: was + stolen."),
      mc("These cars ___ in Asaka.", ["are made", "is made", "made", "are making"], 0, "Ko'plik → are made."),
      tp("Majhulga: They clean the room every day. → The room ___ ___ every day.", ["is cleaned"], "is + cleaned."),
      mc("The book was written ___ a famous poet.", ["from", "by", "with", "of"], 1, "Bajaruvchi → by."),
      tp("Majhulga: Someone broke the window. → The window ___ ___.", ["was broken"], "was + broken."),
      mc("___ the letter sent yesterday?", ["Did", "Was", "Is", "Were"], 1, "O'tgan majhul so'rog'i: Was … sent?"),
    ],
  },
  {
    id: "b1-06", level: "B1", title: "Nisbiy gaplar: who, which, that, where", en: "Defining Relative Clauses", minutes: 25,
    goal: "Ikki gapni bitta qilib, kim yoki nima haqida gapirayotganingizni aniqlashtirish: «Men bilan ishlaydigan qiz».",
    blocks: [
      { t: "table", title: "Qaysi so'z", head: ["So'z", "Kim / nima uchun", "Misol"], rows: [
        ["who", "odamlar", "the woman who lives next door"],
        ["which", "narsa, hayvon", "the phone which I bought"],
        ["that", "odam ham, narsa ham (rasmiy bo'lmagan)", "the film that we watched"],
        ["where", "joy", "the café where we met"],
        ["whose", "egalik (-ning)", "the boy whose father is a pilot"],
      ] },
      { t: "example", items: [
        { en: "That's the teacher who helped me.", uz: "Bu menga yordam bergan o'qituvchi." },
        { en: "I lost the book which you gave me.", uz: "Siz bergan kitobni yo'qotib qo'ydim." },
        { en: "This is the hotel where we stayed.", uz: "Bu biz to'xtagan mehmonxona." },
      ] },
      { t: "rule", title: "who/which/that ni tushirib qoldirish", md: "Agar u gapda **to'ldiruvchi** bo'lsa, tushirish mumkin: *The film (that) we watched was long.*\nAgar **ega** bo'lsa — tushirib bo'lmaydi: *The man **who** called you is here.*" },
      { t: "trap", md: "Olmoshni takrorlamang: «the book which I bought **it**» — xato → **the book which I bought.**" },
    ],
    quiz: [
      mc("The man ___ lives upstairs is a doctor.", ["which", "who", "where", "whose"], 1, "Odam → who."),
      mc("Is this the bag ___ you lost?", ["who", "which", "where", "whose"], 1, "Narsa → which/that."),
      mc("That's the school ___ I studied.", ["which", "who", "where", "whose"], 2, "Joy → where."),
      mc("I met a girl ___ brother plays for the national team.", ["who", "whose", "which", "that"], 1, "Egalik → whose."),
      tp("Bitta gap qiling: The cake was delicious. My mum made it. → The cake ___ my mum made was delicious.", ["that", "which"], "Narsa → that/which."),
      mc("Which is correct?", ["The phone which I bought it is new.", "The phone I bought is new.", "The phone who I bought is new.", "The phone where I bought is new."], 1, "To'ldiruvchi bo'lsa that/which tushirilishi mumkin; it takrorlanmaydi."),
    ],
  },
  {
    id: "b1-07", level: "B1", title: "Gerund va infinitive", en: "Gerund (-ing) vs Infinitive (to + verb)", minutes: 30,
    goal: "Fe'ldan keyin -ing yoki to + fe'l qo'yishni to'g'ri tanlash: enjoy reading, decide to go.",
    blocks: [
      { t: "table", title: "Eng ko'p uchraydiganlar", head: ["+ -ing", "+ to + fe'l"], rows: [
        ["enjoy, finish, mind, avoid", "want, decide, hope, plan"],
        ["suggest, keep, practise, miss", "agree, promise, refuse, manage"],
        ["can't stand, don't mind", "would like, learn, need, afford"],
      ] },
      { t: "rule", title: "-ing yana qayerda", md: "- Predlogdan keyin: interested **in learning**, good **at drawing**, before **leaving**\n- Gap egasi sifatida: **Swimming** is good for you." },
      { t: "example", items: [
        { en: "I enjoy cooking for my friends.", uz: "Do'stlarim uchun ovqat pishirishni yoqtiraman." },
        { en: "We decided to take a taxi.", uz: "Taksi olishga qaror qildik." },
        { en: "She's afraid of flying.", uz: "U samolyotda uchishdan qo'rqadi." },
        { en: "Would you mind opening the window?", uz: "Derazani ochib yubormaysizmi?" },
      ] },
      { t: "rule", title: "Ma'no o'zgaradi: stop, remember, try", md: "- I **stopped smoking.** — chekishni tashladim. / I **stopped to buy** water. — suv olish uchun to'xtadim.\n- **Remember to lock** the door. — (kelajakda) qulflashni unutmang. / I **remember locking** it. — qulflaganim esimda." },
      { t: "trap", md: "«I want going» yoki «I enjoy to read» — xato → **I want to go. I enjoy reading.** Predlogdan keyin hech qachon «to + fe'l» emas: «interested in to learn» → **interested in learning.**" },
    ],
    quiz: [
      mc("I really enjoy ___ in the mountains.", ["to walk", "walking", "walk", "walked"], 1, "enjoy + -ing."),
      mc("They decided ___ a new car.", ["buying", "to buy", "buy", "bought"], 1, "decide + to."),
      mc("She's good at ___ problems.", ["solve", "to solve", "solving", "solved"], 2, "Predlogdan keyin → -ing."),
      mc("Would you mind ___ the door?", ["close", "to close", "closing", "closed"], 2, "mind + -ing."),
      tp("To'ldiring: I hope ___ ___ you soon. (see)", ["to see"], "hope + to."),
      mc("He stopped ___ — he doesn't smoke now.", ["to smoke", "smoking", "smoke", "smoked"], 1, "stop + -ing = tashlamoq."),
      mc("___ is my favourite sport.", ["Swim", "To swimming", "Swimming", "Swims"], 2, "Ega sifatida → -ing."),
    ],
  },
  {
    id: "b1-08", level: "B1", title: "Ko'chirma gap: asoslar", en: "Reported Speech (statements)", minutes: 30,
    goal: "Birovning gapini o'z so'zingiz bilan yetkazish: «U charchaganini aytdi».",
    blocks: [
      { t: "table", title: "Zamon bir qadam orqaga", head: ["To'g'ri gap", "Ko'chirma gap"], rows: [
        ["«I am tired.»", "She said (that) she was tired."],
        ["«I work here.»", "He said he worked there."],
        ["«I'm watching TV.»", "She said she was watching TV."],
        ["«I saw it.»", "He said he had seen it."],
        ["«I will help.»", "She said she would help."],
        ["«I can swim.»", "He said he could swim."],
      ] },
      { t: "table", title: "So'zlar ham o'zgaradi", head: ["To'g'ri gap", "Ko'chirma gap"], rows: [
        ["now", "then"], ["today", "that day"], ["tomorrow", "the next day"], ["yesterday", "the day before"], ["here", "there"], ["this", "that"],
      ] },
      { t: "rule", title: "say va tell", md: "**tell** dan keyin kimga aytilgani bo'ladi: He **told me** (that)… / **say** dan keyin bo'lmaydi: He **said** (that)…\n«He said me» — xato." },
      { t: "tip", md: "Agar gap hozir ham haqiqat bo'lsa yoki aytuvchi hozirgi zamonda (says) bo'lsa, zamon o'zgarmasligi mumkin: *He says he **is** busy.*" },
    ],
    quiz: [
      mc("«I'm hungry,» she said. → She said she ___ hungry.", ["is", "was", "were", "has been"], 1, "am → was."),
      mc("«I will call you,» he said. → He said he ___ call me.", ["will", "would", "can", "is going"], 1, "will → would."),
      mc("He ___ me that he was busy.", ["said", "told", "say", "spoke"], 1, "Kimga → told me."),
      mc("She ___ that she liked the film.", ["told", "said", "told to", "said me"], 1, "say + (that)."),
      tp("«I can drive,» Ali said. → Ali said he ___ drive.", ["could"], "can → could."),
      mc("«I'm leaving tomorrow.» → She said she was leaving ___.", ["tomorrow", "the next day", "yesterday", "the day before"], 1, "tomorrow → the next day."),
      tp("«I live here.» → He said he lived ___.", ["there"], "here → there."),
    ],
  },
  {
    id: "b1-09", level: "B1", title: "Modal fe'llar: taxmin", en: "Modals of Deduction: must, might, can't", minutes: 20,
    goal: "Dalillarga qarab ishonch darajasi bilan taxmin qilish: «U uyda bo'lishi kerak», «bo'lishi mumkin», «bo'lishi mumkin emas».",
    blocks: [
      { t: "table", title: "Ishonch shkalasi", head: ["Modal", "Ishonch", "Misol"], rows: [
        ["must", "~95% ha", "The lights are on. They must be at home."],
        ["might / may / could", "~50%", "She might be at work. I'm not sure."],
        ["can't", "~95% yo'q", "He can't be hungry — he has just eaten."],
      ] },
      { t: "example", items: [
        { en: "You've been travelling all day. You must be tired.", uz: "Kun bo'yi yo'ldasiz. Charchagan bo'lsangiz kerak." },
        { en: "Take an umbrella — it might rain.", uz: "Soyabon oling — yomg'ir yog'ishi mumkin." },
        { en: "That can't be Akmal. He's in London now.", uz: "U Akmal bo'lishi mumkin emas. U hozir Londonda." },
      ] },
      { t: "trap", md: "Taxminda «yo'q» uchun **mustn't** emas, **can't**: «He mustn't be at home» — xato → **He can't be at home.** (mustn't — taqiq ma'nosida.)" },
    ],
    quiz: [
      mc("She's wearing a uniform. She ___ be a nurse.", ["can't", "must", "mustn't", "doesn't"], 1, "Kuchli dalil → must."),
      mc("I'm not sure where Dilnoza is. She ___ be in the library.", ["must", "can't", "might", "has to"], 2, "Ishonch yo'q → might."),
      mc("That ___ be true! It's impossible.", ["must", "might", "can't", "mustn't"], 2, "Imkonsiz → can't."),
      mc("Which means «Ehtimol, u band»?", ["He must be busy.", "He may be busy.", "He can't be busy.", "He has to be busy."], 1, "may/might — ehtimol."),
      tp("To'ldiring: You haven't eaten all day. You ___ be hungry.", ["must"], "Mantiqiy xulosa → must."),
      mc("He ___ be at home — his car isn't here.", ["must", "can't", "has to", "should"], 1, "Dalil inkor tomonga → can't."),
    ],
  },
  {
    id: "b1-10", level: "B1", title: "Question tags va bilvosita so'roqlar", en: "Question Tags & Indirect Questions", minutes: 25,
    goal: "Tasdiqlash so'rash («shunday-a?») va muloyim so'rash: «Aytib bera olasizmi, bekat qayerda?»",
    blocks: [
      { t: "rule", title: "Question tag qoidasi", md: "Gap **tasdiq** → tag **inkor**, gap **inkor** → tag **tasdiq**. Tag gapdagi yordamchi fe'lni oladi:\n- You **are** a student, **aren't you?**\n- She **doesn't** eat meat, **does she?**\n- They **went** home, **didn't they?** (Past Simple → did)" },
      { t: "table", title: "Maxsus holatlar", head: ["Gap", "Tag"], rows: [
        ["I'm right,", "aren't I?"], ["Let's go,", "shall we?"], ["Open the door,", "will you?"], ["Nobody called,", "did they?"],
      ] },
      { t: "rule", title: "Bilvosita so'roq: so'z tartibi", md: "Muloyim kirishdan keyin so'z tartibi **oddiy gapdagidek** bo'ladi va do/does/did tushadi:\n- Where **is the station**? → Could you tell me where **the station is**?\n- What time **does it open**? → Do you know what time **it opens**?\n- Ha/yo'q so'rog'ida **if / whether**: Is she here? → Do you know **if she is** here?" },
      { t: "trap", md: "«Can you tell me where is the bank?» — xato → **where the bank is.** «Do you know what time does it start?» → **what time it starts.**" },
    ],
    quiz: [
      mc("You're from Samarkand, ___?", ["are you", "aren't you", "don't you", "isn't it"], 1, "Tasdiq → inkor tag: aren't you."),
      mc("She can't swim, ___?", ["can she", "can't she", "does she", "is she"], 0, "Inkor → tasdiq tag."),
      mc("They finished the project, ___?", ["haven't they", "didn't they", "did they", "weren't they"], 1, "Past Simple → didn't."),
      mc("I'm late, ___?", ["am I", "aren't I", "isn't I", "don't I"], 1, "I'm → aren't I."),
      mc("Could you tell me where ___?", ["is the bank", "the bank is", "does the bank", "the bank"], 1, "Bilvosita so'roqda oddiy tartib."),
      tp("To'ldiring: Do you know ___ the shop is open? (yoki yo'qmi)", ["if", "whether"], "Ha/yo'q → if/whether."),
      mc("Do you know what time ___?", ["does the film start", "the film starts", "starts the film", "the film does start"], 1, "do/does tushadi, tartib oddiy."),
    ],
  },
];
