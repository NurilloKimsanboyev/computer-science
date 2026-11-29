import { fact, L, py, quiz, task, tip, txt, warn } from "./types";
import type { SeedLesson } from "./types";

/**
 * 6-modul: Fayllar bilan ishlash.
 * Mazmun W3Schools "Python File Handling" bo'limiga (File Handling, Read, Write/Create, Delete)
 * mos keladi; misollar o'zbekchalashtirilgan va brauzerda (Pyodide) ishlaydigan qilib berilgan.
 */
const M = "6-modul: Fayllar bilan ishlash";

/** Darslardagi namuna fayl (W3Schools'dagi demofile.txt ning o'zbekcha nusxasi) */
const DEMO = `with open("demofile.txt", "w") as f:
    f.write("Salom! demofile.txt fayliga xush kelibsiz\\n")
    f.write("Bu fayl sinov uchun yaratilgan.\\n")
    f.write("Omad!\\n")
`;

const SANDBOX = "Kod brauzer ichidagi **vaqtinchalik papkada** ishlaydi: har safar ▶ bosilganda papka bo'shdan boshlanadi va kompyuteringizdagi fayllarga tegilmaydi. Shuning uchun misollar avval namuna faylni o'zi yaratadi.";

export const pythonFileLessons: SeedLesson[] = [
  L("fayllar-open", "Fayllar bilan ishlash: open() va rejimlar", M, [
    txt(`
Fayllar bilan ishlash — ko'plab dasturlarning, ayniqsa veb-ilovalarning muhim qismi. Python'da fayl **yaratish**, **o'qish**, **yangilash** va **o'chirish** uchun tayyor funksiyalar bor.

Fayl bilan ishlashning asosiy vositasi — **\`open()\`** funksiyasi. U ikkita parametr oladi:
- **fayl nomi** — masalan, \`"demofile.txt"\`;
- **rejim** — fayl bilan nima qilmoqchi ekanimiz.
    `),
    {
      t: "anim",
      kind: "compare",
      title: "open() rejimlari: fayl yo'q bo'lsa va bor bo'lsa nima bo'ladi",
      a: "Fayl yo'q bo'lsa",
      b: "Fayl bor bo'lsa",
      items: [
        { icon: "📖", label: "\"r\" — o'qish (standart)", a: "❌ Xato beradi", b: "Faylni o'qish uchun ochadi" },
        { icon: "➕", label: "\"a\" — qo'shish (append)", a: "🆕 Faylni yaratadi", b: "Yozilgan narsa fayl oxiriga qo'shiladi" },
        { icon: "✍️", label: "\"w\" — yozish (write)", a: "🆕 Faylni yaratadi", b: "⚠️ Eski mazmun o'chib, qaytadan yoziladi" },
        { icon: "🆕", label: "\"x\" — yaratish (create)", a: "🆕 Faylni yaratadi", b: "❌ Xato beradi" },
      ],
    },
    txt(`
## Matn yoki ikkilik (binary) rejim
Rejimga qo'shimcha ravishda fayl qanday ko'rinishda ochilishini ham ko'rsatish mumkin:
- **\`"t"\`** — matn rejimi (standart);
- **\`"b"\`** — ikkilik rejim, masalan rasmlar uchun.

## Sintaksis
Faylni o'qish uchun ochishda faqat nomini yozish kifoya:
\`\`\`
f = open("demofile.txt")
\`\`\`
Bu yozuv quyidagisi bilan **bir xil**:
\`\`\`
f = open("demofile.txt", "rt")
\`\`\`
\`"r"\` (o'qish) va \`"t"\` (matn) standart qiymatlar bo'lgani uchun ularni yozmasa ham bo'ladi.
    `),
    warn("Faylni o'qish rejimida ochganda u **mavjud bo'lishi shart** — aks holda xato chiqadi (`FileNotFoundError`)."),
    tip(SANDBOX),
    py(`
# 1) Namuna fayl yaratamiz ("w" — fayl yo'q bo'lsa yaratadi)
${DEMO}
# 2) Faylni standart rejimda ("rt") ochib o'qiymiz
f = open("demofile.txt")
print(f.read())
f.close()

# 3) Mavjud bo'lmagan faylni o'qishga urinish — xato
try:
    g = open("yoq_fayl.txt")
except FileNotFoundError:
    print("Xato: yoq_fayl.txt topilmadi")
`),
    tip("**👣 Qadamba-qadam** tugmasini bosing: o'ng tomondagi «📁 Papkadagi fayllar» oynasida `demofile.txt` qaysi qatorda paydo bo'lishi va ichiga matn qachon yozilishi ko'rinadi."),
    quiz("`open(\"demofile.txt\")` faylni qaysi rejimda ochadi?", ["\"w\" — yozish", "\"rt\" — matnni o'qish", "\"a\" — qo'shish", "\"x\" — yaratish"], 1, "\"r\" va \"t\" standart qiymatlar: open(\"demofile.txt\") = open(\"demofile.txt\", \"rt\")."),
    quiz("Qaysi rejim fayl **allaqachon mavjud** bo'lsa xato beradi?", ["\"r\"", "\"a\"", "\"w\"", "\"x\""], 3, "\"x\" faqat yangi fayl yaratadi; fayl bor bo'lsa — xato."),
    quiz("Rasm faylini ochish uchun qaysi qo'shimcha belgi ishlatiladi?", ["\"t\"", "\"b\"", "\"i\"", "\"p\""], 1, "\"b\" — ikkilik (binary) rejim, masalan \"rb\"."),
    task("Kod maydonida `\"x\"` rejimini sinab ko'ring: avval `open(\"yangi.txt\", \"x\")` bilan fayl yarating, keyin xuddi shu qatorni ikkinchi marta yozing. Qanday xato chiqadi? Uni `try / except FileExistsError` bilan ushlang."),
  ]),

  L("fayldan-oqish", "Fayldan o'qish: read(), readline() va with", M, [
    txt(`
\`open()\` funksiyasi **fayl obyektini** qaytaradi. Uning \`read()\` metodi fayl mazmunini o'qib beradi.

Misollarda \`demofile.txt\` dastur bilan **bir papkada** turibdi deb olamiz. Fayl boshqa joyda bo'lsa, uning **to'liq manzili** (yo'li) yoziladi.
    `),
    tip(SANDBOX),
    py(`
# Namuna fayl
${DEMO}
f = open("demofile.txt")
print(f.read())
f.close()
`),
    txt(`
## Boshqa papkadagi fayl
Windows'da manzilda \`\\\` belgisi bor. Python'da u maxsus belgi bo'lgani uchun manzil oldiga **\`r\`** qo'yiladi (xom satr):
\`\`\`
f = open(r"D:\\myfiles\\welcome.txt")
\`\`\`
(Bu qator faqat kompyuterdagi Python'da ishlaydi — bu yerdagi vaqtinchalik papkada D: diski yo'q.)

## with — faylni o'zi yopadi
\`with open(...) as f:\` yozuvi ishlatilganda blok tugashi bilan fayl **avtomatik yopiladi** — \`close()\` ni yozish shart emas. Bugungi kunda fayllar asosan shu usulda o'qiladi.
    `),
    py(`
${DEMO}
with open("demofile.txt") as f:
    print(f.read())

print("Fayl yopildimi?", f.closed)
`),
    {
      t: "anim",
      kind: "flow",
      title: "Fayl bilan ishlash tartibi",
      items: [
        { icon: "📂", label: "open()", text: "Fayl ochiladi va fayl obyekti qaytadi." },
        { icon: "📖", label: "read() / readline()", text: "Mazmun o'qiladi." },
        { icon: "🔒", label: "close()", text: "Fayl yopiladi. with ishlatilsa — avtomatik." },
      ],
    },
    warn("Ish tugagach faylni **doim yoping**. `with` ishlatilmasa, `close()` ni o'zingiz chaqirishingiz kerak. Ba'zi hollarda (buferlash sababli) faylga kiritilgan o'zgarishlar u yopilmaguncha ko'rinmasligi mumkin."),
    txt(`
## Faylning bir qismini o'qish
\`read()\` standart holatda butun matnni qaytaradi. Nechta belgi kerakligini ko'rsatish mumkin: \`read(5)\` — dastlabki 5 ta belgi.

## Qatorlab o'qish
- \`readline()\` — bitta qatorni o'qiydi. Ikki marta chaqirilsa — dastlabki ikki qator.
- Fayl ustida \`for\` sikli — fayl qatorma-qator o'qiladi.
    `),
    py(`
${DEMO}
with open("demofile.txt") as f:
    print(f.read(5))        # dastlabki 5 ta belgi

with open("demofile.txt") as f:
    print(f.readline())     # 1-qator
    print(f.readline())     # 2-qator

with open("demofile.txt") as f:
    for qator in f:
        print(qator, end="")  # qator oxirida "\\n" bor — end="" ortiqcha bo'sh qatorni olib tashlaydi
`),
    fact("`readline()` bilan o'qilgan qatorning oxirida yangi qator belgisi (`\\n`) bo'ladi, `print()` esa o'zi yana bitta qo'shadi — shuning uchun qatorlar orasida bo'sh qator ko'rinadi. `print(qator, end=\"\")` buni oldini oladi."),
    quiz("`f.read(5)` nima qaytaradi?", ["5-qatorni", "Dastlabki 5 ta belgini", "5 ta so'zni", "Oxirgi 5 ta belgini"], 1, "read(n) — boshidan n ta belgi."),
    quiz("`with open(\"a.txt\") as f:` ishlatilganda faylni kim yopadi?", ["Hech kim — ochiq qoladi", "with bloki tugaganda avtomatik yopiladi", "Faqat close() chaqirilsa", "Dastur tugaganda Windows"], 1, "with — blokdan chiqilganda fayl o'zi yopiladi."),
    quiz("`readline()` ni ketma-ket 2 marta chaqirsak nima bo'ladi?", ["Ikkalasi ham 1-qatorni qaytaradi", "1-qator, keyin 2-qator", "Xato beradi", "Butun fayl ikki marta"], 1, "Har bir chaqiruv keyingi qatorni o'qiydi."),
    task("`demofile.txt` dagi qatorlar sonini va eng uzun qatorni chiqaradigan dastur yozing (`for` sikli va `len()` dan foydalaning). Natijani 👣 Qadamba-qadam bilan kuzating."),
  ]),

  L("faylga-yozish", "Faylga yozish va yangi fayl yaratish", M, [
    txt(`
Mavjud faylga yozish uchun \`open()\` ga rejim beriladi:
- **\`"a"\`** — qo'shish: yangi matn fayl **oxiriga** qo'shiladi;
- **\`"w"\`** — yozish: faylning **eski mazmuni o'chib**, o'rniga yangisi yoziladi.
    `),
    tip(SANDBOX),
    txt(`## "a" — oxiriga qo'shish`),
    py(`
${DEMO}
with open("demofile.txt", "a") as f:
    f.write("Endi faylda yana bir qator bor!\\n")

# tekshiramiz: faylni o'qib ko'ramiz
with open("demofile.txt") as f:
    print(f.read())
`),
    txt(`## "w" — ustidan yozish`),
    py(`
${DEMO}
with open("demofile.txt", "w") as f:
    f.write("Uff! Eski mazmun o'chib ketdi!")

with open("demofile.txt") as f:
    print(f.read())
`),
    warn("**\"w\" rejimi butun faylni qaytadan yozadi** — eski matn qaytmaydi. Faylga qo'shish kerak bo'lsa, \"a\" dan foydalaning."),
    tip("`write()` qator oxiriga o'zi yangi qator qo'ymaydi. Har bir yozuv alohida qatorda bo'lishi uchun matn oxiriga `\\n` qo'shing."),
    txt(`
## Yangi fayl yaratish
Python'da yangi fayl yaratish uchun \`open()\` quyidagi rejimlardan biri bilan chaqiriladi:
- **\`"x"\`** — faylni yaratadi; fayl **mavjud bo'lsa — xato**;
- **\`"a"\`** — fayl yo'q bo'lsa yaratadi, bor bo'lsa oxiriga qo'shadi;
- **\`"w"\`** — fayl yo'q bo'lsa yaratadi, bor bo'lsa ustidan yozadi.
    `),
    py(`
import os

f = open("myfile.txt", "x")   # yangi, bo'sh fayl yaratildi
f.close()
print("Fayl bormi?", os.path.exists("myfile.txt"))
print("Hajmi:", os.path.getsize("myfile.txt"), "bayt")

try:
    open("myfile.txt", "x")   # ikkinchi marta — fayl allaqachon bor
except FileExistsError:
    print("Xato: myfile.txt allaqachon mavjud")
`),
    {
      t: "anim",
      kind: "steps",
      title: "Qaysi rejimni tanlash kerak?",
      items: [
        { icon: "🆕", label: "Faqat yangi fayl kerak", text: "\"x\" — mavjud faylni tasodifan buzib qo'ymaysiz." },
        { icon: "📝", label: "Jurnal / ro'yxat yuritish", text: "\"a\" — har safar oxiriga qo'shiladi." },
        { icon: "🔄", label: "Faylni to'liq yangilash", text: "\"w\" — eski mazmun o'chadi, ehtiyot bo'ling." },
      ],
    },
    quiz("Fayl oxiriga yozish uchun qaysi rejim kerak?", ["\"w\"", "\"r\"", "\"a\"", "\"x\""], 2, "\"a\" (append) — oxiriga qo'shadi."),
    quiz("Mavjud faylni `\"w\"` rejimida ochib yozsak nima bo'ladi?", ["Matn oxiriga qo'shiladi", "Xato chiqadi", "Eski mazmun o'chib, yangisi yoziladi", "Hech narsa o'zgarmaydi"], 2, "\"w\" butun faylni qaytadan yozadi."),
    quiz("`open(\"myfile.txt\", \"x\")` natijasi (fayl yo'q bo'lsa):", ["Xato", "Bo'sh fayl yaratiladi", "\"x\" degan matn yoziladi", "Fayl o'qiladi"], 1, "\"x\" — yangi bo'sh fayl yaratadi."),
    task("`xarajatlar.txt` faylini yuriting: \"a\" rejimida uchta yozuv qo'shing (masalan, `non 4000`), so'ng faylni o'qib, barcha xarajatlar yig'indisini chiqaring. 👣 Qadamba-qadam bilan fayl hajmi qanday o'sishini kuzating."),
  ]),

  L("fayl-ochirish", "Fayl va papkani o'chirish (os moduli)", M, [
    txt(`
Faylni o'chirish uchun **\`os\`** modulini import qilib, uning **\`os.remove()\`** funksiyasini chaqirish kerak.
    `),
    tip(SANDBOX),
    py(`
import os

open("demofile.txt", "w").close()   # misol uchun fayl yaratamiz
print("Oldin:", os.listdir("."))

os.remove("demofile.txt")
print("Keyin:", os.listdir("."))
`),
    txt(`
## Fayl mavjudligini tekshirish
Xato chiqmasligi uchun o'chirishdan **oldin** fayl borligini tekshirish mumkin — \`os.path.exists()\`:
    `),
    py(`
import os

if os.path.exists("demofile.txt"):
    os.remove("demofile.txt")
else:
    print("Fayl mavjud emas")
`),
    tip("Bu misolda papka bo'sh, shuning uchun «Fayl mavjud emas» chiqadi. Kod boshiga `open(\"demofile.txt\", \"w\").close()` qatorini qo'shib, qayta ishga tushiring — endi fayl o'chiriladi. 👣 Qadamba-qadam bilan qaysi tarmoq (if yoki else) bajarilishini ko'ring."),
    txt(`
## Papkani o'chirish
Butun papkani o'chirish uchun **\`os.rmdir()\`** ishlatiladi.
    `),
    py(`
import os

os.mkdir("myfolder")                 # misol uchun papka yaratamiz
print("Oldin:", os.listdir("."))

os.rmdir("myfolder")
print("Keyin:", os.listdir("."))
`),
    warn("`os.rmdir()` faqat **bo'sh** papkalarni o'chiradi. Ichida fayl bo'lsa — xato chiqadi."),
    py(`
import os

os.mkdir("myfolder")
open("myfolder/eslatma.txt", "w").close()   # papka endi bo'sh emas

try:
    os.rmdir("myfolder")
except OSError:
    print("Papka bo'sh emas — avval ichidagi faylni o'chiring")

os.remove("myfolder/eslatma.txt")
os.rmdir("myfolder")
print("Endi papka o'chirildi:", os.listdir("."))
`),
    {
      t: "anim",
      kind: "flow",
      title: "Faylni xavfsiz o'chirish tartibi",
      items: [
        { icon: "📦", label: "import os", text: "O'chirish funksiyalari os modulida." },
        { icon: "🔍", label: "os.path.exists()", text: "Fayl bormi? Yo'q bo'lsa — xato o'rniga xabar chiqaramiz." },
        { icon: "🗑", label: "os.remove()", text: "Fayl o'chiriladi." },
        { icon: "📁", label: "os.rmdir()", text: "Faqat bo'sh papka o'chiriladi." },
      ],
    },
    warn("`os.remove()` faylni **Savatga (Recycle Bin) tashlamaydi** — u darhol o'chadi. Kompyuterdagi muhim fayllar bilan sinab ko'rmang. O'chirilgan fayllar qanday tiklanishi haqida «Fayllar va jildlar» bo'limidagi «O'chirilgan fayllarni tiklash» darsida o'qing."),
    quiz("Faylni o'chirish uchun qaysi funksiya ishlatiladi?", ["os.delete()", "os.remove()", "file.remove()", "del file"], 1, "import os; os.remove(\"fayl.txt\")."),
    quiz("O'chirishdan oldin fayl borligini qaysi funksiya tekshiradi?", ["os.path.exists()", "os.check()", "os.isfile.exists()", "open()"], 0, "os.path.exists() — True yoki False qaytaradi."),
    quiz("`os.rmdir()` qanday papkani o'chira oladi?", ["Har qanday papkani", "Faqat bo'sh papkani", "Faqat ichida fayl bor papkani", "Faqat Desktop'dagini"], 1, "rmdir faqat bo'sh papkalarni o'chiradi."),
    task("`tozalash(nom)` funksiyasini yozing: fayl bo'lsa o'chirsin va «🗑 nom o'chirildi» deb yozsin, bo'lmasa «nom topilmadi» desin. Uni mavjud va mavjud bo'lmagan fayl bilan sinab ko'ring."),
  ]),
];
