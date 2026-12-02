import { fact, L, py, quiz, task, tip, txt, warn } from "./types";
import type { SeedLesson } from "./types";

/**
 * "Dasturlash: 0 dan" — 1–4-modullar: sanoq sistemalari, Morze va matn kodlash, shifrlash,
 * kompyuter tillarining rivojlanishi. Interaktiv vidjetlar lib/lessonWidgets.ts da ulanadi.
 */
const M1 = "1-modul: Sanoq sistemalari";
const M2 = "2-modul: Kodlash — Morze, ASCII, Unicode";
const M3 = "3-modul: Shifrlash";
const M4 = "4-modul: Kompyuter tillari qanday rivojlandi";

export const cs0BaseLessons: SeedLesson[] = [
  /* ═════════════ 1-MODUL ═════════════ */
  L("sanoq-sistemalari", "Sanoq sistemasi nima? O'nlik va ikkilik sistema", M1, [
    txt(`
Dasturlashni o'rganish **kompyuter qanday "o'ylashini"** tushunishdan boshlanadi. Kompyuter ichida harflar ham, rasmlar ham, musiqalar ham — hammasi **sonlar** ko'rinishida saqlanadi. Bu sonlar esa bizga tanish o'nlik shaklda emas, **ikkilik** (0 va 1) shaklda yoziladi.

**Sanoq sistemasi** — sonlarni belgilar (raqamlar) yordamida yozish qoidasi. Eng muhim tushuncha — **asos**: sistemada nechta raqam borligi.
- **O'nlik sistema** (asosi 10): 0, 1, 2, … 9 — kundalik hayotda ishlatamiz.
- **Ikkilik sistema** (asosi 2): faqat 0 va 1 — kompyuter tili.
- **Sakkizlik** (asosi 8) va **o'n oltilik** (asosi 16) — dasturchilar ikkilik sonlarni qisqa yozish uchun ishlatadi.
    `),
    {
      t: "anim",
      kind: "compare",
      title: "Bir xil son — turli sistemalarda",
      a: "Ikkilik (2)",
      b: "O'n oltilik (16)",
      items: [
        { icon: "0️⃣", label: "O'nlik 0", a: "0", b: "0" },
        { icon: "5️⃣", label: "O'nlik 5", a: "101", b: "5" },
        { icon: "🔟", label: "O'nlik 10", a: "1010", b: "A" },
        { icon: "🔢", label: "O'nlik 15", a: "1111", b: "F" },
        { icon: "💯", label: "O'nlik 100", a: "1100100", b: "64" },
        { icon: "🧱", label: "O'nlik 255 (1 bayt maksimumi)", a: "11111111", b: "FF" },
      ],
    },
    txt(`
## Pozitsion sistema: raqamning "o'rni" muhim
O'nlik sistemada **345** sonini olaylik. Bu yerda 3 — yuzliklar, 4 — o'nliklar, 5 — birliklar:

\`345 = 3·100 + 4·10 + 5·1 = 3·10² + 4·10¹ + 5·10⁰\`

Har bir o'rin o'ngdan chapga qarab **asosning darajasi** bilan "og'irlik" oladi: 1, 10, 100, 1000…

Ikkilik sistemada ham xuddi shunday, faqat asos **2**: o'rinlarning og'irligi 1, 2, 4, 8, 16, 32, 64, 128…

\`1101₂ = 1·8 + 1·4 + 0·2 + 1·1 = 13₁₀\`

Pastdagi raqam (₂, ₁₀) son qaysi sistemada yozilganini bildiradi.

## Nega kompyuter aynan ikkilik sistemani ishlatadi?
Zamonaviy protsessor — milliardlab mayda elektron kalitlardan (**tranzistorlardan**) iborat. Har bir kalit faqat ikki holatda bo'ladi:
- tok **bor** → **1**,
- tok **yo'q** → **0**.

Ikki holatni ajratish oson va ishonchli: kuchlanish biroz o'zgarsa ham "bor" yoki "yo'q" ekani aniq bilinadi. 10 xil holatni ajratadigan qurilma ancha murakkab va xatolarga moyil bo'lardi.

## Bit va bayt
- **Bit** (binary digit) — bitta ikkilik raqam: 0 yoki 1. Ma'lumotning eng kichik birligi.
- **Bayt** — 8 bit. Bitta baytda 2⁸ = **256** xil qiymat saqlash mumkin: 0 dan 255 gacha.
- **Kilobayt (KB)** ≈ 1000 bayt, **megabayt (MB)** ≈ 1 million, **gigabayt (GB)** ≈ 1 milliard bayt.
    `),
    fact("Aniqrog'i, operatsion tizimlar ko'pincha 1 KB = **1024** bayt (2¹⁰) deb hisoblaydi. Shuning uchun \"1 TB\" deb sotilgan disk kompyuterda taxminan **931 GB** bo'lib ko'rinadi — ishlab chiqaruvchi 1000 lab, Windows esa 1024 lab hisoblaydi."),
    txt(`
## O'nlikdan ikkilikka o'tkazish: 2 ga bo'lish usuli
Sonni ketma-ket **2 ga bo'lamiz** va **qoldiqlarni** yozib boramiz. Oxirida qoldiqlarni **pastdan yuqoriga** o'qiymiz.

13 ni ikkilikka o'tkazamiz:
| Bo'lish | Natija | Qoldiq |
|---|---|---|
| 13 : 2 | 6 | **1** |
| 6 : 2 | 3 | **0** |
| 3 : 2 | 1 | **1** |
| 1 : 2 | 0 | **1** |

Pastdan yuqoriga: **1101**. Demak, 13₁₀ = 1101₂.

## Ikkilikdan o'nlikka: og'irliklarni qo'shish
\`101101₂\` → o'ngdan og'irliklar: 1, 2, 4, 8, 16, 32.
1 turgan o'rinlarni qo'shamiz: 32 + 8 + 4 + 1 = **45**.

Quyidagi interaktiv jadvalda bitlarni bosib, sonning qanday o'zgarishini o'zingiz ko'ring.
    `),
    tip("Tez hisoblash sirri: 2 ning darajalarini yod oling — **1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024**. Ikkilik son bilan ishlashning 90% i shularni qo'shishdan iborat."),
    txt(`
## Python bilan tekshirib ko'ramiz
Python'da tayyor funksiyalar bor: \`bin()\` sonni ikkilikka, \`int(matn, 2)\` esa ikkilikdan o'nlikka o'tkazadi. Kodni o'zgartirib, ▶ bosing.
    `),
    py(`
son = 13
print("O'nlik:", son)
print("Ikkilik:", bin(son))          # 0b1101 — "0b" ikkilik belgisi
print("Ikkilikdan qaytarish:", int("1101", 2))

# 2 ga bo'lish usuli — qo'lda
n = son
qoldiqlar = []
while n > 0:
    qoldiqlar.append(n % 2)   # qoldiq
    n = n // 2                # butun bo'linma
print("Qoldiqlar (pastdan yuqoriga o'qiladi):", qoldiqlar[::-1])
`),
    quiz("Ikkilik sistemadagi 1010₂ soni o'nlikda nechaga teng?", ["10", "12", "5", "1010"], 0, "1·8 + 0·4 + 1·2 + 0·1 = 10."),
    quiz("Bitta baytda nechta turli qiymat saqlash mumkin?", ["8", "255", "256", "1024"], 2, "1 bayt = 8 bit, 2⁸ = 256 ta qiymat (0 dan 255 gacha)."),
    quiz("Kompyuter nega ikkilik sistemadan foydalanadi?", ["Bu eng qadimgi sistema", "Tranzistor faqat ikki holatni (tok bor/yo'q) ishonchli ajratadi", "Ikkilik sonlar qisqaroq yoziladi", "Matematiklar shunday kelishgan"], 1, "Elektron kalit ikki holatda ishlaydi — 1 (tok bor) va 0 (tok yo'q). Bu oddiy va xatolarga chidamli."),
    task("Tug'ilgan kuningiz sanasini (masalan, 23) va oyingizni (masalan, 7) ikkilik sistemaga qo'lda o'tkazing, keyin Python'da \`bin()\` bilan tekshiring."),
  ]),

  L("sakkizlik-oltilik", "Sakkizlik va o'n oltilik sistemalar, tezkor o'tkazishlar", M1, [
    txt(`
Ikkilik sonlar juda uzun bo'ladi: oddiy **255** soni ham \`11111111\` — 8 ta raqam. Odamga bunday yozuvni o'qish qiyin va xato qilish oson. Shuning uchun dasturchilar ikkilik sonni **qisqartirib** yozish uchun ikki sistemadan foydalanadi:
- **Sakkizlik (oktal, asos 8)**: raqamlar 0–7. Har **3 bit** = 1 sakkizlik raqam.
- **O'n oltilik (geksadesimal, asos 16)**: raqamlar 0–9 va **A–F** (A=10, B=11, C=12, D=13, E=14, F=15). Har **4 bit** = 1 o'n oltilik raqam.
    `),
    {
      t: "anim",
      kind: "steps",
      title: "Ikkilikdan o'n oltilikka: 4 talab guruhlash",
      items: [
        { icon: "1️⃣", label: "Ikkilik sonni oling", text: "Masalan: 11010111" },
        { icon: "✂️", label: "O'ngdan 4 tadan bo'ling", text: "1101 | 0111 (chapda yetmasa — oldiga 0 qo'shiladi)" },
        { icon: "🔁", label: "Har guruhni o'giring", text: "1101 = 13 = D,  0111 = 7" },
        { icon: "✅", label: "Natijani yozing", text: "11010111₂ = D7₁₆ = 215₁₀" },
      ],
    },
    txt(`
## Jadval: 4 bit ↔ o'n oltilik raqam
| Ikkilik | O'n oltilik | O'nlik | | Ikkilik | O'n oltilik | O'nlik |
|---|---|---|---|---|---|---|
| 0000 | 0 | 0 | | 1000 | 8 | 8 |
| 0001 | 1 | 1 | | 1001 | 9 | 9 |
| 0010 | 2 | 2 | | 1010 | A | 10 |
| 0011 | 3 | 3 | | 1011 | B | 11 |
| 0100 | 4 | 4 | | 1100 | C | 12 |
| 0101 | 5 | 5 | | 1101 | D | 13 |
| 0110 | 6 | 6 | | 1110 | E | 14 |
| 0111 | 7 | 7 | | 1111 | F | 15 |

## O'n oltilik sistema qayerda uchraydi?
- **Ranglar**: veb-saytlarda rang \`#FF8800\` ko'rinishida yoziladi — bu 3 ta bayt: qizil = FF (255), yashil = 88 (136), ko'k = 00 (0).
- **Xotira manzillari**: \`0x7FFE1A20\` — "0x" o'n oltilik son ekanini bildiradi.
- **MAC manzil**: tarmoq kartasining raqami, masalan \`3C:52:82:1A:F0:9B\`.
- **Unicode belgilar**: \`U+0041\` = "A" harfi.

## Sakkizlik sistema qayerda?
Bugun kamroq ishlatiladi. Eng mashhur joyi — **Linux fayl ruxsatlari**: \`chmod 755\` — har bir raqam 3 bitdan iborat (o'qish=4, yozish=2, bajarish=1): 7 = 4+2+1 (hammasi), 5 = 4+1 (o'qish va bajarish).

## O'n oltilikdan o'nlikka
\`2F₁₆ = 2·16 + 15·1 = 47\`  
\`1A3₁₆ = 1·256 + 10·16 + 3·1 = 419\`
    `),
    tip("Tekshiruvga yordam: **o'n oltilikda 2 raqam = 1 bayt**. Shuning uchun \"FF\" — bir baytning maksimumi (255), rang kodi #RRGGBB esa aniq 3 bayt."),
    py(`
son = 215
print("Ikkilik:   ", bin(son))   # 0b11010111
print("Sakkizlik: ", oct(son))   # 0o327
print("O'n oltilik:", hex(son))   # 0xd7

# Teskari o'tkazish: int(matn, asos)
print(int("D7", 16), int("327", 8), int("11010111", 2))

# Rang kodini baytlarga ajratish
rang = "#FF8800"
r, g, b = int(rang[1:3], 16), int(rang[3:5], 16), int(rang[5:7], 16)
print(f"Qizil={r}, Yashil={g}, Ko'k={b}")
`),
    fact("Kompyuter manfiy sonlarni ham ikkilikda saqlaydi — **qo'shimcha kod** (two's complement) usulida. Masalan, 8 bitda −1 = \`11111111\`. Bu haqda C tili darslarida yana to'xtalamiz."),
    quiz("O'n oltilik sistemadagi \"A\" raqami o'nlikda nechaga teng?", ["1", "10", "11", "16"], 1, "A = 10, B = 11, … F = 15."),
    quiz("#00FF00 rang kodi qaysi rangni bildiradi?", ["Qizil", "Ko'k", "Yashil", "Oq"], 2, "Qizil = 00, yashil = FF (maksimum), ko'k = 00 → toza yashil."),
    quiz("Bitta o'n oltilik raqam nechta bitga teng?", ["2", "3", "4", "8"], 2, "16 = 2⁴, shuning uchun har bir o'n oltilik raqam aniq 4 bitni ifodalaydi."),
    task("Sevimli rangingizni (masalan, Telegram ko'k rangi #229ED9) qizil, yashil va ko'k qismlarga ajrating va har birini o'nlikka o'tkazing."),
  ]),

  /* ═════════════ 2-MODUL ═════════════ */
  L("morze-alifbosi", "Morze alifbosi: ikki belgili birinchi \"raqamli\" aloqa", M2, [
    txt(`
Kompyuterdan ancha oldin odamlar **ikki xil signal** bilan matn uzatishni o'ylab topgan. Bu — **Morze alifbosi**: har bir harf **nuqta (·)** va **chiziq (—)** ketma-ketligi bilan ifodalanadi.

Morze kodi 1830–1840-yillarda **Samuel Morze** va **Alfred Vail** tomonidan elektr telegraf uchun ishlab chiqilgan. 1844-yil 24-mayda Vashington va Baltimor o'rtasida birinchi rasmiy telegramma yuborilgan. Keyinroq Yevropada takomillashtirilgan **xalqaro Morze kodi** standart bo'ldi va radio, dengiz va aviatsiyada keng ishlatildi.
    `),
    fact("Morze kodi — ma'lumotni **ikki xil belgi** bilan kodlash g'oyasining ilk ommaviy namunasi. Kompyuterdagi 0 va 1 aynan shu g'oyaning davomi: cheklangan belgilar bilan har qanday matnni ifodalash mumkin."),
    {
      t: "anim",
      kind: "steps",
      title: "Morze vaqt qoidalari (1 birlik = 1 nuqta uzunligi)",
      items: [
        { icon: "·", label: "Nuqta — 1 birlik", text: "Qisqa signal" },
        { icon: "—", label: "Chiziq — 3 birlik", text: "Uzun signal, nuqtadan 3 marta uzun" },
        { icon: "⏸️", label: "Harf ichidagi tanaffus — 1 birlik", text: "Nuqta va chiziqlar orasida" },
        { icon: "⏯️", label: "Harflar orasida — 3 birlik", text: "Bir harf tugab, keyingisi boshlanadi" },
        { icon: "⏹️", label: "So'zlar orasida — 7 birlik", text: "Yangi so'z boshlanadi" },
      ],
    },
    txt(`
## Xalqaro Morze alifbosi
| Harf | Kod | Harf | Kod | Harf | Kod |
|---|---|---|---|---|---|
| A | ·— | J | ·——— | S | ··· |
| B | —··· | K | —·— | T | — |
| C | —·—· | L | ·—·· | U | ··— |
| D | —·· | M | —— | V | ···— |
| E | · | N | —· | W | ·—— |
| F | ··—· | O | ——— | X | —··— |
| G | ——· | P | ·——· | Y | —·—— |
| H | ···· | Q | ——·— | Z | ——·· |
| I | ·· | R | ·—· | | |

Raqamlar har doim 5 belgidan iborat: **1** = ·————, **2** = ··———, … **5** = ·····, **6** = —····, … **0** = —————.

## Nega E — bitta nuqta, Q esa uzun?
Ingliz tilida eng ko'p uchraydigan harflarga (**E**, **T**, **A**, **I**) eng qisqa kodlar berilgan. Kam uchraydigan harflar (Q, J, Z) uzunroq. Shu tufayli matn tezroq uzatiladi.

Bu g'oya — **ko'p uchraydiganni qisqa kodlash** — bugun ham ishlatiladi: fayllarni siqishda (ZIP, PNG ichidagi **Xaffman kodlash**).

## SOS — eng mashhur signal
**SOS** = \`··· ——— ···\` — dengizda yordam so'rash signali. U 1906-yilda xalqaro miqyosda qabul qilingan. Uning harflari hech narsaning qisqartmasi emas: shunchaki uchta nuqta, uchta chiziq va uchta nuqta — adashtirib bo'lmaydigan, yodda qolishi oson ketma-ketlik.
    `),
    tip("O'zbek tilidagi **O', G', Sh, Ch** harflari uchun xalqaro standart yo'q. Odatda ular lotin harflari bilan yoziladi: O' → O, Sh → S H. Sobiq SSSR hududida esa kirill harflari uchun alohida Morze jadvali ishlatilgan."),
    txt(`
Quyidagi laboratoriyada matnni Morzega o'tkazing va **tovush hamda chiroq signali** sifatida eshiting — xuddi telegrafchidek.

## Python'da Morze kodlovchi
Lug'at (dict) yordamida har harfni kodiga almashtiramiz:
    `),
    py(`
MORZE = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.",
    "G": "--.", "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..",
    "M": "--", "N": "-.", "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.",
    "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--", "X": "-..-",
    "Y": "-.--", "Z": "--..", "0": "-----", "1": ".----", "2": "..---",
    "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...",
    "8": "---..", "9": "----.",
}

def kodla(matn):
    sozlar = matn.upper().split()
    return " / ".join(" ".join(MORZE.get(h, "?") for h in soz) for soz in sozlar)

print(kodla("SOS"))
print(kodla("Salom dunyo"))

# Teskari: Morzedan matnga
TESKARI = {v: k for k, v in MORZE.items()}
def och(kod):
    return " ".join("".join(TESKARI.get(b, "?") for b in soz.split()) for soz in kod.split(" / "))
print(och("... .- .-.. --- --"))
`),
    quiz("Morze alifbosida eng qisqa kod (bitta nuqta) qaysi harfga berilgan?", ["A", "E", "S", "T"], 1, "E — ingliz tilida eng ko'p uchraydigan harf, shuning uchun unga eng qisqa kod berilgan. T esa bitta chiziq."),
    quiz("Morzeda chiziq nuqtadan necha marta uzun?", ["2", "3", "5", "7"], 1, "Chiziq = 3 birlik, nuqta = 1 birlik. So'zlar orasidagi tanaffus esa 7 birlik."),
    quiz("Morze kodi kompyuterning qaysi g'oyasiga yaqin?", ["Ma'lumotni ikki xil belgi bilan kodlash", "Grafik interfeys", "Internet protokoli", "Sichqoncha bilan boshqarish"], 0, "Ikki belgili (nuqta/chiziq) kodlash — ikkilik (0/1) sistemaning g'oyaviy ajdodi."),
    task("Ismingizni Morze alifbosida qog'ozga yozing, keyin laboratoriyada tekshiring va chiroq signali bilan do'stingizga \"jo'nating\"."),
  ]),

  L("ascii-unicode", "Kompyuter harflarni qanday saqlaydi: ASCII va Unicode", M2, [
    txt(`
Kompyuter faqat sonlarni biladi. Unda "A" harfini qanday saqlash mumkin? Javob oddiy: **har bir belgiga raqam beramiz** va hamma shu jadvalga amal qiladi. Bunday jadval **kodlash** (encoding) deyiladi.

## ASCII (1963)
**ASCII** — American Standard Code for Information Interchange. Unda **128 ta** belgi bor (7 bit):
- 0–31: boshqaruv belgilari (yangi qator, tabulyatsiya…),
- 32: bo'sh joy (probel),
- 48–57: raqamlar \`0\`–\`9\`,
- 65–90: katta lotin harflari \`A\`–\`Z\`,
- 97–122: kichik harflar \`a\`–\`z\`,
- qolganlari: tinish belgilari (!, ?, @, # …).
    `),
    {
      t: "anim",
      kind: "flow",
      title: "Siz \"A\" tugmasini bosganda nima bo'ladi",
      items: [
        { icon: "⌨️", label: "Klaviatura", text: "Tugma kodi yuboriladi" },
        { icon: "🔢", label: "Belgi raqami", text: "\"A\" = 65 (Unicode U+0041)" },
        { icon: "0️⃣", label: "Ikkilik", text: "01000001 — xotirada shunday saqlanadi" },
        { icon: "🔤", label: "Shrift", text: "65-raqamli belgining shakli chiziladi" },
        { icon: "🖥️", label: "Ekran", text: "Siz \"A\" harfini ko'rasiz" },
      ],
    },
    txt(`
## Qiziqarli qoida: katta va kichik harf farqi — 32
\`A\` = 65, \`a\` = 97. Farq 32 = 2⁵. Ikkilikda bu **bitta bitning** farqi: \`01000001\` va \`01100001\`. Shuning uchun dasturlar harfni katta-kichikka juda tez o'tkazadi.

## ASCII yetmay qoldi
128 ta belgi ingliz tili uchun yetadi, lekin rus, arab, xitoy, o'zbek kirill harflari-chi? Har bir mamlakat o'z jadvalini o'ylab topdi (Windows-1251, KOI8-R va boshqalar). Natijada bir kompyuterda yozilgan matn boshqasida **"krakozyabr"** (ÐŸÑ€Ð¸Ð²ÐµÑ‚ kabi tushunarsiz belgilar) bo'lib ochilardi.

## Unicode — butun dunyo uchun bitta jadval
**Unicode** (1991) — dunyodagi deyarli barcha yozuvlar uchun yagona jadval. Unda **150 mingdan ortiq** belgi bor: lotin, kirill, arab, xitoy ieroglifi, matematik belgilar va hatto **emoji** 😀.

Har bir belgining raqami **kod nuqtasi** deyiladi va \`U+\` bilan o'n oltilikda yoziladi:
- \`A\` → U+0041
- \`Ж\` → U+0416
- O'zbek harfi \`oʻ\` dagi tutuq belgisi \`ʻ\` → U+02BB
- \`😀\` → U+1F600

## UTF-8 — Unicode'ni baytlarga yozish usuli
Unicode raqam beradi, **UTF-8** esa shu raqamni xotirada **nechta baytda** saqlashni belgilaydi:
| Belgi turi | Bayt soni | Misol |
|---|---|---|
| Lotin harflari, raqamlar (ASCII) | 1 bayt | A → 41 |
| Kirill, arab, yunon harflari | 2 bayt | Ж → D0 96 |
| Xitoy, yapon belgilari | 3 bayt | 中 → E4 B8 AD |
| Emoji | 4 bayt | 😀 → F0 9F 98 80 |

UTF-8 eski ASCII bilan to'liq mos keladi va bugun internetdagi sahifalarning **98% dan ortig'i** UTF-8 da.
    `),
    warn("O'zbek lotin alifbosida \"o'\" va \"g'\" uchun rasmiy belgi — **ʻ** (U+02BB, \"teskari vergul\"). Ko'pchilik oddiy apostrof (**'**, U+0027) ishlatadi. Ular kompyuter uchun **turli belgilar** — qidiruvda \"oʻzbek\" va \"o'zbek\" bir xil topilmasligi mumkin."),
    py(`
for belgi in ["A", "a", "0", " ", "Ж", "ʻ", "😀"]:
    raqam = ord(belgi)                 # belgi → kod nuqtasi
    baytlar = belgi.encode("utf-8")    # UTF-8 dagi baytlar
    print(f"{belgi!r:6} U+{raqam:04X}  o'nlik={raqam:<7} baytlar={baytlar.hex(' ')}")

print(chr(66), chr(1046))   # raqam → belgi
print("Salom".encode("utf-8"))
print(len("Salom"), "belgi,", len("Salom".encode("utf-8")), "bayt")
print(len("Салом"), "belgi,", len("Салом".encode("utf-8")), "bayt")
`),
    quiz("ASCII jadvalida \"A\" harfining raqami nechchi?", ["1", "41", "65", "97"], 2, "\"A\" = 65 (o'n oltilikda 41). Kichik \"a\" = 97."),
    quiz("Emoji UTF-8 da odatda necha baytni egallaydi?", ["1", "2", "3", "4"], 3, "Emoji'lar Unicode'ning yuqori qismida, UTF-8 da 4 bayt bilan yoziladi."),
    quiz("\"Krakozyabr\" (tushunarsiz belgilar) qachon paydo bo'ladi?", ["Fayl buzilganda", "Matn bir kodlashda yozilib, boshqasida o'qilganda", "Shrift o'rnatilmaganda", "Internet sekin bo'lganda"], 1, "Masalan, UTF-8 dagi matn Windows-1251 deb o'qilsa, baytlar boshqa belgilarga aylanib qoladi."),
    task("Ismingiz va familiyangizni laboratoriyaga yozing: nechta belgi va necha bayt bo'ldi? Lotin va kirill yozuvida bayt soni nega farq qiladi?"),
  ]),

  /* ═════════════ 3-MODUL ═════════════ */
  L("qadimgi-shifrlar", "Qadimgi shifrlar: Sezar, Atbash, Vijener", M3, [
    txt(`
**Kodlash** va **shifrlash** — boshqa-boshqa narsa:
- **Kodlash** (Morze, ASCII) — ma'lumotni boshqa shaklga o'tkazish. Jadval hammaga ma'lum, sir yo'q.
- **Shifrlash** — ma'lumotni **kalit**siz o'qib bo'lmaydigan holga keltirish. Maqsad — sirni saqlash.

Shifrlash fani **kriptografiya** deyiladi. Uning tarixi 2000 yildan ortiq.

## Asosiy atamalar
- **Ochiq matn** — asl xabar ("SALOM").
- **Shifrmatn** — shifrlangan xabar ("VDORP").
- **Kalit** — shifrlash va ochish uchun kerakli sir (masalan, "3 ga suril").
- **Shifrlash** → ochiq matndan shifrmatn; **deshifrlash** → teskarisi.
    `),
    {
      t: "anim",
      kind: "timeline",
      title: "Kriptografiya tarixi",
      items: [
        { icon: "📜", label: "Mil. avv. ~600 — Atbash", text: "Ibroniy alifbosi teskari tartibda: A↔Z, B↔Y" },
        { icon: "🏛️", label: "Mil. avv. I asr — Sezar shifri", text: "Yuliy Sezar harflarni 3 taga surib yozgan" },
        { icon: "🔍", label: "IX asr — Al-Kindiy", text: "Chastota tahlili: harflar qanchalik ko'p uchrashi bo'yicha shifrni ochish" },
        { icon: "🔑", label: "XVI asr — Vijener shifri", text: "Kalit so'z bilan: 300 yil davomida \"buzilmas\" deb hisoblangan" },
        { icon: "⚙️", label: "1930–40 — Enigma", text: "Nemis shifr mashinasi; Polsha matematiklari va Alan Tyuring jamoasi ochgan" },
        { icon: "💻", label: "1970-yillar — DES, RSA", text: "Kompyuter davri: matematik shifrlar" },
      ],
    },
    txt(`
## Sezar shifri
Har bir harf alifboda **ma'lum songa** (kalitga) suriladi. Kalit = 3 bo'lsa:

\`A→D, B→E, C→F, … X→A, Y→B, Z→C\`

"SALOM" → **"VDORP"**. Ochish uchun teskari tomonga 3 ga surish kifoya.

**Zaif tomoni:** lotin alifbosida faqat 25 ta mumkin bo'lgan kalit bor. Kompyuter (hatto qo'lda ham) hammasini bir necha daqiqada tekshirib chiqadi — bu **to'liq saralash** (brute force) hujumi deyiladi.

## Atbash
Alifbo teskari o'giriladi: A↔Z, B↔Y, C↔X… Kalit umuman yo'q — usulni bilgan har kim o'qiydi.

## Chastota tahlili — oddiy shifrlarning kushandasi
Har bir tilda ba'zi harflar ko'p uchraydi (ingliz tilida E, T, A; o'zbek tilida A, I). Shifrmatnda eng ko'p uchragan belgi, ehtimol, shu harflardan biri. IX asrda yashagan arab olimi **Al-Kindiy** shu usulni birinchi bo'lib yozib qoldirgan.

## Vijener shifri — kalit so'z bilan
Sezar shifrining kuchaytirilgan varianti: har bir harf **turlicha** suriladi, surish miqdori **kalit so'zdan** olinadi.

Kalit = **KEY** (K=10, E=4, Y=24 ga surish):
| Ochiq matn | S | A | L | O | M |
|---|---|---|---|---|---|
| Kalit | K | E | Y | K | E |
| Surish | 10 | 4 | 24 | 10 | 4 |
| Shifrmatn | **C** | **E** | **J** | **Y** | **Q** |

Bir xil harf turli joylarda turlicha shifrlanadi, shuning uchun oddiy chastota tahlili ishlamaydi. U taxminan 300 yil "buzib bo'lmaydigan shifr" deb atalgan, faqat XIX asrda (Kasiski usuli) ochish yo'li topilgan.
    `),
    tip("Laboratoriyada Sezar shifrida xabar yozing va \"🔓 Buzish\" tugmasini bosing — kompyuter 25 ta kalitning hammasini bir zumda sinab ko'radi. Shu sababli bugun bunday shifrlar maxfiylik uchun ishlatilmaydi."),
    py(`
ALIFBO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

def sezar(matn, kalit):
    natija = ""
    for h in matn.upper():
        if h in ALIFBO:
            natija += ALIFBO[(ALIFBO.index(h) + kalit) % 26]
        else:
            natija += h          # probel va belgilar o'zgarmaydi
    return natija

sir = sezar("SALOM DUNYO", 3)
print("Shifr:", sir)
print("Ochildi:", sezar(sir, -3))

# Brute force: barcha kalitlarni sinash
for k in range(1, 26):
    print(k, sezar(sir, -k))
`),
    quiz("Sezar shifrida kalit 3 bo'lsa, \"A\" harfi qaysi harfga aylanadi?", ["B", "C", "D", "Z"], 2, "A dan 3 ta oldinga: B, C, D."),
    quiz("Sezar shifrining asosiy zaifligi nimada?", ["Juda sekin ishlaydi", "Kalitlar soni juda kam — hammasini sinab ko'rish oson", "Faqat raqamlarni shifrlaydi", "Kalit juda uzun"], 1, "Lotin alifbosida atigi 25 ta kalit bor — to'liq saralash bilan bir zumda ochiladi."),
    quiz("Kodlash va shifrlashning asosiy farqi nima?", ["Farqi yo'q", "Shifrlashda kalit bor va maqsad — sirni saqlash", "Kodlash faqat raqamlar uchun", "Shifrlash faqat qadimda ishlatilgan"], 1, "Kodlash jadvali hammaga ochiq (ASCII, Morze), shifrlash esa kalitsiz o'qib bo'lmaydigan qiladi."),
    task("Do'stingiz bilan kalit so'z kelishib oling va Vijener shifrida qisqa xabar almashing. Keyin o'ylab ko'ring: kalit so'z xabar uzunligiga teng va tasodifiy bo'lsa, shifrni buzish mumkinmi?"),
  ]),

  L("zamonaviy-shifrlash", "Zamonaviy shifrlash: simmetrik, asimmetrik va xesh", M3, [
    txt(`
Bugun siz har kuni o'nlab marta shifrlashdan foydalanasiz: Telegram'da yozganda, bank ilovasiga kirganda, brauzerda 🔒 belgili sayt ochganda. Zamonaviy shifrlar harflarni emas, **bitlarni** murakkab matematik amallar bilan aralashtiradi.

## 1. Simmetrik shifrlash — bitta kalit
Shifrlash va ochish uchun **bir xil kalit** ishlatiladi (Sezar shifridagi kabi, lekin juda murakkab).
- Eng mashhuri — **AES** (2001-yildan AQSh standarti). Kalit uzunligi 128, 192 yoki 256 bit.
- 256 bitli kalitda 2²⁵⁶ ≈ 10⁷⁷ ta variant bor — bu koinotdagi atomlar soniga (≈10⁸⁰) yaqin son. Dunyodagi barcha kompyuterlar birgalikda ham ularni sinab chiqishga ulgurmaydi.
- **Juda tez** ishlaydi: disklar, fayllar, video oqimini shifrlash uchun qulay.

**Muammo:** kalitni ikkinchi tomonga qanday xavfsiz yetkazish kerak? Agar uni internet orqali yuborsak, uni ushlab qolishlari mumkin.
    `),
    {
      t: "anim",
      kind: "compare",
      title: "Simmetrik va asimmetrik shifrlash",
      a: "Simmetrik (AES)",
      b: "Asimmetrik (RSA, ECC)",
      items: [
        { icon: "🔑", label: "Kalitlar", a: "1 ta umumiy sir kalit", b: "2 ta: ochiq va yopiq kalit" },
        { icon: "⚡", label: "Tezlik", a: "Juda tez", b: "Ancha sekin (yuzlab–minglab marta)" },
        { icon: "📦", label: "Nima uchun", a: "Katta hajmdagi ma'lumot", b: "Kalit almashish, raqamli imzo" },
        { icon: "⚠️", label: "Qiyinchilik", a: "Kalitni yetkazish", b: "Katta hisob-kitob" },
      ],
    },
    txt(`
## 2. Asimmetrik shifrlash — ochiq va yopiq kalit
1976-yilda **Diffi va Xellman**, 1977-yilda **Rivest, Shamir va Adleman** (RSA) inqilobiy g'oyani taklif qildi: kalitlar **juft** bo'ladi.
- **Ochiq kalit** — hammaga beriladi. U bilan faqat **shifrlash** mumkin.
- **Yopiq kalit** — faqat egasida. U bilan **ochish** mumkin.

Tasavvur qiling: siz hammaga **ochiq qulf** tarqatasiz. Har kim qutiga xat solib, qulfni bosib yopa oladi. Lekin ochadigan **kalit** faqat sizda.

RSA ning xavfsizligi katta sonlarni **tub ko'paytuvchilarga ajratish** juda qiyinligiga asoslangan: ikki katta tub sonni ko'paytirish oson, natijadan ularni topish esa eng kuchli kompyuterlarga ham ko'p yillar oladi.

## Ular birgalikda: HTTPS qanday ishlaydi
Brauzer va sayt avval **asimmetrik** shifrlash bilan xavfsiz tarzda **umumiy sir kalit** kelishib oladi. Keyin barcha ma'lumot tez ishlaydigan **simmetrik** (AES) shifr bilan almashiladi. Ikkala usulning afzalligi birlashadi.

## 3. Xesh — teskari qaytarib bo'lmaydigan "barmoq izi"
**Xesh funksiya** (masalan, **SHA-256**) istalgan uzunlikdagi ma'lumotdan **qat'iy uzunlikdagi** "barmoq izi" yasaydi.
- Bir xil kirish → har doim bir xil xesh.
- Bitta harf o'zgarsa → xesh **butunlay** o'zgaradi (lavina effekti).
- Xeshdan asl matnni **qaytarib bo'lmaydi**. Bu shifrlash emas — kalit ham, ochish ham yo'q.

**Qayerda ishlatiladi:**
- **Parollar**: saytlar parolingizni emas, uning xeshini saqlaydi. Kirganingizda kiritgan parolingiz xeshlanadi va saqlangani bilan solishtiriladi.
- **Fayl butunligi**: yuklab olingan dastur buzilmaganini tekshirish.
- **Blokcheyn** va raqamli imzolar.
    `),
    warn("Parolni oddiy xesh bilan saqlash ham yetarli emas: xakerlar mashhur parollarning tayyor xesh jadvallariga ega. Shuning uchun to'g'ri tizimlar **tuz** (salt — har foydalanuvchi uchun tasodifiy qo'shimcha) va maxsus sekin algoritmlar (**bcrypt**, **Argon2**) ishlatadi."),
    tip("Laboratoriyada matnga bitta nuqta qo'shib ko'ring — SHA-256 xeshi qanchalik o'zgarishini ko'rasiz."),
    py(`
import hashlib

def sha256(matn):
    return hashlib.sha256(matn.encode("utf-8")).hexdigest()

print(sha256("Salom"))
print(sha256("Salom."))   # bitta nuqta — butunlay boshqa xesh
print(len(sha256("Salom")) * 4, "bit — har doim bir xil uzunlik")

# Parolni tekshirish g'oyasi (soddalashtirilgan)
saqlangan = sha256("tuz123" + "MeningParolim")
kiritilgan = "MeningParolim"
print("To'g'ri parol!" if sha256("tuz123" + kiritilgan) == saqlangan else "Noto'g'ri")
`),
    fact("**Kvant kompyuterlar** kelajakda RSA kabi asimmetrik shifrlarni buzishi mumkin. Shuning uchun olimlar allaqachon **post-kvant kriptografiya** standartlarini ishlab chiqmoqda (AQSh NIST 2024-yilda birinchilarini e'lon qildi)."),
    quiz("HTTPS da katta hajmdagi ma'lumot qaysi shifr bilan shifrlanadi?", ["Faqat RSA", "Simmetrik shifr (masalan, AES)", "Sezar shifri", "Xesh funksiya"], 1, "Asimmetrik shifr faqat kalit kelishish uchun, ma'lumotning o'zi tez ishlaydigan simmetrik shifr bilan uzatiladi."),
    quiz("Xesh funksiyaning shifrlashdan asosiy farqi nima?", ["Xesh tezroq", "Xeshdan asl ma'lumotni qaytarib bo'lmaydi", "Xesh faqat raqamlar uchun", "Farqi yo'q"], 1, "Xesh — bir tomonlama funksiya: kalit ham, deshifrlash ham yo'q."),
    quiz("Asimmetrik shifrlashda qaysi kalitni hammaga berish mumkin?", ["Yopiq kalitni", "Ochiq kalitni", "Ikkalasini", "Hech birini"], 1, "Ochiq kalit bilan faqat shifrlash mumkin; ochish uchun yopiq kalit kerak va u faqat egasida bo'ladi."),
    task("Brauzeringizda istalgan sayt manzili yonidagi 🔒 belgisini bosing va sertifikat ma'lumotlarini oching: kim bergan, qachongacha amal qiladi? Ko'rganlaringizni AI ustoz bilan muhokama qiling."),
  ]),

  /* ═════════════ 4-MODUL ═════════════ */
  L("mashina-kodi-assembler", "Mashina kodidan Assemblergacha: birinchi dasturlash tillari", M4, [
    txt(`
Protsessor faqat bitta tilni tushunadi — **mashina kodini**: 0 va 1 lardan iborat buyruqlar. Hozirgacha o'rgangan barcha bilimlarimiz (ikkilik sonlar, kodlash) aynan shu yerda birlashadi.

Dasturlash tillari tarixi — bu **odam va mashina orasidagi masofani qisqartirish** tarixi: avval odam mashina tilida yozgan, keyin mashina odam tiliga yaqin tilni tushunishni "o'rgandi".
    `),
    {
      t: "anim",
      kind: "layers",
      title: "Tillarning avlodlari (pastdan yuqoriga — odamga yaqinroq)",
      items: [
        { icon: "0️⃣", label: "1-avlod: mashina kodi", text: "10110000 01100001 — protsessor buyruqlari to'g'ridan-to'g'ri bitlarda" },
        { icon: "🔣", label: "2-avlod: Assembler", text: "MOV AL, 61h — buyruqlarga qisqa nom (mnemonika) berilgan" },
        { icon: "📝", label: "3-avlod: yuqori darajali tillar", text: "Fortran, C, Python — inson tiliga va matematikaga yaqin" },
        { icon: "🗄️", label: "4-avlod: muammoga yo'naltirilgan", text: "SQL: \"nima kerak\"ligini aytasiz, \"qanday\"ini tizim hal qiladi" },
      ],
    },
    txt(`
## 1-avlod: mashina kodi (1940-yillar)
Birinchi elektron kompyuterlarda (ENIAC, 1945) dastur **kabellarni ulab** va **kalitlarni burab** kiritilgan. Keyinroq buyruqlar ikkilik raqamlar ko'rinishida perfokartalarga yozila boshladi.

Masalan, x86 protsessorida \`10110000 01100001\` buyrug'i "AL registriga 97 sonini yoz" degani. Bunday dastur yozish nihoyatda sekin va bitta bit xatosi butun dasturni buzadi.

## 2-avlod: Assembler (1940-yillar oxiri — 1950-yillar)
Har bir mashina buyrug'iga **qisqa so'z** (mnemonika) beriladi:
\`\`\`
MOV AL, 61h    ; AL registriga 61h (= 97, "a" harfi) yoz
ADD AL, 1      ; AL ga 1 qo'sh → 62h ("b")
JMP boshi      ; "boshi" belgisiga o'tish
\`\`\`
Maxsus dastur — **assembler** — bu matnni mashina kodiga aylantiradi. Assembler tili **protsessorga bog'liq**: Intel uchun yozilgan dastur ARM (telefon protsessori) da ishlamaydi.

Assembler bugun ham ishlatiladi: drayverlar, mikrokontrollerlar, operatsion tizim yadrosining eng tezkor qismlari va viruslarni tahlil qilishda.

## Ada Lavleys — birinchi dasturchi
1843-yilda **Ada Lavleys** Charlz Bebbijning hali qurilmagan "Analitik mashinasi" uchun Bernulli sonlarini hisoblaydigan algoritm yozgan. Bu tarixdagi birinchi kompyuter dasturi hisoblanadi. U mashina nafaqat sonlar, balki musiqa va belgilar bilan ham ishlay olishini oldindan aytgan.

## Greys Xopper va birinchi kompilyator
1952-yilda **Greys Xopper** A-0 deb nomlangan dasturni yaratdi — u matematik yozuvni mashina kodiga aylantirardi. Bu **kompilyator** g'oyasining boshlanishi edi: "kompyuterga inglizcha so'zlar bilan buyruq bersa bo'ladi". Uning g'oyalari keyinroq COBOL tilida amalga oshdi.
    `),
    fact("\"Bug\" (xato) so'zi bilan bog'liq mashhur hikoya: 1947-yilda Mark II kompyuterining relesiga haqiqiy **kuya** kirib qolgan va uni topgan jamoa jurnalga \"birinchi haqiqiy bug topildi\" deb yozgan. Bu jurnal sahifasi bugun muzeyda saqlanadi."),
    txt(`
## Protsessor buyruqni qanday bajaradi
Har qanday dastur, qaysi tilda yozilmasin, oxir-oqibat protsessorda bitta sikl bilan bajariladi:
    `),
    {
      t: "anim",
      kind: "cycle",
      title: "Protsessor sikli (fetch → decode → execute)",
      items: [
        { icon: "📥", label: "Olish (fetch)", text: "Navbatdagi buyruq xotiradan olinadi" },
        { icon: "🔍", label: "Tushunish (decode)", text: "Bitlar qaysi amal ekani aniqlanadi" },
        { icon: "⚙️", label: "Bajarish (execute)", text: "Hisoblash, xotiraga yozish yoki o'tish" },
        { icon: "➡️", label: "Keyingisiga o'tish", text: "Buyruq hisoblagichi oshiriladi — va yana boshidan" },
      ],
    },
    quiz("Protsessor to'g'ridan-to'g'ri qaysi tilni tushunadi?", ["Python", "Assembler", "Mashina kodi", "C"], 2, "Protsessor faqat mashina kodini (bitlarni) bajaradi. Qolgan barcha tillar unga o'giriladi."),
    quiz("Assembler tilining asosiy kamchiligi nima?", ["U juda sekin ishlaydi", "U ma'lum protsessor turiga bog'liq", "Unda sonlar yo'q", "U faqat Windows'da ishlaydi"], 1, "Assembler buyruqlari protsessor arxitekturasiga xos: x86 uchun yozilgan dastur ARM'da ishlamaydi."),
    quiz("Tarixdagi birinchi kompyuter dasturini kim yozgan deb hisoblanadi?", ["Alan Tyuring", "Ada Lavleys", "Bill Geyts", "Greys Xopper"], 1, "Ada Lavleys 1843-yilda Bebbijning Analitik mashinasi uchun algoritm yozgan."),
    task("O'zingizni protsessor deb tasavvur qiling: \"AL = 5; AL = AL + 3; AL = AL · 2\" buyruqlarini ketma-ket bajaring. Natijani ikkilik va o'n oltilik sistemada yozing."),
  ]),

  L("kompilyator-interpretator", "Yuqori darajali tillar: kompilyator va interpretator", M4, [
    txt(`
1950-yillardan boshlab **yuqori darajali tillar** paydo bo'ldi. Ularda dastur protsessor buyruqlari bilan emas, **matematik formulalar** va **inglizcha so'zlar** bilan yoziladi:
\`\`\`
narx = soni * 12000
if narx > 100000:
    print("Chegirma beriladi")
\`\`\`
Bunday yozuvni protsessor tushunmaydi. Uni mashina kodiga **tarjima qiluvchi** dastur kerak. Tarjimaning ikki asosiy usuli bor.
    `),
    {
      t: "anim",
      kind: "compare",
      title: "Kompilyator va interpretator",
      a: "Kompilyator (C, C++, Go, Rust)",
      b: "Interpretator (Python, JavaScript)",
      items: [
        { icon: "📄", label: "Qachon tarjima qiladi", a: "Ishga tushirishdan OLDIN — butun dasturni", b: "Ishlash VAQTIDA — qatorma-qator" },
        { icon: "📦", label: "Natija", a: "Tayyor .exe / bajariladigan fayl", b: "Alohida fayl yo'q, manba kod ishlatiladi" },
        { icon: "⚡", label: "Tezlik", a: "Juda tez ishlaydi", b: "Sekinroq" },
        { icon: "🐞", label: "Xatolar", a: "Ko'p xatolar kompilyatsiyada topiladi", b: "Xato shu qatorga kelganda chiqadi" },
        { icon: "🔁", label: "O'zgartirish", a: "Har safar qayta kompilyatsiya", b: "Darhol ishga tushadi — o'rganishga qulay" },
      ],
    },
    txt(`
## Kompilyator
Kompilyator butun dasturni **bir marta** o'qib chiqadi, xatolarni tekshiradi va **mashina kodidagi fayl** yaratadi (Windows'da \`.exe\`). Keyin bu faylni manba kodsiz ham ishga tushirish mumkin.
- **Afzalligi:** juda tez ishlaydi; xatolarning katta qismi oldindan topiladi.
- **Kamchiligi:** har bir platforma (Windows, Linux, macOS, ARM) uchun alohida kompilyatsiya kerak.

## Interpretator
Interpretator dasturni **qatorma-qator** o'qib, darhol bajaradi. Alohida fayl yaratilmaydi.
- **Afzalligi:** yozdingiz — ishga tushirdingiz; o'rganish va tajriba qilish oson.
- **Kamchiligi:** sekinroq; ba'zi xatolar faqat dastur shu joyga yetganda chiqadi.

## Uchinchi yo'l: baytkod va virtual mashina
**Java** va **C#** ikkalasini birlashtiradi:
1. Dastur avval **oraliq tilga** — **baytkod**ga (Java) yoki **IL**ga (C#) kompilyatsiya qilinadi.
2. Uni maxsus **virtual mashina** (JVM yoki .NET CLR) bajaradi.
3. Virtual mashina tez-tez ishlatiladigan qismlarni ishlash vaqtida mashina kodiga aylantiradi — bu **JIT** (just-in-time) kompilyatsiya.

Natijada bitta dastur Windows'da ham, Linux'da ham ishlaydi va tezligi ham yuqori bo'ladi. Java'ning shiori: **"Bir marta yoz — hamma joyda ishlat"**.

## Tarjima bosqichlari (C kompilyatori misolida)
    `),
    {
      t: "anim",
      kind: "flow",
      title: "hello.c → hello.exe",
      items: [
        { icon: "📝", label: "Manba kod", text: "Siz yozgan hello.c fayli" },
        { icon: "🧹", label: "Preprotsessor", text: "#include fayllarini qo'shadi, izohlarni olib tashlaydi" },
        { icon: "🔣", label: "Kompilyator", text: "C kodni Assembler kodiga aylantiradi" },
        { icon: "0️⃣", label: "Assembler", text: "Assembler kodni mashina kodiga (obyekt fayl) aylantiradi" },
        { icon: "🔗", label: "Linker (bog'lovchi)", text: "Kutubxonalar bilan birlashtirib, bajariladigan fayl yasaydi" },
        { icon: "▶️", label: "Ishga tushirish", text: "Operatsion tizim faylni xotiraga yuklaydi va bajaradi" },
      ],
    },
    tip("Bu bosqichlarni o'z ko'zingiz bilan ko'rmoqchi bo'lsangiz, **Compiler Explorer** (godbolt.org) saytiga kiring: chap tomonda C kod yozasiz, o'ngda u qanday Assembler buyruqlariga aylanishini darhol ko'rasiz."),
    txt(`
## Python qaysi turga kiradi?
Python — **interpretatsiya qilinadigan** til deb ataladi, lekin aslida u ham avval kodni ichki baytkodga aylantiradi (\`.pyc\` fayllar), keyin uni Python virtual mashinasi bajaradi. Bu darsdagi kod oynasida aynan shunday ishlaydi — Python interpretatori brauzeringiz ichida ishlab turibdi.
    `),
    py(`
# Python ichida baytkodni ko'rish mumkin
import dis

def hisobla(soni):
    narx = soni * 12000
    return narx

dis.dis(hisobla)   # Python virtual mashinasi bajaradigan buyruqlar
`),
    quiz("Qaysi til odatda kompilyatsiya qilinadi va tayyor .exe fayl beradi?", ["Python", "JavaScript", "C", "HTML"], 2, "C kompilyatori butun dasturni oldindan mashina kodiga o'giradi."),
    quiz("Java va C# dasturlari qanday ishlaydi?", ["To'g'ridan-to'g'ri mashina kodida", "Baytkod/IL ga kompilyatsiya qilinib, virtual mashinada bajariladi", "Faqat brauzerda", "Faqat interpretatsiya qilinadi"], 1, "Java JVM da, C# esa .NET CLR da bajariladi; JIT tez-tez ishlatiladigan qismlarni mashina kodiga aylantiradi."),
    quiz("Interpretatorning asosiy afzalligi nima?", ["Eng tez ishlaydi", "Kod darhol ishga tushadi — tajriba qilish oson", "Xatolarni oldindan topadi", "Fayl hajmi kichik"], 1, "Kompilyatsiya bosqichi yo'q: yozdingiz va darhol natijani ko'rasiz."),
    task("Yuqoridagi Python kodida \`narx = soni * 12000\` qatoriga chegirma (\`* 0.9\`) qo'shing va \`dis\` chiqargan buyruqlar qanday o'zgarganini solishtiring."),
  ]),

  L("tillar-oilasi", "Dasturlash tillari oilasi: qaysi til nima uchun?", M4, [
    txt(`
Bugun **minglab** dasturlash tillari bor, lekin ularning ko'pchiligi bir necha "ota-ona" tillardan kelib chiqqan. Tillar ham xuddi odamlar kabi bir-biridan g'oyalar oladi.
    `),
    {
      t: "anim",
      kind: "timeline",
      title: "Asosiy tillar: 1957 – 1991",
      items: [
        { icon: "🧮", label: "1957 — Fortran", text: "Jon Bekus (IBM): birinchi ommaviy yuqori darajali til, ilmiy hisob-kitoblar uchun" },
        { icon: "🌳", label: "1958 — Lisp", text: "Jon Makkarti: sun'iy intellekt tadqiqotlarining tili" },
        { icon: "🏦", label: "1959 — COBOL", text: "Biznes va banklar uchun; Greys Xopper g'oyalari asosida" },
        { icon: "🎓", label: "1964 — BASIC", text: "Talabalar uchun oddiy til; uy kompyuterlarida mashhur bo'lgan" },
        { icon: "📐", label: "1970 — Pascal", text: "Niklaus Virt: dasturlashni o'rgatish uchun tuzilgan" },
        { icon: "🅲", label: "1972 — C", text: "Dennis Ritchi (Bell Labs): UNIX operatsion tizimi uchun" },
        { icon: "➕", label: "1985 — C++", text: "Byorn Straustrup: C + obyektga yo'naltirilgan dasturlash" },
        { icon: "🐍", label: "1991 — Python", text: "Gvido van Rossum: o'qilishi oson, universal til" },
      ],
    },
    {
      t: "anim",
      kind: "timeline",
      title: "Zamonaviy tillar: 1995 – bugun",
      items: [
        { icon: "☕", label: "1995 — Java", text: "Jeyms Gosling (Sun): \"bir marta yoz — hamma joyda ishlat\"" },
        { icon: "🌐", label: "1995 — JavaScript", text: "Brendan Ayk 10 kunda yaratgan; bugun har bir brauzerda" },
        { icon: "🐘", label: "1995 — PHP", text: "Veb-saytlar uchun; WordPress shu tilda" },
        { icon: "#️⃣", label: "2000 — C#", text: "Anders Xeylsberg (Microsoft): .NET platformasi uchun" },
        { icon: "🐹", label: "2009 — Go", text: "Google: oddiy, tez, serverlar uchun" },
        { icon: "🍎", label: "2014 — Swift", text: "Apple: iPhone va Mac ilovalari uchun" },
        { icon: "🦀", label: "2015 — Rust", text: "Xotira xavfsizligi va C++ darajasidagi tezlik" },
        { icon: "📘", label: "2012 — TypeScript / 2016 — Kotlin", text: "JavaScript'ga tiplar; Android uchun zamonaviy til" },
      ],
    },
    txt(`
## "C oilasi" — eng katta oila
**C** tili (1972) dasturlash tarixidagi eng ta'sirli tillardan biri. Uning sintaksisi — jingalak qavslar \`{ }\`, nuqtali vergul \`;\`, \`for (i = 0; i < 10; i++)\` — keyingi o'nlab tillarga meros bo'lib o'tdi:
- **C → C++** (1985): obyektlar va klasslar qo'shildi.
- **C++ → Java** (1995): xotirani avtomatik boshqarish (axlat yig'uvchi) qo'shildi, ko'rsatkichlar olib tashlandi.
- **C++ va Java → C#** (2000): Microsoft'ning zamonaviy javobi.
- **JavaScript**, **PHP**, **Go**, **Rust**, **Swift** ham C sintaksisiga o'xshaydi.

Shuning uchun **C ni o'rgangan odam bu oiladagi boshqa tillarni ancha oson o'zlashtiradi**. Keyingi modullarda C, C++ va C# ni ketma-ket o'rganamiz.

## Qaysi til nima uchun?
| Soha | Tillar |
|---|---|
| Operatsion tizimlar, drayverlar, mikrokontrollerlar | **C**, Rust, Assembler |
| O'yinlar va tezkor dasturlar | **C++** (Unreal Engine), **C#** (Unity) |
| Korporativ tizimlar, banklar | Java, **C#**, Kotlin |
| Veb-saytlar (brauzer tomoni) | JavaScript, TypeScript |
| Veb-serverlar | Python, Go, Java, **C#**, PHP, Node.js |
| Ma'lumotlar tahlili, sun'iy intellekt | **Python**, R |
| Mobil ilovalar | Kotlin (Android), Swift (iOS), Flutter (Dart) |

## Paradigmalar — dasturlash "uslublari"
- **Protsedurali**: dastur — ketma-ket buyruqlar va funksiyalar (C, Pascal).
- **Obyektga yo'naltirilgan (OOP)**: dastur — o'zaro ishlaydigan obyektlar (C++, Java, C#).
- **Funksional**: dastur — matematik funksiyalar kompozitsiyasi (Haskell, Lisp; Python va C# da ham elementlari bor).
- **Deklarativ**: "nima kerak"ligini yozasiz, "qanday"ini tizim hal qiladi (SQL, HTML).
    `),
    tip("Yangi boshlovchilar uchun maslahat: **birinchi til** sifatida Python (oson) yoki C (kompyuterni chuqur tushunish) eng yaxshi tanlov. Muhimi — tilni emas, **fikrlashni** (algoritm, o'zgaruvchi, shart, sikl, funksiya) o'rganish. Ular barcha tillarda bir xil."),
    txt(`
## Bir xil dastur — turli tillarda
"Salom, dunyo!" dasturi har bir tilning xarakterini ko'rsatadi:

**Python**
\`\`\`
print("Salom, dunyo!")
\`\`\`

**C**
\`\`\`
#include <stdio.h>

int main(void) {
    printf("Salom, dunyo!\\n");
    return 0;
}
\`\`\`

**C++**
\`\`\`
#include <iostream>

int main() {
    std::cout << "Salom, dunyo!" << std::endl;
    return 0;
}
\`\`\`

**C#**
\`\`\`
Console.WriteLine("Salom, dunyo!");
\`\`\`

**Java**
\`\`\`
public class Main {
    public static void main(String[] args) {
        System.out.println("Salom, dunyo!");
    }
}
\`\`\`

**JavaScript**
\`\`\`
console.log("Salom, dunyo!");
\`\`\`
    `),
    quiz("C++, Java va C# sintaksisi qaysi tildan meros bo'lib qolgan?", ["Python", "C", "Fortran", "Lisp"], 1, "Jingalak qavslar, nuqtali vergul va for sikli shakli — C tilidan."),
    quiz("Unity o'yin dvigatelida asosan qaysi til ishlatiladi?", ["C", "Python", "C#", "JavaScript"], 2, "Unity skriptlari C# tilida yoziladi; Unreal Engine esa C++ da."),
    quiz("Qaysi til veb-brauzerlarda to'g'ridan-to'g'ri ishlaydi?", ["Java", "JavaScript", "C#", "Go"], 1, "JavaScript — har bir zamonaviy brauzerga o'rnatilgan yagona til (WebAssembly bilan birga)."),
    task("O'zingizni qiziqtiradigan sohani tanlang (o'yinlar, sayt, bot, sun'iy intellekt) va jadvaldan unga mos tilni toping. Nima uchun aynan shu til ekanini AI ustozdan so'rang."),
  ]),
];
