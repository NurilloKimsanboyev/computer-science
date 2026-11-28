/**
 * AKT atamalari — "Axborot-kommunikatsiya texnologiyalari izohli lug'ati" (BMTTD, Toshkent, 2004)
 * asosida. Kontent yozishda, AI ustoz javoblarida va dars muharriridagi tekshiruvda shu atamalar ishlatiladi.
 *
 * uz   — lug'atdagi o'zbekcha atama (bir nechta bo'lsa — vergul bilan, birinchisi asosiy)
 * en   — inglizcha, ru — ruscha muqobil
 * avoid — matnda uchrasa, muallifga "lug'atdagi atamani ishlating" deb ko'rsatiladigan variantlar
 * note — izoh (lug'atdan tashqari amaliyot yoki imlo haqida)
 */
export type Term = { uz: string; en: string; ru: string; group: string; avoid?: string[]; note?: string };

export const GLOSSARY_SOURCE = {
  title: "Axborot-kommunikatsiya texnologiyalari izohli lug'ati",
  publisher: "BMTTD (UNDP) va O'zbekiston aloqa va axborotlashtirish agentligi",
  year: 2004,
  url: "https://www.undp.org/sites/g/files/zskgke326/files/migration/uz/un_uzb_Glossary_of_ICT_terms_in_Uzbek.pdf",
};

export const GLOSSARY: Term[] = [
  // Kompyuter qurilmalari
  { group: "Qurilmalar", uz: "apparat ta'minoti", en: "hardware", ru: "аппаратное обеспечение" },
  { group: "Qurilmalar", uz: "protsessor", en: "processor", ru: "процессор" },
  { group: "Qurilmalar", uz: "ona platasi", en: "motherboard", ru: "материнская плата", avoid: ["anakart", "ona plata"] },
  { group: "Qurilmalar", uz: "tezkor xotira", en: "RAM, random access memory", ru: "оперативная память", avoid: ["operativ xotira"] },
  { group: "Qurilmalar", uz: "qattiq disk", en: "hard disk", ru: "жесткий диск" },
  { group: "Qurilmalar", uz: "flesh-xotira", en: "flash memory", ru: "флэш-память", avoid: ["flesh xotira"] },
  { group: "Qurilmalar", uz: "tovush kartasi", en: "sound card", ru: "звуковая карта", avoid: ["ovoz kartasi"] },
  { group: "Qurilmalar", uz: "kesh-xotira", en: "cache memory", ru: "кэш-память" },
  { group: "Qurilmalar", uz: "uya", en: "cell", ru: "ячейка", avoid: ["yacheyka"], note: "Excel jadvalidagi katak uchun amaliyotda \"katak\" so'zi ham keng qo'llanadi." },
  { group: "Qurilmalar", uz: "klaviatura", en: "keyboard", ru: "клавиатура" },
  { group: "Qurilmalar", uz: "sichqoncha", en: "mouse", ru: "мышь" },
  { group: "Qurilmalar", uz: "kursor, nishon", en: "cursor", ru: "курсор" },
  { group: "Qurilmalar", uz: "monitor", en: "monitor", ru: "монитор" },
  { group: "Qurilmalar", uz: "printer, chop etuvchi", en: "printer", ru: "принтер" },
  { group: "Qurilmalar", uz: "skaner", en: "scanner", ru: "сканер" },
  { group: "Qurilmalar", uz: "leptop", en: "laptop", ru: "ноутбук", note: "Amaliyotda \"noutbuk\" so'zi ko'proq ishlatiladi; platformada ikkalasi ham to'g'ri hisoblanadi." },
  { group: "Qurilmalar", uz: "drayver", en: "driver", ru: "драйвер" },

  // Fayl va dasturlar
  { group: "Fayllar va dasturlar", uz: "fayl", en: "file", ru: "файл" },
  { group: "Fayllar va dasturlar", uz: "jild", en: "folder", ru: "папка", avoid: ["papka"] },
  { group: "Fayllar va dasturlar", uz: "direktoriya", en: "directory", ru: "директория, каталог" },
  { group: "Fayllar va dasturlar", uz: "dasturiy ta'minot, dastur", en: "software", ru: "программное обеспечение" },
  { group: "Fayllar va dasturlar", uz: "operatsion tizim", en: "operating system", ru: "операционная система" },
  { group: "Fayllar va dasturlar", uz: "interfeys", en: "interface", ru: "интерфейс" },
  { group: "Fayllar va dasturlar", uz: "grafik interfeys", en: "graphical user interface", ru: "графический интерфейс" },
  { group: "Fayllar va dasturlar", uz: "oyna", en: "window", ru: "окно" },
  { group: "Fayllar va dasturlar", uz: "menyu", en: "menu", ru: "меню" },
  { group: "Fayllar va dasturlar", uz: "ikonacha, piktogramma", en: "icon", ru: "иконка, пиктограмма", avoid: ["ikonka"] },
  { group: "Fayllar va dasturlar", uz: "yorliq", en: "shortcut", ru: "ярлык" },
  { group: "Fayllar va dasturlar", uz: "chertish", en: "click", ru: "щелчок", note: "Darslarda \"bosish\" ham ishlatiladi (masalan, \"tugmani bosing\")." },
  { group: "Fayllar va dasturlar", uz: "shrift", en: "font", ru: "шрифт" },
  { group: "Fayllar va dasturlar", uz: "format", en: "format", ru: "формат" },
  { group: "Fayllar va dasturlar", uz: "yuklash", en: "loading", ru: "загрузка" },
  { group: "Fayllar va dasturlar", uz: "zaxira nusxa", en: "backup copy", ru: "резервная копия", note: "Lug'atda \"zahira\" deb yozilgan; amaldagi imlo lug'atiga ko'ra \"zaxira\"." },
  { group: "Fayllar va dasturlar", uz: "elektron jadval", en: "spreadsheet", ru: "электронная таблица" },
  { group: "Fayllar va dasturlar", uz: "qo'llanma", en: "application", ru: "приложение", note: "Bugungi amaliyotda (telefon/kompyuter dasturi ma'nosida) \"ilova\" so'zi qo'llanadi." },

  // Internet
  { group: "Internet", uz: "Internet", en: "Internet", ru: "Интернет" },
  { group: "Internet", uz: "brauzer, veb-brauzer", en: "browser", ru: "браузер" },
  { group: "Internet", uz: "veb-sayt, sayt", en: "website", ru: "сайт" },
  { group: "Internet", uz: "veb-sahifa", en: "web page", ru: "веб-страница" },
  { group: "Internet", uz: "bosh sahifa, uy sahifasi", en: "home page", ru: "домашняя страница" },
  { group: "Internet", uz: "giperhavola, gipermurojaat", en: "hyperlink", ru: "гиперссылка" },
  { group: "Internet", uz: "izlash tizimi", en: "search engine", ru: "поисковая система", avoid: ["qidiruv tizimi"] },
  { group: "Internet", uz: "elektron pochta", en: "e-mail", ru: "электронная почта" },
  { group: "Internet", uz: "domen", en: "domain", ru: "домен" },
  { group: "Internet", uz: "xosting", en: "hosting", ru: "хостинг", avoid: ["hosting"] },
  { group: "Internet", uz: "login", en: "login", ru: "логин" },
  { group: "Internet", uz: "parol, mahfiy so'z", en: "password", ru: "пароль" },
  { group: "Internet", uz: "foydalanuvchi", en: "user", ru: "пользователь" },
  { group: "Internet", uz: "akkaunt, qayd yozuvi", en: "account", ru: "учетная запись" },
  { group: "Internet", uz: "forum", en: "forum", ru: "форум" },
  { group: "Internet", uz: "chat", en: "chat", ru: "чат" },
  { group: "Internet", uz: "spam", en: "spam", ru: "спам" },

  // Tarmoqlar
  { group: "Tarmoqlar", uz: "tarmoq", en: "network", ru: "сеть" },
  { group: "Tarmoqlar", uz: "mahalliy tarmoq", en: "local area network (LAN)", ru: "локальная сеть", avoid: ["lokal tarmoq"] },
  { group: "Tarmoqlar", uz: "yo'naltirgich, router", en: "router", ru: "маршрутизатор" },
  { group: "Tarmoqlar", uz: "svitch, uzib-ulagich", en: "switch", ru: "коммутатор" },
  { group: "Tarmoqlar", uz: "to'plagich, xab", en: "hub", ru: "концентратор" },
  { group: "Tarmoqlar", uz: "geytvey, darvoza", en: "gateway", ru: "шлюз", note: "Darslarda \"shlyuz\" ham uchraydi." },
  { group: "Tarmoqlar", uz: "tarmoq moslashtirgichi", en: "network adapter", ru: "сетевой адаптер", note: "Amaliyotda \"tarmoq kartasi\" ham deyiladi." },
  { group: "Tarmoqlar", uz: "IP manzili", en: "IP address", ru: "IP-адрес", avoid: ["IP-manzil"] },
  { group: "Tarmoqlar", uz: "bayonnoma", en: "protocol", ru: "протокол", note: "Texnik adabiyotda \"protokol\" ham keng qo'llanadi (HTTP protokoli)." },
  { group: "Tarmoqlar", uz: "port", en: "port", ru: "порт" },
  { group: "Tarmoqlar", uz: "modem", en: "modem", ru: "модем" },
  { group: "Tarmoqlar", uz: "kabel", en: "cable", ru: "кабель" },
  { group: "Tarmoqlar", uz: "server", en: "server", ru: "сервер" },
  { group: "Tarmoqlar", uz: "intranet", en: "intranet", ru: "интранет" },

  // Xavfsizlik
  { group: "Axborot xavfsizligi", uz: "brandmauer", en: "firewall", ru: "межсетевой экран, брандмауэр", avoid: ["firewall"] },
  { group: "Axborot xavfsizligi", uz: "shifrlash", en: "encryption", ru: "шифрование" },
  { group: "Axborot xavfsizligi", uz: "kalit", en: "key", ru: "ключ" },
  { group: "Axborot xavfsizligi", uz: "ochiq kalit", en: "public key", ru: "открытый ключ" },
  { group: "Axborot xavfsizligi", uz: "elektron raqamli imzo (ERI)", en: "digital signature", ru: "электронная цифровая подпись (ЭЦП)" },
  { group: "Axborot xavfsizligi", uz: "raqamli sertifikat", en: "digital certificate", ru: "цифровой сертификат" },
  { group: "Axborot xavfsizligi", uz: "virus", en: "virus", ru: "вирус" },
  { group: "Axborot xavfsizligi", uz: "virusga qarshi dastur", en: "antivirus software", ru: "антивирусная программа", note: "Qisqacha \"antivirus\" ham deyiladi." },
  { group: "Axborot xavfsizligi", uz: "zararli dastur", en: "malware", ru: "вредоносная программа" },
  { group: "Axborot xavfsizligi", uz: "xaker", en: "hacker", ru: "хакер" },

  // Dasturlash va ma'lumotlar
  { group: "Dasturlash va ma'lumotlar", uz: "axborot", en: "information", ru: "информация" },
  { group: "Dasturlash va ma'lumotlar", uz: "ma'lumotlar", en: "data", ru: "данные" },
  { group: "Dasturlash va ma'lumotlar", uz: "ma'lumotlar bazasi (MB)", en: "database", ru: "база данных" },
  { group: "Dasturlash va ma'lumotlar", uz: "bit", en: "bit", ru: "бит" },
  { group: "Dasturlash va ma'lumotlar", uz: "bayt", en: "byte", ru: "байт" },
  { group: "Dasturlash va ma'lumotlar", uz: "dasturlash tili", en: "programming language", ru: "язык программирования" },
  { group: "Dasturlash va ma'lumotlar", uz: "kod", en: "code", ru: "код" },
  { group: "Dasturlash va ma'lumotlar", uz: "ochiq kod", en: "open source", ru: "открытый код" },
  { group: "Dasturlash va ma'lumotlar", uz: "algoritm", en: "algorithm", ru: "алгоритм" },
  { group: "Dasturlash va ma'lumotlar", uz: "massiv", en: "array", ru: "массив" },
  { group: "Dasturlash va ma'lumotlar", uz: "kompilyator", en: "compiler", ru: "компилятор" },
  { group: "Dasturlash va ma'lumotlar", uz: "dasturni sozlash", en: "debugging", ru: "отладка" },
  { group: "Dasturlash va ma'lumotlar", uz: "sun'iy tafakkur", en: "artificial intelligence", ru: "искусственный интеллект", note: "Bugungi rasmiy hujjatlarda \"sun'iy intellekt\" atamasi qo'llanadi; platformada shu ishlatiladi." },
];

export const GLOSSARY_GROUPS = [...new Set(GLOSSARY.map((t) => t.group))];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const AVOID = GLOSSARY.flatMap((t) =>
  (t.avoid ?? []).map((a) => ({
    a,
    uz: t.uz.split(",")[0].trim(),
    // ingliz so'zlari (firewall, hosting) faqat alohida so'z sifatida; o'zbekcha o'zaklar qo'shimchalari bilan
    rx: /^[a-z]+$/i.test(a) && t.en.toLowerCase().includes(a.toLowerCase())
      ? new RegExp(`(^|[^\\p{L}])${esc(a)}(?![\\p{L}])`, "iu")
      : a === "ona plata"
        ? /(^|[^\p{L}])ona plata(?!si)/iu
        : new RegExp(`(^|[^\\p{L}])${esc(a)}`, "iu"),
  })),
);

/** Matnda lug'atga mos kelmaydigan atamalarni topadi: [{ found, use }] */
export function termIssues(text: string): { found: string; use: string }[] {
  const out: { found: string; use: string }[] = [];
  // kod bloklari, `inline kod` va qavs ichidagi izohlar — "Jild (papka)" — tekshirilmaydi
  const plain = text.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ").replace(/\([^()]*\)/g, " ");
  for (const x of AVOID) if (x.rx.test(plain) && !out.some((o) => o.found === x.a)) out.push({ found: x.a, use: x.uz });
  return out;
}
