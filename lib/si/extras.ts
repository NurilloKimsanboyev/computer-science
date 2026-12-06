// SI ustoz (gapiruvchi avatar) darsda matnda YO'Q qo'shimcha ma'lumotlarni ham aytib beradi.
export const SI_EXTRAS: Record<string, string[]> = {
  "m1-l1": [
    "Bilasizmi, birinchi suhbatdosh dasturlardan biri ELIZA 1966-yilda yaratilgan. U psixologga taqlid qilib, oddiy qoidalar bilan gaplashgan, lekin ko'p odamlar uni haqiqatan tushunadi deb o'ylashgan.",
    "Telefoningiz suratni yaxshilashi ham SI ishi: kamera bir zumda bir nechta kadrni birlashtirib, shovqinni kamaytiradi va yorug'likni to'g'rilaydi.",
    "SI tibbiyotda ham ishlaydi: masalan, ko'z tubi rasmlaridan qandli diabet asoratlarini erta aniqlashga yordam beradigan tizimlar bor.",
  ],
  "m1-l2": [
    "Inson miyasi taxminan 20 vatt quvvat sarflaydi — bu kichik lampochkaga teng. Katta SI modellarini o'qitish uchun esa minglab kompyuterlar va juda ko'p elektr energiyasi kerak.",
    "Olimlar buni Moravek paradoksi deb atashadi: kompyuter uchun shaxmat oson, lekin bola kabi yurish yoki stakanni ehtiyotkorlik bilan ushlash juda qiyin.",
    "Yuz ifodasidan kayfiyatni taxmin qiladigan SI'lar bor, lekin ular his qilmaydi — faqat lab va qosh shaklidagi naqshni ko'radi.",
  ],
  "m1-l3": [
    "SI tarixida ikki marta «SI qishi» bo'lgan: 1970 va 1980-yillar oxirida katta umidlar oqlanmay, bu sohaga mablag' keskin kamaygan.",
    "Alan Tyuring Ikkinchi jahon urushi yillarida nemislarning Enigma shifrini ochishda muhim rol o'ynagan. U zamonaviy informatikaning otalaridan biri hisoblanadi.",
    "Bugungi yangi tizimlar matn, rasm va ovozni birga tushunadi — ularni multimodal deyishadi. Bu haqda 5-modulda batafsil gaplashamiz.",
  ],
  "m2-l1": [
    "Har kuni dunyoda ulkan hajmda ma'lumot yaratiladi: xabarlar, videolar, sensor yozuvlari. Shuning uchun «ma'lumot — yangi neft» degan ibora paydo bo'lgan.",
    "Rangli rasmda har bir kanal 0 dan 255 gacha bo'lgani uchun jami 16 milliondan ortiq rang hosil qilish mumkin.",
    "Musiqa yozuvida soniyasiga 44 100 marta o'lchash odatda CD sifati deb ataladi.",
  ],
  "m2-l2": [
    "Ba'zi kompaniyalar belgilashni tezlashtirish uchun avval SI'ning o'ziga taxminiy belgi qo'ydiradi, keyin odamlar faqat tekshirib chiqadi.",
    "Tibbiy rasmlarni belgilash juda qimmat, chunki buni faqat tajribali shifokorlar qila oladi.",
    "Belgisiz ma'lumot ham foydali: zamonaviy modellar avval belgisiz juda ko'p matn va rasmdan o'rganadi, keyin ozgina belgili misollar bilan sozlanadi.",
  ],
  "m2-l3": [
    "Ma'lumot yetishmasa, mavjud rasmlarni aylantirib, kesib yoki yoritib yangi misollar yasashadi. Buni augmentatsiya deyishadi.",
    "Ko'pincha uchinchi to'plam — tekshiruv to'plami ham ajratiladi. U o'qitish davomida eng yaxshi sozlamalarni tanlash uchun ishlatiladi.",
    "SI loyihalarida eng ko'p vaqt ko'pincha model yaratishga emas, balki ma'lumotni yig'ish va tozalashga ketadi.",
  ],
  "m3-l1": [
    "Yarim o'qituvchili o'qitish ham bor: ozgina belgili va ko'p belgisiz ma'lumot birga ishlatiladi.",
    "Mukofotli o'qitish robot qo'llarini boshqarishda va hatto katta ma'lumot markazlarida sovutish uchun energiyani tejashda ham qo'llanilgan.",
    "Chatbotlarni sozlashda odamlar javoblarni baholaydi — bu ham mukofotli o'qitishning bir turi.",
  ],
  "m3-l2": [
    "Har qadamdagi tuzatish kattaligi o'rganish tezligi deyiladi. U juda katta bo'lsa, model to'g'ri javobdan «sakrab» o'tib ketadi, juda kichik bo'lsa — juda sekin o'rganadi.",
    "Overfittingga qarshi oddiy usul — o'qitishni vaqtida to'xtatish: sinov natijasi yomonlasha boshlagan zahoti o'qitish to'xtatiladi.",
    "Odatda model har bir misoldan keyin emas, kichik guruh misollar bo'yicha o'rtacha xatoga qarab tuzatiladi. Bu tezroq va barqarorroq.",
  ],
  "m3-l3": [
    "Ko'plab qaror daraxtlarini birlashtirsak, «tasodifiy o'rmon» hosil bo'ladi. U odatda bitta daraxtdan aniqroq ishlaydi.",
    "k-eng yaqin qo'shni usulida k ko'pincha toq son tanlanadi — shunda ikki guruh o'rtasida ovozlar teng bo'lib qolmaydi.",
    "Ba'zi banklar kredit qarorlarida tushuntirish oson bo'lgan modellarni afzal ko'radi, chunki rad etilgan mijozga sababini aytish kerak.",
  ],
  "m4-l1": [
    "Bitta perseptron ba'zi juda oddiy masalalarni, masalan «yoki u, yoki bu, lekin ikkalasi emas» qoidasini yecha olmaydi. Buning uchun bir nechta qatlam kerak.",
    "Zamonaviy tarmoqlarda «ha yoki yo'q» chegarasi o'rniga silliqroq faollashtirish funksiyalari ishlatiladi. Masalan ReLU: son manfiy bo'lsa nol, musbat bo'lsa o'zi.",
    "Biologik neyron kimyoviy va elektr signallar bilan ishlaydi, sun'iy neyron esa shunchaki formula — u raqamlarni ko'paytirib qo'shadi.",
  ],
  "m4-l2": [
    "Rasm tanish uchun maxsus konvolyutsion neyron tarmoqlar ishlatiladi: ular rasmni kichik «oyna» bilan bo'lak-bo'lak qarab chiqadi.",
    "2012-yilda AlexNet nomli tarmoq rasm tanish tanlovida xatolarni keskin kamaytirgan va chuqur o'qitish davrini boshlab bergan.",
    "Neyron tarmoqlarni o'qitishda videokartalar ishlatiladi, chunki ular minglab hisob-kitobni bir vaqtning o'zida bajaradi.",
  ],
  "m5-l1": [
    "Zamonaviy til modellari «transformer» deb ataluvchi tuzilishga asoslangan. U 2017-yilda chop etilgan ilmiy maqolada taqdim qilingan.",
    "Transformer ichidagi «diqqat» mexanizmi gapdagi qaysi so'zlar bir-biriga bog'liqligini aniqlaydi. Masalan, «u» olmoshi kimni anglatishini topadi.",
    "Model bir vaqtda hisobga ola oladigan matn hajmi kontekst oynasi deyiladi. Suhbat juda uzun bo'lsa, boshidagi gaplar unutilishi mumkin.",
  ],
  "m5-l2": [
    "Tadqiqotlarda «qadam-baqadam o'yla» degan ko'rsatma mantiqiy masalalarda javob sifatini sezilarli oshirgan.",
    "Uzun hujjat bilan ishlaganda avval hujjatni, oxirida esa savolni yozish odatda yaxshiroq natija beradi.",
    "SI'ga «agar bilmasang, bilmayman de» deb aytish to'qilgan javoblarni kamaytirishga yordam beradi.",
  ],
  "m5-l3": [
    "Rasm yaratuvchi modellar bitta rasm uchun odatda o'nlab «tozalash» qadamlarini bajaradi.",
    "Bir necha soniyalik yozuvdan odam ovoziga juda o'xshash nutq yasash mumkin. Shuning uchun pul so'ralgan ovozli xabarlarni doim boshqa yo'l bilan tekshiring.",
    "Video yaratuvchi modellar faqat alohida kadrlarni emas, ular orasidagi harakatni ham hisobga oladi — shuning uchun video silliq chiqadi.",
  ],
  "m6-l1": [
    "Ensiklopediya maqolalarining oxiridagi manbalar ro'yxatiga qarash foydali — u yerda ma'lumotning asl manbasi ko'rsatiladi.",
    "Rasm qayerdan olinganini bilish uchun teskari rasm qidiruvidan foydalanish mumkin: rasmni yuklaysiz, u internetda qayerda borligini ko'rsatadi.",
    "Jurnalistlar «ikki mustaqil manba» qoidasidan foydalanadi: muhim fakt kamida ikki mustaqil manbada tasdiqlanishi kerak.",
  ],
  "m6-l2": [
    "Yevropa Ittifoqida sun'iy intellekt to'g'risidagi qonun qabul qilingan. U xavfli deb topilgan SI tizimlariga qat'iy talablar qo'yadi.",
    "O'zbekistonda shaxsga doir ma'lumotlar to'g'risidagi qonun bor: odamlarning shaxsiy ma'lumotlarini ruxsatsiz yig'ish va tarqatish taqiqlanadi.",
    "Ko'plab universitetlar SI'dan foydalanish qoidalarini e'lon qilgan. Odatda SI ishlatilgan bo'lsa, buni ochiq ko'rsatish talab qilinadi.",
  ],
  "m7-l1": [
    "Yangi kasblardan biri — SI tizimlarini xavfsizlikka sinaydigan mutaxassislar. Ular SI'ni ataylab chalg'itib, zaif joylarini topadi.",
    "Dasturchilar orasida SI yordamchilaridan foydalanish keng tarqalmoqda, lekin kodni tekshirish va mas'uliyat baribir dasturchida qoladi.",
    "Matematika olimpiadalari va dasturlash tanlovlari SI sohasiga kirish uchun ajoyib tayyorgarlik bo'ladi.",
  ],
  "m7-l2": [
    "Teachable Machine'da o'qitilgan modelni yuklab olib, o'z veb-sahifangiz yoki o'yiningizga qo'shish mumkin.",
    "Professional jamoalar loyihani kichik prototipdan boshlaydi: avval eng oddiy model, keyin asta-sekin yaxshilash.",
    "Loyihani taqdim qilayotganda faqat aniqlikni emas, model qayerda xato qilishini ham ko'rsating — bu halollik va professionallik belgisi.",
  ],
};
