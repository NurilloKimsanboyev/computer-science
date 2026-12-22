/**
 * O'zbek lotin ⇄ kirill yozuvi.
 *  - norm(): qidiruv uchun — kirill/lotin, katta-kichik harf va tutuq belgilaridan qat'i nazar bir xil satr.
 *  - toCyr(): sahifani kirillda ko'rsatish uchun (inglizcha so'zlar, qisqartmalar, havolalar o'zgarmaydi).
 */

const APOS = /[‘’ʻʼ`´']/g;

const C2L: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ғ: "g'", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q", л: "l", м: "m",
  н: "n", о: "o", ў: "o'", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ҳ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "'",
  ы: "i", ь: "", э: "e", ю: "yu", я: "ya",
};

/** Kirill → lotin (oddiy, qidiruv uchun yetarli) */
export function toLat(s: string): string {
  let out = "";
  for (const ch of s) {
    const low = ch.toLowerCase();
    const m = C2L[low];
    if (m === undefined) out += ch;
    else out += ch === low ? m : m.charAt(0).toUpperCase() + m.slice(1);
  }
  return out;
}

/** Qidiruv kaliti: "O‘zgaruvchi", "o'zgaruvchi", "ozgaruvchi", "Ўзгарувчи", "Özgaruvçi" → "ozgaruvchi" */
export function norm(s: string): string {
  return fromNew(toLat(String(s ?? "")))
    .toLowerCase()
    .replace(APOS, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Qidiruv: so'rovning har bir so'zi matnda bo'lsa — mos */
export function matches(text: string, query: string): boolean {
  const q = norm(query);
  if (!q) return true;
  const t = norm(text);
  return q.split(" ").every((w) => t.includes(w));
}

/* ───────── Lotin → kirill ───────── */

const VOWELS = "aeiouAEIOUўЎ";
const L1: Record<string, string> = {
  a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п",
  q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з",
};
const isUpper = (c: string) => c !== c.toLowerCase();

/** Kirillga o'girilmaydigan keng tarqalgan nomlar */
const KEEP = new Set([
  "shift", "photoshop", "flash", "chrome", "chatgpt", "bluetooth", "google", "linux", "youtube", "zoom", "gmail", "figma", "python", "android", "apple", "iphone", "github", "vercel", "supabase", "ubuntu", "intel", "amd", "nvidia", "samsung", "hub", "email", "e", "ok",
  // texnik atamalar va nomlar
  "shortkey", "shortkeys", "hotkey", "hotkeys", "speaking", "typing", "ielts", "cefr", "by", "bilimhub", "multilevel", "ctrl", "alt", "enter", "tab", "home", "end", "pageup", "pagedown", "delete", "insert", "fn", "esc",
  "excel", "powerpoint", "outlook", "office", "onedrive", "drive", "sheets", "docs", "gemini", "claude", "openai", "tiktok", "instagram", "facebook", "telegram-bot", "wifi", "wi-fi", "router", "modem", "ethernet", "usb", "hdmi", "ram", "rom", "ssd", "hdd", "bios", "uefi",
  "frontend", "backend", "fullstack", "framework", "git", "push", "pull", "merge", "bug", "debug", "deploy", "server", "hosting", "domain", "dns", "http", "https", "html", "css", "json", "api", "url", "sql",
  "login", "logout", "username", "admin", "app", "apps", "mario", "engineering", "prompt-engineering", "super", "whack", "mole", "counter", "strike", "whack-a-mole", "teachable", "machine", "learning", "deep", "prompt", "token", "tokens", "dataset", "label", "overfitting", "underfitting",
  // Python va boshqa tillarning kalit so'zlari (matn ichida uchraganda ham o'zgarmaydi)
  "print", "input", "if", "elif", "else", "for", "while", "def", "return", "import", "from", "as", "in", "and", "or", "not", "is", "true", "false", "none", "null", "pass", "break", "try", "except", "finally", "raise", "with", "lambda", "yield", "global",
  "len", "range", "int", "str", "float", "bool", "list", "dict", "set", "tuple", "type", "sum", "max", "min", "sorted", "append", "split", "join", "round", "abs", "open", "random", "math", "time", "os",
  "let", "const", "var", "function", "console", "log", "alert", "document", "window", "div", "span", "body", "head", "class", "id", "style", "src", "href",
]);
/** Aniq tarjimasi bor so'zlar */
const DICT: Record<string, string> = { online: "онлайн", offline: "офлайн", internet: "интернет", kompyuter: "компьютер", telegram: "телеграм", ubuntu: "убунту" };

/** So'z o'zbekcha lotinmi (inglizcha so'zlar, qisqartmalar, kod, havolalar — yo'q) */
function uzWord(w: string): boolean {
  if (/[0-9@/_.:#=<>{}()\\[\]]/.test(w)) return false;
  const core = w.replace(APOS, "");
  if (KEEP.has(core.toLowerCase())) return false;
  if (/w/i.test(core) || /c(?!h)/i.test(core)) return false; // o'zbek lotinida yo'q harflar
  // Qisqartmalar: CPU, HTML, DHCP (katta harf, unli yo'q yoki 3 harfgacha); O‘RTA, KURS kabi so'zlar esa o'giriladi
  if (core.length >= 2 && core === core.toUpperCase() && /[A-Z]/.test(core) && !APOS.test(w) && (core.length <= 3 || !/[AEIOU]/.test(core))) {
    APOS.lastIndex = 0;
    return false;
  }
  APOS.lastIndex = 0;
  if (/[a-z][A-Z]/.test(core)) return false; // UniBilim, JavaScript, iPhone
  return /^[A-Za-z]+$/.test(core);
}

/** O'girilmaydigan bo'lak: raqamga yopishgan (3D, 4K, A4, 5G), chiziqcha bilan inglizcha nomga ulangan yoki yakka bosh harf (A, B, X) */
function keepPiece(w: string, off: number, str: string): boolean {
  const before = str[off - 1] ?? "", after = str[off + w.length] ?? "";
  if (/\d/.test(before) || /\d/.test(after)) return true;
  if (w.length === 1 && /[A-Z]/.test(w) && w !== "U" && w !== "O") return true;
  return false;
}

/** "Python'da", "Excel'ni", "AI'ga": inglizcha nom + o'zbekcha qo'shimcha → [nom, belgi, qo'shimcha] */
function splitSuffix(w: string): [string, string, string] | null {
  const m = /^([A-Za-z]{2,})([‘’ʻʼ`´'])([a-z]+)$/.exec(w);
  if (!m) return null;
  const head = m[1];
  // O'zbek, ma'lumot, G'ani kabi o'zbekcha so'zlar odatdagidek o'giriladi
  if (uzWord(head) && !KEEP.has(head.toLowerCase())) return null;
  return [head, m[2], m[3]];
}

/** "Shortkeylar", "Excelda", "Pythonni": atama + o'zbekcha qo'shimcha (apostrofsiz) → [atama, qo'shimcha] */
const SUFFIX = /^(?:lar|lari|larni|larga|larda|lardan|larning|ni|ga|da|dan|ning|i|si|im|ing|imiz|ingiz|dagi|gacha|cha)$/;
function keepStem(w: string): [string, string] | null {
  const lw = w.toLowerCase();
  for (let n = lw.length - 1; n >= 4; n--) {
    if (KEEP.has(lw.slice(0, n)) && SUFFIX.test(lw.slice(n))) return [w.slice(0, n), w.slice(n)];
  }
  return null;
}

function wordToCyr(w: string): string {
  const sp = splitSuffix(w);
  if (sp) return sp[0] + "ʼ" + wordToCyr(sp[2]);
  // atama + qo'shimcha (apostrofsiz) — so'z ichida lotin-kirill aralashmasin, butunligicha qoladi
  if (keepStem(w)) return w;
  const lw = w.toLowerCase();
  const stem = Object.keys(DICT).find((k) => lw === k || (lw.startsWith(k) && /^[a-z]+$/.test(lw.slice(k.length))));
  if (stem) {
    const d = DICT[stem] + (lw.length > stem.length ? wordToCyr(lw.slice(stem.length)).replace(/^э/, "е") : "");
    return w[0] === w[0].toUpperCase() ? d.charAt(0).toUpperCase() + d.slice(1) : d;
  }
  if (!uzWord(w)) return w;
  const allCaps = w.length > 1 && w.replace(APOS, "") === w.replace(APOS, "").toUpperCase();
  const s = w.replace(/([Kk])siy([ao])/g, "$1tsiy$2");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const lc = c.toLowerCase();
    const next = s[i + 1] ?? "";
    const nl = next.toLowerCase();
    const prev = out.slice(-1);
    const up = isUpper(c);
    const put = (cyr: string) => {
      out += up ? (allCaps ? cyr.toUpperCase() : cyr.charAt(0).toUpperCase() + cyr.slice(1)) : cyr;
    };
    if ((lc === "o" || lc === "g") && next && APOS.test(next)) {
      APOS.lastIndex = 0;
      put(lc === "o" ? "ў" : "ғ");
      i++;
      continue;
    }
    APOS.lastIndex = 0;
    if (APOS.test(c)) {
      APOS.lastIndex = 0;
      out += "ъ"; // tutuq belgisi: ma'lumot → маълумот
      continue;
    }
    if (lc === "s" && nl === "h") { put("ш"); i++; continue; }
    if (lc === "c" && nl === "h") { put("ч"); i++; continue; }
    if (lc === "y" && nl && "aoue".includes(nl) && !(nl === "o" && APOS.test(s[i + 2] ?? ""))) {
      APOS.lastIndex = 0;
      put({ a: "я", o: "ё", u: "ю", e: "е" }[nl]!);
      i++;
      continue;
    }
    APOS.lastIndex = 0;
    if (lc === "t" && nl === "s" && i > 0 && s[i + 2] && (!VOWELS.includes(prev) || /^s(iy|ion)/i.test(s.slice(i + 1)))) { put("ц"); i++; continue; }
    if (lc === "e") {
      const start = i === 0 || !/[a-zA-Zа-яА-ЯўғқҳЎҒҚҲ]/.test(prev);
      put(start || VOWELS.includes(prev) ? "э" : "е");
      continue;
    }
    put(L1[lc] ?? c);
  }
  return out;
}

/** Matnni kirillga o'giradi (so'zma-so'z, faqat o'zbekcha so'zlar) */
export function toCyr(text: string): string {
  return text
    .split(/(\s+)/)
    .map((tok) =>
      // havola, e-mail, @username, fayl nomi — o'zgarmaydi
      /:\/\/|^www\.|@|\.[a-z]{2,4}(\/|$)/i.test(tok) ? tok : tok.replace(/[A-Za-z][A-Za-z‘’ʻʼ'`]*[A-Za-z]|[A-Za-z]/g, (w, off: number, str: string) => (keepPiece(w, off, str) ? w : wordToCyr(w))),
    )
    .join("");
}

/* ───────── Amaldagi lotin → YANGI lotin alifbosi (O‘RQ-1184, 21.10.2026) ─────────
 * O‘ → Ö, G‘ → Ğ, Sh → Ş, Ch → Ç; tutuq belgisi → ʼ. Inglizcha so'zlar, qisqartmalar va kod o'zgarmaydi. */

const NEW_OG: Record<string, string> = { O: "Ö", o: "ö", G: "Ğ", g: "ğ" };

function wordToNew(w: string): string {
  const sp = splitSuffix(w);
  if (sp) return sp[0] + "ʼ" + wordToNew(sp[2]);
  const ks = keepStem(w);
  if (ks) return ks[0] + wordToNew(ks[1]);
  if (!uzWord(w)) return w;
  return w
    .replace(/([OoGg])[‘’ʻʼ`´']/g, (_, c: string) => NEW_OG[c])
    .replace(/S[Hh]|sh/g, (m) => (m[0] === "S" ? "Ş" : "ş"))
    .replace(/C[Hh]|ch/g, (m) => (m[0] === "C" ? "Ç" : "ç"))
    .replace(/[‘’ʻ`´']/g, "ʼ");
}

/** Matnni yangi lotin alifbosiga o'giradi (so'zma-so'z, faqat o'zbekcha so'zlar) */
export function toNew(text: string): string {
  return text
    .split(/(\s+)/)
    .map((tok) =>
      /:\/\/|^www\.|@|\.[a-z]{2,4}(\/|$)/i.test(tok) ? tok : tok.replace(/[A-Za-z][A-Za-z‘’ʻʼ'`]*[A-Za-z]|[A-Za-z]/g, (w, off: number, str: string) => (keepPiece(w, off, str) ? w : wordToNew(w))),
    )
    .join("");
}

/* ───────── O'zbekcha va inglizcha aralash matn (ingliz tili darslari, xatolar izohi) ───────── */

/** sh/ch qatnashgan inglizcha so'zlar: aralash matnda o'zgarmaydi (she → şe bo'lib qolmasin) */
const EN_SHCH = new Set(
  ("ache achieve achievement approach architecture attach bench beach branch brochure brush bush cash catch chain chair chairs challenge challenges challenging champion chance chances change changed changes changing channel " +
    "chapter character charge charity chart charts chat cheap cheaper cheapest cheat check checked checking checks cheese chef chemical chemistry chess chest chicken chief child childhood children chinese chip chips chocolate choice choices choose chooses choosing chose chosen church " +
    "coach couch crash dish dishes dutch each echo english establish exchange fashion finish finished finishes finishing fish fishing flash flourish foolish french fresh furnish inch kitchen lunch machine machines march match matches mechanic much mushroom ouch peach polish pitch " +
    "psychology publish published push pushed ranch reach reached refresh research researcher rich rush sandwich scholar scholarship school schools search selfish shade shadow shake shall shape shape share shared shares sharing sharp she shed sheep sheet shelf shell shelter shift shine ship shirt shoe shoes shone shook shoot shop shopping shops shore short shorter shot should shoulds shoulder shout show showed shower showing shown shows shut shy sick sketch smash speech spanish stomach stretch sushi switch " +
    "tashkent teach teacher teachers teaches teaching teachs tech technical technique technology technologies touch touched toothbrush t-shirt trash turkish unleash vanish wash washed washes washing watch watched watches watching which whichever wish wished wishes wishing yacht").split(" "),
);
/** Inglizcha qisqartma va egalik: don't, she's, I'm, they'd, dog's */
const EN_APOS = /(?:n[‘’ʼ`']t|[‘’ʼ`'](?:s|re|ve|ll)|^i[‘’ʼ`']m|^(?:i|you|he|she|it|we|they|who|that|there)[‘’ʼ`']d)$/i;

/** Aralash matnni yangi lotin alifbosiga o'giradi: faqat o'zbekcha so'zlar o'zgaradi */
export function toNewMixed(text: string): string {
  return text.replace(/[A-Za-z][A-Za-z‘’ʻʼ'`]*[A-Za-z]|[A-Za-z]/g, (w) => {
    if (EN_APOS.test(w)) return w;
    const m = /^([A-Za-z]+)([‘’ʼ`'])([a-z]+)$/.exec(w); // wish'ning, should'dan
    if (EN_SHCH.has((m ? m[1] : w).toLowerCase())) return m ? m[1] + "ʼ" + toNew(m[3]) : w;
    return toNew(w);
  });
}

/** Yangi alifbo harflarini eski yozuvga qaytaradi (qidiruv va solishtirish uchun) */
export function fromNew(s: string): string {
  return s
    .replace(/Ş/g, "Sh").replace(/ş/g, "sh")
    .replace(/Ç/g, "Ch").replace(/ç/g, "ch")
    .replace(/Ö/g, "O'").replace(/ö/g, "o'")
    .replace(/Ğ/g, "G'").replace(/ğ/g, "g'");
}
