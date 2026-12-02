import { fact, L, quiz, task, tip, txt, warn } from "./types";
import type { SeedLesson } from "./types";

/**
 * "Dasturlash: 0 dan" — 5–7-modullar: C, C++, C#.
 * Bu tillar brauzerda ishlamaydi, shuning uchun har bir misolning natijasi yonida ko'rsatilgan
 * va bepul onlayn kompilyatorlar tavsiya qilinadi.
 */
const M5 = "5-modul: C tili";
const M6 = "6-modul: C++";
const M7 = "7-modul: C#";

const RUN = "Bu darsdagi kodlarni sinash uchun hech narsa o'rnatish shart emas: **onlinegdb.com** yoki **programiz.com** saytlarida tilni tanlab, kodni joylashtiring va **Run** tugmasini bosing. Kompyuterga o'rnatmoqchi bo'lsangiz — oxirgi bo'limga qarang.";

export const cs0LangLessons: SeedLesson[] = [
  /* ═════════════ 5-MODUL: C ═════════════ */
  L("c-boshlanish", "C tili: birinchi dastur, o'zgaruvchilar va kiritish-chiqarish", M5, [
    txt(`
**C** — 1972-yilda **Dennis Ritchi** tomonidan Bell Labs'da **UNIX** operatsion tizimini yozish uchun yaratilgan til. 50 yildan oshdi, lekin u hali ham eng ko'p ishlatiladigan tillardan biri:
- **Linux** yadrosi, **Windows** va **macOS** ning muhim qismlari C da yozilgan;
- mikrokontrollerlar: kir yuvish mashinasi, avtomobil, aqlli soat;
- Python interpretatorining o'zi (**CPython**) ham C da yozilgan.

C — **"yuqori darajali Assembler"**: u odamga tushunarli, lekin xotira va protsessor bilan to'g'ridan-to'g'ri ishlash imkonini beradi. C ni o'rgansangiz, kompyuter ichida nima bo'layotganini chuqur tushunasiz.
    `),
    tip(RUN),
    txt(`
## Birinchi dastur
\`\`\`
#include <stdio.h>          // standart kiritish-chiqarish kutubxonasi

int main(void) {            // dastur shu funksiyadan boshlanadi
    printf("Salom, dunyo!\\n");   // ekranga chiqarish; \\n — yangi qator
    return 0;               // 0 — "dastur muvaffaqiyatli tugadi"
}
\`\`\`
**Natija:**
\`\`\`
Salom, dunyo!
\`\`\`

Har bir qatorni tahlil qilamiz:
- \`#include <stdio.h>\` — preprotsessorga buyruq: printf kabi funksiyalar tavsifini qo'shish.
- \`int main(void)\` — **asosiy funksiya**. Har bir C dasturi aynan shu yerdan boshlanadi. \`int\` — funksiya butun son qaytaradi.
- \`{ … }\` — jingalak qavslar funksiya tanasini (blokni) chegaralaydi.
- \`;\` — **har bir buyruq nuqtali vergul bilan tugaydi**. Uni unutish — yangi boshlovchilarning eng ko'p xatosi.
- \`//\` — izoh: kompilyator uni e'tiborsiz qoldiradi.
    `),
    {
      t: "anim",
      kind: "compare",
      title: "C dagi asosiy ma'lumot turlari",
      a: "O'lcham (odatda)",
      b: "Misol",
      items: [
        { icon: "🔢", label: "int — butun son", a: "4 bayt (≈ ±2,1 mlrd)", b: "int yosh = 17;" },
        { icon: "🔣", label: "char — bitta belgi", a: "1 bayt", b: "char baho = 'A';" },
        { icon: "〰️", label: "float — kasr son", a: "4 bayt (~7 raqam aniqlik)", b: "float t = 36.6f;" },
        { icon: "🎯", label: "double — aniq kasr son", a: "8 bayt (~15 raqam aniqlik)", b: "double pi = 3.14159265;" },
        { icon: "📏", label: "long long — katta butun", a: "8 bayt", b: "long long aholi = 8000000000;" },
      ],
    },
    txt(`
## O'zgaruvchilar: turi oldindan aytiladi
Python'dan farqli ravishda, C da o'zgaruvchining **turi e'lon qilinishi shart** va keyin o'zgarmaydi. Bu **statik tiplash** deyiladi:
\`\`\`
int yosh = 17;
double boy = 1.75;
char harf = 'B';          // bitta belgi — bitta tirnoq
yosh = yosh + 1;          // 18
// yosh = "o'n sakkiz";   // XATO: int ga matn yozib bo'lmaydi
\`\`\`
Kompilyator turlarni bilgani uchun xotirani aniq ajratadi va ko'p xatolarni dastur ishga tushmasdan oldin topadi.

## printf — formatlangan chiqarish
Matn ichiga qiymatlarni **format belgilari** orqali qo'yamiz:
| Belgi | Tur | Misol |
|---|---|---|
| \`%d\` | int | \`printf("%d", 17);\` → 17 |
| \`%f\` | double/float | \`printf("%.2f", 3.14159);\` → 3.14 |
| \`%c\` | char | \`printf("%c", 'A');\` → A |
| \`%s\` | matn (satr) | \`printf("%s", "Ali");\` → Ali |
| \`%x\` | o'n oltilik | \`printf("%x", 255);\` → ff |

\`\`\`
#include <stdio.h>

int main(void) {
    int yosh = 17;
    double boy = 1.75;
    char harf = 'A';
    printf("Yosh: %d, bo'y: %.2f m, guruh: %c\\n", yosh, boy, harf);
    printf("255 o'n oltilikda: %x, sakkizlikda: %o\\n", 255, 255);
    printf("'A' harfining kodi: %d\\n", harf);   // char — aslida son!
    return 0;
}
\`\`\`
**Natija:**
\`\`\`
Yosh: 17, bo'y: 1.75 m, guruh: A
255 o'n oltilikda: ff, sakkizlikda: 377
'A' harfining kodi: 65
\`\`\`
Oxirgi qatorga e'tibor bering: C da \`char\` — aslida **1 baytli son**. 2-moduldagi ASCII jadvali shu yerda jonlanadi.

## scanf — klaviaturadan o'qish
\`\`\`
#include <stdio.h>

int main(void) {
    int a, b;
    printf("Ikki son kiriting: ");
    scanf("%d %d", &a, &b);       // & — o'zgaruvchi manzili (keyingi darsda)
    printf("Yig'indi: %d\\n", a + b);
    printf("Bo'linma: %d (butun), %.2f (kasr)\\n", a / b, (double)a / b);
    return 0;
}
\`\`\`
Kiritilgan: \`7 2\` → **Natija:** \`Yig'indi: 9\`, \`Bo'linma: 3 (butun), 3.50 (kasr)\`
    `),
    warn("C da **butun son butun songa bo'linsa — natija ham butun** bo'ladi: \`7 / 2 = 3\`, kasr qismi tashlab yuboriladi. Kasr natija kerak bo'lsa, sonlardan birini \`(double)\` ga o'tkazing: \`(double)7 / 2 = 3.5\`."),
    fact("\`int\` ning chegarasi bor: 2 147 483 647 ga 1 qo'shsangiz, natija to'g'ri chiqmaydi — ko'pincha son **manfiyga aylanib qoladi** (to'lib ketish — overflow). 1-moduldagi ikkilik sonlar va 8-bitli \`11111111\` misolini eslang: bitlar soni cheklangan bo'lsa, sonlar ham cheklangan."),
    quiz("C dasturi qaysi funksiyadan boshlanadi?", ["start()", "main()", "begin()", "printf()"], 1, "Har bir C dasturida main() funksiyasi bo'lishi shart — operatsion tizim uni chaqiradi."),
    quiz("C da 7 / 2 ifodasi (ikkalasi int) nimaga teng?", ["3.5", "3", "4", "Xato beradi"], 1, "Butun sonlarni bo'lishda kasr qismi tashlanadi."),
    quiz("printf da kasr sonni 2 xona aniqlikda chiqarish uchun qaysi format?", ["%d", "%.2f", "%2d", "%s"], 1, "%.2f — kasr son, nuqtadan keyin 2 ta raqam."),
    task("Dastur yozing: foydalanuvchidan tug'ilgan yilini so'rasin va 2026-yilda necha yoshga to'lishini, hamda bu yoshni o'n oltilik sistemada (\`%x\`) chiqarsin."),
  ]),

  L("c-boshqaruv", "C: shartlar, sikllar, funksiyalar, massivlar va ko'rsatkichlar", M5, [
    txt(`
Endi C ning asosiy "qurilish bloklari"ni ko'ramiz. Ular deyarli barcha zamonaviy tillarda bir xil ko'rinishda — C++, Java, C#, JavaScript'da ham.

## Shart: if / else
\`\`\`
int ball = 78;
if (ball >= 86) {
    printf("A'lo\\n");
} else if (ball >= 71) {
    printf("Yaxshi\\n");       // shu bajariladi
} else if (ball >= 56) {
    printf("Qoniqarli\\n");
} else {
    printf("Qayta topshirish\\n");
}
\`\`\`
Taqqoslash: \`==\` (teng), \`!=\` (teng emas), \`<\`, \`>\`, \`<=\`, \`>=\`. Mantiqiy: \`&&\` (va), \`||\` (yoki), \`!\` (emas).
    `),
    warn("Eng xavfli xato: \`if (x = 5)\` — bu **taqqoslash emas, yozish**! x ga 5 yoziladi va shart doim rost bo'ladi. Taqqoslash uchun **ikkita** tenglik belgisi: \`if (x == 5)\`."),
    txt(`
## Sikllar: for va while
\`\`\`
// 1 dan 5 gacha kvadratlar
for (int i = 1; i <= 5; i++) {
    printf("%d^2 = %d\\n", i, i * i);
}

// while: shart rost ekan, takrorlanadi
int n = 13;
while (n > 0) {
    printf("%d", n % 2);     // ikkilik raqamlar (teskari tartibda)
    n = n / 2;
}
\`\`\`
\`for (boshlang'ich; shart; qadam)\` — C dan meros bo'lib o'tgan mashhur shakl. \`i++\` — "i ni 1 ga oshir" degani (C++ nomi ham shundan: "C dan bir qadam oldinda").

## Funksiyalar
\`\`\`
#include <stdio.h>

// turi  nomi    (parametrlar)
int kvadrat(int x) {
    return x * x;
}

double ortacha(int a, int b, int c) {
    return (a + b + c) / 3.0;   // 3.0 — kasr bo'lish uchun
}

int main(void) {
    printf("%d\\n", kvadrat(9));             // 81
    printf("%.2f\\n", ortacha(5, 4, 5));    // 4.67
    return 0;
}
\`\`\`

## Massivlar: bir turdagi qiymatlar qatori
\`\`\`
int baholar[5] = {5, 4, 5, 3, 4};
int jami = 0;
for (int i = 0; i < 5; i++) {
    jami += baholar[i];          // indeks 0 dan boshlanadi!
}
printf("O'rtacha: %.1f\\n", jami / 5.0);   // 4.2
\`\`\`
Massiv elementlari xotirada **ketma-ket** joylashadi. C massiv chegarasini **tekshirmaydi**: \`baholar[10]\` deb yozsangiz, dastur begona xotirani o'qiydi — bu ko'plab xavfsizlik zaifliklarining sababi.

## Satrlar (matnlar) — belgilar massivi
C da alohida "satr" turi yo'q. Matn — \`char\` massivi bo'lib, oxirida maxsus **\\0** (nol) belgisi turadi:
\`\`\`
char ism[] = "Ali";     // xotirada: 'A' 'l' 'i' '\\0' — 4 bayt
printf("%s ismi %zu harfdan iborat\\n", ism, strlen(ism));  // <string.h> kerak
\`\`\`
    `),
    {
      t: "anim",
      kind: "flow",
      title: "Ko'rsatkich (pointer): o'zgaruvchi va uning manzili",
      items: [
        { icon: "📦", label: "int yosh = 17;", text: "Xotirada 4 bayt ajratiladi, masalan 0x1000 manzilida, ichida 17" },
        { icon: "📍", label: "&yosh", text: "Manzil olish operatori: natija 0x1000" },
        { icon: "👉", label: "int *p = &yosh;", text: "p — ko'rsatkich: u qiymatni emas, MANZILni saqlaydi" },
        { icon: "🔓", label: "*p", text: "Manzil bo'yicha qiymatni olish: 17" },
        { icon: "✏️", label: "*p = 18;", text: "Manzil orqali o'zgartirish: endi yosh ham 18" },
      ],
    },
    txt(`
## Ko'rsatkichlar (pointers) — C ning "super kuchi"
Xotiradagi har bir bayt o'z **manziliga** (raqamiga) ega — odatda o'n oltilik sistemada yoziladi (\`0x7ffe…\`). **Ko'rsatkich** — manzilni saqlaydigan o'zgaruvchi.
\`\`\`
#include <stdio.h>

void oshir(int *son) {     // manzil qabul qiladi
    *son = *son + 1;       // shu manzildagi qiymatni o'zgartiradi
}

int main(void) {
    int yosh = 17;
    int *p = &yosh;
    printf("Qiymat: %d, manzil: %p\\n", yosh, (void*)p);
    oshir(&yosh);
    printf("Endi: %d\\n", yosh);   // 18
    return 0;
}
\`\`\`
Oldingi darsdagi \`scanf("%d", &a)\` dagi \`&\` belgisi ham shuning uchun kerak edi: scanf o'zgaruvchining **qayerda** turganini bilishi kerak, toki unga qiymat yozsin.

## Xotirani qo'lda boshqarish
C da kerakli paytda xotira so'raladi (\`malloc\`) va ish tugagach **qaytarilishi shart** (\`free\`). Qaytarishni unutsangiz — **xotira oqishi** (memory leak), ikki marta qaytarsangiz yoki qaytarilgan joyga yozsangiz — dastur buziladi. Bu C ning eng katta qiyinchiligi va shu sababli keyingi tillar (Java, C#, Python) xotirani **avtomatik** tozalaydi.
    `),
    tip("Kompyuterga C kompilyatorini o'rnatish: **Windows** — MSYS2 orqali GCC yoki Visual Studio; **Linux** — \`sudo apt install gcc\`; **macOS** — \`xcode-select --install\`. Kompilyatsiya: \`gcc salom.c -o salom\`, ishga tushirish: \`./salom\`."),
    quiz("C da if (x = 5) yozuvi nima qiladi?", ["x ni 5 bilan taqqoslaydi", "x ga 5 ni yozadi va shart doim rost bo'ladi", "Kompilyatsiya xatosi", "x ni 5 ga oshiradi"], 1, "Bitta = — yozish operatori. Taqqoslash uchun == kerak."),
    quiz("int baholar[5] massivining oxirgi elementi qaysi indeksda?", ["5", "4", "0", "6"], 1, "Indekslar 0 dan boshlanadi: 0, 1, 2, 3, 4."),
    quiz("Ko'rsatkich (pointer) nimani saqlaydi?", ["Sonning nusxasini", "Xotira manzilini", "Funksiya nomini", "Faqat matnni"], 1, "Ko'rsatkich — boshqa o'zgaruvchining xotiradagi manzili. *p orqali shu manzildagi qiymatga murojaat qilinadi."),
    task("C da funksiya yozing: \`void ikkilik(int n)\` sonni ikkilik ko'rinishda chiqarsin (1-moduldagi 2 ga bo'lish usuli). Massivga qoldiqlarni yig'ib, teskari tartibda chiqaring. Natijani Python'dagi \`bin()\` bilan solishtiring."),
  ]),

  /* ═════════════ 6-MODUL: C++ ═════════════ */
  L("cpp-boshlanish", "C++: C dan farqi, cout/cin, string va vector", M6, [
    txt(`
**C++** — 1979-yilda **Byorn Straustrup** tomonidan "C with Classes" (klassli C) nomi bilan boshlangan, 1985-yilda C++ nomi bilan e'lon qilingan til. Nomidagi \`++\` — C dagi "bittaga oshirish" operatori: **"C dan bir qadam oldinda"**.

C++ ning asosiy g'oyasi: **C ning tezligini saqlab qolib**, katta dasturlarni boshqarishni osonlashtirish. C++ da yozilganlar:
- **o'yin dvigatellari** (Unreal Engine) va ko'plab kompyuter o'yinlari;
- **brauzerlar**: Chrome, Firefox'ning asosiy qismi;
- Adobe Photoshop, Microsoft Office, ma'lumotlar bazalari (MySQL), moliyaviy tizimlar.

Til doimiy rivojlanadi: har 3 yilda yangi standart chiqadi — C++11, C++14, C++17, C++20, C++23.
    `),
    tip(RUN),
    {
      t: "anim",
      kind: "compare",
      title: "C va C++: bir xil vazifa",
      a: "C",
      b: "C++",
      items: [
        { icon: "🖨️", label: "Chiqarish", a: "printf(\"%d\\n\", x);", b: "std::cout << x << std::endl;" },
        { icon: "⌨️", label: "Kiritish", a: "scanf(\"%d\", &x);", b: "std::cin >> x;" },
        { icon: "🔤", label: "Matn", a: "char ism[50]; strcpy(...)", b: "std::string ism = \"Ali\";" },
        { icon: "📚", label: "Dinamik ro'yxat", a: "malloc / realloc / free", b: "std::vector<int> v; v.push_back(5);" },
        { icon: "🧱", label: "Dastur tuzilishi", a: "Funksiyalar", b: "Funksiyalar + klasslar (OOP)" },
      ],
    },
    txt(`
## Birinchi dastur
\`\`\`
#include <iostream>
#include <string>

int main() {
    std::string ism;
    std::cout << "Ismingiz: ";
    std::cin >> ism;                          // klaviaturadan o'qish
    std::cout << "Salom, " << ism << "!" << std::endl;
    return 0;
}
\`\`\`
Kiritilgan: \`Malika\` → **Natija:** \`Salom, Malika!\`

- \`std::cout\` — chiqarish oqimi; \`<<\` belgisi "oqimga yubor" degani. Format belgilari (\`%d\`) kerak emas — tur avtomatik aniqlanadi.
- \`std::\` — **nomlar fazosi** (namespace): standart kutubxona nomlari boshqa nomlar bilan aralashmasligi uchun. Ba'zan \`using namespace std;\` yozib, \`std::\` ni tashlab ketishadi — kichik o'quv dasturlarida bu qulay, katta loyihalarda esa tavsiya etilmaydi.

## std::string — qulay matn
C dagi \`char\` massivlari bilan qiyin ishlarni \`string\` oson qiladi:
\`\`\`
std::string a = "Bilim";
std::string b = "Hub";
std::string c = a + b;                 // "BilimHub" — qo'shish
std::cout << c.length() << std::endl;  // 8
std::cout << c.substr(0, 5) << std::endl;   // "Bilim"
if (c == "BilimHub") std::cout << "Teng!" << std::endl;
\`\`\`

## std::vector — o'zi kattalashadigan massiv
\`\`\`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> baholar = {5, 4, 5};
    baholar.push_back(3);                 // oxiriga qo'shish
    baholar.push_back(4);

    int jami = 0;
    for (int b : baholar) {               // "har bir b uchun" — qulay sikl
        jami += b;
    }
    std::cout << "Soni: " << baholar.size()
              << ", o'rtacha: " << (double)jami / baholar.size() << std::endl;
    return 0;
}
\`\`\`
**Natija:** \`Soni: 5, o'rtacha: 4.2\`

\`vector\` xotirani **o'zi** ajratadi va o'zi bo'shatadi — C dagi \`malloc/free\` xatolaridan xalos bo'lasiz.

## auto — turni kompilyator aniqlaydi
\`\`\`
auto son = 42;          // int
auto pi = 3.14;         // double
auto ism = std::string("Ali");
\`\`\`
    `),
    fact("C++ — C ning deyarli to'liq **ustqurilmasi**: ko'pchilik C dasturlari C++ kompilyatorida ham ishlaydi. Shuning uchun C++ ni o'rganishda C bilimlaringiz to'liq foydali bo'ladi."),
    quiz("C++ nomidagi \"++\" nimani bildiradi?", ["Ikkinchi versiya", "C dan bir qadam oldinda (inkrement operatori)", "Ikki marta tezroq", "Plyus-plyus kompaniyasi"], 1, "++ — C dagi bittaga oshirish operatori: C++ — \"C dan keyingi qadam\"."),
    quiz("std::vector ning oddiy massivdan asosiy afzalligi nima?", ["U tezroq", "O'lchami o'zgaradi va xotirani o'zi boshqaradi", "Faqat matn saqlaydi", "Indekslar 1 dan boshlanadi"], 1, "push_back bilan element qo'shish mumkin, xotira avtomatik kengayadi va tozalanadi."),
    quiz("std::cout << x; da << belgisi nimani anglatadi?", ["Kichik", "Oqimga yuborish (chiqarish)", "Surish", "Taqqoslash"], 1, "cout bilan ishlatilganda << ma'lumotni chiqarish oqimiga yuboradi."),
    task("C++ da dastur yozing: foydalanuvchi 5 ta son kiritsin, ularni \`vector\` ga yig'ing, so'ng eng katta, eng kichik va o'rtacha qiymatni chiqaring."),
  ]),

  L("cpp-oop", "C++: obyektga yo'naltirilgan dasturlash — klass va obyekt", M6, [
    txt(`
Dastur kattalashgan sari minglab funksiya va o'zgaruvchilar orasida adashib qolish oson. **Obyektga yo'naltirilgan dasturlash (OOP)** muammoni boshqacha hal qiladi: dastur **real hayotdagi narsalarga** o'xshash **obyektlardan** quriladi.

- **Klass** — chizma (andoza): "Talaba qanday bo'ladi?"
- **Obyekt** — chizma asosida yaratilgan aniq narsa: "Talaba Ali, 17 yosh".

Har bir obyektda:
- **maydonlar** (xususiyatlar) — ma'lumotlar: ism, yosh, baholar;
- **metodlar** — u bajaradigan amallar: baho qo'shish, o'rtachani hisoblash.
    `),
    {
      t: "anim",
      kind: "steps",
      title: "OOP ning 4 tamoyili",
      items: [
        { icon: "📦", label: "Inkapsulyatsiya", text: "Ma'lumot obyekt ichida yashiriladi; tashqaridan faqat ruxsat etilgan metodlar orqali o'zgartiriladi" },
        { icon: "🧬", label: "Vorislik (meros)", text: "Yangi klass mavjud klassning xususiyatlarini meros oladi: Talaba → Shaxs" },
        { icon: "🎭", label: "Polimorfizm", text: "Bir xil buyruq turli obyektlarda turlicha ishlaydi: chiz() — doira uchun boshqa, kvadrat uchun boshqa" },
        { icon: "🧩", label: "Abstraksiya", text: "Murakkab ichki tuzilish yashiriladi, foydalanuvchiga faqat oddiy interfeys ko'rinadi" },
      ],
    },
    txt(`
## Birinchi klass
\`\`\`
#include <iostream>
#include <string>
#include <vector>

class Talaba {
private:                              // tashqaridan ko'rinmaydi
    std::string ism;
    std::vector<int> baholar;

public:                               // tashqaridan foydalanish mumkin
    Talaba(std::string i) : ism(i) {}     // konstruktor — obyekt yaratilganda ishlaydi

    void bahoQosh(int b) {
        if (b >= 1 && b <= 5) {           // inkapsulyatsiya: noto'g'ri baho kirmaydi
            baholar.push_back(b);
        }
    }

    double ortacha() const {
        if (baholar.empty()) return 0;
        int jami = 0;
        for (int b : baholar) jami += b;
        return (double)jami / baholar.size();
    }

    std::string getIsm() const { return ism; }
};

int main() {
    Talaba ali("Ali");                // obyekt yaratildi
    ali.bahoQosh(5);
    ali.bahoQosh(4);
    ali.bahoQosh(9);                  // e'tiborsiz qoldiriladi
    std::cout << ali.getIsm() << ": " << ali.ortacha() << std::endl;
    return 0;
}
\`\`\`
**Natija:** \`Ali: 4.5\`

\`baholar\` maydoni \`private\` — tashqaridan \`ali.baholar.push_back(9)\` deb yozib bo'lmaydi, faqat \`bahoQosh\` metodi orqali. Shu tarzda noto'g'ri ma'lumot kirib qolishining oldi olinadi.

## Vorislik va polimorfizm
\`\`\`
class Shakl {
public:
    virtual double yuza() const = 0;      // "har bir shaklda bo'lishi shart"
    virtual ~Shakl() {}
};

class Doira : public Shakl {
    double r;
public:
    Doira(double r) : r(r) {}
    double yuza() const override { return 3.14159 * r * r; }
};

class Tortburchak : public Shakl {
    double a, b;
public:
    Tortburchak(double a, double b) : a(a), b(b) {}
    double yuza() const override { return a * b; }
};

// main ichida:
// std::vector<Shakl*> shakllar = { new Doira(2), new Tortburchak(3, 4) };
// for (auto s : shakllar) std::cout << s->yuza() << std::endl;
// Natija: 12.5664 va 12
\`\`\`
Bir xil \`yuza()\` chaqiruvi har bir shaklda **o'z formulasi** bilan ishlaydi — bu polimorfizm.
    `),
    warn("Yuqoridagi \`new\` bilan yaratilgan obyektlarni keyin \`delete\` qilish kerak, aks holda xotira oqadi. Zamonaviy C++ da buning o'rniga **aqlli ko'rsatkichlar** ishlatiladi: \`std::unique_ptr\` va \`std::make_unique\` — ular xotirani avtomatik bo'shatadi."),
    tip("C++ ni chuqur o'rganish uchun bepul manbalar: **learncpp.com** (bosqichma-bosqich darslik) va **cppreference.com** (to'liq ma'lumotnoma). Kompilyator: \`g++ main.cpp -o main\` (Linux/macOS) yoki Visual Studio Community (Windows)."),
    quiz("Klass va obyekt o'rtasidagi munosabat qanday?", ["Ular bir xil narsa", "Klass — chizma, obyekt — undan yaratilgan nusxa", "Obyekt — chizma, klass — nusxa", "Klass faqat funksiyalardan iborat"], 1, "Bitta Talaba klassidan istalgancha obyekt (Ali, Malika…) yaratish mumkin."),
    quiz("private maydonga tashqaridan to'g'ridan-to'g'ri murojaat qilish mumkinmi?", ["Ha, har doim", "Yo'q, faqat klass metodlari orqali", "Faqat main ichida", "Faqat o'qish mumkin"], 1, "Bu inkapsulyatsiya: ma'lumot himoyalangan, o'zgartirish faqat ruxsat etilgan metodlar orqali."),
    quiz("Konstruktor qachon ishlaydi?", ["Dastur tugaganda", "Obyekt yaratilayotganda", "Metod chaqirilganda", "Hech qachon avtomatik ishlamaydi"], 1, "Konstruktor obyekt yaratilganda avtomatik chaqiriladi va uni boshlang'ich holatga keltiradi."),
    task("\`BankHisobi\` klassini yozing: maydonlar — egasi va balans (private); metodlar — \`toldirish(summa)\`, \`yechish(summa)\` (balansdan ko'p yechib bo'lmasin) va \`balans()\`. main da ikkita hisob yaratib, sinab ko'ring."),
  ]),

  /* ═════════════ 7-MODUL: C# ═════════════ */
  L("csharp-boshlanish", "C# va .NET: birinchi dastur, tiplar va boshqaruv", M7, [
    txt(`
**C#** ("si-sharp") — 2000-yilda **Microsoft** kompaniyasida **Anders Xeylsberg** boshchiligida yaratilgan til. U C++ va Java g'oyalarini oldi, ularning qiyin tomonlarini soddalashtirdi:
- xotira **avtomatik** tozalanadi (axlat yig'uvchi — garbage collector), \`free/delete\` kerak emas;
- ko'rsatkichlar odatda ishlatilmaydi — xavfsizroq;
- katta va qulay standart kutubxona.

C# **.NET** platformasida ishlaydi. Bugungi .NET ochiq kodli va bepul; u **Windows, Linux va macOS** da ishlaydi, har yili noyabr oyida yangi versiyasi chiqadi.

## C# nimalar uchun ishlatiladi?
- **O'yinlar**: Unity dvigateli — dunyodagi mobil o'yinlarning katta qismi;
- **Veb-ilovalar va API**: ASP.NET Core;
- **Kompyuter dasturlari**: Windows ilovalari (WPF, WinForms), kross-platforma (.NET MAUI);
- banklar va korporativ tizimlar.
    `),
    {
      t: "anim",
      kind: "flow",
      title: "C# dasturi qanday ishlaydi",
      items: [
        { icon: "📝", label: "Program.cs", text: "Siz yozgan C# kod" },
        { icon: "🔧", label: "C# kompilyatori (Roslyn)", text: "Kodni oraliq tilga — IL (Intermediate Language) ga aylantiradi" },
        { icon: "📦", label: ".dll / .exe", text: "IL kod saqlangan fayl — protsessorga bog'liq emas" },
        { icon: "⚙️", label: ".NET CLR + JIT", text: "Ishga tushganda IL ni shu kompyuter protsessorining mashina kodiga o'giradi" },
        { icon: "▶️", label: "Natija", text: "Bitta dastur Windows, Linux va macOS'da ishlaydi" },
      ],
    },
    tip(RUN + " C# uchun **dotnetfiddle.net** ham qulay."),
    txt(`
## Birinchi dastur
Zamonaviy C# da (C# 9 dan boshlab) eng oddiy dastur bitta qatordan iborat:
\`\`\`
Console.WriteLine("Salom, dunyo!");
\`\`\`
Kompilyator \`Main\` metodi va klassni o'zi yaratadi. Eski (to'liq) ko'rinish — kattaroq loyihalarda shunday yozilganini ko'rasiz:
\`\`\`
using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Salom, dunyo!");
    }
}
\`\`\`

## O'zgaruvchilar va tiplar
\`\`\`
int yosh = 17;
double boy = 1.75;
bool talabami = true;
char harf = 'A';
string ism = "Malika";
var shahar = "Toshkent";        // var — tur avtomatik: string
decimal narx = 129_900.50m;     // pul hisoblari uchun aniq tur

Console.WriteLine($"{ism}, {yosh} yosh, bo'yi {boy} m, {shahar}");
\`\`\`
**Natija:** \`Malika, 17 yosh, bo'yi 1.75 m, Toshkent\`

\`$"..."\` — **satr interpolyatsiyasi**: jingalak qavs ichiga o'zgaruvchi yoki ifoda yoziladi. C dagi \`printf("%s %d", …)\` ga qaraganda ancha qulay.

## Kiritish va o'girish
\`\`\`
Console.Write("Yoshingiz: ");
string? kiritilgan = Console.ReadLine();
if (int.TryParse(kiritilgan, out int y))
{
    Console.WriteLine($"5 yildan keyin {y + 5} yoshda bo'lasiz.");
}
else
{
    Console.WriteLine("Iltimos, son kiriting!");
}
\`\`\`
\`int.TryParse\` — matnni songa xavfsiz o'giradi: foydalanuvchi "abc" yozsa ham dastur buzilmaydi.

## Shartlar, sikllar, switch
\`\`\`
int ball = 78;
string baho = ball switch           // zamonaviy switch ifodasi
{
    >= 86 => "A'lo",
    >= 71 => "Yaxshi",
    >= 56 => "Qoniqarli",
    _     => "Qayta topshirish"
};
Console.WriteLine(baho);            // Yaxshi

for (int i = 1; i <= 3; i++)
    Console.WriteLine($"{i} → ikkilikda {Convert.ToString(i, 2)}");

int[] sonlar = { 3, 7, 1, 9 };
foreach (int s in sonlar)
    Console.Write(s + " ");
\`\`\`
\`for\`, \`while\`, \`if\` — C dagi bilan deyarli bir xil. Bu "C oilasi"ning kuchi: bir marta o'rgandingiz — hamma joyda ishlatasiz.
    `),
    fact("C# **qat'iy tiplangan** til: \`int yosh = \"o'n yetti\";\` deb yozsangiz, dastur umuman kompilyatsiya bo'lmaydi va Visual Studio xatoni darhol qizil chiziq bilan ko'rsatadi. Bu katta loyihalarda minglab xatolarning oldini oladi."),
    quiz("C# dasturi qayerda bajariladi?", ["To'g'ridan-to'g'ri protsessorda, xuddi C kabi", ".NET CLR muhitida (IL → JIT → mashina kodi)", "Faqat brauzerda", "Faqat Windows'da"], 1, "C# IL ga kompilyatsiya qilinadi, .NET CLR esa uni JIT orqali mashina kodiga aylantiradi. .NET Linux va macOS'da ham ishlaydi."),
    quiz("$\"Salom, {ism}!\" yozuvi nima deyiladi?", ["Format xatosi", "Satr interpolyatsiyasi", "Massiv", "Izoh"], 1, "Jingalak qavs ichidagi o'zgaruvchi qiymati matnga qo'yiladi."),
    quiz("C# da xotira qanday tozalanadi?", ["Dasturchi free() chaqiradi", "Axlat yig'uvchi (garbage collector) avtomatik tozalaydi", "Hech qachon tozalanmaydi", "Kompyuter qayta yoqilganda"], 1, "C/C++ dan farqli ravishda, .NET ishlatilmay qolgan obyektlarni o'zi topib, xotirani bo'shatadi."),
    task("C# da dastur yozing: foydalanuvchidan 0–255 oralig'idagi son so'rasin va uni ikkilik (\`Convert.ToString(n, 2)\`), o'n oltilik (\`n.ToString(\"X\")\`) ko'rinishda chiqarsin. Noto'g'ri kiritilsa, ogohlantirsin."),
  ]),

  L("csharp-oop-linq", "C#: klasslar, xususiyatlar, List va LINQ", M7, [
    txt(`
C# — to'liq **obyektga yo'naltirilgan** til: unda hamma narsa klasslar atrofida quriladi. C++ dagi OOP g'oyalari bu yerda soddaroq va xavfsizroq yoziladi.

## Klass va xususiyatlar (properties)
\`\`\`
public class Talaba
{
    public string Ism { get; }                  // faqat o'qish mumkin
    public int Yosh { get; private set; }       // tashqaridan o'zgartirib bo'lmaydi
    private readonly List<int> baholar = new();

    public Talaba(string ism, int yosh)         // konstruktor
    {
        Ism = ism;
        Yosh = yosh;
    }

    public void BahoQosh(int b)
    {
        if (b is < 1 or > 5)
            throw new ArgumentException("Baho 1 dan 5 gacha bo'lishi kerak");
        baholar.Add(b);
    }

    public double Ortacha => baholar.Count == 0 ? 0 : baholar.Average();
}

var ali = new Talaba("Ali", 17);
ali.BahoQosh(5);
ali.BahoQosh(4);
Console.WriteLine($"{ali.Ism}: {ali.Ortacha:F1}");   // Ali: 4.5
\`\`\`
- \`{ get; }\` — **xususiyat** (property): maydonga boshqariladigan kirish. C++ dagi \`getIsm()\` metodining qisqa va chiroyli shakli.
- \`throw new ArgumentException(...)\` — noto'g'ri qiymatda **istisno** (xato) chiqarish. Uni \`try { … } catch { … }\` bilan ushlab olish mumkin.

## Vorislik va interfeyslar
\`\`\`
public interface IShakl
{
    double Yuza();
}

public record Doira(double R) : IShakl
{
    public double Yuza() => Math.PI * R * R;
}

public record Tortburchak(double A, double B) : IShakl
{
    public double Yuza() => A * B;
}

List<IShakl> shakllar = [new Doira(2), new Tortburchak(3, 4)];
foreach (var s in shakllar)
    Console.WriteLine($"{s.GetType().Name}: {s.Yuza():F2}");
// Doira: 12.57
// Tortburchak: 12.00
\`\`\`
**Interfeys** — "shartnoma": uni amalga oshirgan har bir klassda \`Yuza()\` metodi bo'lishi shart. **record** — ma'lumot saqlovchi klassni bitta qatorda e'lon qilish usuli.

## List<T> — umumlashgan (generic) ro'yxat
\`\`\`
var shaharlar = new List<string> { "Toshkent", "Samarqand" };
shaharlar.Add("Buxoro");
shaharlar.Remove("Samarqand");
Console.WriteLine(shaharlar.Count);          // 2
Console.WriteLine(string.Join(", ", shaharlar));   // Toshkent, Buxoro
\`\`\`
\`<T>\` — tur parametri: \`List<int>\`, \`List<Talaba>\` — bitta kod har qanday tur bilan ishlaydi va tur xavfsizligi saqlanadi.
    `),
    {
      t: "anim",
      kind: "steps",
      title: "LINQ so'rovi qanday ishlaydi",
      items: [
        { icon: "📋", label: "Manba", text: "talabalar — List<Talaba>" },
        { icon: "🔍", label: ".Where(t => t.Ortacha >= 4.5)", text: "Faqat a'lochilar qoladi" },
        { icon: "↕️", label: ".OrderByDescending(t => t.Ortacha)", text: "Bahosi bo'yicha kamayish tartibida" },
        { icon: "🎯", label: ".Select(t => t.Ism)", text: "Har biridan faqat ismini olamiz" },
        { icon: "✅", label: ".ToList()", text: "Natija — ismlar ro'yxati" },
      ],
    },
    txt(`
## LINQ — ma'lumotlar bilan "so'rov" tilida ishlash
**LINQ** (Language Integrated Query) — C# ning eng kuchli imkoniyatlaridan biri. Ro'yxatlar bilan ishlashni SQL ga o'xshash qisqa zanjir ko'rinishida yozish imkonini beradi:
\`\`\`
var baholar = new List<int> { 5, 3, 4, 5, 2, 4, 5 };

var yaxshilar = baholar.Where(b => b >= 4).ToList();     // [5, 4, 5, 4, 5]
double ortacha = baholar.Average();                      // 4
int beshlar = baholar.Count(b => b == 5);                // 3
var kvadratlar = baholar.Select(b => b * b);             // [25, 9, 16, …]
var tartiblangan = baholar.OrderBy(b => b);              // [2, 3, 4, 4, 5, 5, 5]

Console.WriteLine($"O'rtacha: {ortacha}, beshlar: {beshlar}");
\`\`\`
\`b => b >= 4\` — **lambda ifoda**: "b ni olib, b >= 4 ni qaytaruvchi" kichik nomsiz funksiya.

Xuddi shu ish C da sikllar, shartlar va vaqtinchalik massivlar bilan 15–20 qator bo'lardi. Tillar evolyutsiyasining mohiyati ham shunda: **har bir yangi avlod odamga ko'proq narsani kamroq kod bilan aytish imkonini beradi.**
    `),
    tip("O'rganish yo'li: **Microsoft Learn** (learn.microsoft.com, C# bo'limi — bepul, interaktiv) → **Visual Studio Community** yoki **VS Code + C# Dev Kit** o'rnatish → \`dotnet new console\` bilan birinchi loyiha → keyin yo'nalish tanlash: Unity (o'yinlar) yoki ASP.NET Core (veb)."),
    quiz("C# dagi { get; private set; } nima qiladi?", ["Xususiyatni butunlay yashiradi", "Tashqaridan o'qish mumkin, lekin faqat klass ichida o'zgartiriladi", "Faqat yozish mumkin", "Xato beradi"], 1, "get — hammaga ochiq, set — private: o'zgartirish faqat klass ichidan."),
    quiz("baholar.Where(b => b >= 4) nima qaytaradi?", ["4 dan katta yoki teng baholarni", "Birinchi bahoni", "Baholar sonini", "Eng katta bahoni"], 0, "Where — shartga mos elementlarni filtrlaydi."),
    quiz("Interfeys (interface) nima?", ["Grafik oyna", "Klasslar amalga oshirishi shart bo'lgan metodlar \"shartnomasi\"", "Ma'lumotlar bazasi", "Kutubxona nomi"], 1, "IShakl interfeysini amalga oshirgan har bir klassda Yuza() metodi bo'lishi shart."),
    task("C# da \`Kitob\` record'ini yozing (Nomi, Muallif, Yili, Sahifalar). 5 ta kitobdan ro'yxat tuzing va LINQ yordamida: 2000-yildan keyin chiqqanlarini, eng qalin kitobni va o'rtacha sahifa sonini chiqaring."),
  ]),
];
