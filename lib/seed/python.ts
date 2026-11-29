import { fact, L, py, quiz, task, tip, txt, warn, type SeedPack } from "./types";
import { pythonFileLessons } from "./pythonFiles";

export const pythonPack: SeedPack = {
  id: "python",
  track: {
    slug: "python-asoslari",
    title: "Python asoslari",
    emoji: "🐍",
    summary: "Noldan dasturlash: o'zgaruvchilar, shartlar, sikllar, ro'yxatlar, funksiyalar. Kod shu yerning o'zida, brauzerda ishlaydi.",
    category: "IT va dasturlash",
    level: "boshlang'ich",
    access: "open",
  },
  lessons: [
    L("python-nima", "Python nima va birinchi dastur", "1-modul: Boshlanish", [
      txt(`
**Python** — dunyodagi eng mashhur dasturlash tillaridan biri. U sodda, o'qilishi oson va juda ko'p sohada ishlatiladi:
- veb-saytlar va botlar (masalan, Telegram botlar),
- ma'lumotlar tahlili va sun'iy intellekt,
- ish jarayonlarini avtomatlashtirish (fayllar, Excel, hisobotlar),
- ta'lim — ko'plab universitetlarda dasturlash aynan Python bilan boshlanadi.

Dastur — kompyuterga beriladigan ketma-ket buyruqlar. Python har bir qatorni yuqoridan pastga qarab bajaradi.
      `),
      txt(`
## Birinchi buyruq: print()
\`print()\` — ekranga (natija oynasiga) matn yoki son chiqaradi. Matn qo'shtirnoq ichida yoziladi.
      `),
      py(`
print("Assalomu alaykum!")
print("Men Python o'rganyapman")
print(2026)
print(7 + 5)
`),
      tip("Pastdagi kod maydonida matnni o'zgartiring va **▶ Ishga tushirish** (yoki Ctrl + Enter) ni bosing. Birinchi ishga tushirishda Python 10–20 soniya yuklanadi."),
      txt(`
## Izohlar
\`#\` belgisidan keyingi matn — **izoh**. Python uni bajarmaydi, u odam uchun yoziladi.
      `),
      py(`
# Bu izoh — bajarilmaydi
print("Izohdan keyingi qator bajariladi")  # qator oxiridagi izoh
`),
      fact("Python tili nomi ilondan emas, 1970-yillardagi ingliz komediya shousi «Monty Python» nomidan olingan."),
      quiz("Ekranga matn chiqarish uchun qaysi buyruq ishlatiladi?", ["input()", "print()", "show()", "write()"], 1, "print() — natijani ekranga chiqaradi."),
      quiz("Python'da izoh qaysi belgi bilan boshlanadi?", ["//", "#", "--", "/*"], 1, "# dan keyingi matn izoh hisoblanadi."),
      task("Uch qatorli dastur yozing: 1) ismingiz, 2) shahringiz, 3) tug'ilgan yilingiz chiqsin. Har bir qator ustiga izoh yozing."),
    ]),
    L("ozgaruvchilar", "O'zgaruvchilar va ma'lumot turlari", "1-modul: Boshlanish", [
      txt(`
**O'zgaruvchi** — qiymatga berilgan nom. Uni \`=\` belgisi bilan yaratamiz: \`ism = "Dilnoza"\`.

Asosiy ma'lumot turlari:
- **int** — butun son: \`19\`, \`-5\`
- **float** — kasr son: \`3.14\` (Python'da kasr vergul emas, **nuqta** bilan yoziladi)
- **str** — matn (satr): \`"Toshkent"\`
- **bool** — mantiqiy qiymat: \`True\` yoki \`False\`

\`type()\` funksiyasi qiymat turini ko'rsatadi.
      `),
      py(`
ism = "Dilnoza"
yosh = 19
boy = 1.65
talaba = True

print(ism, yosh, boy, talaba)
print(type(ism), type(yosh), type(boy), type(talaba))

yosh = yosh + 1   # o'zgaruvchi qiymati o'zgarishi mumkin
print("Kelasi yil:", yosh)
`),
      txt(`
## f-satr: matn ichiga qiymat qo'yish
Qo'shtirnoq oldiga \`f\` yozsak, \`{}\` ichidagi o'zgaruvchi qiymati matnga qo'yiladi.
      `),
      py(`
ism = "Jasur"
ball = 87
print(f"{ism} imtihondan {ball} ball oldi")
print(f"Keyingi safar {ball + 5} ball olishi mumkin")
`),
      warn("O'zgaruvchi nomi raqam bilan boshlanmaydi va bo'sh joy bo'lmaydi: `1ism`, `mening ismim` — xato. To'g'risi: `ism1`, `mening_ismim`."),
      txt(`
## Turlarni almashtirish
\`int("25")\` — matnni songa, \`str(25)\` — sonni matnga aylantiradi. Matn bilan sonni \`+\` bilan qo'shib bo'lmaydi.
      `),
      py(`
narx = "25000"
soni = 3
jami = int(narx) * soni
print("Jami: " + str(jami) + " so'm")
`),
      quiz("`x = 3.5` bo'lsa, type(x) nima?", ["int", "float", "str", "bool"], 1, "Kasr son — float."),
      quiz("Qaysi o'zgaruvchi nomi to'g'ri?", ["2ism", "mening ism", "mening_ismim", "ism-1"], 2, "Pastki chiziq ishlatish mumkin, bo'sh joy va chiziqcha — yo'q."),
      task("O'zingiz haqingizda 4 ta o'zgaruvchi yarating (ism, yosh, bo'y, talabami) va f-satr yordamida bitta gap qilib chiqaring."),
    ]),
    L("hisob-kitob", "Arifmetika va hisob-kitob", "1-modul: Boshlanish", [
      txt(`
Python — juda yaxshi kalkulyator. Asosiy amallar:


- \`+\` qo'shish, \`-\` ayirish, \`*\` ko'paytirish, \`/\` bo'lish (natija doim float)
- \`//\` butun bo'lish: \`17 // 5\` → \`3\`
- \`%\` qoldiq: \`17 % 5\` → \`2\`
- \`**\` daraja: \`2 ** 10\` → \`1024\`
      `),
      py(`
print(17 / 5)    # 3.4
print(17 // 5)   # 3
print(17 % 5)    # 2
print(2 ** 10)   # 1024

# Amallar tartibi matematikadagidek: avval qavs, keyin * /, keyin + -
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
`),
      txt(`
## Amaliy misol: kredit va chegirma
      `),
      py(`
narx = 4_800_000          # pastki chiziq — raqamni o'qishni osonlashtiradi
chegirma_foiz = 15
chegirma = narx * chegirma_foiz / 100
yangi_narx = narx - chegirma
oylar = 6
oylik = yangi_narx / oylar

print(f"Chegirma: {chegirma:,.0f} so'm")
print(f"Yangi narx: {yangi_narx:,.0f} so'm")
print(f"Oyiga: {oylik:,.0f} so'm")
`),
      tip("`{qiymat:,.0f}` — sonni minglik ajratgich bilan va kasrsiz chiqaradi: 4,080,000."),
      txt(`
## Juft yoki toq?
Son 2 ga bo'linganda qoldiq 0 bo'lsa — juft. \`%\` amali shunday tekshiruvlarda juda ko'p ishlatiladi.
      `),
      py(`
son = 37
print(son % 2)   # 1 → toq
print(son % 10)  # 7 → oxirgi raqam
`),
      quiz("`20 // 6` nimaga teng?", ["3.33", "3", "2", "4"], 1, "// — butun qismi: 20 ni 6 ga bo'lsak 3 butun."),
      quiz("`20 % 6` nimaga teng?", ["2", "3", "0", "6"], 0, "20 = 6·3 + 2, qoldiq 2."),
      task("Oylik maosh 6 500 000 so'm. Undan 12% daromad solig'i ushlanadi. Qo'lga tegadigan summani va soliq miqdorini hisoblab chiqaring."),
    ]),
    L("shartlar", "Shartlar: if, elif, else", "2-modul: Mantiq", [
      txt(`
Dastur vaziyatga qarab turlicha ishlashi kerak bo'ladi. Buning uchun **if** (agar) ishlatiladi.

\`\`\`
if shart:
    shart rost bo'lsa bajariladi
elif boshqa_shart:
    ikkinchi shart rost bo'lsa
else:
    hech biri rost bo'lmasa
\`\`\`

Muhim: shartdan keyin **ikki nuqta** \`:\` qo'yiladi, ichidagi qatorlar **4 ta bo'sh joy** bilan suriladi (bu Python'da majburiy).
      `),
      py(`
ball = 78

if ball >= 86:
    print("A'lo (5)")
elif ball >= 71:
    print("Yaxshi (4)")
elif ball >= 56:
    print("Qoniqarli (3)")
else:
    print("Qayta topshirish")
`),
      txt(`
## Taqqoslash va mantiqiy amallar
- \`==\` teng, \`!=\` teng emas, \`>\` \`<\` \`>=\` \`<=\`
- \`and\` — ikkalasi ham rost, \`or\` — kamida bittasi rost, \`not\` — teskarisi
      `),
      py(`
yosh = 20
guvohnoma = True

if yosh >= 18 and guvohnoma:
    print("Mashina boshqarishi mumkin")
else:
    print("Hali mumkin emas")

kun = "shanba"
if kun == "shanba" or kun == "yakshanba":
    print("Dam olish kuni")
`),
      warn("`=` — qiymat berish, `==` — taqqoslash. `if ball = 5:` — xato!"),
      quiz("Qaysi qator to'g'ri yozilgan?", ["if x > 5", "if x > 5:", "if (x > 5) then", "if x > 5;"], 1, "Shartdan keyin ikki nuqta majburiy."),
      quiz("`True and False` natijasi?", ["True", "False", "Xato", "None"], 1, "and — ikkalasi rost bo'lsagina rost."),
      task("Haroratga qarab maslahat bering: 0 dan past — \"Qalin kiyining\", 0–20 — \"Kurtka oling\", 20 dan yuqori — \"Yengil kiyining\". Turli qiymatlar bilan sinang."),
    ]),
    L("sikllar", "Takrorlash: for va while", "2-modul: Mantiq", [
      txt(`
Bir ishni ko'p marta bajarish uchun **sikl** kerak.

**for** — ma'lum marta takrorlash. \`range(1, 6)\` — 1, 2, 3, 4, 5 sonlarini beradi (oxirgisi kirmaydi!).
      `),
      py(`
for i in range(1, 6):
    print("Qadam", i)

# 1 dan 100 gacha yig'indi
jami = 0
for son in range(1, 101):
    jami += son      # jami = jami + son
print("Yig'indi:", jami)
`),
      txt(`
**while** — shart rost ekan takrorlanadi. Shart qachondir yolg'on bo'lishi shart, aks holda dastur to'xtamaydi.
      `),
      py(`
# Omonat yiliga 20% o'ssa, necha yilda ikki baravar bo'ladi?
pul = 1_000_000
yil = 0
while pul < 2_000_000:
    pul = pul * 1.2
    yil += 1
print(f"{yil} yilda: {pul:,.0f} so'm")
`),
      txt(`
## break va continue
- \`break\` — siklni darhol to'xtatadi
- \`continue\` — joriy qadamni tashlab, keyingisiga o'tadi
      `),
      py(`
for son in range(1, 20):
    if son % 2 == 0:
        continue          # juftlarini tashlab ketamiz
    if son > 11:
        break             # 11 dan oshganda to'xtaymiz
    print(son)
`),
      warn("Cheksiz sikl (`while True:` to'xtatuvchisiz) natija oynasini qotirib qo'yadi. Shunday bo'lsa sahifani yangilang (F5)."),
      quiz("`range(3)` qaysi sonlarni beradi?", ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3", "3"], 1, "range 0 dan boshlanadi va oxirgi son kirmaydi."),
      quiz("Siklni darhol to'xtatuvchi so'z:", ["stop", "exit", "break", "continue"], 2, "break siklni tugatadi."),
      task("7 ga ko'paytirish jadvalini chiqaring (7 x 1 = 7 … 7 x 10 = 70). Keyin 1 dan 50 gacha 3 ga ham, 5 ga ham bo'linadigan sonlarni chiqaring."),
    ]),
    L("royxatlar", "Ro'yxatlar (list)", "3-modul: Ma'lumotlar", [
      txt(`
**Ro'yxat** — bir nechta qiymatni tartib bilan saqlaydi: \`mevalar = ["olma", "nok", "uzum"]\`.

- Indeks 0 dan boshlanadi: \`mevalar[0]\` → \`"olma"\`, oxirgisi \`mevalar[-1]\`
- \`len(r)\` — elementlar soni
- \`r.append(x)\` — oxiriga qo'shish, \`r.remove(x)\` — o'chirish
- \`x in r\` — ro'yxatda bormi?
      `),
      py(`
baholar = [5, 4, 3, 5, 5, 4]
print("Birinchi:", baholar[0], " Oxirgi:", baholar[-1])
print("Soni:", len(baholar))

baholar.append(5)
print("Yangi ro'yxat:", baholar)

print("O'rtacha:", round(sum(baholar) / len(baholar), 2))
print("Eng yuqori:", max(baholar), " Eng past:", min(baholar))
print("Nechta besh:", baholar.count(5))
`),
      txt(`
## Kesim (slicing) va saralash
\`r[1:4]\` — 1-dan 4-gacha (4 kirmaydi) elementlar. \`sorted(r)\` — saralangan nusxa.
      `),
      py(`
shaharlar = ["Toshkent", "Samarqand", "Buxoro", "Xiva", "Nukus", "Farg'ona"]
print(shaharlar[1:4])
print(sorted(shaharlar))

for i, sh in enumerate(shaharlar, start=1):
    print(f"{i}. {sh}")
`),
      quiz("`r = [10, 20, 30]` bo'lsa, `r[1]` nima?", ["10", "20", "30", "Xato"], 1, "Indeks 0 dan boshlanadi: r[1] — ikkinchi element."),
      quiz("Ro'yxat oxiriga element qo'shuvchi metod:", ["add()", "push()", "append()", "insert_end()"], 2, "Python'da append()."),
      task("Haftaning 7 kunidagi harorat ro'yxatini tuzing. Eng issiq va eng sovuq kunni, o'rtacha haroratni va 25 dan yuqori bo'lgan kunlar sonini chiqaring."),
    ]),
    L("lugatlar", "Lug'atlar (dict)", "3-modul: Ma'lumotlar", [
      txt(`
**Lug'at** — kalit va qiymat juftliklari: \`talaba = {"ism": "Ali", "ball": 85}\`.
Qiymatga kalit orqali murojaat qilinadi: \`talaba["ism"]\`. Telefon kitobi, mahsulot narxlari, sozlamalar — hammasi lug'at ko'rinishida saqlanadi.
      `),
      py(`
talaba = {"ism": "Madina", "yosh": 20, "guruh": "IT-21"}
print(talaba["ism"])

talaba["ball"] = 92           # yangi kalit qo'shish
talaba["yosh"] = 21           # qiymatni o'zgartirish
print(talaba)

for kalit, qiymat in talaba.items():
    print(kalit, "→", qiymat)

print(talaba.get("telefon", "kiritilmagan"))  # kalit bo'lmasa xato bermaydi
`),
      txt(`
## Amaliy misol: savatcha
      `),
      py(`
narxlar = {"non": 4000, "sut": 12000, "tuxum": 1500, "choy": 18000}
savat = {"non": 2, "sut": 1, "tuxum": 10}

jami = 0
for mahsulot, soni in savat.items():
    summa = narxlar[mahsulot] * soni
    jami += summa
    print(f"{mahsulot:6} x{soni:<3} = {summa:>7,} so'm")
print(f"Jami: {jami:,} so'm")
`),
      fact("Ro'yxatdan farqli ravishda lug'atda qidirish juda tez: million elementli lug'atdan ham kalit bo'yicha qiymat bir zumda topiladi."),
      quiz("`d = {\"a\": 1}` bo'lsa, `d[\"b\"]` nima qaytaradi?", ["0", "None", "KeyError xatosi", "\"b\""], 2, "Mavjud bo'lmagan kalit xato beradi; xavfsiz usul — d.get(\"b\")."),
      task("5 ta do'stingizning ismi va telefon raqamidan lug'at tuzing. Ismni berganda raqamni chiqaradigan, yo'q bo'lsa \"Topilmadi\" deydigan kod yozing."),
    ]),
    L("funksiyalar", "Funksiyalar", "4-modul: Kodni tartiblash", [
      txt(`
**Funksiya** — nom berilgan, qayta ishlatiladigan kod bo'lagi. \`def\` bilan yaratiladi, \`return\` natijani qaytaradi.

\`\`\`
def nomi(parametrlar):
    ...
    return natija
\`\`\`
      `),
      py(`
def kvadrat(x):
    return x * x

def salomlash(ism, til="uz"):
    if til == "ru":
        return f"Здравствуйте, {ism}!"
    return f"Assalomu alaykum, {ism}!"

print(kvadrat(7))
print(salomlash("Jasur"))
print(salomlash("Ольга", til="ru"))
`),
      tip("Bir xil kodni ikki marta yozayotgan bo'lsangiz — uni funksiyaga aylantiring. Funksiya nomi u nima qilishini aytsin: `hisobla_soliq`, `tekshir_parol`."),
      txt(`
## Amaliy misol: baho chiqaruvchi funksiya
      `),
      py(`
def baho(ball):
    if ball >= 86:
        return 5
    elif ball >= 71:
        return 4
    elif ball >= 56:
        return 3
    return 2

natijalar = {"Ali": 91, "Vali": 64, "Gulnora": 78, "Sardor": 40}
for ism, b in natijalar.items():
    print(f"{ism}: {b} ball → {baho(b)}")
`),
      quiz("Funksiya natijasini qaytaruvchi so'z:", ["print", "return", "yield", "def"], 1, "return natijani chaqiruvchiga qaytaradi; print faqat ekranga chiqaradi."),
      quiz("`def f(a, b=2): return a * b` bo'lsa, `f(5)` nima?", ["5", "10", "7", "Xato"], 1, "b ko'rsatilmagan, standart qiymati 2: 5·2 = 10."),
      task("`kattasi(a, b, c)` funksiyasini yozing — uchta sonning eng kattasini qaytarsin (max() ishlatmasdan). Keyin `yosh_toifasi(yosh)` funksiyasini yozing: bola, o'smir, kattalar."),
    ]),
    L("satrlar", "Matn (satr) bilan ishlash", "4-modul: Kodni tartiblash", [
      txt(`
Matnlar bilan ishlash — eng ko'p uchraydigan vazifa. Foydali metodlar:
- \`.upper()\`, \`.lower()\`, \`.title()\` — harf o'lchami
- \`.strip()\` — boshidagi va oxiridagi bo'sh joylarni olib tashlaydi
- \`.replace(a, b)\` — almashtirish
- \`.split()\` — bo'laklarga ajratish, \`" ".join(r)\` — birlashtirish
- \`len(s)\` — uzunligi, \`s[0]\` — birinchi belgisi
      `),
      py(`
s = "  toshkent axborot texnologiyalari universiteti  "
print(s.strip().title())
print(s.upper().strip())

gap = "Python oddiy, Python kuchli, Python mashhur"
print(gap.count("Python"))
print(gap.replace("Python", "Kod"))

sozlar = gap.split(", ")
print(sozlar)
print(" | ".join(sozlar))
`),
      txt(`
## Amaliy misol: telefon raqamni tozalash
      `),
      py(`
raqamlar = ["+998 90 123-45-67", "90 1234567", "(91) 765 43 21"]

def tozala(r):
    faqat = "".join(ch for ch in r if ch.isdigit())
    if len(faqat) == 9:
        faqat = "998" + faqat
    return "+" + faqat

for r in raqamlar:
    print(r, "→", tozala(r))
`),
      quiz("`\"salom\".upper()` natijasi?", ["Salom", "SALOM", "salom", "sALOM"], 1, "upper() — hamma harflarni katta qiladi."),
      quiz("`\"a,b,c\".split(\",\")` natijasi?", ["\"abc\"", "[\"a\", \"b\", \"c\"]", "(\"a\",\"b\",\"c\")", "3"], 1, "split ro'yxat qaytaradi."),
      task("Matndagi so'zlar sonini, eng uzun so'zni va har bir so'z necha marta takrorlanganini (lug'at bilan) hisoblaydigan dastur yozing."),
    ]),
    L("xatolar", "Xatolar va try / except", "5-modul: Amaliyot", [
      txt(`
Dastur ishlayotganda xato chiqishi mumkin: noldan bo'lish, matnni songa aylantirib bo'lmaslik, yo'q kalit… Xatoni tushunish — dasturchining eng muhim ko'nikmasi.

Ko'p uchraydigan xatolar:
- **SyntaxError** — yozuvda xato (ikki nuqta, qavs unutilgan)
- **NameError** — e'lon qilinmagan o'zgaruvchi
- **TypeError** — mos kelmaydigan turlar (\`"5" + 2\`)
- **ValueError** — noto'g'ri qiymat (\`int("abc")\`)
- **ZeroDivisionError** — nolga bo'lish
      `),
      py(`
kiritilgan = ["120", "abc", "0", "45"]

for k in kiritilgan:
    try:
        son = int(k)
        print(f"1000 / {son} = {1000 / son:.2f}")
    except ValueError:
        print(f"'{k}' — son emas")
    except ZeroDivisionError:
        print("Nolga bo'lib bo'lmaydi")
`),
      tip("Xato xabarining **oxirgi qatorini** o'qing: unda xato turi va sababi yoziladi. Tushunmasangiz, AI ustozga xabarni ko'rsating."),
      quiz("`int(\"12a\")` qaysi xatoni beradi?", ["TypeError", "ValueError", "NameError", "SyntaxError"], 1, "Qiymat noto'g'ri — ValueError."),
      task("Pastdagi kodda 3 ta xato bor. Ularni toping va tuzating:\n\n```\nnarx = \"5000\"\nsoni = 3\nif soni > 2\n    jami = narx * soni\nprint(\"Jami: \" + jami)\n```"),
    ]),
    L("loyiha", "Mini-loyiha va keyingi qadamlar", "5-modul: Amaliyot", [
      txt(`
O'rganganlarni birlashtiramiz: **guruh baholari hisoboti**. Unda lug'at, ro'yxat, sikl, shart va funksiya ishlatiladi.
      `),
      py(`
guruh = {
    "Ali Valiyev": [5, 4, 5, 3],
    "Dilnoza Karimova": [5, 5, 5, 4],
    "Sardor Aliyev": [3, 3, 4, 2],
    "Madina Tosheva": [4, 5, 4, 5],
}

def ortacha(baholar):
    return sum(baholar) / len(baholar)

def holat(o):
    if o >= 4.5:
        return "a'lochi"
    if o >= 3.5:
        return "yaxshi"
    return "qo'shimcha dars kerak"

sarlavha = "O'rtacha"
print(f"{'Talaba':20} {sarlavha:>8}  Holat")
print("-" * 45)
reyting = sorted(guruh.items(), key=lambda x: ortacha(x[1]), reverse=True)
for ism, b in reyting:
    o = ortacha(b)
    print(f"{ism:20} {o:8.2f}  {holat(o)}")

hammasi = [x for b in guruh.values() for x in b]
print("-" * 45)
print(f"Guruh o'rtachasi: {ortacha(hammasi):.2f}")
`),
      txt(`
## Python'ni kompyuterga o'rnatish
1. **python.org** saytidan Python'ni yuklab oling. Windows'da o'rnatishda **"Add Python to PATH"** belgisini albatta qo'ying.
2. Kod yozish uchun bepul **VS Code** muharririni o'rnating va unga "Python" kengaytmasini qo'shing.
3. Fayl yarating (\`dastur.py\`), kod yozing va ishga tushiring.

## Keyin nimani o'rganish mumkin
- Fayllar bilan ishlash, modullar (\`math\`, \`random\`, \`datetime\`)
- Telegram bot yozish
- Ma'lumotlar tahlili: pandas, Excel fayllar bilan ishlash
- Veb-dasturlash: Django yoki FastAPI
      `),
      task("Loyihani kengaytiring: har bir talabaning eng past bahosini chiqaring va 3 dan past bahosi bor talabalar ro'yxatini alohida chiqaring. Tayyor kodni AI ustozga tekshirtiring."),
    ]),
    ...pythonFileLessons,
  ],
};
