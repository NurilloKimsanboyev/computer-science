import { fact, L, quiz, task, tip, txt, warn, type SeedPack } from "./types";

export const cyberPack: SeedPack = {
  id: "cyber",
  track: {
    slug: "kiberxavfsizlik-asoslari",
    title: "Kiberxavfsizlik asoslari",
    emoji: "🛡️",
    summary: "Parol, karta, telefon va akkauntlaringizni firibgarlardan himoya qilish. Hammaga kerakli amaliy ko'nikmalar va IT kasbiga birinchi qadam.",
    category: "Internet, tarmoq va xavfsizlik",
    level: "boshlang'ich",
    access: "open",
  },
  lessons: [
    L("kiberxavfsizlik-nima", "Kiberxavfsizlik nima va nimani himoya qilamiz", "1-modul: Asoslar", [
      txt(`
**Kiberxavfsizlik** — kompyuter, telefon, akkaunt va ma'lumotlarni ruxsatsiz kirish, o'g'irlash va buzishdan himoya qilish.

Har qanday himoyaning uchta maqsadi bor (**CIA uchligi**):
- **Maxfiylik (Confidentiality)** — ma'lumotni faqat ruxsat etilganlar ko'radi. Masalan: Telegram yozishmalaringiz, karta raqamingiz.
- **Yaxlitlik (Integrity)** — ma'lumot ruxsatsiz o'zgartirilmaydi. Masalan: bankdagi hisobingiz summasi.
- **Foydalanish imkoni (Availability)** — kerak paytda ma'lumot va xizmat ishlaydi. Masalan: sayt hujum tufayli to'xtab qolmaydi.
      `),
      txt(`
## Kim hujum qiladi va nima uchun
- **Firibgarlar** — pul uchun: karta ma'lumotlari, SMS kodlar, akkauntlarni sotish.
- **Spamerlar va reklama botlari** — o'g'irlangan akkauntlardan reklama tarqatish.
- **Tanishlar** — ko'pincha qasddan emas: ochiq qolgan telefon, bir xil parol.
- **Yirik guruhlar** — tashkilotlarga, ma'lumotlar bazalariga hujum.

Oddiy foydalanuvchiga qarshi hujumlarning aksariyati texnik emas, **psixologik**: odamni aldab, kod yoki parolni o'zidan olishadi.
      `),
      fact("Eng kuchli himoya tizimi ham foydalanuvchi SMS kodni o'zi aytib yuborsa ojiz qoladi. Shuning uchun kiberxavfsizlikning yarmi — texnika, yarmi — odatlar."),
      quiz("Bank hisobingizdagi summani ruxsatsiz o'zgartirib bo'lmasligi CIA uchligining qaysi qismi?", ["Maxfiylik", "Yaxlitlik", "Foydalanish imkoni", "Hech biri"], 1, "Yaxlitlik — ma'lumot ruxsatsiz o'zgarmasligi."),
      quiz("Oddiy foydalanuvchilarga qarshi hujumlarning ko'pchiligi qanday amalga oshiriladi?", ["Murakkab viruslar bilan", "Odamni aldab (ijtimoiy muhandislik)", "Kompyuterni jismonan o'g'irlab", "Sun'iy yo'ldosh orqali"], 1, "Ko'p hujumlar psixologik: shoshiltirish, qo'rqitish, ishontirish."),
      task("O'zingiz foydalanadigan 5 ta muhim akkauntni yozing (masalan: Telegram, pochta, bank ilovasi). Har biri o'g'irlansa nima yo'qotishingizni bir jumlada yozing. Bu ro'yxat keyingi darslarda kerak bo'ladi."),
    ]),
    L("parollar", "Kuchli parol, parol menejeri va 2FA", "1-modul: Asoslar", [
      txt(`
## Yaxshi parol qanday bo'ladi
- **Uzun**: kamida 12–14 belgi. Uzunlik murakkablikdan muhimroq.
- **Takrorlanmas**: har bir sayt uchun alohida parol. Bitta sayt buzilsa, qolganlari xavfsiz qoladi.
- **Taxmin qilib bo'lmaydigan**: ism, tug'ilgan sana, telefon raqam, \`123456\`, \`qwerty\` — yaroqsiz.

Yaxshi usul — **parol-ibora**: tasodifiy 4–5 so'z: \`chinor-qovun-yomg'ir-velosiped-7\`. Uzun, lekin eslab qolish oson.
      `),
      txt(`
## Parol menejeri
Har bir sayt uchun alohida uzun parolni yodlab bo'lmaydi. **Parol menejeri** ularni shifrlangan holda saqlaydi, siz faqat bitta asosiy parolni eslaysiz. Brauzerlar va telefonlarning o'zida ham parol saqlash funksiyasi bor.

## Ikki bosqichli tasdiq (2FA)
Paroldan tashqari ikkinchi tasdiq: SMS kod, autentifikator ilovasi yoki Telegram'dagi **qo'shimcha parol** (Cloud password). Parol o'g'irlansa ham, ikkinchi bosqichsiz kirib bo'lmaydi.
      `),
      tip("Telegram: Sozlamalar → Maxfiylik va xavfsizlik → **Ikki bosqichli tekshiruv** — qo'shimcha parol qo'ying. Bu SMS kod orqali akkaunt o'g'irlanishidan himoya qiladi."),
      warn("Asosiy pochta (Gmail va h.k.) parolingiz eng muhim parol: qolgan akkauntlarni tiklash pochta orqali bo'ladi. Unga albatta 2FA yoqing."),
      quiz("Qaysi parol eng ishonchli?", ["Ali1995", "qwerty123456", "chinor-qovun-yomgir-velosiped-7", "P@ssw0rd"], 2, "Uzun, tasodifiy so'zlardan iborat parol-ibora eng kuchlisi."),
      quiz("Nega har bir saytga alohida parol kerak?", ["Saytlar shuni talab qiladi", "Bitta sayt buzilsa, qolganlari xavfsiz qoladi", "Eslab qolish osonroq", "Internet tezroq ishlaydi"], 1, "Parol takrorlansa, bitta sizib chiqqan parol bilan hamma akkauntga kirishadi."),
      task("1-darsdagi 5 ta akkauntingizni tekshiring: qaysilarida parol takrorlanadi va qaysilarida 2FA yoqilmagan? Kamida ikkitasida bugun 2FA ni yoqing."),
    ]),
    L("fishing", "Fishing va ijtimoiy muhandislik", "2-modul: Firibgarlikdan himoya", [
      txt(`
**Fishing** — soxta xabar, sayt yoki qo'ng'iroq orqali parol, kod yoki karta ma'lumotini aldab olish.

## Tipik ssenariylar
- "**Kartangiz bloklandi**, ochish uchun havolaga kiring" — SMS yoki Telegram xabar.
- "**Sovrin yutdingiz** / bepul internet paketi" — ma'lumot kiritish uchun soxta sayt.
- E'lonlar saytida: "Mahsulotingizni sotib olaman, pulni o'tkazish uchun **karta ma'lumoti va SMS kodni** yuboring."
- "**Bankdan qo'ng'iroq qilyapmiz**, shubhali to'lovni to'xtatish uchun kodni ayting."
- Tanishingizning o'g'irlangan akkauntidan: "**Tezda qarz berib tur**", "bu rasmda sen bormisan?" + havola.
      `),
      txt(`
## Fishingni qanday tanish mumkin
1. **Shoshiltirish va qo'rqitish**: "1 soat ichida", "akkauntingiz o'chiriladi".
2. **Kod, parol yoki karta ma'lumotini so'rash** — haqiqiy bank hech qachon SMS kodni so'ramaydi.
3. **Havola manzili g'alati**: harf almashtirilgan, ortiqcha so'zlar, qisqartirilgan havola.
4. **Juda yaxshi taklif**: bepul, sovrin, katta chegirma.
5. Tanish odamdan **odatiy bo'lmagan iltimos**.
      `),
      warn("SMS kod — bu sizning **imzongiz**. Uni hech kimga aytmang: bank xodimiga ham, \"operator\"ga ham, tanishingizga ham. Kodni so'ragan har kim — firibgar."),
      tip("Shubhali xabar kelsa: havolaga kirmang, javob bermang. Bankka **kartangiz orqasidagi rasmiy raqam** orqali o'zingiz qo'ng'iroq qiling, tanishingizga boshqa yo'l bilan (ovozli qo'ng'iroq) qayta bog'laning."),
      quiz("\"Bank xodimi\" qo'ng'iroq qilib, shubhali to'lovni bekor qilish uchun SMS kodni so'rayapti. Nima qilasiz?", ["Kodni aytaman — u bank xodimi", "Qo'ng'iroqni tugatib, kartadagi rasmiy raqamga o'zim qo'ng'iroq qilaman", "Faqat kartaning oxirgi raqamlarini aytaman", "Kodni SMS bilan yuboraman"], 1, "Haqiqiy bank kodni so'ramaydi. O'zingiz rasmiy raqamga qo'ng'iroq qiling."),
      quiz("Quyidagilardan qaysi biri fishing belgisi EMAS?", ["\"30 daqiqa ichida tasdiqlang, aks holda bloklanadi\"", "Havolada sayt nomi biroz boshqacha yozilgan", "Siz o'zingiz ochgan rasmiy ilovadagi bildirishnoma", "\"Bepul sovrin yutdingiz\""], 2, "O'zingiz o'rnatgan rasmiy ilova ichidagi xabar odatda ishonchli; boshqalari — tipik fishing belgilari."),
      task("So'nggi bir oyda sizga yoki yaqinlaringizga kelgan shubhali xabarni eslang (yoki o'ylab toping). Undagi kamida 3 ta fishing belgisini yozing."),
    ]),
    L("karta-xavfsizligi", "Bank kartasi va onlayn to'lovlar xavfsizligi", "2-modul: Firibgarlikdan himoya", [
      txt(`
## Karta ma'lumotlari: nimani aytish mumkin, nimani — yo'q
- **Karta raqami (16 raqam)** — pul qabul qilish uchun aytish mumkin. Lekin raqamni ochiq joylarda (ijtimoiy tarmoq) e'lon qilmang.
- **Amal qilish muddati, CVV/CVC kod (kartaning orqasidagi 3 raqam)** — onlayn xarid uchun kerak; ularni hech kimga aytmang.
- **SMS kod, PIN kod** — **hech qachon, hech kimga**.

Pul **olish** uchun sizdan faqat karta raqami kerak. Kimdir pul o'tkazish uchun kod yoki muddatni so'rasa — bu firibgarlik.
      `),
      txt(`
## Xavfsiz onlayn to'lov odatlari
- To'lovni faqat **rasmiy ilovalar** orqali qiling (bankingiz ilovasi va mashhur to'lov ilovalari). Ularni faqat rasmiy do'kondan (Google Play, App Store) o'rnating.
- To'lov sahifasida manzil **https** bilan boshlanganini va sayt nomi to'g'ri ekanini tekshiring.
- Internetda xarid uchun alohida karta yoki kichik balansli karta ishlating.
- Bank ilovasida **SMS-xabarnoma** va **limitlar** (kunlik internet to'lov limiti) sozlamalarini yoqing.
- Kartani yo'qotsangiz yoki shubha tug'ilsa — darhol ilova orqali yoki bankning rasmiy raqamiga qo'ng'iroq qilib **bloklang**.
      `),
      warn("\"Pulni noto'g'ri raqamga o'tkazib yubordim, iltimos qaytarib bering\" degan xabarlarga ehtiyot bo'ling. Avval bank ilovasida haqiqatan pul tushganini tekshiring — ko'pincha bu soxta SMS bo'ladi."),
      fact("To'lov tizimlari va banklar SMS kodni faqat sizning harakatingizni tasdiqlash uchun yuboradi. Kod bilan birga keladigan matnni o'qing: unda qanday amal tasdiqlanayotgani yoziladi."),
      quiz("Sizga pul o'tkazmoqchi bo'lgan odamga nimani aytish yetarli?", ["Karta raqami", "Karta raqami va CVV", "Karta raqami va SMS kod", "PIN kod"], 0, "Pul qabul qilish uchun faqat karta raqami kifoya."),
      quiz("Kartangizni yo'qotdingiz. Birinchi navbatda nima qilasiz?", ["Ertaga bankka boraman", "Ilova yoki bankning rasmiy raqami orqali darhol bloklayman", "Ijtimoiy tarmoqda e'lon beraman", "Hech narsa — PIN kod bor"], 1, "Tez bloklash — eng muhim qadam."),
      task("Bank ilovangizda quyidagilarni tekshiring va yoqing: SMS-xabarnoma, internet to'lovlar limiti, kartani bloklash tugmasi qayerdaligi. Nimalarni o'zgartirganingizni yozing."),
    ]),
    L("telefon", "Telefon xavfsizligi", "3-modul: Qurilmalar", [
      txt(`
Telefon — bugungi kunda eng muhim qurilma: unda bank, Telegram, rasmlar, hujjatlar. Uni himoya qilish qoidalari:

1. **Ekran qulfi**: PIN (kamida 6 raqam), barmoq izi yoki yuz bilan.
2. **Ilovalarni faqat rasmiy do'kondan** o'rnating. Telegram yoki saytdan yuborilgan **.apk fayllarni o'rnatmang** — ko'pincha ular SMS kodlarni o'g'irlaydigan zararli dasturlar.
3. **Ruxsatlarni tekshiring**: fonar ilovasiga kontaktlar va SMS'ga ruxsat kerak emas.
4. **Yangilanishlarni o'rnating**: ular xavfsizlik teshiklarini yopadi.
5. **Telefonni topish** funksiyasini yoqing (Android: "Qurilmani topish", iPhone: "Find My").
      `),
      warn("\"Posilka kuzatuvi\", \"rasmlar\", \"hujjat\" nomli .apk fayl kelsa — ochmang! Bu zararli dasturlarning eng keng tarqalgan usullaridan biri."),
      tip("Sozlamalar → Ilovalar → Ruxsatlar bo'limida qaysi ilova SMS, kontaktlar, mikrofon va joylashuvdan foydalanayotganini ko'ring. Keraksizlarini o'chiring."),
      quiz("Do'stingiz Telegram orqali \"rasmlar.apk\" fayl yubordi. To'g'ri harakat:", ["O'rnatib ko'raman", "O'rnatmayman va do'stimga qo'ng'iroq qilib so'rayman", "Antivirus bo'lsa o'rnataman", "Kompyuterda ochaman"], 1, "Uning akkaunti o'g'irlangan bo'lishi mumkin; .apk ni o'rnatmang."),
      quiz("Fonar (flashlight) ilovasi SMS'larni o'qishga ruxsat so'rayapti. Bu:", ["Normal holat", "Shubhali — ruxsat bermaslik kerak", "Ilova ishlashi uchun shart", "Faqat Android'da bo'ladi"], 1, "Ilova vazifasiga kerak bo'lmagan ruxsat — xavf belgisi."),
      task("Telefoningizda 3 ta tekshiruv qiling: ekran qulfi turi, oxirgi tizim yangilanishi sanasi, SMS ruxsati bor ilovalar ro'yxati. Natijani yozing."),
    ]),
    L("zararli-dasturlar", "Zararli dasturlar va himoya", "3-modul: Qurilmalar", [
      txt(`
**Zararli dastur (malware)** — sizga zarar yetkazish uchun yozilgan dastur. Asosiy turlari:
- **Virus** — boshqa fayllarga yopishib tarqaladi.
- **Troyan** — foydali dastur niqobida keladi (o'yin, "bepul" dastur, crack).
- **Ransomware (to'lov talab qiluvchi)** — fayllarni shifrlaydi va pul so'raydi.
- **Spyware (josus dastur)** — parol, xabar va ekraningizni kuzatadi.
- **Bank troyanlari** — telefonda SMS kodlarni ushlab, pul o'g'irlaydi.
      `),
      txt(`
## Qanday himoyalanamiz
- Operatsion tizim va dasturlarni **yangilab** turing.
- Dasturlarni faqat **rasmiy saytlar va do'konlardan** yuklang. "Crack", "keygen", buzilgan o'yinlar — zararli dasturlarning asosiy manbai.
- Windows'da o'rnatilgan **Microsoft Defender** yoqilganini tekshiring.
- Pochta va messenjerdagi kutilmagan **fayllarni ochmang** (ayniqsa .exe, .apk, .scr, makrosli Office fayllar).
- Muhim fayllarning **zaxira nusxasini** saqlang — ransomware'dan eng yaxshi himoya.
      `),
      warn("Ransomware hujumida pul to'lash fayllarni qaytarishga kafolat bermaydi. Eng ishonchli yechim — oldindan olingan zaxira nusxa."),
      quiz("Foydali dastur niqobida keladigan zararli dastur:", ["Virus", "Troyan", "Brandmauer", "Brauzer"], 1, "Troyan — 'Troya oti' kabi o'zini boshqa narsa qilib ko'rsatadi."),
      quiz("Ransomware'dan eng yaxshi himoya:", ["Pul to'lash", "Muntazam zaxira nusxa", "Kompyuterni o'chirib qo'yish", "Parolni almashtirish"], 1, "Zaxira bo'lsa, fayllarni o'zingiz tiklaysiz."),
      task("Kompyuteringizda tekshiring: Windows Defender (yoki boshqa antivirus) yoqilganmi, oxirgi yangilanish qachon bo'lgan? Shubhali yoki keraksiz dasturlarni ro'yxatdan o'chiring."),
    ]),
    L("wifi-tarmoq", "Wi-Fi va tarmoq xavfsizligi", "3-modul: Qurilmalar", [
      txt(`
## Uydagi Wi-Fi
- Routerning **standart admin parolini** almashtiring (odatda admin/admin).
- Wi-Fi uchun **WPA2 yoki WPA3** shifrlash va kamida 12 belgili parol qo'ying.
- **WPS** funksiyasini o'chiring, router dasturini yangilang.
- Mehmonlar uchun alohida **mehmon tarmog'i** yarating.

## Ochiq (umumiy) Wi-Fi: kafe, aeroport, vokzal
Ochiq tarmoqda boshqa odamlar trafigingizni kuzatishi yoki soxta tarmoq yaratishi mumkin.
- Bank ilovasi va muhim to'lovlar uchun **mobil internetdan** foydalaning.
- Saytlarda **https** (qulf belgisi) borligini tekshiring.
- Tarmoq nomi rasmiy ekanini xodimdan aniqlang — firibgarlar "Free_WiFi" kabi soxta tarmoq ochishi mumkin.
- **VPN** — trafikni shifrlangan tunnel orqali o'tkazadi. Faqat ishonchli, tanilgan VPN xizmatlaridan foydalaning: "bepul" noma'lum VPN'lar ma'lumotingizni o'zi yig'ishi mumkin.
      `),
      fact("HTTPS ulanishda sayt bilan almashadigan ma'lumot shifrlanadi, shuning uchun ochiq Wi-Fi'da ham parolingiz to'g'ridan-to'g'ri ko'rinmaydi. Lekin soxta saytdan HTTPS himoya qilmaydi — sayt nomini tekshirish shart."),
      quiz("Kafedagi ochiq Wi-Fi'da qaysi ishni qilmaslik yaxshiroq?", ["Yangiliklar o'qish", "Bank ilovasida katta summa o'tkazish", "Ob-havoni ko'rish", "Xarita ochish"], 1, "Muhim to'lovlarni mobil internet orqali qiling."),
      quiz("Uy Wi-Fi uchun qaysi shifrlash tavsiya etiladi?", ["WEP", "Ochiq (parolsiz)", "WPA2 yoki WPA3", "WPS"], 2, "WEP eskirgan va oson buziladi."),
      task("Uy routeringiz sozlamalariga kiring (odatda 192.168.0.1 yoki 192.168.1.1) va tekshiring: admin parol almashtirilganmi, shifrlash turi qanday, WPS yoqilganmi? (Sozlamalarni o'zgartirishdan oldin rasmga oling.)"),
    ]),
    L("maxfiylik", "Shaxsiy ma'lumotlar va maxfiylik", "4-modul: Raqamli hayot", [
      txt(`
Internetga joylangan ma'lumot deyarli butunlay o'chmaydi. Firibgarlar sizning ochiq ma'lumotlaringizdan ishonch qozonish uchun foydalanadi: "Siz falon maktabni bitirgansiz, falon joyda ishlaysiz…"

## Nimani ochiq joylamaslik kerak
- Pasport, ID karta, haydovchilik guvohnomasi rasmi
- Karta raqami va karta rasmi, chek va to'lov skrinshotlari
- Uy manzili, bolalarning maktabi va kun tartibi
- "Hozir ta'tildaman, uyda hech kim yo'q" kabi postlar
- Chipta va bortpass rasmlari (ularda shtrix-kodda shaxsiy ma'lumot bo'ladi)

## Sozlamalar
- Telegram: **telefon raqamingizni kim ko'rishi**, sizni kim guruhga qo'sha olishi — "Kontaktlarim" qilib qo'ying.
- Instagram/Facebook: profilni yopiq qilish, eski postlarni ko'rib chiqish.
- Rasmlarda **geolokatsiya** (joylashuv) saqlanishini o'chirish.
      `),
      tip("Vaqti-vaqti bilan o'zingizni internetda qidirib ko'ring (ism-familiya, telefon raqam). Nimalar ochiq ekanini ko'rasiz."),
      quiz("Qaysi rasmni ijtimoiy tarmoqqa joylash xavfsiz?", ["Pasport bilan selfi", "Karta va chek skrinshoti", "Manzarali tabiat rasmi (joylashuvsiz)", "Samolyot bortpassi"], 2, "Shaxsiy hujjat va to'lov ma'lumotlari aks etmagan rasm xavfsiz."),
      task("Telegram'da Maxfiylik sozlamalarini ko'rib chiqing: telefon raqam, oxirgi faollik, guruhlarga qo'shish — har biri kimga ko'rinishini yozing va kerak bo'lsa o'zgartiring."),
    ]),
    L("hodisa", "Zaxira nusxa va buzib kirilganda nima qilish kerak", "4-modul: Raqamli hayot", [
      txt(`
## 3-2-1 zaxira qoidasi
Muhim ma'lumotning **3 nusxasi**, **2 xil** saqlovchida (masalan, kompyuter va tashqi disk), **1 nusxasi boshqa joyda** (bulutda yoki boshqa uyda).

## Akkauntingiz o'g'irlansa — harakatlar rejasi
1. **Parolni darhol almashtiring** (agar kira olsangiz) va 2FA ni yoqing.
2. **Barcha faol seanslarni yoping**: Telegram → Sozlamalar → Qurilmalar → "Boshqa barcha seanslarni tugatish".
3. **Pochta parolini ham almashtiring** — akkauntlar pochta orqali tiklanadi.
4. **Yaqinlaringizni ogohlantiring**: "Mendan pul so'rab xabar kelsa — ishonmang".
5. Karta ma'lumotlari sizib chiqqan bo'lsa — **kartani bloklang** va bankka xabar bering.
6. Pul o'g'irlangan bo'lsa — bankka va **ichki ishlar organlariga (102)** murojaat qiling, barcha skrinshot va xabarlarni saqlang.
      `),
      warn("Shoshilib \"akkauntni tiklab beramiz\" degan noma'lum odamlarga murojaat qilmang — ular ham ko'pincha firibgarlar. Faqat xizmatning rasmiy tiklash sahifasidan foydalaning."),
      quiz("3-2-1 qoidasida \"1\" nimani bildiradi?", ["1 ta parol", "1 nusxa boshqa joyda saqlanadi", "1 kunda bir marta", "1 ta antivirus"], 1, "Yong'in, o'g'irlik kabi holatlardan himoya uchun bir nusxa boshqa joyda bo'lishi kerak."),
      quiz("Telegram akkauntingizga begona qurilma kirganini ko'rdingiz. Birinchi qadam:", ["Akkauntni o'chirish", "Boshqa barcha seanslarni tugatish va 2FA ni yoqish", "Do'stlarga xabar yozish", "Telefonni almashtirish"], 1, "Begona seansni yopish va qo'shimcha parol qo'yish — eng tezkor himoya."),
      task("O'zingiz uchun \"akkaunt o'g'irlansa\" rejasini yozing: qaysi akkauntlar, qayerdan tiklanadi, qaysi raqamga qo'ng'iroq qilinadi. Uni xavfsiz joyda saqlang."),
    ]),
    L("kasb", "Kiberxavfsizlik kasbi va yakuniy nazorat", "5-modul: Keyingi qadam", [
      txt(`
Kiberxavfsizlik mutaxassislariga talab butun dunyoda o'sib bormoqda. Asosiy yo'nalishlar:
- **SOC tahlilchisi** — tashkilot tarmog'ini kuzatadi, hujumlarni aniqlaydi.
- **Pentester (etik xaker)** — ruxsat asosida tizimlardagi zaifliklarni topadi.
- **Tarmoq xavfsizligi muhandisi** — brandmauer (firewall), VPN, himoya tizimlarini sozlaydi.
- **Xavfsizlik bo'yicha maslahatchi / auditor** — qoidalar va standartlarga muvofiqlikni tekshiradi.

## Qayerdan boshlash
1. **Kompyuter tarmoqlari** asoslari (IP, portlar, protokollar) — platformadagi "Kompyuter tarmoqlari" yo'nalishi.
2. **Linux** buyruq satri.
3. **Python** — avtomatlashtirish uchun.
4. Xalqaro boshlang'ich sertifikatlar va qonuniy mashq maydonchalari (CTF musobaqalari, maxsus o'quv laboratoriyalari).
      `),
      warn("Birovning tizimini ruxsatsiz \"sinab ko'rish\" — qonunbuzarlik. Etik xakerlik faqat yozma ruxsat bilan yoki maxsus o'quv maydonchalarida qilinadi."),
      quiz("Ruxsat asosida tizimdagi zaifliklarni topadigan mutaxassis:", ["SOC tahlilchisi", "Pentester", "Dizayner", "Buxgalter"], 1, "Pentester — ruxsat bilan hujumni simulyatsiya qiladi."),
      quiz("SMS kodni kimga aytish mumkin?", ["Bank xodimiga", "Operatorga", "Yaqin do'stga", "Hech kimga"], 3, "SMS kod — sizning imzongiz. Hech kimga aytilmaydi."),
      quiz("Eng xavfsiz yo'l bilan o'rnatilgan ilova:", ["Telegram'dan kelgan .apk", "Rasmiy Google Play / App Store'dan", "Noma'lum saytdan", "Bluetooth orqali do'stdan"], 1, "Rasmiy do'kon ilovalari tekshiruvdan o'tadi."),
      quiz("Ochiq Wi-Fi'da bank to'lovi uchun eng yaxshi yo'l:", ["Ochiq Wi-Fi'da davom etish", "Mobil internetga o'tish", "Ilovani qayta o'rnatish", "Ekranni yopish"], 1, "Muhim amallar — mobil internet orqali."),
      task("Yakuniy topshiriq: oila a'zolaringiz uchun 1 sahifalik \"Kiberxavfsizlik eslatmasi\" yozing — 7 ta eng muhim qoida, oddiy so'zlar bilan. Uni \"Topshiriqlar\" bo'limiga yuboring."),
    ]),
  ],
};
