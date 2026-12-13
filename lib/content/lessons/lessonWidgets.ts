/**
 * Darslarga avtomatik qo'shiladigan interaktiv vidjetlar (infografikalar kabi, dars manzili bo'yicha).
 * Bazadagi dars matniga tegilmaydi: vidjet faqat ko'rsatishda qo'shiladi.
 *   at: "intro" — birinchi matn blokidan keyin
 *   at: "quiz"  — birinchi test (quiz) blokidan oldin (bo'lmasa — oxirida)
 * id: komponent nomi yoki "lab:<id>" — jonli Excel laboratoriyasi (lib/excelLabs.ts)
 */
export type WidgetId = string;
export type WidgetPlace = { id: WidgetId; at: "intro" | "quiz" };

const X = "/yonalish/excel-chuqurlashtirilgan/";
const D = "/yonalish/dasturlash-0-dan/";
export const LESSON_WIDGETS: Record<string, WidgetPlace[]> = {
  [X + "togri-jadval"]: [
    { id: "excel-table-fix", at: "intro" },
    { id: "excel-smart-table", at: "quiz" },
    { id: "lab:togri-jadval", at: "quiz" },
  ],
  [X + "formulalar-manzillar"]: [
    { id: "excel-fill-demo", at: "intro" },
    { id: "excel-ref-lab", at: "quiz" },
    { id: "excel-mult-table", at: "quiz" },
    { id: "lab:formulalar-manzillar", at: "quiz" },
  ],
  [X + "mantiqiy"]: [
    { id: "excel-if-tree", at: "intro" },
    { id: "lab:mantiqiy", at: "quiz" },
  ],
  [X + "shartli-hisob"]: [
    { id: "excel-sumifs", at: "intro" },
    { id: "lab:shartli-hisob", at: "quiz" },
  ],
  [X + "qidiruv"]: [
    { id: "excel-lookup", at: "intro" },
    { id: "lab:qidiruv", at: "quiz" },
  ],
  [X + "matn-sana"]: [
    { id: "excel-text-date", at: "intro" },
    { id: "lab:matn-sana", at: "quiz" },
  ],
  [X + "saralash-format"]: [
    { id: "excel-sort-filter", at: "intro" },
    { id: "lab:saralash-format", at: "quiz" },
  ],
  [X + "pivot"]: [{ id: "excel-pivot", at: "intro" }],
  [X + "diagramma-dashboard"]: [{ id: "excel-charts", at: "intro" }],
  [X + "loyiha-ai"]: [{ id: "lab:loyiha-ai", at: "quiz" }],
  // Dasturlash: 0 dan
  [D + "sanoq-sistemalari"]: [{ id: "cs-base", at: "quiz" }],
  [D + "sakkizlik-oltilik"]: [{ id: "cs-base", at: "quiz" }],
  [D + "morze-alifbosi"]: [{ id: "cs-morse", at: "quiz" }],
  [D + "ascii-unicode"]: [{ id: "cs-text", at: "quiz" }],
  [D + "qadimgi-shifrlar"]: [{ id: "cs-cipher", at: "quiz" }],
  [D + "zamonaviy-shifrlash"]: [{ id: "cs-hash", at: "quiz" }],
};

export type WidgetBlock = { t: "widget"; id: WidgetId };

export function withWidgets<B extends { t: string }>(blocks: B[], key: string): (B | WidgetBlock)[] {
  const list = LESSON_WIDGETS[key];
  if (!list?.length) return blocks;
  const out: (B | WidgetBlock)[] = [...blocks];
  const intro = list.filter((w) => w.at === "intro").map((w): WidgetBlock => ({ t: "widget", id: w.id }));
  const beforeQuiz = list.filter((w) => w.at === "quiz").map((w): WidgetBlock => ({ t: "widget", id: w.id }));
  if (beforeQuiz.length) {
    const q = out.findIndex((b) => b.t === "quiz");
    out.splice(q < 0 ? out.length : q, 0, ...beforeQuiz);
  }
  if (intro.length) {
    const t = out.findIndex((b) => b.t === "text");
    out.splice(t + 1, 0, ...intro);
  }
  return out;
}
