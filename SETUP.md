# BilimHub — server va dashboard sozlash

Tizim: Next.js + Supabase (baza) + Vercel (hosting). Talabalar ism/telefon/PIN bilan kiradi,
natijalar serverga yoziladi, ustoz `/dashboard` da hammasini ko'radi.

## 1. Lokal sinab ko'rish (Supabasesiz, 1 daqiqa)

```bash
npm run dev          # http://localhost:3000
```

Supabase kalitlari yo'q bo'lsa, ma'lumotlar `.data/db.json` ga yoziladi (faqat sinov uchun).

1. `http://localhost:3000/dashboard` → parol: **admin** (faqat lokal rejimda)
2. "Guruhlar" → guruh yarating → guruhni oching → raqamlar maydoniga `Test Talaba 90 123 45 67` yozib **Ro'yxatga qo'shish**
3. Boshqa brauzer oynasida (yoki inkognito) `/login` → "Ro'yxatdan o'tish" → o'sha raqam va 6 xonali PIN
4. Dashboard → "Topshiriqlar" → yozma topshiriq yarating → talaba sifatida javob yozing → dashboardda baholang

Sinovdan keyin `.data` papkasini o'chirib tashlang.

## 2. Supabase (haqiqiy baza)

1. https://supabase.com → **New project** (parolni saqlab qo'ying; hudud: Frankfurt yoki sizga yaqini)
2. Chap menyu **SQL Editor** → `supabase/schema.sql` faylining hammasini joylab **Run**
3. **Project Settings → API**: ikkita qiymatni nusxalang
   - **Project URL** → `SUPABASE_URL`
   - **service_role** kaliti → `SUPABASE_SERVICE_ROLE_KEY`  (maxfiy! faqat serverda, hech qachon GitHub'ga yoki brauzerga)

## 3. Vercel'ga joylash

1. Loyihani GitHub'ga **private** repo qilib yuklang (`.gitignore` maxfiy fayllarni allaqachon chiqarib tashlagan)
2. https://vercel.com → **Add New → Project** → reponi import qiling
3. **Environment Variables** ga 4 ta qiymat qo'shing (`.env.example` ga qarang):

   | Nomi | Qiymat |
   |---|---|
   | `SUPABASE_URL` | Supabase Project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role kaliti |
   | `SESSION_SECRET` | `openssl rand -hex 32` natijasi |
   | `ADMIN_PASSWORD` | `/dashboard` paroli (uzun, noyob) |
   | `ANTHROPIC_API_KEY` | AI ustoz uchun (ixtiyoriy, 5a-bo'limga qarang) |

4. **Deploy**. Tayyor bo'lgach `https://sizning-sayt.vercel.app/dashboard` ga kiring.

> Production'da `ADMIN_PASSWORD`, `SESSION_SECRET` va Supabase kalitlari majburiy.
> Ular bo'lmasa tizim ishlamaydi (xavfsizlik uchun "admin" kabi standart parol yo'q).

## 4. Kurs boshlashdan oldin (26-noyabr)

1. `/dashboard` → **Guruhlar** → har bir guruh uchun nom bering (masalan "1-guruh · 10:00") → guruhni ochib talabalar ro'yxatini
   (ism + telefon, har qatorda bittadan; Excel'dan nusxalash mumkin) qo'shing → **✉️ Telegram matni** tugmasi tayyor xabar va havolani nusxalaydi
2. **Topshiriqlar** → birinchi hafta topshiriqlarini oldindan yarating ("Qoralama"da qoldirib, dars kuni "E'lon qilingan" qiling)
3. Savollar formati (bitta oynada ko'plab savol; barcha topshiriqlar **yozma javobli**, ustoz qo'lda baholaydi):

   ```
   Protsessor nima va nima uchun kerak?
   Namuna: CPU kompyuterning "miyasi": buyruqlarni bajaradi.

   RAM va SSD farqini tushuntiring.
   Namuna: RAM tezkor va vaqtinchalik, SSD doimiy xotira.
   ```
   Savollar bo'sh qator bilan ajratiladi. `Namuna:` qatori faqat sizga ko'rinadi (baholashda yordam beradi), talabaga hech qachon yuborilmaydi.
4. **Eski bazadan o'tayotgan bo'lsangiz** (v1 sxema): `supabase/schema.sql` oxiridagi migratsiya blokini ishga tushiring.

## 4a. Kurslar (paketlar)

4 ta kurs, har biri 24 soat (16 × 90 daq.) yoki 36 soat (24 × 90 daq.): **Kompyuter savodxonligi**, **Web dasturlash asoslari**,
**Kompyuter tarmoqlari**, **AI dan samarali foydalanish**. Darsma-dars rejalar: saytda `/courses` (talabalar va e'lon uchun ham),
kodda `lib/packages.ts` (mavzu nomini yoki tartibini shu faylda o'zgartirasiz).

- Guruh yaratishda paket va soatni tanlaysiz. Talaba menyusida faqat o'z paketining mavzulari ko'rinadi.
- **📚 Darslarni ochish** → guruh → "📅 N-dars … 🔓 Ochish": o'sha mashg'ulotga bog'langan barcha mavzular ochiladi.
- Bitta talabani bir nechta guruhga qo'shsangiz (bir xil raqam), u barcha paketlarini va topshiriqlarini ko'radi.
- Bazani avval yaratgan bo'lsangiz: `supabase/schema.sql` ni qayta **Run** qiling (groups.package/hours, roster ko'p guruhli).

## 4b. O'qituvchilar va qo'shimcha materiallar

- **⚙️ Sozlamalar → Sizning F.I.Sh.** — siz qo'shgan materiallar "by [F.I.Sh.]" bo'lib chiqadi.
- **👩‍🏫 O'qituvchilar** (faqat administrator): F.I.Sh. + telefon → parol bir marta ko'rsatiladi, o'qituvchiga shaxsan yuboring.
  O'qituvchi `/dashboard` → "O'qituvchi" → telefon + parol bilan kiradi. U darslarni ochadi, topshiriq beradi, baholaydi va material qo'shadi;
  sozlamalar, to'lovlar, o'qituvchilar va o'chirish — faqat administratorda. Parolni tiklash yoki "To'xtatish" uning sessiyasini darhol yopadi.
- **🎬 Materiallar**: bo'lim → dars → Video / Matn / Havola. Video uchun YouTube (Shorts ham), Vimeo yoki Google Drive havolasi
  (yoki YouTube'ning iframe kodi) yetarli — video serverga yuklanmaydi. Talabalar uni dars sahifasi pastida ko'radi; yopiq darsning
  materiallari ko'rinmaydi. O'qituvchi faqat o'z materialini tahrirlaydi, administrator — hammasini.
- Bazani avval yaratgan bo'lsangiz: `supabase/schema.sql` ni qayta **Run** qiling (teachers, contents jadvallari).

## 4c. Yo'nalishlar va blokli darslar (dashboarddan)

- **🧱 Yo'nalishlar** → **＋ Yangi yo'nalish**: nom, emoji, tavsif, toifa, daraja va kimga ochiqligi
  (*guruhlarga* — ustoz "Darslarni ochish"da ochib boradi; *hammaga ochiq* — ro'yxatdan o'tmaganlar ham ko'radi).
- Yo'nalish ichida **＋ Yangi dars** → bloklar: 📝 matn, 🎬 video, 🖼️ rasm, 💡 eslatma, ❓ test savoli, 💻 kod maydoni, 🤖 prompt laboratoriyasi, ✍️ mustaqil mashq.
  **👁️ Oldindan ko'rish** — talaba ko'radigan ko'rinish.
- Jarayon: **qoralama → 📤 Tekshiruvga yuborish → ✓ Tasdiqlash** (muallifdan boshqa o'qituvchi yoki administrator) → talabalarga ko'rinadi:
  "by [muallif] · Tekshirgan: [F.I.Sh.]". E'lon qilingan darsni tahrirlasangiz, talabalar eski versiyani ko'rib turadi, yangisi qayta tekshiruvdan o'tadi.
  Har saqlash versiyalar tarixiga yoziladi (oxirgi 30 ta), istalganini tiklash mumkin.
- Yo'nalish katalogda (`/yonalish`) faqat **📢 Katalogga chiqarish** bosilgandan va kamida bitta dars tasdiqlangandan keyin ko'rinadi.
- Kodda yozilgan 12 bo'lim (simulyator, Office lentasi, typing va h.k.) katalogga avtomatik qo'shilgan: ularning nomi, tavsifi, toifasini o'zgartirish mumkin,
  darslari esa kodda qoladi — ularga video/izohni **🎬 Materiallar**dan qo'shing.
- Bazani avval yaratgan bo'lsangiz: `supabase/schema.sql` ni qayta **Run** qiling (tracks, lessons, lesson_versions jadvallari).

## 4d. Nom, yozuv va qidiruv

- Platforma nomi, logotipi va shiori bitta faylda: `lib/brand.ts` (boshqa nom tanlansa — faqat shu yerni o'zgartiring).
- Navbarda **Кир / Lot** tugmasi: butun sayt kirill yozuvida ko'rinadi (brauzerda o'giriladi; kod, havolalar,
  inglizcha so'zlar va qisqartmalar — CPU, HTML, Excel — o'zgarmaydi). Tanlov brauzerda eslab qolinadi.
- Qidiruv (Ctrl + K va katalogdagi qidiruv) lotin va kirillni bir xil tushunadi: "o'zgaruvchi", "ozgaruvchi", "ўзгарувчи" — bitta natija.
- `/yonalish` — katalog: qidiruv, toifa, daraja, "faqat hammaga ochiq" filtrlari; mos darslar ham ko'rsatiladi.
- `/yonalish/tanlash` — "Menga qaysi yo'nalish mos?": 4 savol → mos yo'nalishlar va taxminiy muddat; AI yoqilgan bo'lsa — batafsil maslahat.

## 4e. Tayyor kontent to'plamlari (1-to'lqin)

**🧱 Yo'nalishlar** bo'limining tepasida (faqat administrator): **📦 Tayyor kontent to'plamlari** — Python asoslari (11 dars),
Kiberxavfsizlik asoslari (10), Excel: formulalar, tahlil va hisobotlar (10). **📥 Yuklash** → yo'nalish qoralama bo'lib,
darslar "Tekshiruv navbati"ga tushadi (muallif: "BilimHub tahririyati (AI yordamida)"). Har bir darsni o'qing, kerak bo'lsa
tahrirlang, **✓ Tasdiqlash** → yo'nalishni **📢 Katalogga chiqarish**. Kontent manbasi: `lib/seed/*.ts`.
Python darslaridagi kod maydoni brauzerda Pyodide orqali ishlaydi (birinchi ochilishda ~10–20 soniya yuklanadi).

## 4f. Bepul darslar va obuna (v8 — guruhlarsiz)

- **Supabase → SQL Editor'da `supabase/schema.sql` ni qayta Run qiling** (v8: `tracks.price`, `payments.kind/track_id`, `purchases` jadvali).
- Barcha darslar **bepul va hammaga ochiq** — ro'yxatdan o'tmagan mehmonga ham. Ro'yxatdan o'tish hamma uchun ochiq (ism, telefon, PIN).
- **Maxsus kurs:** Dashboard → 🧱 Yo'nalishlar → yo'nalish → ✏️ Tahrirlash → "Kirish: ⭐ Maxsus kurs". Kodda yozilgan bo'limlarni ham shunday pullik qilish mumkin. Bu sozlamani faqat administrator o'zgartiradi.
- **Narx:** oylik obuna narxi — ⚙️ Sozlamalarda; kursning alohida narxi — yo'nalish tahririda (0 bo'lsa, faqat obuna orqali).
- O'quvchi **⭐ Obuna** sahifasida obuna muddatini yoki kursni tanlaydi, kartaga o'tkazadi va "To'lov qildim" yozadi. Siz 💳 To'lovlar bo'limida tasdiqlaysiz: obuna — muddat uzayadi, kurs — muddatsiz ochiladi.
- Guruhlar, "Darslarni ochish" va guruh topshiriqlari bo'limlari dashboarddan olib tashlangan (eski ma'lumotlar bazada saqlanadi).
- **Shaxsiy ma'lumotlar:** ro'yxatdan o'tish ochiq bo'lgani uchun telefon raqamlar bazaga yoziladi. O'zbekiston qonunchiligi bo'yicha fuqarolarning shaxsiy ma'lumotlari mamlakat hududidagi serverlarda saqlanishi talab qilinadi — ommaviy ishga tushirishdan oldin yurist bilan maslahatlashing.

## 4g. Animatsion infografikalar

- Darslarda **🎞️ Animatsion infografika** bloki: bosqichlar, oqim, sikl, qatlamlar, taqqoslash, vaqt chizig'i. Dars muharririda "＋ qo'shish → 🎞️" va har qatorga `emoji | nomi | izoh` yoziladi.
- AI, dasturlash, tarmoq (qo'shimcha) darslari hamda Python, Kiberxavfsizlik va Excel to'plamlari uchun tayyor infografikalar `lib/infographics.ts` da — bazadagi darsga avtomatik qo'shiladi (darsda o'z infografikasi bo'lmasa).

## 5. Kundalik ish

- **Darsni o'tib bo'lgach** → `/dashboard` → **📚 Darslarni ochish** → guruhni tanlang → o'tilgan darslar yonidagi **🔓 Ochish**.
  Talabalar uni darhol menyuda ko'radi. Adashib ochilgan bo'lsa **🔒 Yopish** — dars yana yopiladi.
  "Hamma guruhlar birdaniga" tanlansa, o'zgarish barcha guruhlarga qo'llanadi. Yopiq dars sahifasi serverdan umuman yuborilmaydi
  (havolani bilgan talaba ham, kirmagan odam ham ko'ra olmaydi). Siz admin sifatida kirgan brauzerda hamma darslar ochiq ko'rinadi.
- Bazani avval yaratgan bo'lsangiz, `supabase/schema.sql` ni qayta **Run** qiling (yangi `groups.unlocks` ustuni qo'shiladi, mavjud ma'lumotlarga tegmaydi).

- **Talaba PIN ni unutdi** → Talabalar → shu talabani bosing → **🔑 PIN tiklash** → yangi 6 xonali PIN chiqadi, talabaga shaxsan yuboring (barcha qurilmalardan chiqarib yuboriladi)
- **Yangi talaba** → Guruhlar → guruhni oching → raqamini (ismi bilan) qo'shing. Faqat ro'yxatdagi raqamlar ro'yxatdan o'ta oladi, guruh avtomatik aniqlanadi.
  Raqamni boshqa guruhga qo'shsangiz, talaba o'sha guruhga o'tadi. Ro'yxat ustunida kim hali kirmaganini ko'rasiz.
- **5 marta xato PIN** kiritgan talaba bloklanadi: 10 → 30 → 90 daqiqa… (24 soatgacha), dashboardda "bloklangan" belgisi chiqadi
- **Kirishni to'xtatish** (🚫) — talaba darhol chiqarib yuboriladi va qayta tiklanmaguncha kira olmaydi
- **Javoblarni baholash** → Topshiriqlar → "Javoblar" → talabani bosing → ball va izoh. "⚠️ o'xshash" belgisi — boshqa talaba bilan juda o'xshash javob (ko'chirish ehtimoli). "↩️ Qayta ochish" talabaga qayta yozish imkonini beradi.
- **Kim kirmayapti** → Talabalar → "Faqat 3+ kun kirmaganlar" filtri
- **Topshirmaganlar ro'yxati** → topshiriq "Natijalar"i → 📋 tugmasi (ism + telefon nusxalanadi, Telegramda eslatish uchun)
- Zaxira nusxa: Supabase → **Table Editor** dan CSV yuklab olish mumkin

## 5a. Mustaqil (pullik) o'quvchilar va AI ustoz

> **Hozir o'chiq.** Yoqish: `/dashboard` → ⚙️ Sozlamalar → "Mustaqil o'qish yoqilgan". AI ustoz guruh talabalari uchun baribir ishlaydi (kalit qo'yilgan bo'lsa).

**Ishga tushirish (bir marta):**
1. `supabase/schema.sql` ni Supabase SQL Editor'da qayta **Run** qiling (yangi jadvallar: payments, lesson_log, ai_usage, settings — eski ma'lumotlarga tegmaydi).
2. AI ustoz uchun: https://console.anthropic.com → ro'yxatdan o'ting → **Billing** (Visa/Mastercard bilan balans to'ldiring, masalan $10)
   → **Limits** bo'limida oylik xarajat chegarasini qo'ying (masalan $20) → **API Keys** → kalit yarating.
   Vercel → Settings → Environment Variables → `ANTHROPIC_API_KEY` = kalit → **Redeploy**.
3. `/dashboard` → **⚙️ Sozlamalar**: oylik narx, karta raqami, karta egasi, Telegram, AI kunlik limit → **Saqlash**.

**Talaba yo'li:** `/login` → "Ro'yxatdan o'tish" → **🎓 Mustaqil o'qish** (kod kerak emas) →
har bo'limning 1-darsi va kuniga 3 ta AI savol bepul → **💳 Obuna** sahifasida kartangizga o'tkazib "To'lov qildim" yuboradi →
siz **💳 To'lovlar** bo'limida pul tushganini bank ilovangizdan tekshirib **✓ Tasdiqlash** ni bosasiz → darslar ochiladi.

- Darslar har bo'lim ichida **ketma-ket** ochiladi: talaba dars oxirida "✓ Darsni tugatdim" ni bosadi (darsni ochgandan keyin
  kamida 60 soniya o'tishi kerak — server soati bo'yicha, sozlamalardan o'zgartiriladi). Bo'limlar istalgan tartibda.
- **🤖 AI ustoz** — har sahifada pastki o'ng burchakda. Joriy darsni biladi, kod maydonidagi kodni tekshiradi ("🤖 AI tekshirsin"),
  tayyor javob o'rniga yo'naltiradi, ustoz topshiriqlarining javobini yozib bermaydi. Guruh talabalari ham foydalanadi.
- Xarajat: kunlik limit (masalan 30 ta savol) × faol talabalar. **⚙️ Sozlamalar**da 30 kunlik savol va token sonini ko'rasiz;
  aniq dollar xarajati console.anthropic.com → Usage da. U yerdagi oylik chegara ortiqcha xarajatdan himoya qiladi.
- Obunani qo'lda uzaytirish: Talabalar → talabani bosing → **+30 kun / +7 kun**.
- Mustaqil o'quvchilar guruh topshiriqlarini ko'rmaydi va guruh ro'yxatlarida hisoblanmaydi.

## 6. Soxtalashtirishdan himoya: nima kafolatlangan, nima yo'q

**Ishonchli (server tomonida, o'zgartirib bo'lmaydi):**
- Baho faqat ustoz qo'lida: talaba ball, holat, vaqt yoki boshqa talaba nomidan hech narsa yubora olmaydi (server bunday maydonlarni e'tiborsiz qoldiradi).
- Topshirilgan vaqt serverda yoziladi; `birinchi topshirilgan vaqt` hech qachon o'zgarmaydi. "Qat'iy muddat" yoqilsa, muddatdan keyin javob qabul qilinmaydi.
- Baholangan javob qulflanadi; tahrirlar soni cheklangan (10).
- Namuna javoblar talaba brauzeriga umuman yuborilmaydi.
- Faqat ustoz ro'yxatga qo'shgan telefon raqamlar ro'yxatdan o'ta oladi; 6 xonali PIN (oddiy `123456`, `111111`, telefon raqami oxiri rad etiladi); PIN tiklansa yoki kirish to'xtatilsa barcha eski sessiyalar o'ladi; admin parolini almashtirsangiz admin sessiyalari ham o'ladi.
- Boshqa saytdan yuborilgan so'rovlar (CSRF) bloklanadi.

**Taxminiy (talaba brauzeridan keladi):** "Darslar", "Quiz", "Typing" ustunlari. Server ularni haqiqiy dars/quiz ro'yxatiga qarab tekshiradi, ball chegaralaydi va yangi darslar tezligini cheklaydi (soxta "hammasi ko'rildi" ishlamaydi), lekin texnik bilimli talaba baribir o'zi uchun bu ma'lumotlarni sun'iy ko'paytirishi mumkin. Shuning uchun dashboardda ular * bilan belgilangan: **baho faqat yozma topshiriqlar natijasiga asoslansin.**

**Hech qanday dastur hal qila olmaydigan narsa:** talaba javobni boshqasiga yozdirishi yoki ChatGPT'dan olishi mumkin. Buni faqat o'xshashlik belgisi va ustozning savollari (talabaning o'z so'zlari bilan tushuntirish talab qiladigan) kamaytiradi; zarur bo'lsa Zoom'da og'zaki so'rang.

- Talaba bir nechta qurilmadan kirsa, natijalar avtomatik birlashadi (eng yaxshisi saqlanadi).
- Bepul Supabase tarifida uzoq vaqt faolsiz qolgan loyiha to'xtatilishi mumkin. Kurs davomida bu muammo bo'lmaydi,
  lekin tanaffusdan keyin dashboarddan tekshirib oling.

## 4h. Telegram orqali kirish (bir bosishda)

Saytdagi «Telegram orqali kirish» tugmasi → Telegram'da bot ochiladi → «Start» → sayt o'zi kiradi.
Birinchi marta kirgan foydalanuvchiga hisob avtomatik ochiladi (telefon raqam so'ralmaydi).
PIN bilan kirgan o'quvchi Telegram orqali kirsa, Telegram uning mavjud hisobiga bog'lanadi.

1. Telegram'da **@BotFather** → `/newbot` → bot nomi (masalan `bilimhub_bot`) → token oling.
   Tokenni chatga, GitHub'ga yoki skrinshotga qo'ymang.
2. Supabase → SQL Editor → `supabase/schema.sql` ni qayta ishga tushiring (v10: `tg_logins`, `students.tg_id`).
3. Vercel → Settings → Environment Variables:
   - `TELEGRAM_BOT_TOKEN` — BotFather bergan token
   - `TELEGRAM_BOT_USERNAME` — bot nomi, @ siz
   - `SITE_URL` — saytning to'liq manzili (masalan `https://bilimhub.uz`)
   - `TELEGRAM_WEBHOOK_SECRET` — ixtiyoriy (bo'sh bo'lsa SESSION_SECRET dan hosil qilinadi)
4. Redeploy → Dashboard → **Sozlamalar** → «✈️ Telegram orqali kirish» → **Webhook'ni shu saytga ulash**.

Lokal kompyuterda (localhost) webhook ishlamaydi: `.env.local` ga yuqoridagi ikki qiymat va
`TELEGRAM_POLLING=1` ni yozing — server bot xabarlarini o'zi so'rab oladi. Lokal sinov uchun
alohida (test) bot oching: webhook ulangan bot bilan polling ishlamaydi.

Xavfsizlik: havola 5 daqiqa amal qiladi, bir marta ishlaydi va faqat tugmani bosgan brauzerda
kirishni ochadi (maxfiy cookie). Webhook faqat to'g'ri maxfiy sarlavha bilan qabul qilinadi.

## 🎤 Speaking imtihoni (Multilevel CEFR; IELTS — zaxira)

Sahifalar: `/speaking` (tanlash), `/speaking/multilevel` (imtihon), `/speaking/r/<id>` (natija), `/speaking/admin` (ustoz: barcha natijalar).

1. **Supabase** → SQL Editor: `supabase/schema.sql` dagi **v12** bo'limini ishga tushiring (`speaking_exams`, `tg_links` jadvallari).
   Audio yozuvlar Storage'dagi yopiq **speaking** bucketiga yoziladi — sayt uni birinchi yozuvda o'zi yaratadi.
2. **AI**: alohida kalit kerak emas — `ANTHROPIC_API_KEY` (AI ustoz bilan umumiy). Bitta to'liq test ≈ 10–15 ming token.
3. **Limitlar**: Ustoz paneli → Sozlamalar → AI ustoz → har rejim uchun «🎤 Speaking imtihoni / kun» (standart: Bepul 1, Obuna 3, Maxsus 8).
4. **Telegram**: mavjud UniBilim boti ishlatiladi. Telegram orqali kirgan o'quvchilar avtomatik ulangan; boshqalar imtihon sahifasidagi «Telegram'ga ulash» tugmasini bosadi.
5. **Brauzer**: nutq matnga brauzerning o'zida o'giriladi (Web Speech API) — **Chrome yoki Edge** tavsiya etiladi. Firefox'da audio yoziladi, lekin AI baholay olmaydi.
6. Lokal sinov: `npm run dev` → `/speaking/r/demo` (namunaviy natija), `/speaking/multilevel?demo=1` (sozlash ekrani). Bu demo sahifalar serverda o'chiq.
7. IELTS: zaxira joy — `lib/speaking/ielts.ts` (reja va mezonlar), `/speaking/ielts` ("tez orada").

## SI kursi: SI ustozning o'zbekcha ovozi

SI ustoz nutqi oldindan Microsoft'ning o'zbekcha neyron ovozi (uz-UZ Madina yoki Sardor) bilan yozib olinadi va
`public/si-audio/` ga saqlanadi. Fayl yo'q gaplar uchun brauzer ovozi ishlatiladi.

**Hisobsiz (standart):**
1. Bir marta: `pip3 install edge-tts`
2. Bir terminalda `npm run dev`, ikkinchisida `npm run si:voice` (≈515 ta gap, bir necha daqiqa).
3. `public/si-audio/` ni commit qiling.

Erkak ovozi uchun `.env.local` ga `SI_VOICE=uz-UZ-SardorNeural`. Matn o'zgarsa — skriptni qayta ishga tushiring (faqat o'zgarganlar yoziladi;
`--force` — hammasi, `--prune` — eskilarni o'chirish). Rasmiy Azure kaliti bo'lsa (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`) — skript avtomatik o'shani ishlatadi.

## Inglizcha ovoz (so'zlar, misollar, Speaking savollari)

Ovoz fayllari `public/en-audio` da tayyor turadi va Telegram Mini App'da ham eshitiladi. Yangi so'z, misol yoki savol qo'shilsa:

1. Bir marta: `pip3 install kokoro-onnx numpy` va `brew install ffmpeg`.
2. `npm run en:voice` — faqat yangi matnlar yoziladi.
3. Admin paneldan o'z savollar bankingizni yuklagan bo'lsangiz: administrator bo'lib kirib `/api/speaking/bank` ni oching, `bank.json` qilib saqlang va `npm run en:voice -- --bank=bank.json`.
4. `public/en-audio` ni commit qiling.
