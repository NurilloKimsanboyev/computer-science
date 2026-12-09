// MATH · 1-daraja: chiziqli tenglamalar va tengsizliklar
import type { SatUnit } from "../types";
import { mc, spr } from "../q";

export const M1: SatUnit = {
  id: "m1", section: "math", level: 1,
  title: "Chiziqli tenglamalar va tengsizliklar", en: "Linear Equations & Inequalities",
  about: "Bir noma'lumli tenglamani yechish, so'z masalasini tenglamaga aylantirish va tengsizliklar. SAT Algebra savollarining katta qismi shu mavzuga tayanadi.",
  lessons: [
    {
      id: "m1-1", title: "Bir noma'lumli chiziqli tenglama", en: "Linear Equations in One Variable", minutes: 30,
      goal: "$ax + b = c$ ko'rinishidagi va qavsli tenglamalarni 3–4 qadamda yechish va javobni tekshirish.",
      blocks: [
        { t: "vocab", items: [
          { en: "equation", uz: "tenglama — ikki tomoni teng bo'lgan ifoda" },
          { en: "solve for x", uz: "x ni topish" },
          { en: "solution", uz: "yechim — tenglikni to'g'ri qiladigan qiymat" },
          { en: "isolate", uz: "yolg'iz qoldirish (x ni bir tomonga ajratish)" },
          { en: "inverse operation", uz: "teskari amal (+ ↔ −, × ↔ ÷)" },
        ] },
        { t: "text", md: "Tenglamani **tarozi** deb tasavvur qiling: ikki pallasi teng. Bir tomondan nima qilsangiz, ikkinchi tomondan ham **xuddi shuni** qilishingiz kerak — shunda tarozi muvozanatda qoladi." },
        { t: "rule", title: "4 qadamli reja", md: "1. Qavslarni oching (distribute)\n2. Har tomonda o'xshash hadlarni birlashtiring\n3. x li hadlarni bir tomonga, sonlarni ikkinchi tomonga o'tkazing\n4. x oldidagi koeffitsiyentga bo'ling" },
        { t: "example", title: "Misol", md: "$3(x - 2) + 4 = x + 10$\n\n1) $3x - 6 + 4 = x + 10$\n2) $3x - 2 = x + 10$\n3) $3x - x = 10 + 2$ → $2x = 12$\n4) $x = 6$\n\n**Tekshirish:** $3(6 - 2) + 4 = 16$ va $6 + 10 = 16$ ✓" },
        { t: "rule", title: "Kasrli tenglama — maxrajdan qutuling", md: "$\\frac{x}{3} + 2 = 5$ → ikki tomonni 3 ga ko'paytiring: $x + 6 = 15$ → $x = 9$" },
        { t: "tip", md: "SAT ko'pincha x ni emas, **ifodani** so'raydi: «$2x + 1$ ning qiymati qancha?». Avval x ni toping, keyin so'ralgan ifodani hisoblang. Ba'zan ifodani to'g'ridan-to'g'ri ko'rish mumkin: $4x + 2 = 10$ bo'lsa, $2x + 1 = 5$ (ikkiga bo'ldik)." },
        { t: "trap", md: "Javob variantlarida ko'pincha **oraliq** natija turadi (masalan, $2x = 12$ dagi 12). Savol nimani so'rayotganini oxirida yana bir bor o'qing." },
      ],
      quiz: [
        spr("m1-1-q1", "algebra", "Linear equations in one variable", 1, "If $5x - 7 = 18$, what is the value of $x$?", ["5"], "$5x = 25$ → $x = 5$."),
        mc("m1-1-q2", "algebra", "Linear equations in one variable", 1, "What value of $x$ satisfies $2(x + 4) = 3x - 1$?", ["3", "5", "7", "9"], 3, "$2x + 8 = 3x - 1$ → $8 + 1 = 3x - 2x$ → $x = 9$."),
        spr("m1-1-q3", "algebra", "Linear equations in one variable", 2, "If $\\frac{x}{4} - 3 = 2$, what is the value of $x$?", ["20"], "$\\frac{x}{4} = 5$ → $x = 20$."),
        mc("m1-1-q4", "algebra", "Linear equations in one variable", 2, "If $6x + 3 = 21$, what is the value of $2x + 1$?", ["3", "7", "9", "21"], 1, "Ikki tomonni 3 ga bo'ling: $2x + 1 = 7$. Yoki $x = 3$ → $2 \\cdot 3 + 1 = 7$."),
        mc("m1-1-q5", "algebra", "Number of solutions", 3, "How many solutions does the equation $4(x - 1) = 4x - 4$ have?", ["Zero", "Exactly one", "Exactly two", "Infinitely many"], 3, "Chap tomon: $4x - 4$, o'ng tomon ham $4x - 4$. Ikkala tomon bir xil — har qanday x mos keladi → cheksiz ko'p yechim. Agar $4x - 4 = 4x + 1$ bo'lganida — yechim yo'q bo'lardi."),
      ],
      remedial: [
        { t: "text", md: "Keling, tenglamani **orqaga qaytish** usuli bilan yechamiz. $5x - 7 = 18$ degani: «x ni 5 ga ko'paytirdik, keyin 7 ni ayirdik va 18 chiqdi». Orqaga qaytamiz: avval 7 ni **qo'shamiz** (25), keyin 5 ga **bo'lamiz** (5)." },
        { t: "example", title: "Har qadamda ikkala tomon", md: "$2(x + 4) = 3x - 1$\n\nQavsni ochamiz: $2x + 8 = 3x - 1$\nIkkala tomondan $2x$ ni ayiramiz: $8 = x - 1$\nIkkala tomonga 1 qo'shamiz: $9 = x$" },
        { t: "tip", md: "Shubha bo'lsa — **variantlarni qo'yib ko'ring** (backsolving). Ko'p tanlovli savolda har bir variantni tenglamaga qo'ysangiz, to'g'risi tenglikni bajaradi. Bu SAT'da ruxsat etilgan va ishonchli usul." },
      ],
      remedialQuiz: [
        spr("m1-1-r1", "algebra", "Linear equations in one variable", 1, "If $3x + 4 = 19$, what is the value of $x$?", ["5"], "$3x = 15$ → $x = 5$."),
        mc("m1-1-r2", "algebra", "Linear equations in one variable", 1, "What value of $x$ satisfies $x - 8 = 2x - 13$?", ["-5", "5", "21", "-21"], 1, "$-8 + 13 = 2x - x$ → $x = 5$."),
        spr("m1-1-r3", "algebra", "Linear equations in one variable", 2, "If $\\frac{x + 2}{3} = 4$, what is the value of $x$?", ["10"], "$x + 2 = 12$ → $x = 10$."),
      ],
      challenge: [
        spr("m1-1-c1", "algebra", "Number of solutions", 3, "In the equation $3(2x + k) = 6x + 12$, $k$ is a constant. If the equation has infinitely many solutions, what is the value of $k$?", ["4"], "$6x + 3k = 6x + 12$. Cheksiz yechim uchun ikki tomon bir xil bo'lishi kerak: $3k = 12$ → $k = 4$."),
      ],
    },
    {
      id: "m1-2", title: "So'z masalasidan tenglamaga", en: "Translating Word Problems into Equations", minutes: 35,
      goal: "Ingliz tilidagi matnli masalani o'qib, o'zgaruvchi tanlash, tenglama tuzish va yechish.",
      blocks: [
        { t: "vocab", items: [
          { en: "is / equals", uz: "= (teng)" },
          { en: "more than / increased by", uz: "+ (ko'proq, oshgan)" },
          { en: "less than / decreased by", uz: "− (kamroq, kamaygan)" },
          { en: "times / product / of", uz: "× (marta, ko'paytma)" },
          { en: "per / ratio / quotient", uz: "÷ (har biri uchun, bo'linma)" },
          { en: "flat fee", uz: "bir martalik to'lov (o'zgarmas)" },
        ] },
        { t: "trap", md: "«5 **less than** x» — bu $x - 5$, **$5 - x$ emas!** Ingliz tilida tartib teskari: «A less than B» = $B - A$." },
        { t: "rule", title: "Model: o'zgarmas + tezlik × vaqt", md: "SAT'ning eng mashhur modeli: **Jami = boshlang'ich qiymat + (har birlik narxi) × (birliklar soni)**\n\nMasalan: taksi 5000 so'm chaqiruv + har km 2500 so'm → $C = 5000 + 2500k$" },
        { t: "example", title: "Misol", md: "*A gym charges a \\$40 sign-up fee plus \\$25 per month. Ali paid \\$240 in total. For how many months did he pay?*\n\nO'zgaruvchi: $m$ — oylar soni.\nTenglama: $40 + 25m = 240$\n$25m = 200$ → $m = 8$ oy." },
        { t: "tip", md: "Tenglamadagi har bir son nimani anglatishini so'raydigan savollar ko'p: «In the equation $C = 40 + 25m$, what does 25 represent?» → har oyga to'lov (monthly fee). O'zgarmas son (40) — bir martalik to'lov." },
      ],
      quiz: [
        mc("m1-2-q1", "algebra", "Translating expressions", 1, "Which expression represents \"7 less than three times a number $n$\"?", ["$7 - 3n$", "$3n - 7$", "$3(n - 7)$", "$3 - 7n$"], 1, "«three times n» = $3n$, «7 less than» undan 7 ni ayiradi → $3n - 7$."),
        spr("m1-2-q2", "algebra", "Linear equations in context", 1, "A plumber charges a \\$60 service fee plus \\$45 per hour. A customer was charged \\$285. For how many hours did the plumber work?", ["5"], "$60 + 45h = 285$ → $45h = 225$ → $h = 5$."),
        mc("m1-2-q3", "algebra", "Interpreting linear models", 2, "The cost $C$, in dollars, of renting a bike for $h$ hours is given by $C = 12 + 8h$. What does 8 represent?", ["The total cost of renting the bike", "The number of hours the bike is rented", "The cost per hour of renting the bike", "The fixed fee charged for any rental"], 2, "8 soatlar soniga ko'paytirilgan — har soat uchun narx. 12 — bir martalik (fixed) to'lov."),
        spr("m1-2-q4", "algebra", "Linear equations in context", 2, "The sum of two consecutive integers is 63. What is the larger integer?", ["32"], "$n + (n + 1) = 63$ → $2n = 62$ → $n = 31$, kattasi 32."),
        mc("m1-2-q5", "algebra", "Linear equations in context", 3, "Madina has \\$150 and saves \\$20 each week. Jasur has \\$270 and spends \\$10 each week. After how many weeks will they have the same amount of money?", ["3", "4", "6", "12"], 1, "$150 + 20w = 270 - 10w$ → $30w = 120$ → $w = 4$. Tekshirish: $150 + 80 = 230$, $270 - 40 = 230$ ✓"),
      ],
      remedial: [
        { t: "text", md: "Matnni **bo'laklarga** ajratib, har bo'lakni alohida tarjima qiling. Bitta gapni bir yo'la tenglamaga aylantirishga urinmang." },
        { t: "example", title: "Bo'lakma-bo'lak tarjima", md: "*\"A plumber charges a \\$60 service fee plus \\$45 per hour.\"*\n\n- «\\$60 service fee» → 60 (bir marta)\n- «plus» → +\n- «\\$45 per hour» → $45h$ (soat soniga bog'liq)\n- Natija: $60 + 45h$\n\n*\"…was charged \\$285\"* → $= 285$" },
        { t: "rule", title: "Tekshiruv savoli", md: "Tenglama tuzib bo'lgach, o'zingizdan so'rang: **«Agar h = 1 bo'lsa, natija mantiqiymi?»** $60 + 45 \\cdot 1 = 105$ — 1 soat ish uchun 105 dollar. Mantiqiy ✓" },
      ],
      remedialQuiz: [
        mc("m1-2-r1", "algebra", "Translating expressions", 1, "Which expression represents \"4 more than twice a number $x$\"?", ["$4x + 2$", "$2x + 4$", "$2(x + 4)$", "$2x - 4$"], 1, "«twice x» = $2x$, «4 more than» → $+4$."),
        spr("m1-2-r2", "algebra", "Linear equations in context", 1, "A taxi charges \\$3 plus \\$2 per mile. A ride cost \\$19. How many miles was the ride?", ["8"], "$3 + 2m = 19$ → $m = 8$."),
        mc("m1-2-r3", "algebra", "Interpreting linear models", 2, "A phone plan costs $P = 15 + 0.10t$ dollars per month, where $t$ is the number of text messages sent. What does 15 represent?", ["The cost per text message", "The monthly cost before any texts are sent", "The number of texts sent", "The total monthly cost"], 1, "15 — t ga bog'liq emas, ya'ni hech qanday xabar yubormasa ham to'lanadigan oylik summa."),
      ],
    },
    {
      id: "m1-3", title: "Chiziqli tengsizliklar", en: "Linear Inequalities", minutes: 25,
      goal: "Tengsizlikni yechish, ishorani qachon almashtirishni bilish va tengsizlikni masalaga qo'llash.",
      blocks: [
        { t: "vocab", items: [
          { en: "inequality", uz: "tengsizlik (<, >, ≤, ≥)" },
          { en: "at least", uz: "kamida → ≥" },
          { en: "at most / no more than", uz: "ko'pi bilan → ≤" },
          { en: "greater than", uz: "katta → >" },
          { en: "fewer than / less than", uz: "kichik → <" },
        ] },
        { t: "rule", title: "Asosiy qoida", md: "Tengsizlik tenglama kabi yechiladi, **bitta farq bilan**: ikki tomonni **manfiy songa** ko'paytirsangiz yoki bo'lsangiz, belgi teskari bo'ladi.\n\n$-2x > 6$ → $x < -3$ (−2 ga bo'ldik, > belgisi < ga aylandi)" },
        { t: "example", title: "Masalaga qo'llash", md: "*A van can carry at most 900 kg. The driver weighs 80 kg, and each box weighs 25 kg. What is the maximum number of boxes?*\n\n$80 + 25b \\le 900$ → $25b \\le 820$ → $b \\le 32.8$\nQutilar butun son → **32 ta**." },
        { t: "trap", md: "Butun son kerak bo'lganda yaxlitlash yo'nalishiga e'tibor bering: «at most» bo'lsa — **pastga** (32.8 → 32), «at least» bo'lsa — **yuqoriga** (12.1 → 13)." },
      ],
      quiz: [
        mc("m1-3-q1", "algebra", "Linear inequalities", 1, "Which of the following is the solution to $3x - 5 < 10$?", ["$x < 5$", "$x > 5$", "$x < \\frac{5}{3}$", "$x < 15$"], 0, "$3x < 15$ → $x < 5$."),
        mc("m1-3-q2", "algebra", "Linear inequalities", 2, "Which of the following is the solution to $4 - 2x \\ge 10$?", ["$x \\ge -3$", "$x \\le -3$", "$x \\ge 3$", "$x \\le 3$"], 1, "$-2x \\ge 6$. Manfiy songa bo'lamiz → belgi teskari: $x \\le -3$."),
        spr("m1-3-q3", "algebra", "Linear inequalities in context", 2, "A student needs at least 450 points to pass a course. She has 310 points and earns 30 points per project. What is the minimum number of projects she must complete?", ["5"], "$310 + 30p \\ge 450$ → $p \\ge 4.67$ → kamida **5** ta (yuqoriga yaxlitlaymiz)."),
        mc("m1-3-q4", "algebra", "Linear inequalities in context", 2, "A delivery drone can carry no more than 12 pounds. Its camera weighs 2 pounds, and each package weighs 2.5 pounds. Which inequality represents the number of packages, $p$, it can carry?", ["$2 + 2.5p \\ge 12$", "$2.5 + 2p \\le 12$", "$2 + 2.5p \\le 12$", "$2p + 2.5 \\ge 12$"], 2, "«no more than» → ≤. Jami og'irlik: kamera 2 + har posilka 2.5p."),
        mc("m1-3-q5", "algebra", "Linear inequalities", 3, "Which value of $x$ is a solution to $-3 < 2x + 1 \\le 7$?", ["-2", "-1", "4", "5"], 1, "Uch tomondan 1 ni ayiramiz: $-4 < 2x \\le 6$ → $-2 < x \\le 3$. −2 kirmaydi (qat'iy <), −1 kiradi."),
      ],
      remedial: [
        { t: "text", md: "Nega manfiy songa bo'lganda belgi o'zgaradi? Oddiy misol: $2 < 5$ to'g'ri. Ikkalasini −1 ga ko'paytiramiz: $-2$ va $-5$. Endi $-2 > -5$ — belgi aylandi! Son o'qida manfiy tomonda tartib teskari bo'ladi." },
        { t: "rule", title: "Belgini almashtirmaslik uchun hiyla", md: "x li hadni **musbat** qoladigan tomonga o'tkazing:\n$4 - 2x \\ge 10$ → $4 - 10 \\ge 2x$ → $-6 \\ge 2x$ → $-3 \\ge x$, ya'ni $x \\le -3$. Hech qanday belgi almashtirish kerak bo'lmadi." },
        { t: "tip", md: "Variantni tekshirish: javobdagi chegaradan bitta qiymat olib asl tengsizlikka qo'ying. $x = -4$: $4 - 2(-4) = 12 \\ge 10$ ✓ — demak, $x \\le -3$ to'g'ri yo'nalish." },
      ],
      remedialQuiz: [
        mc("m1-3-r1", "algebra", "Linear inequalities", 1, "Which of the following is the solution to $x + 7 > 3$?", ["$x > -4$", "$x > 10$", "$x < -4$", "$x > 4$"], 0, "$x > 3 - 7 = -4$."),
        mc("m1-3-r2", "algebra", "Linear inequalities", 2, "Which of the following is the solution to $-5x < 20$?", ["$x < -4$", "$x > -4$", "$x < 4$", "$x > 4$"], 1, "−5 ga bo'lamiz → belgi teskari: $x > -4$."),
        spr("m1-3-r3", "algebra", "Linear inequalities in context", 2, "Tickets cost \\$8 each. Kamila has \\$60. What is the greatest number of tickets she can buy?", ["7"], "$8t \\le 60$ → $t \\le 7.5$ → ko'pi bilan **7** ta (pastga)."),
      ],
    },
  ],
};
