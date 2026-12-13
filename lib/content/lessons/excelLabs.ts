import { dateToSerial as D } from "@/lib/utils/xlFormula";
import type { LabSpec } from "@/features/office/excel/XlLab";

/* Excel kursi uchun jonli laboratoriyalar. Kutilgan natija har doim yechim formulasidan hisoblanadi. */

/** Umumiy savdo jadvali: A Sana, B Filial, C Mahsulot, D Soni, E Narx, F Summa */
export const SALES: (string | number)[][] = [
  [D(2026, 3, 2), "Toshkent", "Telefon", 3, 2500000, 7500000],
  [D(2026, 3, 3), "Samarqand", "Noutbuk", 1, 9000000, 9000000],
  [D(2026, 3, 5), "Toshkent", "Noutbuk", 2, 9500000, 19000000],
  [D(2026, 3, 8), "Buxoro", "Telefon", 4, 2400000, 9600000],
  [D(2026, 3, 12), "Toshkent", "Planshet", 2, 4000000, 8000000],
  [D(2026, 3, 15), "Samarqand", "Telefon", 5, 2500000, 12500000],
  [D(2026, 3, 19), "Buxoro", "Noutbuk", 1, 8800000, 8800000],
  [D(2026, 3, 22), "Toshkent", "Telefon", 6, 2450000, 14700000],
  [D(2026, 4, 2), "Samarqand", "Planshet", 3, 4100000, 12300000],
  [D(2026, 4, 6), "Toshkent", "Noutbuk", 1, 9200000, 9200000],
  [D(2026, 4, 10), "Buxoro", "Planshet", 2, 3900000, 7800000],
  [D(2026, 4, 15), "Toshkent", "Telefon", 2, 2600000, 5200000],
];
const SALES_COLS = ["Sana", "Filial", "Mahsulot", "Soni", "Narx", "Summa"];

export const LABS: Record<string, LabSpec> = {
  "togri-jadval": {
    id: "togri-jadval",
    title: "To'g'ri jadvalda hisoblash oson",
    cols: SALES_COLS,
    rows: SALES,
    dateCols: [1],
    tasks: [
      { q: "Barcha savdolarning umumiy summasini toping (F ustuni).", target: "H2", solution: "=SUM(F2:F13)", hint: "=SUM( yozing, so'ng F2 dan F13 gacha sichqoncha bilan torting va ) bilan yoping." },
      { q: "Jadvalda nechta savdo yozuvi bor? (Har bir qator — bitta yozuv.)", target: "H3", solution: "=COUNTA(B2:B13)", hint: "COUNTA — bo'sh bo'lmagan kataklarni sanaydi. Masalan, B ustunidagi filial nomlarini sanang.", mustUse: ["COUNTA"] },
      { q: "Bitta savdoning o'rtacha summasi qancha?", target: "H4", solution: "=AVERAGE(F2:F13)", hint: "AVERAGE — o'rtacha arifmetik: =AVERAGE(F2:F13)." },
      { q: "Eng katta bitta savdo summasini toping.", target: "H5", solution: "=MAX(F2:F13)", hint: "MAX — eng katta qiymat." },
    ],
  },
  "formulalar-manzillar": {
    id: "formulalar-manzillar",
    title: "Nisbiy va absolyut manzil bilan hisoblash",
    cols: ["Mahsulot", "Narx ($)", "Soni", "Summa ($)", "Summa (so'm)", "", "Kurs"],
    rows: [["Noutbuk", 650, 2], ["Sichqoncha", 12, 5], ["Monitor", 180, 3], ["Klaviatura", 25, 4]],
    extra: { G2: 12800, F1: "", G1: "Kurs (so'm)" },
    tasks: [
      { q: "D2 ga noutbuklar summasini dollarda hisoblang (narx × soni).", target: "D2", solution: "=B2*C2", hint: "B2 ni bosing, * yozing, C2 ni bosing." },
      { q: "E2 ga noutbuklar summasini so'mda hisoblang. Kurs G2 katagida — u pastga cho'zilganda o'zgarmasligi uchun $ bilan qotiring.", target: "E2", solution: "=B2*C2*$G$2", hint: "=B2*C2*G2 yozing, so'ng G2 oldiga $ qo'ying: $G$2 (Excel'da F4).", mustHave: ["$G$2"] },
      { q: "E3 ga sichqonchalar summasini so'mda hisoblang ($ bilan kurs katagi).", target: "E3", solution: "=B3*C3*$G$2", hint: "Formula pastga ko'chganda B3, C3 bo'ladi, kurs esa baribir $G$2.", mustHave: ["$G$2"] },
      { q: "C6 ga jami nechta dona mahsulot borligini toping.", target: "C6", solution: "=SUM(C2:C5)", hint: "=SUM(C2:C5) — C2 dan C5 gacha torting." },
    ],
  },
  mantiqiy: {
    id: "mantiqiy",
    title: "IF, AND, OR, IFERROR — shartli natijalar",
    cols: ["Xodim", "Sotuv (so'm)", "Kelgan kun", "Ball", "Reja"],
    rows: [
      ["Ali", 62000000, 23, 91, 50000000],
      ["Dilnoza", 48000000, 24, 76, 50000000],
      ["Sardor", 55000000, 19, 58, 50000000],
      ["Madina", 71000000, 22, 44, 0],
    ],
    tasks: [
      { q: "G2: agar Ali sotuvi rejadan (E2) katta yoki teng bo'lsa — \"Bajardi\", aks holda \"Bajarmadi\".", target: "G2", solution: "=IF(B2>=E2;\"Bajardi\";\"Bajarmadi\")", hint: "=IF(shart; rost bo'lsa; yolg'on bo'lsa). Matnni qo'shtirnoqqa oling.", mustUse: ["IF"] },
      { q: "G3: Dilnozaning balliga (D3) qarab baho: 86 dan — 5, 71 dan — 4, 56 dan — 3, qolgani — 2.", target: "G3", solution: "=IF(D3>=86;5;IF(D3>=71;4;IF(D3>=56;3;2)))", hint: "Ichma-ich IF: =IF(D3>=86;5;IF(D3>=71;4;IF(D3>=56;3;2))) yoki IFS bilan." },
      { q: "G4: Sardorga bonus — sotuv 50 mln dan katta VA kelgan kun 22 dan ko'p bo'lsa sotuvning 3%, aks holda 0.", target: "G4", solution: "=IF(AND(B4>50000000;C4>22);B4*3%;0)", hint: "AND(shart1; shart2) ikkalasi ham rost bo'lsa TRUE. Sardor 19 kun kelgan — natija 0 bo'lishi kerak.", mustUse: ["AND"] },
      { q: "G5: Madinaning reja bajarilish foizi = B5/E5. Uning rejasi 0 — xato chiqmasligi uchun IFERROR bilan 0 qaytaring.", target: "G5", solution: "=IFERROR(B5/E5;0)", hint: "=IFERROR(B5/E5; 0) — nolga bo'lishda #DIV/0! o'rniga 0.", mustUse: ["IFERROR"] },
    ],
  },
  "shartli-hisob": {
    id: "shartli-hisob",
    title: "COUNTIF, SUMIF, SUMIFS — savollarga javob topamiz",
    cols: SALES_COLS,
    rows: SALES,
    dateCols: [1],
    tasks: [
      { q: "Toshkent filialida nechta savdo bo'lgan?", target: "H2", solution: "=COUNTIF(B2:B13;\"Toshkent\")", hint: "=COUNTIF(B2:B13; \"Toshkent\")", mustUse: ["COUNTIF"] },
      { q: "Toshkent filialining jami savdo summasi qancha?", target: "H3", solution: "=SUMIF(B2:B13;\"Toshkent\";F2:F13)", hint: "SUMIF(shart ustuni; shart; yig'indi ustuni) — yig'indi ustuni OXIRIDA.", mustUse: ["SUMIF"] },
      { q: "Toshkentda sotilgan telefonlar summasi (ikki shart).", target: "H4", solution: "=SUMIFS(F2:F13;B2:B13;\"Toshkent\";C2:C13;\"Telefon\")", hint: "SUMIFS(yig'indi ustuni; shart ustuni1; shart1; shart ustuni2; shart2) — yig'indi ustuni BIRINCHI.", mustUse: ["SUMIFS"] },
      { q: "Faqat mart oyidagi savdolar summasi (sana oralig'i).", target: "H5", solution: "=SUMIFS(F2:F13;A2:A13;\">=\"&DATE(2026;3;1);A2:A13;\"<\"&DATE(2026;4;1))", hint: "Sana sharti: \">=\"&DATE(2026;3;1) va \"<\"&DATE(2026;4;1).", mustUse: ["SUMIFS"] },
      { q: "Summasi 10 mln dan katta bo'lgan savdolar soni.", target: "H6", solution: "=COUNTIF(F2:F13;\">10000000\")", hint: "Shart qo'shtirnoqda: \">10000000\"." },
    ],
  },
  qidiruv: {
    id: "qidiruv",
    title: "VLOOKUP, XLOOKUP, INDEX + MATCH — ma'lumotni topib kelamiz",
    cols: ["Kod", "Mahsulot", "Toifa", "Narx", "", "Qidirilayotgan kod"],
    rows: [
      ["P-101", "Telefon", "Gadjet", 2500000],
      ["P-102", "Noutbuk", "Kompyuter", 9000000],
      ["P-103", "Planshet", "Gadjet", 4000000],
      ["P-104", "Monitor", "Kompyuter", 2200000],
      ["P-105", "Quloqchin", "Aksessuar", 350000],
    ],
    extra: { F2: "P-103", F3: "P-999", F4: "Monitor" },
    tasks: [
      { q: "G2: F2 dagi kod (P-103) bo'yicha mahsulot narxini VLOOKUP bilan toping.", target: "G2", solution: "=VLOOKUP(F2;A2:D6;4;FALSE)", hint: "=VLOOKUP(F2; A2:D6; 4; FALSE) — 4: narx jadvaldagi 4-ustun; FALSE — aniq moslik.", mustUse: ["VLOOKUP"] },
      { q: "G3: F3 dagi kod jadvalda yo'q. XLOOKUP bilan narxni qidiring, topilmasa \"Topilmadi\" chiqsin.", target: "G3", solution: "=XLOOKUP(F3;A2:A6;D2:D6;\"Topilmadi\")", hint: "=XLOOKUP(nima; qayerdan; nimani qaytarish; topilmasa).", mustUse: ["XLOOKUP"] },
      { q: "G4: F4 dagi mahsulot nomi (Monitor) bo'yicha uning KODINI toping. Kod nomdan chapda — VLOOKUP buni qila olmaydi, INDEX + MATCH ishlating.", target: "G4", solution: "=INDEX(A2:A6;MATCH(F4;B2:B6;0))", hint: "=INDEX(A2:A6; MATCH(F4; B2:B6; 0)) — MATCH qator raqamini topadi, INDEX o'sha qatordagi kodni beradi.", mustUse: ["INDEX", "MATCH"] },
      { q: "G5: P-102 mahsulotining toifasini VLOOKUP bilan toping (kodni to'g'ridan-to'g'ri qo'shtirnoqda yozing).", target: "G5", solution: "=VLOOKUP(\"P-102\";A2:D6;3;FALSE)", hint: "Toifa — 3-ustun." },
    ],
  },
  "matn-sana": {
    id: "matn-sana",
    title: "Matn va sanalarni tozalash",
    cols: ["F.I.Sh. (xom)", "Tug'ilgan sana", "Ishga kirgan", "Telefon"],
    rows: [
      ["  valiyev   ali karimovich ", D(1998, 5, 14), D(2021, 9, 1), "+998 90 123 45 67"],
      ["KARIMOVA dilnoza", D(2001, 11, 30), D(2024, 2, 12), "998911234567"],
      ["toshev  sardor", D(1995, 1, 3), D(2019, 6, 17), "+998 (93) 555-44-33"],
    ],
    dateCols: [2, 3],
    extra: { H1: "Bugun", H2: "=TODAY()" },
    tasks: [
      { q: "E2: A2 dagi ismni tozalang — ortiqcha bo'sh joylarni olib tashlab, har so'zni bosh harf bilan yozing.", target: "E2", solution: "=PROPER(TRIM(A2))", hint: "Avval TRIM (bo'sh joylar), keyin PROPER (bosh harf): =PROPER(TRIM(A2)).", mustUse: ["TRIM", "PROPER"] },
      { q: "E3: A3 dan faqat familiyani ajrating (birinchi bo'sh joygacha).", target: "E3", solution: "=LEFT(A3;FIND(\" \";A3)-1)", hint: "FIND(\" \"; A3) — bo'sh joy o'rni; LEFT shu o'ringacha bo'lgan belgilarni oladi (-1 — bo'sh joysiz).", mustUse: ["LEFT", "FIND"] },
      { q: "E4: Sardorning to'liq yoshini hisoblang (B4 — tug'ilgan sana).", target: "E4", solution: "=DATEDIF(B4;TODAY();\"Y\")", hint: "=DATEDIF(B4; TODAY(); \"Y\") — to'liq yillar.", mustUse: ["DATEDIF"] },
      { q: "E5: Dilnozaning ish staji necha to'liq oy? (C3 — ishga kirgan sana)", target: "E5", solution: "=DATEDIF(C3;TODAY();\"M\")", hint: "Birlik \"M\" — to'liq oylar." },
      { q: "E6: Alining ishga kirgan oyini so'z bilan yozing (masalan, \"September 2021\").", target: "E6", solution: "=TEXT(C2;\"mmmm yyyy\")", hint: "=TEXT(C2; \"mmmm yyyy\"). Ruscha Excel'da: =ТЕКСТ(C2; \"ММММ ГГГГ\").", mustUse: ["TEXT"] },
    ],
  },
  "saralash-format": {
    id: "saralash-format",
    title: "Filtr va tartib bilan bog'liq formulalar",
    cols: SALES_COLS,
    rows: SALES,
    dateCols: [1],
    tasks: [
      { q: "SUBTOTAL bilan Summa ustunining yig'indisini toping (filtr qo'yilganda faqat ko'rinib turganlarini qo'shadi).", target: "H2", solution: "=SUBTOTAL(9;F2:F13)", hint: "=SUBTOTAL(9; F2:F13) — 9 yig'indi degani.", mustUse: ["SUBTOTAL"] },
      { q: "Eng katta 3-savdo summasi qancha? (Top-3 ni ajratishda kerak bo'ladi.)", target: "H3", solution: "=LARGE(F2:F13;3)", hint: "=LARGE(diapazon; k) — k-chi eng katta qiymat.", mustUse: ["LARGE"] },
      { q: "3-qatordagi savdo (F3) summasi bo'yicha reytingda nechanchi o'rinda?", target: "H4", solution: "=RANK(F3;F2:F13)", hint: "=RANK(F3; F2:F13) — kattadan kichikka tartibdagi o'rin.", mustUse: ["RANK"] },
    ],
  },
  "loyiha-ai": {
    id: "loyiha-ai",
    title: "Yakuniy mashq: do'kon hisoboti",
    cols: ["Kod", "Soni", "Filial", "Nomi", "Narx", "Tushum", "", "Kod", "Mahsulot", "Narx"],
    rows: [
      ["P-1", 3, "Toshkent", "", "", "", "", "P-1", "Telefon", 2500000],
      ["P-2", 1, "Buxoro", "", "", "", "", "P-2", "Noutbuk", 9000000],
      ["P-3", 4, "Toshkent", "", "", "", "", "P-3", "Quloqchin", 350000],
      ["P-1", 2, "Samarqand", "", "", "", "", "", "", ""],
    ],
    extra: { F2: "=B2*E2", E2: "=XLOOKUP(A2;H2:H4;J2:J4)", E3: "=XLOOKUP(A3;H2:H4;J2:J4)", E4: "=XLOOKUP(A4;H2:H4;J2:J4)", E5: "=XLOOKUP(A5;H2:H4;J2:J4)", F3: "=B3*E3", F4: "=B4*E4", F5: "=B5*E5" },
    tasks: [
      { q: "D2: A2 dagi kod bo'yicha mahsulot nomini o'ng tomondagi ma'lumotnomadan (H:J) oling.", target: "D2", solution: "=XLOOKUP(A2;H2:H4;I2:I4;\"Topilmadi\")", hint: "=XLOOKUP(A2; H2:H4; I2:I4; \"Topilmadi\") yoki =VLOOKUP(A2; H2:J4; 2; FALSE)." },
      { q: "F2: 1-qator tushumi = Soni × Narx (narx E2 da allaqachon topilgan).", target: "F2", solution: "=B2*E2", hint: "=B2*E2" },
      { q: "F7: Toshkent filialining jami tushumi (F ustuni bo'yicha).", target: "F7", solution: "=SUMIF(C2:C5;\"Toshkent\";F2:F5)", hint: "=SUMIF(C2:C5; \"Toshkent\"; F2:F5)." },
      { q: "F8: Eng katta tushumli qator 10 mln dan oshdimi? Ha bo'lsa \"Rekord\", bo'lmasa \"Oddiy\".", target: "F8", solution: "=IF(MAX(F2:F5)>10000000;\"Rekord\";\"Oddiy\")", hint: "=IF(MAX(F2:F5)>10000000; \"Rekord\"; \"Oddiy\")" },
    ],
  },
};
