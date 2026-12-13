// Grammatika infografikasi: formula qatorlari, vaqt chizig'i va juftliklar.
// Chip turi: s — ega, a — yordamchi fe'l, v — asosiy fe'l, n — inkor, o — qolgan qism
export type Chip = [string, "s" | "a" | "v" | "n" | "o"];
export type Viz = {
  rows?: { sign: "+" | "−" | "?"; label?: string; chips: Chip[] }[];
  time?: "habit" | "now" | "past" | "future" | "perfect" | "pastcont" | "perfcont" | "pastperf" | "futcont" | "futperf";
  pairs?: { title: string; items: [string, string][] }[];
};
const c = (s: string): Chip[] => s.split(" + ").map((x) => { const [t, k] = x.split("|"); return [t, (k ?? "o") as Chip[1]]; });

export const VIZ: Record<string, Viz> = {
  "a1-01": { rows: [
    { sign: "+", chips: c("I / he / we|s + am / is / are|a + …") },
    { sign: "−", chips: c("Ega|s + am / is / are|a + not|n + …") },
    { sign: "?", chips: c("Am / Is / Are|a + ega|s + …?") },
  ], pairs: [{ title: "Kim bilan qaysi shakl", items: [["I", "am"], ["he / she / it", "is"], ["we / you / they", "are"]] }] },
  "a1-02": { pairs: [{ title: "Kishilik → egalik", items: [["I", "my"], ["you", "your"], ["he", "his"], ["she", "her"], ["it", "its"], ["we", "our"], ["they", "their"]] }] },
  "a1-03": { pairs: [
    { title: "Birlik → ko'plik", items: [["a book", "books"], ["a box", "boxes"], ["a city", "cities"], ["a child", "children"], ["a man", "men"]] },
    { title: "Yaqin / uzoq", items: [["this", "these"], ["that", "those"]] },
  ] },
  "a1-04": { rows: [
    { sign: "+", label: "birlik", chips: c("There is|a + a / an + ot|o") },
    { sign: "+", label: "ko'plik", chips: c("There are|a + some + otlar|o") },
    { sign: "−", chips: c("There isn't / aren't|n + any …|o") },
    { sign: "?", chips: c("Is / Are there|a + a / any …?|o") },
  ] },
  "a1-05": { time: "habit", rows: [
    { sign: "+", chips: c("I / you / we / they|s + fe'l|v + …") },
    { sign: "+", chips: c("he / she / it|s + fe'l + s / es|v + …") },
  ] },
  "a1-06": { time: "habit", rows: [
    { sign: "−", chips: c("Ega|s + don't / doesn't|n + fe'l|v + …") },
    { sign: "?", chips: c("Do / Does|a + ega|s + fe'l|v + …?") },
    { sign: "?", label: "so'roq so'zi", chips: c("Where / What|o + do / does|a + ega|s + fe'l|v + ?") },
  ] },
  "a1-07": { time: "now", rows: [
    { sign: "+", chips: c("Ega|s + am / is / are|a + fe'l-ing|v") },
    { sign: "−", chips: c("Ega|s + am / is / are|a + not|n + fe'l-ing|v") },
    { sign: "?", chips: c("Am / Is / Are|a + ega|s + fe'l-ing|v + ?") },
  ] },
  "a1-08": { rows: [
    { sign: "+", chips: c("Ega|s + can|a + fe'l|v") },
    { sign: "−", chips: c("Ega|s + can't|n + fe'l|v") },
    { sign: "?", chips: c("Can|a + ega|s + fe'l|v + ?") },
  ] },
  "a1-09": { pairs: [
    { title: "at — aniq nuqta", items: [["at", "7 o'clock"], ["at", "night"], ["at", "the bus stop"]] },
    { title: "on — kun, sirt", items: [["on", "Monday"], ["on", "5 May"], ["on", "the table"]] },
    { title: "in — oy, yil, ichida", items: [["in", "May"], ["in", "2025"], ["in", "the room"]] },
  ] },
  "a2-01": { time: "past", rows: [
    { sign: "+", chips: c("I / he / she / it|s + was|a + …") },
    { sign: "+", chips: c("we / you / they|s + were|a + …") },
    { sign: "−", chips: c("Ega|s + wasn't / weren't|n + …") },
    { sign: "?", chips: c("Was / Were|a + ega|s + …?") },
  ] },
  "a2-02": { time: "past", rows: [
    { sign: "+", chips: c("Ega|s + fe'l-ed|v + …") },
    { sign: "−", chips: c("Ega|s + didn't|n + fe'l|v + …") },
    { sign: "?", chips: c("Did|a + ega|s + fe'l|v + …?") },
  ] },
  "a2-03": { time: "past", rows: [
    { sign: "+", chips: c("Ega|s + II shakl|v + …") },
    { sign: "−", chips: c("Ega|s + didn't|n + fe'l|v + …") },
    { sign: "?", chips: c("Did|a + ega|s + fe'l|v + …?") },
  ], pairs: [{ title: "Fe'l → II shakl", items: [["go", "went"], ["see", "saw"], ["buy", "bought"], ["eat", "ate"], ["have", "had"]] }] },
  "a2-04": { pairs: [
    { title: "Sanaladigan", items: [["many", "apples, books"], ["a few", "friends"]] },
    { title: "Sanalmaydigan", items: [["much", "water, money"], ["a little", "milk"]] },
    { title: "Ikkalasi", items: [["a lot of", "apples / water"]] },
  ] },
  "a2-05": { rows: [
    { sign: "+", label: "qisqa", chips: c("sifat + er|v + than|o") },
    { sign: "+", label: "uzun", chips: c("more|a + sifat|v + than|o") },
    { sign: "+", label: "eng", chips: c("the|a + sifat-est / most …|v") },
  ], pairs: [{ title: "Noto'g'ri", items: [["good", "better → the best"], ["bad", "worse → the worst"]] }] },
  "a2-06": { time: "future", rows: [
    { sign: "+", label: "reja", chips: c("Ega|s + am / is / are going to|a + fe'l|v") },
    { sign: "+", label: "qaror", chips: c("Ega|s + will|a + fe'l|v") },
    { sign: "−", chips: c("Ega|s + won't|n + fe'l|v") },
  ] },
  "a2-07": { time: "perfect", rows: [
    { sign: "+", chips: c("Ega|s + have / has|a + III shakl|v") },
    { sign: "−", chips: c("Ega|s + haven't / hasn't|n + III shakl|v") },
    { sign: "?", chips: c("Have / Has|a + ega|s + III shakl|v + ?") },
  ] },
  "a2-08": { rows: [
    { sign: "+", label: "majburiyat", chips: c("Ega|s + must / have to|a + fe'l|v") },
    { sign: "+", label: "maslahat", chips: c("Ega|s + should|a + fe'l|v") },
    { sign: "−", chips: c("Ega|s + mustn't / shouldn't|n + fe'l|v") },
  ] },

  /* ───────── B1 ───────── */
  "b1-01": { time: "pastcont", rows: [
    { sign: "+", label: "fon", chips: c("Ega|s + was / were|a + fe'l-ing|v") },
    { sign: "+", label: "voqea", chips: c("when|o + ega|s + II shakl|v") },
    { sign: "?", chips: c("Was / Were|a + ega|s + fe'l-ing|v + ?") },
  ] },
  "b1-02": { time: "perfcont", rows: [
    { sign: "+", chips: c("Ega|s + have / has been|a + fe'l-ing|v + for / since|o") },
    { sign: "−", chips: c("Ega|s + haven't / hasn't been|n + fe'l-ing|v") },
    { sign: "?", chips: c("How long|o + have / has|a + ega|s + been fe'l-ing|v + ?") },
  ], pairs: [{ title: "for va since", items: [["for", "two hours, a week"], ["since", "9 o'clock, 2020"]] }] },
  "b1-03": { rows: [
    { sign: "+", chips: c("Ega|s + used to|a + fe'l|v") },
    { sign: "−", chips: c("Ega|s + didn't use to|n + fe'l|v") },
    { sign: "?", chips: c("Did|a + ega|s + use to|a + fe'l|v + ?") },
    { sign: "+", label: "odat", chips: c("Ega|s + would|a + fe'l|v") },
  ] },
  "b1-04": { rows: [
    { sign: "+", label: "0-tur", chips: c("If|o + Present|v + ,|o + Present|v") },
    { sign: "+", label: "1-tur", chips: c("If|o + Present|v + ,|o + will|a + fe'l|v") },
    { sign: "+", label: "2-tur", chips: c("If|o + Past|v + ,|o + would|a + fe'l|v") },
  ] },
  "b1-05": { rows: [
    { sign: "+", label: "hozir", chips: c("Ega|s + am / is / are|a + III shakl|v + (by …)|o") },
    { sign: "+", label: "o'tgan", chips: c("Ega|s + was / were|a + III shakl|v") },
    { sign: "−", chips: c("Ega|s + isn't / wasn't|n + III shakl|v") },
  ], pairs: [{ title: "Faol → majhul", items: [["They make cars.", "Cars are made."], ["Ali wrote it.", "It was written by Ali."]] }] },
  "b1-06": { pairs: [
    { title: "Kim / nima", items: [["who", "odam"], ["which", "narsa"], ["that", "ikkalasi"]] },
    { title: "Joy va egalik", items: [["where", "joy"], ["whose", "-ning"]] },
  ] },
  "b1-07": { pairs: [
    { title: "+ -ing", items: [["enjoy", "reading"], ["finish", "writing"], ["avoid", "eating"], ["good at", "drawing"]] },
    { title: "+ to + fe'l", items: [["want", "to go"], ["decide", "to buy"], ["hope", "to see"], ["promise", "to call"]] },
  ] },
  "b1-08": { pairs: [
    { title: "Zamon bir qadam orqaga", items: [["am / is", "was"], ["work", "worked"], ["saw", "had seen"], ["will", "would"], ["can", "could"]] },
    { title: "So'zlar", items: [["now", "then"], ["tomorrow", "the next day"], ["here", "there"]] },
  ] },
  "b1-09": { rows: [
    { sign: "+", label: "aniq ha", chips: c("Ega|s + must|a + fe'l|v") },
    { sign: "?", label: "ehtimol", chips: c("Ega|s + might / may|a + fe'l|v") },
    { sign: "−", label: "aniq yo'q", chips: c("Ega|s + can't|n + fe'l|v") },
  ] },
  "b1-10": { rows: [
    { sign: "+", label: "tag", chips: c("tasdiq gap|o + ,|o + inkor yordamchi|n + olmosh?|s") },
    { sign: "−", label: "tag", chips: c("inkor gap|o + ,|o + tasdiq yordamchi|a + olmosh?|s") },
    { sign: "?", label: "muloyim", chips: c("Do you know|o + where|o + ega|s + fe'l|v") },
  ] },
  /* ───────── B2 ───────── */
  "b2-01": { time: "pastperf", rows: [
    { sign: "+", chips: c("Ega|s + had|a + III shakl|v") },
    { sign: "+", label: "davomiy", chips: c("Ega|s + had been|a + fe'l-ing|v") },
    { sign: "−", chips: c("Ega|s + hadn't|n + III shakl|v") },
  ] },
  "b2-02": { time: "futperf", rows: [
    { sign: "+", label: "jarayon", chips: c("Ega|s + will be|a + fe'l-ing|v") },
    { sign: "+", label: "tugagan", chips: c("by + vaqt|o + ega|s + will have|a + III shakl|v") },
    { sign: "−", chips: c("Ega|s + won't have|n + III shakl|v") },
  ] },
  "b2-03": { rows: [
    { sign: "+", label: "3-tur", chips: c("If|o + had + III|v + ,|o + would have|a + III|v") },
    { sign: "+", label: "aralash", chips: c("If|o + had + III|v + ,|o + would|a + fe'l now|v") },
  ] },
  "b2-04": { rows: [
    { sign: "+", label: "davomli", chips: c("Ega|s + is / was being|a + III shakl|v") },
    { sign: "+", label: "perfect", chips: c("Ega|s + has / had been|a + III shakl|v") },
    { sign: "+", label: "modal", chips: c("Ega|s + must / can be|a + III shakl|v") },
    { sign: "+", label: "xizmat", chips: c("Ega|s + have / get|a + narsa|o + III shakl|v") },
  ] },
  "b2-05": { rows: [
    { sign: "?", label: "so'roq", chips: c("asked|a + where|o + ega|s + fe'l (orqaga)|v") },
    { sign: "?", label: "ha/yo'q", chips: c("asked|a + if / whether|o + ega|s + fe'l|v") },
    { sign: "+", label: "buyruq", chips: c("told / asked|a + kim|s + (not) to|n + fe'l|v") },
  ] },
  "b2-06": { rows: [
    { sign: "+", label: "hozir", chips: c("I wish|a + ega|s + Past Simple|v") },
    { sign: "+", label: "o'tmish", chips: c("I wish|a + ega|s + had + III|v") },
    { sign: "+", label: "norozilik", chips: c("I wish|a + boshqa ega|s + would|a + fe'l|v") },
  ] },
  "b2-07": { rows: [
    { sign: "+", label: "afsus", chips: c("should have|a + III shakl|v") },
    { sign: "+", label: "taxmin (ha)", chips: c("must have|a + III shakl|v") },
    { sign: "−", label: "taxmin (yo'q)", chips: c("can't have|n + III shakl|v") },
    { sign: "?", label: "ehtimol", chips: c("might / could have|a + III shakl|v") },
  ] },
  "b2-08": { pairs: [
    { title: "Aniqlovchi (vergulsiz)", items: [["The man who called", "→ qaysi odam?"]] },
    { title: "Qo'shimcha (vergul bilan)", items: [["My dad, who is a pilot,", "→ qo'shimcha ma'lumot"], ["…, which surprised me.", "→ butun gapga"]] },
  ] },
  "b2-09": { pairs: [
    { title: "Zidlik", items: [["although", "+ gap"], ["despite", "+ ot / -ing"], ["however,", "yangi gap"]] },
    { title: "Sabab → natija", items: [["because / since", "+ gap"], ["due to", "+ ot"], ["therefore", "natija"]] },
  ] },
};
