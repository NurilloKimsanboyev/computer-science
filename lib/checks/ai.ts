// AI va prompt darslari uchun testlar
import { q, type CheckDef } from "./types";

export const AI_CHECKS: Record<string, CheckDef> = {
  "/ai/what": {
    points: [
      "Sun'iy intellekt — inson aqliga xos vazifalarni bajaradigan dasturlar; mashinali o'qitishda dastur qoidalarni misollardan o'rganadi.",
      "LLM (katta til modeli) ko'p matnda o'qitilgan va keyingi so'z (token) ehtimolini bashorat qilib matn yaratadi.",
      "Token — matn bo'lagi; kontekst oynasi — model bir vaqtda «ko'ra» oladigan matn hajmi.",
      "Gallyutsinatsiya — model ishonch bilan noto'g'ri ma'lumot to'qishi; natijani doim tekshirish kerak.",
      "Bir xil savolga javob har safar biroz farq qilishi mumkin; AI — tekshirilishi kerak bo'lgan tez yordamchi.",
    ],
    qs: [
      q("Katta til modeli (LLM) matnni qanday yaratadi?", ["Internetdan tayyor javobni ko'chiradi", "Har qadamda keyingi token (so'z bo'lagi) ehtimolini bashorat qiladi", "Inson operator yozib beradi", "Lug'atdan tasodifiy so'z tanlaydi"], 1, "Model o'rgangan qonuniyatlar asosida eng mos davomni ketma-ket yaratadi."),
      q("«Gallyutsinatsiya» nima?", ["Modelning sekin ishlashi", "Modelning ishonch bilan noto'g'ri yoki to'qilgan ma'lumot berishi", "Rasm yaratish rejimi", "Internet uzilishi"], 1, "Shuning uchun fakt, raqam va manbalar tekshiriladi."),
      q("Token nima?", ["Parol turi", "Matn bo'lagi (so'z yoki so'z qismi)", "Kompyuter qismi", "Rasm formati"], 1, "AI narxi va xotirasi tokenlarda o'lchanadi."),
      q("AI qaysi ishda eng ko'p xato qilishi mumkin?", ["Matnni qayta yozish", "G'oya berish", "Aniq faktlar, yangi voqealar va hisob-kitob", "Uslubni o'zgartirish"], 2, "Model faktni «eslab qolmaydi», balki ehtimoliy matn yaratadi."),
      q("AI dan foydalanishning to'g'ri munosabati qaysi?", ["Hamma narsani biladigan manba deb ishonish", "Tez ishlaydigan, lekin natijasi tekshirilishi kerak bo'lgan yordamchi deb qarash", "Umuman foydalanmaslik", "Faqat rasm uchun ishlatish"], 1, "Mas'uliyat va tekshiruv foydalanuvchida qoladi."),
    ],
  },
  "/ai/tools": {
    points: [
      "Chat yordamchilar (ChatGPT, Claude, Gemini, Copilot) — savol-javob, matn, tahlil, reja.",
      "Boshqa turlar: rasm generatorlari, ovoz/video vositalari, kod yordamchilari, ofis dasturlariga o'rnatilgan AI.",
      "Ko'p vositalar PDF, rasm va jadval yuklab, u bo'yicha savol berishga imkon beradi.",
      "Tanlash mezoni: vazifa + sifat + maxfiylik; turli modellar turli vazifada kuchliroq.",
      "Ishonchsiz «bepul ChatGPT» sayt va botlariga parol yoki shaxsiy ma'lumot kiritilmaydi.",
    ],
    qs: [
      q("Matn tavsifidan rasm yaratadigan vositalar qaysi turga kiradi?", ["Chat yordamchilar", "Rasm generatorlari", "Kod yordamchilari", "Elektron jadvallar"], 1, "Rasm generatorlari prompt asosida tasvir yaratadi."),
      q("AI vositasini tanlashda qaysi mezonlar muhim?", ["Faqat nomi mashhurligi", "Vazifa, natija sifati va maxfiylik", "Faqat logotip rangi", "Faqat bepulligi"], 1, "Har vazifaga mos vosita va ma'lumot xavfsizligi muhim."),
      q("Telegramdagi noma'lum «bepul ChatGPT» botiga nima kiritmaslik kerak?", ["Umumiy savol", "Parol, karta va shaxsiy ma'lumot", "Retsept so'rovi", "Ob-havo savoli"], 1, "Rasmiy bo'lmagan botlar firibgarlik uchun ishlatilishi mumkin."),
      q("Word, Excel yoki Gmail ichidagi AI funksiyalari qanday ataladi?", ["Kod yordamchilari", "O'rnatilgan AI", "Rasm generatorlari", "Deepfake"], 1, "Ular odatiy dasturlar ichida ishlaydi."),
      q("Uzoq PDF hisobot bo'yicha tez savollar berish uchun qaysi imkoniyat qulay?", ["Faylni yuklab, u bo'yicha savol berish", "PDF ni qo'lda qayta yozish", "Rasm generatori", "Faqat qidiruv tizimi"], 0, "Ko'p chat yordamchilar fayl yuklashni qo'llaydi."),
    ],
  },
  "/ai/prompt-basics": {
    points: [
      "Yaxshi prompt 5 qismdan iborat: rol, vazifa, kontekst, format, cheklovlar.",
      "Rol — AI qaysi mutaxassis nuqtai nazaridan javob berishi; kontekst — auditoriya, maqsad, mavjud ma'lumot.",
      "Format — javob ko'rinishi va hajmi; cheklovlar — nima qilinmasin, chegaralar.",
      "«Rezyume yoz» — zaif; aniq va to'liq prompt (uzun bo'lsa ham) yaxshiroq natija beradi.",
      "Iteratsiya: javobni ko'rib, promptni aniqlashtirib qayta so'rash; javob tilini ayting.",
    ],
    qs: [
      q("«Siz tajribali HR mutaxassisisiz» — bu promptning qaysi qismi?", ["Vazifa", "Rol", "Format", "Cheklov"], 1, "Rol AI ning qaysi nuqtai nazardan javob berishini belgilaydi."),
      q("«Javobni 5 bandli ro'yxat qilib, 100 so'zdan oshirmay yoz» — qaysi qismlar?", ["Rol va kontekst", "Format va cheklov", "Faqat vazifa", "Iteratsiya"], 1, "Ko'rinish (ro'yxat) — format, hajm chegarasi — cheklov."),
      q("Qaysi prompt eng yaxshi natija beradi?", ["Rezyume yoz", "Menga yordam ber", "Siz HR mutaxassisisiz. Talaba uchun junior dasturchi lavozimiga 1 sahifalik rezyume tuzing; tajribam: 2 ta loyiha; format: bo'limlar bilan; uydirma ma'lumot qo'shmang.", "Yaxshi rezyume kerak"], 2, "Rol, vazifa, kontekst, format va cheklovlar aniq berilgan."),
      q("AI javobi kutilganidek chiqmadi. Eng to'g'ri birinchi qadam?", ["Darhol boshqa AI ga o'tish", "Promptni aniqlashtirib (kontekst, format qo'shib) qayta so'rash", "Javobni o'zgartirmay ishlatish", "Kompyuterni qayta yoqish"], 1, "Ko'pincha natijani yaxshilash uchun aniqroq prompt kerak."),
      q("«Bu vazifani yaxshi bajarishing uchun mendan qanday ma'lumot kerak?» savolining foydasi?", ["AI ni sekinlashtiradi", "AI ga yetishmayotgan kontekstni o'zi so'rashga imkon beradi", "Promptni o'chiradi", "Hech qanday foydasi yo'q"], 1, "Shu usul bilan kontekst to'liqroq bo'ladi."),
    ],
  },
  "/ai/prompt-examples": {
    points: [
      "Zero-shot — misolsiz; one-shot / few-shot — bir yoki bir necha namuna bilan so'rash.",
      "Namuna kerakli uslub va formatni ko'rsatadi; optimal 1–3 ta, turli, lekin bir xil formatdagi misollar.",
      "Ajratuvchilar (###, \"\"\" yoki <misol>) qismlarni aniq ajratadi.",
      "Shablon — [bo'sh joylar] bilan tayyor prompt.",
      "Xavf: AI misolni deyarli ko'chirib qo'yishi mumkin; sifatli, haqiqiy namunalar tanlang.",
    ],
    qs: [
      q("Promptga 2–3 ta tayyor namuna qo'shib so'rash usuli qanday ataladi?", ["Zero-shot", "Few-shot", "Deepfake", "Refaktoring"], 1, "Few-shot — bir necha misol bilan o'rgatish."),
      q("Few-shot qachon ayniqsa foydali?", ["Uslub va format muhim bo'lganda", "Faqat matematikada", "Hech qachon", "Faqat rasmda"], 0, "Namuna AI ga kerakli ko'rinishni aniq ko'rsatadi."),
      q("Promptdagi ### yoki <misol> belgilarining vazifasi?", ["Bezak", "Ko'rsatma, misol va ma'lumot qismlarini aniq ajratish", "Javobni qisqartirish", "Tilni almashtirish"], 1, "Ajratuvchilar AI chalkashmasligiga yordam beradi."),
      q("Few-shot usulining xavfi nima?", ["AI ishlamay qoladi", "AI namunani deyarli so'zma-so'z ko'chirib qo'yishi mumkin", "Prompt o'chadi", "Natija har doim noto'g'ri"], 1, "Shuning uchun misollar turli bo'lishi kerak."),
      q("[mahsulot], [narx] kabi bo'sh joyli tayyor prompt qanday ataladi?", ["Shablon", "Token", "Gallyutsinatsiya", "Kontekst oynasi"], 0, "Shablon qayta-qayta ishlatiladi, faqat [ ] joylari almashtiriladi."),
    ],
  },
  "/ai/prompt-steps": {
    points: [
      "Dekompozitsiya — katta vazifani kichik qismlarga bo'lish: reja → qismlar → tekshirish.",
      "Fikrlash zanjiri — AI dan yechim qadamlarini ko'rsatishni so'rash.",
      "Prompt zanjiri — bir promptning natijasi keyingisiga kirish bo'ladi.",
      "O'z-o'zini tekshirish — AI dan o'z javobini tanqid qilishni so'rash; iteratsiya bilan sayqallash.",
      "Suhbat uzayib chalkashsa — yangi suhbat ochib, muhim kontekstni qisqa qayta berish.",
    ],
    qs: [
      q("Katta hisobotni AI bilan yozishning to'g'ri usuli?", ["Bitta promptda «hammasini yoz» deyish", "Avval reja, keyin har bo'limni alohida, oxirida tekshirish", "Faqat sarlavha so'rash", "Javobni tekshirmaslik"], 1, "Bosqichlab ishlash chuqurroq va aniqroq natija beradi."),
      q("«Yechimni qadam-baqadam ko'rsat» so'rovi qanday usul?", ["Few-shot", "Fikrlash zanjiri", "Anonimlashtirish", "Deepfake"], 1, "Qadamlar ko'rinsa, xatoni topish oson."),
      q("Bir promptning natijasini keyingi promptga kirish sifatida berish nima deyiladi?", ["Prompt zanjiri", "Token", "Parafraz", "Plagiat"], 0, "Masalan: avval reja, keyin rejaning 1-bandi uchun matn."),
      q("Uzoq suhbatda AI avvalgi ko'rsatmalarni chalkashtira boshladi. Nima qilish kerak?", ["Bir xil xabarni qayta-qayta yuborish", "Yangi suhbat ochib, eng muhim kontekstni qisqa qilib berish", "AI dan voz kechish", "Promptni uzunroq qilish"], 1, "Uzun suhbatda kontekst aralashadi; toza boshlash yordam beradi."),
      q("«Javobingizdagi zaif joylarni toping va tuzating» qanday usul?", ["O'z-o'zini tekshirish", "Zero-shot", "Format", "Rol"], 0, "AI o'z javobini tanqid qilib, sifatini oshiradi."),
    ],
  },
  "/ai/text": {
    points: [
      "AI matn bilan: xulosa (summary), parafraz, tahrir, tarjima, rasmiy xat va arizalar.",
      "Xulosada hajmni aniq ayting (necha band yoki so'z); tahrirda «o'zgarishlarni ko'rsat» deng.",
      "Tarjimada uslubni ayting; lokalizatsiya — mahalliy uslub va madaniyatga moslash.",
      "Ismlar, raqamlar va sanalarni o'zingiz tekshiring; huquqiy/tibbiy tarjimada mutaxassis kerak.",
      "Maxfiy matndan shaxsiy ma'lumotni olib tashlash; AI yozgan umumiy iboralarni aniq tafsilot bilan almashtirish.",
    ],
    qs: [
      q("Ma'noni saqlab, matnni boshqa so'zlar bilan qayta yozish nima deyiladi?", ["Xulosa", "Parafraz", "Tarjima", "Shablon"], 1, "Parafraz — boshqacha ifodalash."),
      q("Uzun maqoladan qisqa xulosa so'rashda nima aniq aytilishi kerak?", ["Faqat «qisqa qil»", "Hajm: masalan, 5 band yoki 80 so'z", "Shrift o'lchami", "Hech narsa"], 1, "Aniq hajm berilsa, natija kutganingizdek chiqadi."),
      q("AI tarjimasi qaysi hujjatlarda albatta mutaxassis tomonidan tekshirilishi kerak?", ["Do'stga xat", "Huquqiy va tibbiy hujjatlar", "Ijtimoiy tarmoq posti", "Qisqa e'lon"], 1, "Kichik xato jiddiy oqibatga olib kelishi mumkin."),
      q("AI matnni tahrirlaganda nima o'zgarganini bilish uchun nima so'rash kerak?", ["«O'zgarishlarni ko'rsat» yoki ro'yxat qilib ber", "«Qayta yoz»", "«Tezroq»", "«Rasm chiz»"], 0, "Shunda tahrirni ko'rib, qabul yoki rad etish mumkin."),
      q("Arizani AI bilan tayyorlashda shaxsiy ma'lumot bo'yicha to'g'ri yo'l?", ["Pasport raqamini to'liq yozish", "Shaxsiy ma'lumotlar o'rniga [ism], [sana] qo'yib so'rash", "Bank karta raqamini qo'shish", "Parolni qo'shish"], 1, "Maxfiy ma'lumotlarni keyin o'zingiz to'ldirasiz."),
    ],
  },
  "/ai/study": {
    points: [
      "AI tushuntirish va test tuzishda juda foydali; Feynman usuli — mavzuni AI ga tushuntirib ko'rish.",
      "Faol takrorlash (o'zini test qilish) qayta o'qishdan samaraliroq — AI savollar tuzib beradi.",
      "AI ko'rsatgan manba, kitob, qonun yoki iqtiboslar albatta tekshiriladi (to'qilgan bo'lishi mumkin).",
      "Ma'lumot kamida 2 ta ishonchli manbadan tasdiqlanadi; yangi voqealar qidiruvsiz eskirgan bo'lishi mumkin.",
      "Akademik halollik — AI yozgan ishni o'zinikidek topshirmaslik.",
    ],
    qs: [
      q("Mavzuni AI ga o'z so'zlaringiz bilan tushuntirib, xatolaringizni topdirish qaysi usul?", ["Feynman usuli", "Plagiat", "Deepfake", "Zero-shot"], 0, "Tushuntira olsangiz — tushungansiz; AI kamchilikni ko'rsatadi."),
      q("Qaysi o'qish usuli samaraliroq ekanini tadqiqotlar ko'rsatadi?", ["Matnni ko'p marta qayta o'qish", "Faol takrorlash — o'zini savollar bilan tekshirish", "Faqat ko'chirib yozish", "Faqat tinglash"], 1, "Esdan chiqarib olishga urinish xotirani mustahkamlaydi."),
      q("AI referat uchun kitob va maqola ro'yxatini berdi. Nima qilish kerak?", ["Darhol ishga qo'shish", "Har bir manba haqiqatan mavjudligini tekshirish", "Ro'yxatni uzaytirish", "Manbalarsiz topshirish"], 1, "AI mavjud bo'lmagan manbalarni to'qib chiqarishi mumkin."),
      q("AI yozgan insho matnini o'zgartirmay o'z ishingiz sifatida topshirish nima?", ["Ruxsat etilgan", "Akademik halollikni buzish (plagiat)", "Iteratsiya", "Few-shot"], 1, "AI yordamchi bo'lishi mumkin, lekin ish sizniki bo'lishi va foydalanilgani aytilishi kerak."),
      q("Imtihonga tayyorlanishda AI dan qanday foydalanish eng foydali?", ["Javoblarni yodlash uchun tayyor matn olish", "Mavzu bo'yicha savollar tuzdirib, javob berib, xatolarni tushuntirtirish", "Faqat xulosani o'qish", "Umuman ishlatmaslik"], 1, "Faol takrorlash va xato ustida ishlash eng samarali."),
    ],
  },
  "/ai/office": {
    points: [
      "Formula so'rashda ustunlar, shart va kutilgan natijani ayting; 2–3 qator namuna ma'lumot bering.",
      "Excel tili (ingliz/rus) va ajratuvchi (; yoki ,) sozlamaga qarab — buni promptda ayting.",
      "AI formulani tushuntirib berishi, tartibsiz matnni jadvalga keltirishi mumkin.",
      "Taqdimot rejasi uchun slaydlar soni, auditoriya va vaqtni ayting; 1 slayd — 1 fikr.",
      "AI bergan formulani albatta faylda sinab ko'ring.",
    ],
    qs: [
      q("AI dan Excel formula so'rashda qaysi ma'lumot eng muhim?", ["Kompyuter rangi", "Ustunlar nima, shart va kutilgan natija (+ 2–3 qator namuna)", "Faqat «formula yoz»", "Fayl nomi"], 1, "Aniq tuzilma berilsa, AI ustunlarni adashtirmaydi."),
      q("AI formulada vergul (,) ishlatdi, sizning Excel esa xato beryapti. Sabab nima bo'lishi mumkin?", ["Excel buzilgan", "Sozlamada argument ajratuvchisi nuqtali vergul (;)", "Kompyuter sekin", "Internet yo'q"], 1, "O'zbek/rus sozlamalarida ko'pincha ; ishlatiladi."),
      q("10 daqiqalik taqdimot rejasini so'rashda nimani aytish kerak?", ["Faqat mavzuni", "Mavzu, auditoriya, slaydlar soni va vaqt", "Faqat shrift", "Hech narsa"], 1, "Kontekst rejaning hajmi va uslubini belgilaydi."),
      q("Tartibsiz yozilgan mijozlar ro'yxatini AI bilan nima qilish mumkin?", ["Jadval ko'rinishiga keltirish", "Faqat o'chirish", "Rasmga aylantirish", "Hech narsa"], 0, "AI matndan ustunlarga ajratilgan jadval tuzib bera oladi."),
      q("AI bergan formulani ishlatishdan oldin nima qilinadi?", ["Darhol hisobotga kiritish", "Faylda namunaviy ma'lumotlar bilan sinab ko'rish", "Formulani o'chirish", "Boshqa AI ga ko'rsatish shart"], 1, "Natija to'g'riligini real ma'lumotda tekshirish kerak."),
    ],
  },
  "/ai/images": {
    points: [
      "Rasm prompti formulasi: obyekt + muhit + uslub + yorug'lik + kompozitsiya (format).",
      "Uslub: fotorealistik, flat, 3D, eskiz; yorug'lik kayfiyatni belgilaydi; kompozitsiya — kamera burchagi.",
      "Salbiy prompt — rasmda bo'lmasligi kerak bo'lgan narsalar (ba'zi vositalarda).",
      "Bir prompt har safar boshqa rasm beradi — 3–4 variant yaratib, eng yaxshisi tanlanadi.",
      "Rasm ichidagi matn ko'pincha xato chiqadi — matnni keyin dizayn dasturida qo'shing; mashhur brend/personaj va real odamlarning soxta rasmlari yaratilmaydi.",
    ],
    qs: [
      q("Qaysi rasm prompti eng aniq natija beradi?", ["Mushuk", "Chiroyli rasm", "Deraza tokchasida o'tirgan oq mushuk, quyosh botishi yorug'ligi, fotorealistik, yaqin plan", "Hayvon chiz"], 2, "Obyekt, muhit, yorug'lik, uslub va kompozitsiya berilgan."),
      q("«Rasmda odamlar va matn bo'lmasin» kabi ko'rsatma nima deyiladi?", ["Salbiy prompt", "Few-shot", "Kontekst oynasi", "Token"], 0, "Salbiy prompt keraksiz elementlarni chiqarib tashlaydi."),
      q("Afishaga yozuv kerak. Eng ishonchli yo'l?", ["Matnni AI rasm ichiga yozdirish", "Rasmni AI da yaratib, matnni keyin Canva yoki PowerPoint'da qo'shish", "Matnsiz qoldirish", "Matnni qo'lda chizish"], 1, "AI rasm ichidagi harflarni ko'pincha buzadi."),
      q("Nega bir prompt bilan bir nechta variant yaratiladi?", ["Pul tejash uchun", "Har safar natija boshqacha — eng yaxshisini tanlash uchun", "AI talab qiladi", "Rasm kattalashadi"], 1, "Generatsiya tasodifiylikka ega."),
      q("Qaysi so'rov axloqiy va qonuniy muammoga olib kelishi mumkin?", ["Tog' manzarasi", "Real tanish odamning soxta, uni sharmanda qiladigan rasmi", "Mevali natyurmort", "Fantastik shahar"], 1, "Real odamlarning soxta tasvirlari (deepfake) zarar yetkazadi."),
    ],
  },
  "/ai/code": {
    points: [
      "AI kodda: tushuntirish, xato topish (debugging), kod yozish, refaktoring va test yozishda yordam beradi.",
      "Promptda: til + vazifa + misol kirish/chiqish; xatoda kod va to'liq xato matnini bering.",
      "Tushunmagan kodni ishlatmang — AI kodini hamkasb kodi kabi ko'rib chiqing (code review).",
      "Refaktoring — ishlashini o'zgartirmay kodni toza qilish; test — to'g'ri ishlashini tekshiruvchi misollar.",
      "API kalit, parol va maxfiy ma'lumotlarni kodga yozmang va AI ga bermang.",
    ],
    qs: [
      q("Dasturingiz xato bermoqda. AI dan yordam so'rashda nima beriladi?", ["Faqat «ishlamayapti»", "Kod va to'liq xato matni, nima kutilgani", "Faqat dastur nomi", "Kompyuter modeli"], 1, "To'liq xato matni sababni topishga yordam beradi."),
      q("Kodni ishlashini o'zgartirmay, tozaroq va o'qiladigan qilish nima deyiladi?", ["Debugging", "Refaktoring", "Deploy", "Kompilyatsiya"], 1, "Refaktoring — ichki tuzilmani yaxshilash."),
      q("AI yozgan kodni ishlatishdan oldin nima qilish kerak?", ["Darhol ishlatish", "Uni tushunib, sinab ko'rish (code review)", "Kodni yashirish", "Hech narsa"], 1, "AI kodi ham xato yoki xavfsizlik muammosi bo'lishi mumkin."),
      q("Kodni AI ga tekshirtirishdan oldin undan nimani olib tashlash kerak?", ["Izohlarni", "API kalitlar va parollarni", "Bo'sh qatorlarni", "Funksiya nomlarini"], 1, "Maxfiy kalitlar begona serverlarga tushmasligi kerak."),
      q("Kod to'g'ri ishlashini avtomatik tekshiruvchi misollar qanday ataladi?", ["Testlar", "Shablonlar", "Tokenlar", "Izohlar"], 0, "Test kod o'zgarganda ham to'g'ri ishlashini tasdiqlaydi."),
    ],
  },
  "/ai/safety": {
    points: [
      "AI ga parol, karta, pasport, SMS-kod va ish sirlari berilmaydi; anonimlashtirish — ism va identifikatorlarni olib tashlash.",
      "Sog'liq, pul va huquq bo'yicha AI javoblari mutaxassis bilan tekshiriladi.",
      "Deepfake — AI yaratgan soxta video, rasm yoki ovoz; shubhali so'rovni boshqa kanal orqali tasdiqlash.",
      "Plagiat — AI ishini o'zinikidek topshirish; halollik: AI dan foydalanganingizni aytish.",
      "Bias — o'qitish ma'lumotidan kelgan noxolislik; sozlamalarda suhbatlarni o'qitishga ishlatishni o'chirish mumkin.",
    ],
    qs: [
      q("AI ga qaysi ma'lumotni kiritish xavfli?", ["Umumiy savol: «fotosintez nima?»", "Bank karta raqami va SMS-kod", "Retsept so'rovi", "Matnni qisqartirish so'rovi"], 1, "Kiritilgan ma'lumot qayerda saqlanishini har doim bilmaysiz."),
      q("«Onangiz» ovozi bilan telefon qilib, zudlik bilan pul so'rashyapti. To'g'ri harakat?", ["Darhol pul o'tkazish", "Boshqa kanal orqali (o'zingiz qo'ng'iroq qilib) yoki oiladagi maxfiy so'z bilan tekshirish", "Qo'ng'iroqni yozib olish", "Hech narsa"], 1, "Ovoz deepfake bo'lishi mumkin — mustaqil tasdiq kerak."),
      q("Mijoz shartnomasini AI ga tahlilga berishdan oldin nima qilinadi?", ["Hech narsa", "Anonimlashtirish: ismlar, raqamlar va maxfiy tafsilotlarni olib tashlash", "Shartnomani ko'paytirish", "PDF ni rangli qilish"], 1, "Maxfiy ma'lumot chiqib ketmasligi kerak."),
      q("AI javoblaridagi «bias» (tarafkashlik) nimadan kelib chiqadi?", ["Internet tezligidan", "O'qitish ma'lumotlaridagi noxolisliklardan", "Ekran o'lchamidan", "Parol uzunligidan"], 1, "Model o'rgangan matnlardagi qarashlarni takrorlashi mumkin."),
      q("AI dan tibbiy maslahat oldingiz. To'g'ri yo'l?", ["Darhol dorini qabul qilish", "Ma'lumot sifatida qabul qilib, shifokor bilan maslahatlashish", "Do'stlarga tarqatish", "Javobni e'tiborsiz qoldirish"], 1, "Sog'liq bo'yicha qarorni mutaxassis bilan qabul qilish kerak."),
    ],
  },
  "/ai/project": {
    points: [
      "Prompt kutubxonasi — mavzular bo'yicha tartiblangan, qayta ishlatiladigan promptlar to'plami.",
      "Har bir shablon 5 qismdan (rol, vazifa, kontekst, format, cheklov) va [o'zgaruvchilar]dan iborat.",
      "Har shablon kamida 2 xil ma'lumot bilan sinaladi; yaxshilangani yangi versiya sifatida saqlanadi.",
      "Eng yaxshi shablonlar eng aniqlari: auditoriya, hajm va format tushirib qoldirilmaydi.",
      "Kompaniyalarda umumiy prompt kutubxonalari yuritiladi — bu yangi ish ko'nikmasi.",
    ],
    qs: [
      q("Prompt kutubxonasidagi shablonning afzalligi nima?", ["Har safar noldan yozish kerak", "Bir marta yaxshi yozilib, [bo'sh joylar]ni almashtirib qayta ishlatiladi", "AI ni o'chiradi", "Faqat bir marta ishlaydi"], 1, "Vaqt tejaladi va sifat barqaror bo'ladi."),
      q("Shablon tayyor deb hisoblanishidan oldin nima qilinadi?", ["Hech narsa", "Kamida 2 xil ma'lumot bilan sinab ko'rish", "Uni o'chirish", "Uni qisqartirish"], 1, "Turli ma'lumotda ham yaxshi ishlashi kerak."),
      q("Shablonni yaxshilaganingizda eski variantni nima qilasiz?", ["Hech qachon saqlamaysiz", "Yangi versiya sifatida saqlaysiz (v1, v2)", "Boshqalarga yuborasiz", "Tarjima qilasiz"], 1, "Versiyalar qaysi o'zgarish yaxshi bo'lganini ko'rsatadi."),
      q("Shablonlarda eng ko'p tushirib qoldiriladigan, lekin muhim qismlar qaysi?", ["Auditoriya, hajm va format", "Emoji", "Shrift", "Sarlavha rangi"], 0, "Ular bo'lmasa natija har safar boshqacha bo'ladi."),
      q("[mavzu], [auditoriya] kabi qismlar shablonda nima vazifani bajaradi?", ["Bezak", "O'zgaruvchilar — har safar mos ma'lumot qo'yiladi", "Xato belgisi", "Izoh"], 1, "Qavsdagi joylar har ishlatishda to'ldiriladi."),
    ],
  },
};
