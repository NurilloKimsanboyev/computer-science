// Dars oxiridagi tekshiruv: test savollari va darsning asosiy fikrlari (AI savol-javob va xulosani baholash uchun)
export type CheckQ = { q: string; o: string[]; a: number; why: string };
export type CheckDef = { points: string[]; qs: CheckQ[] };
/** ixcham yozish: q("savol", ["A","B","C","D"], 1, "izoh") */
export const q = (question: string, o: string[], a: number, why: string): CheckQ => ({ q: question, o, a, why });
