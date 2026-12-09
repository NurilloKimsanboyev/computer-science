// Grammatika infografikasi: formula qatorlari, vaqt chizig'i va juftliklar.
// Chip turi: s — ega, a — yordamchi fe'l, v — asosiy fe'l, n — inkor, o — qolgan qism
export type Chip = [string, "s" | "a" | "v" | "n" | "o"];
export type Viz = {
  rows?: { sign: "+" | "−" | "?"; label?: string; chips: Chip[] }[];
  time?: "habit" | "now" | "past" | "future" | "perfect";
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
};
