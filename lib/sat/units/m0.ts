// MATH · 0-daraja: arifmetika va algebra asoslari (noldan boshlovchilar uchun)
import type { SatUnit } from "../types";
import { mc, spr } from "../q";

export const M0: SatUnit = {
  id: "m0", section: "math", level: 0,
  title: "Arifmetika va algebra asoslari", en: "Arithmetic & Algebra Foundations",
  about: "Amallar tartibi, manfiy sonlar, kasr va foizlar, o'zgaruvchi va ifoda. SAT matematikasining poydevori — shu modulsiz keyingi mavzular qiyin bo'ladi.",
  lessons: [
    /* ───────────── 1 ───────────── */
    {
      id: "m0-1", title: "Amallar tartibi va manfiy sonlar", en: "Order of Operations & Negative Numbers", minutes: 25,
      goal: "Har qanday sonli ifodani to'g'ri tartibda hisoblash va manfiy sonlar bilan xatosiz ishlash.",
      blocks: [
        { t: "vocab", items: [
          { en: "expression", uz: "ifoda (masalan, 3 + 4·2)" },
          { en: "order of operations", uz: "amallar tartibi" },
          { en: "negative number", uz: "manfiy son" },
          { en: "absolute value |x|", uz: "modul — sonning 0 dan masofasi" },
          { en: "exponent", uz: "daraja (ko'rsatkich)" },
        ] },
        { t: "rule", title: "Amallar tartibi — PEMDAS", md: "1. **P**arentheses — avval qavs ichi\n2. **E**xponents — keyin daraja ($2^{3}$, $5^{2}$)\n3. **M**ultiplication / **D**ivision — ko'paytirish va bo'lish, **chapdan o'ngga**\n4. **A**ddition / **S**ubtraction — qo'shish va ayirish, **chapdan o'ngga**" },
        { t: "example", title: "Misol", md: "$3 + 4 \\times 2^{2} - 6$\n\nDaraja: $2^{2} = 4$ → $3 + 4 \\times 4 - 6$\nKo'paytirish: $4 \\times 4 = 16$ → $3 + 16 - 6$\nChapdan o'ngga: $19 - 6 = 13$" },
        { t: "rule", title: "Manfiy sonlar qoidalari", md: "- Ishoralari bir xil ikki son ko'paytmasi (yoki bo'linmasi) — **musbat**: $(-3)(-4) = 12$\n- Ishoralari har xil — **manfiy**: $(-3)(4) = -12$\n- Manfiy sonni ayirish = musbatni qo'shish: $5 - (-2) = 5 + 2 = 7$\n- $|-7| = 7$, $|7| = 7$ — modul doim 0 yoki musbat" },
        { t: "trap", md: "$-3^{2}$ va $(-3)^{2}$ bir xil emas! $-3^{2} = -(3 \\cdot 3) = -9$, lekin $(-3)^{2} = (-3)(-3) = 9$. Daraja faqat o'zi yopishgan narsaga ta'sir qiladi." },
        { t: "tip", md: "SAT'da kalkulyator butun Math bo'limida ruxsat etilgan, lekin oddiy hisoblarni qo'lda tez bajarish vaqtni tejaydi. Kalkulyatorga kiritganda ham qavslarni o'zingiz to'g'ri qo'yishingiz kerak." },
      ],
      quiz: [
        mc("m0-1-q1", "algebra", "Order of operations", 1, "What is the value of $8 - 2 \\times 3$?", ["18", "2", "14", "-2"], 1, "Avval ko'paytirish: $2 \\times 3 = 6$, keyin $8 - 6 = 2$. 18 chiqqan bo'lsa, ayirishni birinchi bajargansiz."),
        mc("m0-1-q2", "algebra", "Negative numbers", 1, "What is the value of $(-4)(-5) + (-6)$?", ["-26", "14", "26", "-14"], 1, "$(-4)(-5) = 20$ (ishoralar bir xil → musbat). $20 + (-6) = 14$."),
        mc("m0-1-q3", "algebra", "Exponents", 1, "What is the value of $-2^{4}$?", ["16", "-16", "-8", "8"], 1, "Daraja faqat 2 ga tegishli: $2^{4} = 16$, oldidagi minus qoladi → $-16$."),
        spr("m0-1-q4", "algebra", "Order of operations", 2, "What is the value of $(12 - 4)^{2} \\div 4 + 3$?", ["19"], "Qavs: $12 - 4 = 8$. Daraja: $8^{2} = 64$. Bo'lish: $64 \\div 4 = 16$. Qo'shish: $16 + 3 = 19$."),
        mc("m0-1-q5", "algebra", "Absolute value", 2, "What is the value of $|3 - 10| - |-2|$?", ["5", "9", "-9", "-5"], 0, "$|3 - 10| = |-7| = 7$, $|-2| = 2$. $7 - 2 = 5$."),
      ],
      remedial: [
        { t: "text", md: "Keling, boshqa yo'l bilan ko'ramiz. Ifodani **qavatlarga** ajrating: har qadamda faqat **bitta** amalni bajaring va ifodani qaytadan yozing. Hech qachon ikki qadamni boshda bajarmang." },
        { t: "example", title: "Qadam-baqadam", md: "$20 - 3 \\times (1 + 2)^{2}$\n\n1) Qavs: $1 + 2 = 3$ → $20 - 3 \\times 3^{2}$\n2) Daraja: $3^{2} = 9$ → $20 - 3 \\times 9$\n3) Ko'paytirish: $3 \\times 9 = 27$ → $20 - 27$\n4) Ayirish: $20 - 27 = -7$" },
        { t: "rule", title: "Manfiy sonlarni son o'qida tasavvur qiling", md: "- Musbat qo'shish — o'ngga yurish, ayirish — chapga yurish.\n- $-3 + 5$: −3 dan 5 qadam o'ngga → $2$.\n- $-3 - 5$: −3 dan 5 qadam chapga → $-8$.\n- Ko'paytirishda: minuslar sonini sanang. Juft bo'lsa — musbat, toq bo'lsa — manfiy. $(-1)(-2)(-3)$ — 3 ta minus → $-6$." },
      ],
      remedialQuiz: [
        mc("m0-1-r1", "algebra", "Order of operations", 1, "What is the value of $10 - 2 \\times (1 + 3)$?", ["32", "2", "-2", "16"], 1, "Qavs: $4$. Ko'paytirish: $2 \\times 4 = 8$. $10 - 8 = 2$."),
        mc("m0-1-r2", "algebra", "Negative numbers", 1, "What is the value of $-3 - 5$?", ["2", "-2", "-8", "8"], 2, "−3 dan 5 qadam chapga: $-8$."),
        spr("m0-1-r3", "algebra", "Negative numbers", 1, "What is the value of $(-1)(-2)(-3)$?", ["-6"], "Uchta minus (toq) → natija manfiy: $-6$."),
      ],
      challenge: [
        spr("m0-1-c1", "algebra", "Order of operations", 3, "What is the value of $\\frac{(-3)^{2} - 2^{3}}{|-1 - 4|} \\times 10$?", ["2"], "Surat: $9 - 8 = 1$. Maxraj: $|-5| = 5$. $\\frac{1}{5} \\times 10 = 2$."),
      ],
    },

    /* ───────────── 2 ───────────── */
    {
      id: "m0-2", title: "Kasrlar, o'nli kasrlar va foizlar", en: "Fractions, Decimals & Percents", minutes: 30,
      goal: "Kasrlar ustida amallar bajarish, kasr ↔ o'nli kasr ↔ foiz o'rtasida tez almashtirish.",
      blocks: [
        { t: "vocab", items: [
          { en: "fraction", uz: "oddiy kasr ($\\frac{3}{4}$)" },
          { en: "numerator / denominator", uz: "surat / maxraj" },
          { en: "decimal", uz: "o'nli kasr (0.75)" },
          { en: "percent", uz: "foiz — 100 dan qism" },
          { en: "reciprocal", uz: "teskari son ($\\frac{2}{3}$ → $\\frac{3}{2}$)" },
        ] },
        { t: "rule", title: "Kasrlar ustida amallar", md: "- Qo'shish/ayirish: **umumiy maxraj** kerak. $\\frac{1}{3} + \\frac{1}{4} = \\frac{4}{12} + \\frac{3}{12} = \\frac{7}{12}$\n- Ko'paytirish: surat × surat, maxraj × maxraj. $\\frac{2}{3} \\times \\frac{3}{5} = \\frac{6}{15} = \\frac{2}{5}$\n- Bo'lish: ikkinchisini **teskarisiga** ko'paytiring. $\\frac{2}{3} \\div \\frac{4}{5} = \\frac{2}{3} \\times \\frac{5}{4} = \\frac{10}{12} = \\frac{5}{6}$" },
        { t: "rule", title: "Kasr ↔ o'nli ↔ foiz", md: "- $\\frac{3}{4} = 3 \\div 4 = 0.75 = 75\\%$\n- Foizdan o'nli kasrga: 100 ga bo'ling. $8\\% = 0.08$\n- **x ning p foizi** = $\\frac{p}{100} \\times x$. Masalan, 80 ning 15% i: $0.15 \\times 80 = 12$" },
        { t: "example", title: "SAT uslubidagi misol", md: "Do'konda 40 000 so'mlik kitobga 25% chegirma. Yangi narx?\n\nChegirma: $0.25 \\times 40000 = 10000$. Yangi narx: $40000 - 10000 = 30000$.\n**Tezroq yo'l:** 25% chegirma = narxning 75% i qoladi → $0.75 \\times 40000 = 30000$." },
        { t: "tip", md: "SAT'da javobni o'zingiz yozadigan savollarda (student-produced response) kasr ham, o'nli kasr ham qabul qilinadi: $\\frac{3}{4}$ ni `3/4` yoki `.75` deb yozish mumkin. Aralash sonni (masalan, 1 ½) **yozmang** — `3/2` yoki `1.5` yozing." },
        { t: "trap", md: "«20% ga oshdi, keyin 20% ga kamaydi» — boshlang'ich qiymatga qaytmaydi! $100 \\to 120 \\to 96$. Ikkinchi foiz yangi qiymatdan olinadi." },
      ],
      quiz: [
        mc("m0-2-q1", "algebra", "Fractions", 1, "What is $\\frac{2}{5} + \\frac{1}{2}$?", ["$\\frac{3}{7}$", "$\\frac{9}{10}$", "$\\frac{3}{10}$", "$\\frac{1}{5}$"], 1, "Umumiy maxraj 10: $\\frac{4}{10} + \\frac{5}{10} = \\frac{9}{10}$. $\\frac{3}{7}$ — surat va maxrajlarni alohida qo'shish xatosi."),
        mc("m0-2-q2", "algebra", "Fractions", 1, "What is $\\frac{3}{4} \\div \\frac{3}{8}$?", ["$\\frac{9}{32}$", "$\\frac{1}{2}$", "2", "$\\frac{32}{9}$"], 2, "Teskarisiga ko'paytiramiz: $\\frac{3}{4} \\times \\frac{8}{3} = \\frac{24}{12} = 2$."),
        spr("m0-2-q3", "data", "Percentages", 1, "What is 35% of 60?", ["21"], "$0.35 \\times 60 = 21$."),
        mc("m0-2-q4", "data", "Percentages", 2, "A jacket originally priced at \\$80 is on sale for 15% off. What is the sale price, in dollars?", ["\\$12", "\\$65", "\\$68", "\\$72"], 2, "15% chegirma → 85% qoladi: $0.85 \\times 80 = 68$. \\$12 — bu chegirmaning o'zi, narx emas."),
        spr("m0-2-q5", "data", "Percentages", 2, "A number is increased by 10% and then the result is decreased by 10%. If the original number was 200, what is the final number?", ["198"], "$200 \\times 1.1 = 220$, keyin $220 \\times 0.9 = 198$. 200 ga qaytmaydi — tuzoq."),
      ],
      remedial: [
        { t: "text", md: "Kasrni **pitsa** deb tasavvur qiling. $\\frac{3}{4}$ — pitsa 4 bo'lakka bo'lingan, siz 3 bo'lagini oldingiz. Bo'laklar o'lchami bir xil bo'lmasa (maxrajlar har xil), ularni qo'shib bo'lmaydi — avval bir xil o'lchamga keltiramiz." },
        { t: "example", title: "Umumiy maxraj — sekin", md: "$\\frac{1}{2} + \\frac{1}{3}$\n\n2 va 3 ga bo'linadigan eng kichik son — 6.\n$\\frac{1}{2} = \\frac{3}{6}$ (surat va maxrajni 3 ga ko'paytirdik)\n$\\frac{1}{3} = \\frac{2}{6}$ (2 ga ko'paytirdik)\n$\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$" },
        { t: "rule", title: "Foizni «1% usuli» bilan topish", md: "- 1% = sonni 100 ga bo'lish. 60 ning 1% i = 0.6\n- 35% = 35 × 1% = $35 \\times 0.6 = 21$\n- 10% = sonni 10 ga bo'lish: 80 ning 10% i = 8, 5% i = 4 → 15% = 12" },
      ],
      remedialQuiz: [
        mc("m0-2-r1", "algebra", "Fractions", 1, "What is $\\frac{1}{2} + \\frac{1}{3}$?", ["$\\frac{2}{5}$", "$\\frac{5}{6}$", "$\\frac{1}{6}$", "$\\frac{2}{6}$"], 1, "$\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$."),
        spr("m0-2-r2", "data", "Percentages", 1, "What is 20% of 45?", ["9"], "10% = 4.5, 20% = 9."),
        mc("m0-2-r3", "algebra", "Fractions", 1, "Which decimal is equal to $\\frac{3}{5}$?", ["0.35", "0.53", "0.6", "1.67"], 2, "$3 \\div 5 = 0.6$."),
      ],
      challenge: [
        spr("m0-2-c1", "data", "Percentages", 3, "The price of a phone rose by 25% in January and then fell by 20% in February. The final price is what percent of the original price?", ["100"], "$1.25 \\times 0.80 = 1.00$ — narx aynan boshlang'ich qiymatga qaytdi: 100%."),
      ],
    },

    /* ───────────── 3 ───────────── */
    {
      id: "m0-3", title: "O'zgaruvchi va algebraik ifodalar", en: "Variables & Algebraic Expressions", minutes: 30,
      goal: "Harf (o'zgaruvchi) nima ekanini tushunish, ifodaga son qo'yib hisoblash va o'xshash hadlarni birlashtirish.",
      blocks: [
        { t: "vocab", items: [
          { en: "variable", uz: "o'zgaruvchi — noma'lum son o'rnidagi harf (x, y, n)" },
          { en: "coefficient", uz: "koeffitsiyent — harf oldidagi son (5x da 5)" },
          { en: "constant", uz: "o'zgarmas son (harfsiz)" },
          { en: "like terms", uz: "o'xshash hadlar — harfi va darajasi bir xil (3x va 7x)" },
          { en: "evaluate", uz: "qiymatini hisoblash" },
          { en: "distributive property", uz: "taqsimot qonuni: $a(b + c) = ab + ac$" },
        ] },
        { t: "text", md: "**O'zgaruvchi** — bu hali noma'lum son uchun «quti». $3x$ degani «3 marta x», ya'ni $3 \\times x$. Agar $x = 4$ bo'lsa, $3x = 12$." },
        { t: "example", title: "Qiymatini hisoblash (evaluate)", md: "$x = -2$ bo'lsa, $x^{2} - 3x + 1$ = ?\n\nHar bir x o'rniga **qavs ichida** $(-2)$ qo'yamiz:\n$(-2)^{2} - 3(-2) + 1 = 4 + 6 + 1 = 11$" },
        { t: "rule", title: "O'xshash hadlarni birlashtirish", md: "- $3x + 5x = 8x$ (faqat koeffitsiyentlar qo'shiladi)\n- $4x + 2y - x + 3y = 3x + 5y$\n- $x^{2}$ va $x$ — o'xshash emas! $2x^{2} + 3x$ ni soddalashtirib bo'lmaydi." },
        { t: "rule", title: "Qavsni ochish (distribute)", md: "$a(b + c) = ab + ac$\n\n$3(2x - 5) = 6x - 15$\n$-2(x - 4) = -2x + 8$ ← minus ikkinchi hadga ham tegadi!" },
        { t: "trap", md: "Eng ko'p uchraydigan xato: $-(x - 3)$ ni $-x - 3$ deb yozish. To'g'risi: $-x + 3$. Qavs oldidagi minus **har bir** hadning ishorasini o'zgartiradi." },
      ],
      quiz: [
        spr("m0-3-q1", "algebra", "Evaluating expressions", 1, "If $x = 3$, what is the value of $4x - 7$?", ["5"], "$4 \\cdot 3 - 7 = 12 - 7 = 5$."),
        mc("m0-3-q2", "algebra", "Combining like terms", 1, "Which expression is equivalent to $5x + 3 - 2x + 4$?", ["$3x + 7$", "$7x + 7$", "$3x - 1$", "$10x$"], 0, "$5x - 2x = 3x$, $3 + 4 = 7$ → $3x + 7$."),
        mc("m0-3-q3", "advanced", "Distributive property", 2, "Which expression is equivalent to $-3(2x - 4)$?", ["$-6x - 12$", "$-6x + 12$", "$6x - 12$", "$-6x - 4$"], 1, "$-3 \\cdot 2x = -6x$, $-3 \\cdot (-4) = +12$. Minus ikkinchi hadga ham tegadi."),
        spr("m0-3-q4", "algebra", "Evaluating expressions", 2, "If $a = -2$, what is the value of $a^{2} - 5a$?", ["14"], "$(-2)^{2} - 5(-2) = 4 + 10 = 14$."),
        mc("m0-3-q5", "advanced", "Equivalent expressions", 2, "Which expression is equivalent to $2(x + 3) - (x - 5)$?", ["$x + 1$", "$x + 11$", "$3x + 1$", "$x - 2$"], 1, "$2x + 6 - x + 5 = x + 11$. Ikkinchi qavs oldidagi minus $-5$ ni $+5$ ga aylantiradi."),
      ],
      remedial: [
        { t: "text", md: "Harflarni **meva** deb tasavvur qiling: $x$ — olma, $y$ — nok. $3x + 5x$ = 3 olma + 5 olma = 8 olma. Lekin $3x + 2y$ = 3 olma + 2 nok — ularni bitta songa birlashtirib bo'lmaydi." },
        { t: "example", title: "Qavsni ochishni o'qlar bilan", md: "$-2(x - 4)$\n\n−2 ni **birinchi** hadga ko'paytiramiz: $-2 \\cdot x = -2x$\n−2 ni **ikkinchi** hadga ko'paytiramiz: $-2 \\cdot (-4) = +8$\nNatija: $-2x + 8$" },
        { t: "tip", md: "Son qo'yishda har doim **qavs** ishlating: $x = -3$ bo'lsa, $x^{2}$ → $(-3)^{2} = 9$. Qavssiz yozsangiz, $-3^{2} = -9$ degan xatoga tushasiz." },
      ],
      remedialQuiz: [
        mc("m0-3-r1", "algebra", "Combining like terms", 1, "Which expression is equivalent to $4y + 2 + 3y$?", ["$9y$", "$7y + 2$", "$7y^{2} + 2$", "$4y + 5$"], 1, "$4y + 3y = 7y$, 2 qoladi."),
        mc("m0-3-r2", "advanced", "Distributive property", 1, "Which expression is equivalent to $5(x - 2)$?", ["$5x - 2$", "$5x - 10$", "$5x + 10$", "$x - 10$"], 1, "$5 \\cdot x - 5 \\cdot 2 = 5x - 10$."),
        spr("m0-3-r3", "algebra", "Evaluating expressions", 1, "If $x = -3$, what is the value of $x^{2}$?", ["9"], "$(-3)^{2} = 9$."),
      ],
      challenge: [
        spr("m0-3-c1", "advanced", "Equivalent expressions", 3, "The expression $3(2x - 1) - 2(x - k)$ is equivalent to $4x + 5$. What is the value of $k$?", ["4"], "$6x - 3 - 2x + 2k = 4x + (2k - 3)$. $2k - 3 = 5$ → $k = 4$."),
      ],
    },
  ],
};
