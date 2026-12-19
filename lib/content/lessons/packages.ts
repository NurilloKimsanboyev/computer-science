/**
 * O'quv paketlari: har biri 24 soatlik (16 × 90 daq.) va 36 soatlik (24 × 90 daq.) variantda.
 * Har bir dars (mashg'ulot) saytdagi bir yoki bir nechta mavzuga bog'langan: ustoz darsni o'tgach,
 * dashboardda shu mashg'ulotni "ochadi" va unga bog'langan barcha mavzular guruhga ochiladi.
 */
export type Hours = 24 | 36;
export type Session = { title: string; lessons: string[]; note?: string };
export type Package = {
  id: string;
  title: string;
  emoji: string;
  short: string;
  audience: string;
  outcomes: string[];
  plans: Record<Hours, Session[]>;
};

const S = (title: string, lessons: string[], note?: string): Session => ({ title, lessons, note });
const hw = (...x: string[]) => x.map((s) => `/hardware/${s}`);
const fl = (...x: string[]) => x.map((s) => `/files/${s}`);
const it = (...x: string[]) => x.map((s) => `/internet/${s}`);
const sc = (...x: string[]) => x.map((s) => `/security/${s}`);
const nw = (...x: string[]) => x.map((s) => `/networks/${s}`);
const pr = (...x: string[]) => x.map((s) => `/programming/${s}`);
const ai = (...x: string[]) => x.map((s) => `/ai/${s}`);
const ty = (...x: string[]) => x.map((s) => `/typing/learn/${s}`);
const qz = (...x: string[]) => x.map((s) => `/quiz/${s}`);
const wn = (...x: string[]) => x.map((s) => `/windows/${s}`);

export const packages: Package[] = [
  {
    id: "literacy",
    title: "Kompyuter savodxonligi",
    emoji: "💻",
    short: "Kompyuter qurilmasi, Windows, fayllar, Word, Excel, PowerPoint, internet va xavfsizlik",
    audience: "Kompyuterni endi o'rganayotganlar, talabalar, ofis xodimlari",
    outcomes: [
      "Kompyuter qismlari va ularning vazifasini tushunadi",
      "Windows, fayl va jildlar bilan erkin ishlaydi, shortkeylardan foydalanadi",
      "Word'da hujjat, Excel'da formulali jadval, PowerPoint'da taqdimot tayyorlaydi",
      "Internet, elektron pochta va bulutdan xavfsiz foydalanadi",
      "Klaviaturaga qaramasdan va tezroq yozishni o'rganadi",
    ],
    plans: {
      24: [
        S("Kompyuter qanday ishlaydi: protsessor, xotira, asosiy plata", [...hw("cpu", "ram", "motherboard"), "/typing", "/typing/learn"], "Typing: to'g'ri o'tirish va barmoqlar joyi"),
        S("Videokarta, disk, quvvat bloki, sovutish", [...hw("gpu", "storage", "psu", "cooling"), ...ty("home1")]),
        S("Monitor, periferiya, portlar + 3D yig'ish", [...hw("monitor", "peripherals", "ports"), "/builder", ...qz("hardware")]),
        S("Windows bilan ishlash va shortkeylar", [...wn("start", "desktop", "window", "programs", "settings", "task-manager"), "/shortcuts", "/quiz/drill", ...ty("home2")]),
        S("Fayl va jildlar, Explorer, yo'llar", [...fl("basics", "file-system", "paths", "explorer")]),
        S("Fayl formatlari, arxivlash, tartibli saqlash", [...fl("formats", "archive", "organize"), ...qz("files")]),
        S("Word (1): matn terish va formatlash", ["/office/word", ...ty("top1")]),
        S("Word (2): rasmiy hujjat (ariza, rezyume) tayyorlash", ["/office/word", ...qz("word")], "Amaliyot: ariza va rezyume"),
        S("Excel (1): jadval, kataklar, formatlash", ["/office/excel", ...ty("top2")]),
        S("Excel (2): formulalar va diagrammalar", ["/office/excel", ...qz("excel")], "Amaliyot: baholar jadvali"),
        S("PowerPoint: taqdimot tayyorlash", ["/office/powerpoint", ...qz("powerpoint")], "Amaliyot: 5 slaydli taqdimot"),
        S("Internet qanday ishlaydi, brauzer va qidiruv", [...it("how", "browser")]),
        S("Elektron pochta, Wi-Fi va bulutli xizmatlar", [...it("email", "wifi", "cloud"), ...qz("internet")]),
        S("Xavfsizlik: parollar, fishing, viruslar", [...sc("passwords", "phishing", "malware")]),
        S("Xavfsiz internet, zaxira nusxa; Windows yangilanishi va o'rnatish bilan tanishuv", [...sc("network-safety", "backup"), ...wn("update", "slow"), "/install/windows", ...qz("security")]),
        S("Yakuniy takrorlash va nazorat", ["/typing/test", ...qz("desktop")], "Yakuniy amaliy topshiriq: hujjat + jadval + taqdimot"),
      ],
      36: [
        S("Kompyuter qanday ishlaydi: protsessor, xotira, asosiy plata", [...hw("cpu", "ram", "motherboard"), "/typing", "/typing/learn"]),
        S("Videokarta, disk, quvvat bloki, sovutish", [...hw("gpu", "storage", "psu", "cooling"), ...ty("home1")]),
        S("Monitor, periferiya, portlar + 3D yig'ish amaliyoti", [...hw("monitor", "peripherals", "ports"), "/builder", ...ty("home2"), ...qz("hardware")]),
        S("Windows bilan ishlash va shortkeylar", [...wn("start", "desktop", "window", "programs", "settings"), "/shortcuts", "/quiz/drill", ...ty("top1")]),
        S("Fayl va jildlar, Explorer, yo'llar", [...fl("basics", "file-system", "paths", "explorer")]),
        S("Fayl formatlari, arxivlash, tartib", [...fl("formats", "archive", "organize"), ...ty("top2")]),
        S("O'chirilgan fayllar va ularni tiklash", [...fl("deletion", "recovery"), ...qz("files")]),
        S("Word (1): matn terish va formatlash", ["/office/word", ...ty("bottom")]),
        S("Word (2): jadval, rasm, sahifa sozlamalari", ["/office/word"]),
        S("Word (3): rasmiy hujjatlar amaliyoti", ["/office/word", ...qz("word")], "Ariza, rezyume, ma'lumotnoma"),
        S("Excel (1): jadval, kataklar, formatlash", ["/office/excel", ...ty("words1")]),
        S("Excel (2): formulalar va funksiyalar", ["/office/excel"]),
        S("Excel (3): saralash, filtr, diagramma", ["/office/excel", ...qz("excel")], "Amaliyot: oylik byudjet"),
        S("PowerPoint (1): taqdimot tuzilmasi va dizayn", ["/office/powerpoint", ...ty("caps")]),
        S("PowerPoint (2): animatsiya va taqdimot qilish", ["/office/powerpoint", ...qz("powerpoint")]),
        S("Internet qanday ishlaydi, brauzer va qidiruv", [...it("how", "browser"), ...ty("punct")]),
        S("Elektron pochta, Wi-Fi va bulutli xizmatlar", [...it("email", "wifi", "cloud"), ...qz("internet")]),
        S("Xavfsizlik (1): parollar va fishing", [...sc("passwords", "phishing")]),
        S("Xavfsizlik (2): viruslar, HTTPS, zaxira", [...sc("malware", "network-safety", "backup"), ...qz("security")]),
        S("Windows: hisoblar, yangilanish, dispetcher, printer va tezlik", [...wn("accounts", "update", "task-manager", "printer", "slow"), ...qz("desktop")]),
        S("Windows va Ubuntu o'rnatish", ["/install/windows", "/install/ubuntu", ...qz("windows", "ubuntu")]),
        S("Tarmoq asoslari: LAN, Wi-Fi, IP", [...nw("types", "ip")]),
        S("AI yordamchilardan foydalanish (kirish)", [...ai("what", "prompt-basics", "safety")]),
        S("Yakuniy takrorlash va nazorat", ["/typing/test", "/typing/games"], "Yakuniy amaliy topshiriq: hujjat + jadval + taqdimot"),
      ],
    },
  },
  {
    id: "web",
    title: "Web dasturlash asoslari",
    emoji: "👨‍💻",
    short: "Algoritm, JavaScript, HTML, CSS va o'z saytingizni internetga joylash",
    audience: "Dasturlashni 0 dan boshlovchilar",
    outcomes: [
      "Algoritmik fikrlash: shart, takrorlash, funksiya, massiv",
      "HTML va CSS bilan telefonga moslashgan sahifa yasaydi",
      "JavaScript bilan interaktiv sahifa (To-Do, kalkulyator) yozadi",
      "Shaxsiy portfolio saytini GitHub Pages'ga joylaydi",
    ],
    plans: {
      24: [
        S("Algoritm va dasturlashga kirish", pr("algorithm", "playground")),
        S("O'zgaruvchilar va ma'lumot turlari", pr("variables")),
        S("Shartlar: if / else", pr("conditions")),
        S("Takrorlash: for va while", pr("loops")),
        S("Funksiyalar", pr("functions")),
        S("Massivlar", pr("arrays")),
        S("HTML: veb-sahifa skeleti", pr("html")),
        S("HTML: jadval va formalar", pr("html-forms")),
        S("CSS: sahifani bezash", pr("css")),
        S("CSS: Flexbox", pr("css-layout")),
        S("Moslashuvchan dizayn", pr("responsive")),
        S("JavaScript sahifada: hodisalar", pr("js-web")),
        S("To-Do ilova", pr("dom-lists")),
        S("Loyiha: portfolio (1)", pr("project")),
        S("Loyiha: portfolio (2) va GitHub Pages", pr("project", "publish")),
        S("Loyiha himoyasi va yakuniy test", qz("programming"), "Har bir talaba o'z saytini taqdim etadi"),
      ],
      36: [
        S("Algoritm va dasturlashga kirish", pr("algorithm", "playground")),
        S("O'zgaruvchilar va ma'lumot turlari", pr("variables")),
        S("Shartlar: if / else", pr("conditions")),
        S("Takrorlash: for va while", pr("loops")),
        S("Funksiyalar", pr("functions")),
        S("Massivlar", pr("arrays")),
        S("Obyektlar va massiv metodlari", pr("objects")),
        S("Amaliyot: masalalar yechish", pr("playground"), "Shart, sikl, funksiya, massiv bo'yicha 8–10 ta masala"),
        S("HTML: veb-sahifa skeleti", pr("html")),
        S("HTML: jadval va formalar", pr("html-forms")),
        S("CSS: sahifani bezash", pr("css")),
        S("CSS: Flexbox", pr("css-layout")),
        S("Moslashuvchan dizayn", pr("responsive")),
        S("Amaliyot: landing sahifa", pr("css-layout", "responsive"), "Kurs uchun reklama sahifasini yasash"),
        S("JavaScript sahifada: hodisalar", pr("js-web")),
        S("To-Do ilova", pr("dom-lists")),
        S("Amaliyot: kalkulyator va mini-o'yin", pr("js-web", "dom-lists")),
        S("AI bilan kod yozish", [...ai("code"), ...pr("playground")]),
        S("Dasturchi uchun tez yozish va kod uslubi", [...ty("code"), "/typing/test"]),
        S("Loyiha: portfolio (1) — reja va HTML", pr("project")),
        S("Loyiha: portfolio (2) — CSS va telefon", pr("project")),
        S("Loyiha: portfolio (3) — JavaScript va GitHub Pages", pr("project", "publish")),
        S("Takrorlash va yakuniy test", qz("programming")),
        S("Loyiha himoyasi", [], "Har bir talaba o'z saytini taqdim etadi"),
      ],
    },
  },
  {
    id: "networks",
    title: "Kompyuter tarmoqlari",
    emoji: "🕸️",
    short: "LAN/WAN, qurilmalar, OSI, IP va maska, router sozlash, muammolarni aniqlash",
    audience: "Tizim administratori bo'lishni xohlovchilar, IT talabalari, ofis texniklari",
    outcomes: [
      "Tarmoq turlari, qurilmalari va OSI/TCP-IP modelini tushuntiradi",
      "IP manzili, maska va DHCP bilan ishlaydi, kichik ofis tarmog'ini rejalashtiradi",
      "Router va Wi-Fi ni xavfsiz sozlaydi, fayl/printer ulashadi",
      "ping, ipconfig, tracert, nslookup bilan muammolarni topadi",
    ],
    plans: {
      24: [
        S("Tarmoq nima: LAN, MAN, WAN", nw("types")),
        S("Internet qanday ishlaydi", it("how")),
        S("Tarmoq qurilmalari", nw("devices")),
        S("Kabellar, ulagichlar va kabel qisish", nw("cables")),
        S("OSI va TCP/IP modeli", nw("osi")),
        S("Portlar va protokollar", nw("ports")),
        S("IP manzili, MAC va DHCP", nw("ip")),
        S("Tarmoq maskasi va IP rejalashtirish", nw("subnet")),
        S("Amaliyot: subnet masalalari", nw("subnet"), "10 ta masala: maska, qurilmalar soni, diapazon"),
        S("Wi-Fi va router sozlash", [...it("wifi"), ...nw("router-setup")]),
        S("Tarmoqni tekshirish vositalari", nw("tools")),
        S("Tarmoq muammolarini aniqlash", nw("troubleshoot")),
        S("Fayl va printerni ulashish", nw("sharing")),
        S("Tarmoq xavfsizligi", sc("network-safety", "passwords")),
        S("Loyiha: kichik ofis tarmog'ini loyihalash", nw("subnet", "devices"), "10 kompyuter, printer, Wi-Fi uchun sxema va IP reja"),
        S("Yakuniy takrorlash va test", qz("networks")),
      ],
      36: [
        S("Tarmoq nima: LAN, MAN, WAN", nw("types")),
        S("Internet qanday ishlaydi", it("how")),
        S("Brauzer, DNS va domenlar", it("browser")),
        S("Tarmoq qurilmalari", nw("devices")),
        S("Kompyuter portlari va tarmoq kartasi", [...hw("ports", "motherboard")]),
        S("Kabellar, ulagichlar va kabel qisish", nw("cables")),
        S("OSI modeli (1): qatlamlar", nw("osi")),
        S("OSI modeli (2) va TCP/IP", nw("osi")),
        S("Portlar va protokollar", nw("ports")),
        S("Elektron pochta va bulut qanday ishlaydi", it("email", "cloud")),
        S("IP manzili, MAC va DHCP", nw("ip")),
        S("Tarmoq maskasi va IP rejalashtirish", nw("subnet")),
        S("Amaliyot: subnet masalalari", nw("subnet")),
        S("Wi-Fi texnologiyalari", it("wifi")),
        S("Router sozlash amaliyoti", nw("router-setup")),
        S("Tarmoqni tekshirish vositalari", nw("tools")),
        S("Tarmoq muammolarini aniqlash", nw("troubleshoot")),
        S("Fayl va printerni ulashish", nw("sharing")),
        S("Ubuntu (Linux) va tarmoq buyruqlari", ["/install/ubuntu", ...qz("ubuntu")]),
        S("Tarmoq xavfsizligi (1): parollar, fishing", sc("passwords", "phishing")),
        S("Tarmoq xavfsizligi (2): viruslar, HTTPS, ochiq Wi-Fi", sc("malware", "network-safety", "backup")),
        S("Loyiha: ofis tarmog'ini loyihalash", nw("subnet", "devices", "router-setup")),
        S("Takrorlash va yakuniy test", qz("networks", "internet", "security")),
        S("Loyiha himoyasi", [], "Har bir talaba tarmoq sxemasini taqdim etadi"),
      ],
    },
  },
  {
    id: "ai",
    title: "AI dan samarali foydalanish (prompt engineering)",
    emoji: "🤖",
    short: "AI qanday ishlaydi, to'g'ri prompt yozish, o'qish va ishda AI, xavfsizlik",
    audience: "Talabalar, o'qituvchilar, ofis xodimlari, tadbirkorlar",
    outcomes: [
      "AI imkoniyatlari va cheklovlarini tushunadi, kerakli vositani tanlaydi",
      "5 qismli tuzilma, namunalar va bosqichlash bilan sifatli prompt yozadi",
      "Matn, o'qish, Excel/Word/taqdimot va rasm uchun AI dan foydalanadi",
      "Maxfiylik, gallyutsinatsiya va akademik halollik qoidalariga amal qiladi",
    ],
    plans: {
      24: [
        S("Sun'iy intellekt va til modellari", ai("what")),
        S("AI vositalari: qaysi biri nima uchun", ai("tools")),
        S("Yaxshi promptning 5 qismi", ai("prompt-basics")),
        S("Amaliyot: promptlarni yaxshilash", ai("prompt-basics", "lab"), "Zaif promptlarni 5 qism bilan qayta yozish"),
        S("Misollar bilan o'rgatish (few-shot)", ai("prompt-examples")),
        S("Murakkab vazifalar: bosqichlab so'rash", ai("prompt-steps")),
        S("Matn: xulosa, tahrir, tarjima", ai("text")),
        S("Amaliyot: xat va hujjatlar", ai("text", "lab"), "Ariza, xat, e'lon — rasmiy va samimiy uslubda"),
        S("O'qish va tadqiqot uchun AI", ai("study")),
        S("Ish uchun AI: Excel formulalar", [...ai("office"), "/office/excel"]),
        S("Ish uchun AI: Word va taqdimot", [...ai("office"), "/office/powerpoint"]),
        S("Rasm yaratish uchun promptlar", ai("images")),
        S("AI bilan kod yozish (kirish)", ai("code")),
        S("Xavfsizlik, maxfiylik va halollik", [...ai("safety"), ...sc("phishing")]),
        S("Loyiha: shaxsiy prompt kutubxonasi", ai("project", "lab")),
        S("Loyiha himoyasi va yakuniy test", qz("ai")),
      ],
      36: [
        S("Sun'iy intellekt va til modellari", ai("what")),
        S("AI vositalari: qaysi biri nima uchun", ai("tools")),
        S("Yaxshi promptning 5 qismi", ai("prompt-basics")),
        S("Amaliyot: promptlarni yaxshilash", ai("prompt-basics", "lab")),
        S("Misollar bilan o'rgatish (few-shot)", ai("prompt-examples")),
        S("Amaliyot: shablonlar va uslub", ai("prompt-examples", "lab"), "Post, e'lon, mahsulot tavsifi shablonlari"),
        S("Murakkab vazifalar: bosqichlab so'rash", ai("prompt-steps")),
        S("Amaliyot: biznes reja / loyiha rejasi", ai("prompt-steps", "lab")),
        S("Matn: xulosa, tahrir, tarjima", ai("text")),
        S("Amaliyot: xat va hujjatlar", ai("text", "lab")),
        S("O'qish uchun AI: tushuntirish va test", ai("study")),
        S("Tadqiqot: manbalarni tekshirish", [...ai("study"), ...it("browser")], "Gallyutsinatsiyani aniqlash mashqi"),
        S("Excel bilan AI (1): formulalar", [...ai("office"), "/office/excel"]),
        S("Excel bilan AI (2): ma'lumot tozalash va tahlil", [...ai("office"), "/office/excel"]),
        S("Word bilan AI: hisobot va hujjatlar", [...ai("office"), "/office/word"]),
        S("Taqdimotni AI bilan tayyorlash", [...ai("office"), "/office/powerpoint"]),
        S("Rasm yaratish uchun promptlar", ai("images")),
        S("Amaliyot: post va banner uchun rasmlar", ai("images", "lab")),
        S("AI bilan kod yozish (kirish)", [...ai("code"), ...pr("playground")]),
        S("Xavfsizlik va maxfiylik", [...ai("safety"), ...sc("phishing", "passwords")]),
        S("Deepfake, firibgarlik va halollik", ai("safety")),
        S("Loyiha: prompt kutubxonasi (1)", ai("project", "lab")),
        S("Loyiha: prompt kutubxonasi (2) va takrorlash", ai("project", "lab")),
        S("Loyiha himoyasi va yakuniy test", qz("ai")),
      ],
    },
  },
];

export const packageById = (id: string | null | undefined) => packages.find((p) => p.id === id);
export const planOf = (pkgId: string | null | undefined, hours: unknown): Session[] => {
  const p = packageById(pkgId);
  if (!p) return [];
  return p.plans[hours === 36 ? 36 : 24];
};
/** Paketdagi barcha mavzular (menyuda faqat shular ko'rsatiladi) */
export const packageKeys = (pkgId: string | null | undefined, hours: unknown): string[] => [...new Set(planOf(pkgId, hours).flatMap((s) => s.lessons))];
