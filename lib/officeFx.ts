/**
 * Office yo'riqnomalari uchun "natija" animatsiyalari: qaysi qadamda hujjat/jadval/slaydda nima o'zgarishi.
 * fx — OfficePreview dagi animatsiya kaliti, result — o'quvchiga ko'rsatiladigan izoh.
 */
export type Fx = { fx: string; result: string };

const STEP: Record<string, Fx> = {
  // Word
  "word|Yangi hujjat yarating": { fx: "new", result: "Bo'sh hujjat ochildi — kursor birinchi qatorda miltillab turibdi." },
  "word|Matn yozing va tilni tekshiring": { fx: "type", result: "Matn yozildi; qizil to'lqinli chiziq — imlo xatosi, tuzatilgach yo'qoladi." },
  "word|Shrift va o'lchamni tanlang": { fx: "font", result: "Butun matn Times New Roman, 14 pt bo'ldi." },
  "word|Sarlavhani qalin qiling": { fx: "bold", result: "Sarlavha qalin (Ctrl + B) va markazda (Ctrl + E)." },
  "word|Qator oralig'ini sozlang": { fx: "spacing", result: "Qatorlar orasi 1,5 ga kengaydi — o'qish osonlashdi." },
  "word|Saqlang": { fx: "save", result: "Fayl referat.docx nomi bilan Hujjatlar jildiga saqlandi." },
  "word|Sarlavhalarga uslub bering": { fx: "heading", result: "Sarlavhalar «Sarlavha 1» uslubini oldi — endi mundarija ularni taniydi." },
  "word|Sahifa raqamini qo'shing": { fx: "pagenum", result: "Har sahifa pastida markazda raqam paydo bo'ldi." },
  "word|Titul sahifada raqamni yashiring": { fx: "hidefirst", result: "1-sahifa (titul) raqamsiz, qolganlarida raqam bor." },
  "word|Mundarija yarating": { fx: "toc", result: "Sarlavhalardan avtomatik mundarija tuzildi — sahifa raqamlari bilan." },
  "word|Mundarijani yangilang": { fx: "tocupdate", result: "F9 — mundarijadagi sahifa raqamlari yangilandi." },
  "word|Jadval qo'shing": { fx: "table", result: "4 × 3 jadval kursor turgan joyga qo'yildi." },
  "word|Jadval ichida harakat": { fx: "tabnav", result: "Tab — keyingi katak; oxirgi katakda Tab yangi qator qo'shadi." },
  "word|Rasm qo'shing": { fx: "image", result: "Rasm faylidan hujjatga joylashtirildi." },
  "word|Rasm o'lchamini o'zgartiring": { fx: "resize", result: "Burchakdan tortildi — rasm nisbati buzilmasdan kattalashdi." },
  "word|Matn bilan joylashuvi": { fx: "wrap", result: "«Kvadrat» — matn rasm atrofidan aylanib o'tdi." },
  // Excel
  "excel|Interfeysni taniting": { fx: "interface", result: "Ustun (B) + qator (3) = katak manzili B3. Nom maydonida ko'rinadi." },
  "excel|Sarlavhalarni yozing": { fx: "headers", result: "1-qatorda ustun sarlavhalari: Mahsulot, Narx, Soni, Jami." },
  "excel|Ma'lumot kiriting": { fx: "data", result: "Sonlar o'ngga, matn chapga tekislandi — Excel turini o'zi aniqladi." },
  "excel|Sarlavhani formatlang": { fx: "fill", result: "Sarlavha qatori qalin va rangli fonda." },
  "excel|Chegara chizing": { fx: "borders", result: "Hamma kataklarga chegara chizildi — chop etganda ham ko'rinadi." },
  "excel|Ustun kengligini moslang": { fx: "autowidth", result: "Ikki marta bosish — A ustun eng uzun matnga moslashdi." },
  "excel|Oddiy formula": { fx: "formula", result: "D2 = B2 × C2 = 50 000. Katakda natija, formula satrida formula." },
  "excel|Formulani pastga nusxalash": { fx: "filldown", result: "Formula pastga nusxalandi: D3 = B3*C3, D4 = B4*C4…" },
  "excel|SUM funksiyasi": { fx: "sum", result: "Alt + = → =SUM(D2:D6) — jami summa hisoblandi." },
  "excel|Absolyut havola": { fx: "absolute", result: "F4 → $F$1: nusxalaganda bu katak o'zgarmaydi." },
  "excel|IF funksiyasi": { fx: "if", result: "100 000 dan katta — «Qimmat», qolgani — «Arzon»." },
  "excel|Ma'lumotlarni belgilang": { fx: "select", result: "A1:B6 oralig'i sarlavhalari bilan birga belgilandi." },
  "excel|Diagramma turini tanlang": { fx: "chart", result: "Belgilangan ma'lumotdan ustunli diagramma qurildi." },
  "excel|Sarlavha va yozuvlar": { fx: "charttitle", result: "Diagramma sarlavhasi va ustunlar ustida qiymatlar paydo bo'ldi." },
  "excel|Rang va uslub": { fx: "chartstyle", result: "Tayyor uslub tanlandi — ranglar bir zumda yangilandi." },
  "excel|Filtrni yoqing": { fx: "filter", result: "Sarlavhalarda ▼ tugmalari paydo bo'ldi." },
  "excel|Saralang": { fx: "sort", result: "Qatorlar narx bo'yicha kichikdan kattaga tartiblandi." },
  "excel|Filtrlang": { fx: "filterhide", result: "Faqat tanlangan qiymatlar qoldi, qolganlari vaqtincha yashirildi." },
  "excel|Qatorni qotiring": { fx: "freeze", result: "Pastga aylantirilganda ham sarlavha qatori joyida turibdi." },
  // PowerPoint
  "powerpoint|Mavzu tanlang": { fx: "theme", result: "Mavzu tanlandi — barcha slaydlar bir xil uslubda." },
  "powerpoint|Titul slaydni to'ldiring": { fx: "title", result: "Titul slaydda mavzu nomi va muallif yozildi." },
  "powerpoint|Yangi slayd qo'shing": { fx: "newslide", result: "Ctrl + M — «Sarlavha va mazmun» maketidagi yangi slayd qo'shildi." },
  "powerpoint|Rasm joylashtiring": { fx: "image", result: "Rasm slaydga joylandi: 1 slayd = 1 g'oya." },
  "powerpoint|Slaydlar tartibini o'zgartiring": { fx: "reorder", result: "3-slayd sudrab 2-o'ringa ko'chirildi." },
  "powerpoint|Saqlang": { fx: "save", result: "taqdimot.pptx saqlandi; tarqatish uchun PDF ga eksport qilish mumkin." },
  "powerpoint|O'tish effekti tanlang": { fx: "fade", result: "Slaydlar endi yumshoq so'nib almashadi." },
  "powerpoint|Obyektni belgilang": { fx: "selectobj", result: "Rasm tanlandi — atrofida o'lcham nuqtalari chiqdi." },
  "powerpoint|Animatsiyani tanlang": { fx: "flyin", result: "«Uchib kirish» — rasm chapdan uchib kiradi." },
  "powerpoint|Tartibni sozlang": { fx: "animpane", result: "Animatsiya panelida effektlar ketma-ketligi: 1 → 2 → 3." },
  "powerpoint|Namoyishni boshlang": { fx: "show", result: "F5 — taqdimot butun ekranga ochildi." },
  "powerpoint|Slaydlar orasida yuring": { fx: "navigate", result: "→ bosildi — keyingi slaydga o'tildi." },
  "powerpoint|Ekranni vaqtincha o'chiring": { fx: "blank", result: "B — ekran qoraydi; yana B bosilsa qaytadi." },
  "powerpoint|Qalam bilan belgilang": { fx: "pen", result: "Ctrl + P — slayd ustida qalam bilan belgilandi." },
  "powerpoint|Taqdimotchi ko'rinishi": { fx: "presenter", result: "Sizda: joriy slayd, keyingisi, qaydlar va taymer. Tomoshabinda — faqat slayd." },
};

const TOOL: Record<string, string> = {
  // Word
  "word|Qalin": "bold", "word|Kursiv": "italic", "word|Shrift rangi": "color", "word|Shrift turi": "font", "word|Hajm": "font",
  "word|Tekislash": "center", "word|Qator oralig'i": "spacing", "word|Ro'yxat": "list", "word|Sarlavha 1": "heading",
  "word|Jadval": "table", "word|Rasm": "image", "word|Sahifa raqami": "pagenum", "word|Mundarija": "toc", "word|Suv belgisi": "watermark",
  "word|Header / Footer": "header", "word|Giperhavola": "link", "word|Shakllar": "shape", "word|Yangi izoh": "comment", "word|Izoh qo'shish": "comment",
  "word|Imlo va grammatika": "type", "word|Yo'nalish": "landscape", "word|Ustunlar": "columns", "word|Masshtab": "zoom", "word|Sahifa chegarasi": "pageborder",
  "word|Nusxa": "copy", "word|Qo'yish": "paste", "word|Kesish": "cut", "word|Titul sahifa": "cover", "word|Sahifa uzilishi": "pagebreak",
  // Excel
  "excel|Qalin": "fill", "excel|Chegaralar": "borders", "excel|To'ldirish rangi": "fill", "excel|Avto-yig'indi (Σ)": "sum", "excel|Avto-yig'indi": "sum",
  "excel|Saralash va filtr": "filter", "excel|Saralash": "sort", "excel|Filtr": "filter", "excel|Ustunli diagramma": "chart", "excel|Chiziqli": "chartline",
  "excel|Doiraviy": "chartpie", "excel|Pul formati": "currency", "excel|Foiz": "percent", "excel|Qatorni qotirish": "freeze", "excel|Mantiqiy": "if",
  "excel|Birlashtirish va markazlash": "merge", "excel|Dublikatlarni o'chirish": "dedupe", "excel|Matnni o'rash": "autowidth",
  // PowerPoint
  "powerpoint|Yangi slayd": "newslide", "powerpoint|Mavzu (Theme)": "theme", "powerpoint|Variantlar": "theme", "powerpoint|Rasm": "image",
  "powerpoint|Fade (so'nish)": "fade", "powerpoint|Push / Wipe": "push", "powerpoint|Uchib kirish (Fly In)": "flyin", "powerpoint|Paydo bo'lish (Appear)": "appear",
  "powerpoint|Animatsiya paneli": "animpane", "powerpoint|Boshidan": "show", "powerpoint|Joriy slayddan": "show", "powerpoint|Taqdimotchi ko'rinishi": "presenter",
  "powerpoint|Shakllar": "shape", "powerpoint|Matn maydoni": "title",
};

export function fxForStep(app: string, title: string): Fx | null {
  return STEP[`${app}|${title}`] ?? null;
}
export function fxForTool(app: string, tool: string, desc: string): Fx {
  return { fx: TOOL[`${app}|${tool}`] ?? "generic", result: desc };
}
