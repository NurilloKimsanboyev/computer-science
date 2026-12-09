// READING & WRITING · 1-daraja: tinish belgilari — gap chegaralari (Boundaries)
import type { SatUnit } from "../types";
import { rw } from "../q";

const STD = "Which choice completes the text so that it conforms to the conventions of Standard English?";

export const R1: SatUnit = {
  id: "r1", section: "rw", level: 1,
  title: "Tinish belgilari: gap chegaralari", en: "Boundaries: Punctuation",
  about: "Vergul, nuqtali vergul, ikki nuqta va tire. SAT'da eng ko'p beriladigan grammatika savoli turi — qoidalari aniq, shuning uchun eng tez ball yig'iladigan joy.",
  lessons: [
    {
      id: "r1-1", title: "Nuqtali vergul va ikki nuqta", en: "Semicolons & Colons", minutes: 30,
      goal: "; va : ni qachon ishlatishni aniq bilish va ularni bir-biridan ajratish.",
      blocks: [
        { t: "vocab", items: [
          { en: "semicolon ( ; )", uz: "nuqtali vergul — ikki mustaqil gapni bog'laydi" },
          { en: "colon ( : )", uz: "ikki nuqta — oldingi fikrni tushuntiradi yoki ro'yxat beradi" },
          { en: "independent clause (IC)", uz: "mustaqil gap" },
        ] },
        { t: "rule", title: "Nuqtali vergul (;)", md: "**Qoida:** ikkala tomonida ham **mustaqil gap** bo'lishi shart. Ya'ni ; = nuqta.\n\n✅ *The museum was crowded; we left early.*\n❌ *The museum was crowded; because it was Sunday.* (o'ng tomon to'liq emas)" },
        { t: "rule", title: "Ikki nuqta (:)", md: "**Qoida:** chap tomonda **mustaqil gap** bo'lishi shart. O'ng tomonda — tushuntirish, ro'yxat yoki misol (to'liq gap bo'lishi shart emas).\n\n✅ *The recipe needs three spices: cumin, coriander, and black pepper.*\n✅ *Her goal was clear: to win the olympiad.*\n❌ *The recipe needs: cumin, coriander, and black pepper.* (chap tomon to'liq emas — «needs» dan keyin to'xtab bo'lmaydi)" },
        { t: "example", title: "; yoki : ?", md: "*The results surprised everyone ___ the smallest team won.*\n\nIkkala tomon mustaqil va o'ng tomon chap tomonni **tushuntiradi** (nima ajablantirdi?). Bu holda **ikkalasi ham** grammatik jihatdan to'g'ri — shuning uchun SAT bunday variantlarni bir vaqtda bermaydi. Boshqa variantlarga qarang: odatda farq vergulda bo'ladi." },
        { t: "trap", md: "Ikki nuqta **predlog yoki fe'ldan keyin** darhol kelmaydi: ❌ *such as: …*, ❌ *including: …*, ❌ *are: …*" },
      ],
      quiz: [
        rw("r1-1-q1", "conventions", "Boundaries", 1, "Samarkand's Registan square is framed by three madrasas ______ the oldest was built by Ulugh Beg in the fifteenth century.", STD, ["madrasas, the", "madrasas; the", "madrasas the", "madrasas, and, the"], 1, "Ikkala tomon mustaqil gap → **;**. Faqat vergul — comma splice."),
        rw("r1-1-q2", "conventions", "Boundaries", 1, "The traveler packed only the essentials ______ a map, a water bottle, and a warm jacket.", STD, ["essentials:", "essentials;", "essentials, and", "essentials. A"], 0, "Chap tomon mustaqil, o'ng tomon — ro'yxat (to'liq gap emas) → **:**. Nuqtali vergul o'ng tomonda to'liq gap talab qiladi."),
        rw("r1-1-q3", "conventions", "Boundaries", 2, "The new vaccine requires ______ a freezer kept at −70°C, trained staff, and special shipping boxes.", STD, ["several things:", "several things;", ":", ";"], 0, "«requires» dan keyin darhol : qo'yib bo'lmaydi (fe'ldan keyin). *requires several things* — to'liq gap, undan keyin ro'yxat → **several things:**."),
        rw("r1-1-q4", "conventions", "Boundaries", 2, "Marine biologists were puzzled by the octopus's behavior ______ it repeatedly carried coconut shells across the seafloor and later used them as a shelter.", STD, ["behavior, it", "behavior; it", "behavior it", "behavior, and it,"], 1, "Ikki mustaqil gap → **;** (bu yerda : ham to'g'ri bo'lardi, lekin variantlarda yo'q). Vergul — comma splice, hech narsa — run-on."),
        rw("r1-1-q5", "conventions", "Boundaries", 3, "Researchers studying the ancient city of Afrasiyab discovered something unexpected beneath the ruins ______ a network of clay pipes that once carried water to homes across the city.", STD, ["ruins;", "ruins:", "ruins, and", "ruins, which"], 1, "Chap tomon to'liq, o'ng tomon — «something unexpected» nima ekanini tushuntiradi va to'liq gap emas (fe'li yo'q: *a network… that once carried*). → **:**. Nuqtali vergul o'ng tomonda to'liq gapni talab qiladi."),
      ],
      remedial: [
        { t: "text", md: "Eslab qolish uchun rasm:\n\n**;** — bu **ko'prik**: ikki teng qirg'oqni (ikki to'liq gapni) bog'laydi.\n**:** — bu **eshik**: oldida to'liq xona (to'liq gap), ortida esa nima bo'lishidan qat'i nazar — ro'yxat, so'z, gap — «mana bu» deb ko'rsatadi." },
        { t: "rule", title: "Tez tekshiruv", md: "- **;** dan oldin to'liq gap? Keyin ham to'liq gap? Ikkalasi «ha» → ✅\n- **:** dan oldin to'liq gap? «Ha» → ✅ (keyingi qism muhim emas)\n- **:** dan oldin *such as, including, are, is, of* bo'lsa → ❌" },
      ],
      remedialQuiz: [
        rw("r1-1-r1", "conventions", "Boundaries", 1, "The shop sells three kinds of bread ______ non, patir, and lochira.", STD, ["bread:", "bread;", "bread, and", "bread. Non,"], 0, "Chap tomon to'liq, o'ng tomon — ro'yxat → **:**."),
        rw("r1-1-r2", "conventions", "Boundaries", 1, "The train was delayed by two hours ______ the passengers waited patiently in the station.", STD, ["hours, the", "hours; the", "hours the", "hours: and the"], 1, "Ikkala tomon to'liq gap → **;**."),
        rw("r1-1-r3", "conventions", "Boundaries", 2, "The festival featured musicians from many countries, including ______ Kazakhstan, Turkey, and Japan.", STD, ["Uzbekistan:", "Uzbekistan;", ": Uzbekistan,", "Uzbekistan,"], 3, "«including» dan keyin darhol ro'yxat boshlanadi, hech qanday belgi kerak emas → **Uzbekistan,** (ro'yxatning birinchi elementi va vergul)."),
      ],
    },
    {
      id: "r1-2", title: "Vergul: qo'shimcha ma'lumot va ro'yxat", en: "Commas: Nonessential Elements & Lists", minutes: 30,
      goal: "Qo'shimcha (nonessential) ma'lumotni vergul juftligi bilan ajratish, keraksiz vergullarni olib tashlash.",
      blocks: [
        { t: "vocab", items: [
          { en: "nonessential element", uz: "qo'shimcha ma'lumot — olib tashlasa ham gap to'liq va ma'nosi saqlanadi" },
          { en: "essential element", uz: "zarur ma'lumot — olib tashlasa ma'no o'zgaradi" },
          { en: "appositive", uz: "izohlovchi ot: *my teacher, Mr. Karimov,*" },
          { en: "Oxford comma", uz: "ro'yxatdagi «and» oldidagi vergul" },
        ] },
        { t: "rule", title: "Vergul juftligi qoidasi", md: "Qo'shimcha ma'lumot gapning o'rtasida bo'lsa, **ikki tomondan** bir xil belgi bilan ajratiladi: **, … ,** yoki **— … —** yoki **( … )**.\n\n✅ *Alisher Navoi, a fifteenth-century poet, wrote in Chagatai.*\n❌ *Alisher Navoi, a fifteenth-century poet wrote in Chagatai.* (ikkinchi vergul yo'q)\n❌ *Alisher Navoi, a fifteenth-century poet — wrote…* (belgilar har xil)" },
        { t: "rule", title: "Olib tashlash testi", md: "Vergullar orasidagi qismni olib tashlang. Gap hali ham grammatik to'g'ri va ma'nosi saqlanganmi? Ha → vergullar to'g'ri.\n\n*The scientist, who won the prize, spoke first.* → *The scientist spoke first.* ✓" },
        { t: "rule", title: "Vergul qo'yilmaydigan joylar", md: "- Ega va kesim orasida: ❌ *The tallest building in the city, is new.*\n- Fe'l va to'ldiruvchi orasida: ❌ *She studied, the data.*\n- **that** oldidan: ❌ *the book, that I read*\n- Predlog va oti orasida: ❌ *in, the morning*\n- Ism juda zarur bo'lsa: *the novelist **Abdulla Qodiriy*** (qaysi yozuvchi? — zarur, vergul yo'q)" },
        { t: "trap", md: "SAT ko'p hollarda **eng kam vergulli** variantni to'g'ri qiladi. Har bir vergul uchun aniq qoida ayta olmasangiz — u ortiqcha." },
      ],
      quiz: [
        rw("r1-2-q1", "conventions", "Nonessential elements", 1, "Ibn Sina ______ wrote a medical encyclopedia that was used in Europe for centuries.", STD, [", a physician from Bukhara,", ", a physician from Bukhara", "a physician from Bukhara,", "; a physician from Bukhara,"], 0, "*a physician from Bukhara* — qo'shimcha ma'lumot (olib tashlansa ham gap to'liq). Ikki tomondan vergul kerak → **, a physician from Bukhara,**"),
        rw("r1-2-q2", "conventions", "Unnecessary commas", 1, "The tallest minaret in ______ was completed in 1127.", STD, ["Bukhara, the Kalyan Minaret,", "Bukhara, the Kalyan Minaret", "Bukhara the Kalyan Minaret,", "Bukhara the, Kalyan Minaret"], 0, "*the Kalyan Minaret* — izohlovchi (appositive), qo'shimcha ma'lumot → juft vergul. B — ikkinchi vergul yo'q; C — birinchi yo'q; D — ma'nosiz vergul."),
        rw("r1-2-q3", "conventions", "Unnecessary commas", 2, "The map that the explorers drew over three ______ a river that no longer exists.", STD, ["years, shows", "years shows", "years, show", "years; show"], 1, "Ega — *The map* (birlik → *shows*). *that the explorers drew over three years* — zarur qism (qaysi xarita?), vergulsiz. Ega va kesim orasida vergul bo'lmaydi → **years shows**."),
        rw("r1-2-q4", "conventions", "Nonessential elements", 2, "The Amu Darya — once one of the two main rivers feeding the Aral ______ now often fails to reach the sea at all.", STD, ["Sea —", "Sea,", "Sea", "Sea;"], 0, "Qo'shimcha qism **tire** bilan ochilgan → **tire** bilan yopilishi shart. Belgilar juft va bir xil bo'lishi kerak."),
        rw("r1-2-q5", "conventions", "Unnecessary commas", 3, "In 2019, the astronomer ______ published a study showing that some exoplanets may have water vapor in their atmospheres.", STD, ["Angelos Tsiaras", "Angelos Tsiaras,", ", Angelos Tsiaras,", ", Angelos Tsiaras"], 0, "*the astronomer Angelos Tsiaras* — ism zarur (qaysi astronom?), shuning uchun vergul qo'yilmaydi. «the astronomer» umumiy so'z, ism uni aniqlaydi."),
      ],
      remedial: [
        { t: "text", md: "Vergul juftligini **qavs** deb tasavvur qiling. Qavs ochilsa, albatta yopiladi. *Navoi, (a poet,) wrote…* — ikkala vergul qavsning ikki tomoni." },
        { t: "rule", title: "«the» testi — ism zarurmi?", md: "- *the poet Navoi* — «the poet» juda ko'p, ism kerak → **vergulsiz**\n- *Navoi, the poet,* — Navoi yagona, «the poet» qo'shimcha → **vergul bilan**\n\nQoida: **umumiy so'z + ism** → vergulsiz; **ism + izoh** → vergul bilan." },
        { t: "tip", md: "Variantlar faqat vergullar bilan farq qilsa, har bir vergulni **barmoq bilan yopib** o'qing va «bu vergul nima uchun turibdi?» deb so'rang. Sababini ayta olmasangiz — olib tashlang." },
      ],
      remedialQuiz: [
        rw("r1-2-r1", "conventions", "Nonessential elements", 1, "My grandmother ______ still bakes bread every morning.", STD, ["who is eighty years old", ", who is eighty years old,", ", who is eighty years old", "who is eighty years old,"], 1, "*who is eighty years old* — qo'shimcha (buvim baribir bitta). Juft vergul kerak."),
        rw("r1-2-r2", "conventions", "Unnecessary commas", 1, "The students who finished the test early ______ allowed to leave.", STD, ["were", ", were", "were,", "; were"], 0, "*who finished the test early* — zarur (qaysi talabalar?). Ega va kesim orasida vergul yo'q → **were**."),
        rw("r1-2-r3", "conventions", "Unnecessary commas", 2, "The composer ______ wrote the music for the opera \"Layli and Majnun.\"", STD, ["Uzeyir Hajibeyov", ", Uzeyir Hajibeyov,", "Uzeyir Hajibeyov,", ", Uzeyir Hajibeyov"], 0, "*The composer + ism* — ism zarur → vergulsiz."),
      ],
    },
  ],
};
