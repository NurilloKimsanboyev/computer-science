export type Question = { q: string; ref: string };

/**
 * Savollar matni. Bo'sh qator bilan ajratilgan bloklar; 1-qator — savol,
 * "Namuna:" bilan boshlangan qatorlar — namuna javob (faqat ustozga ko'rinadi).
 *
 *   Protsessor nima va nima uchun kerak?
 *   Namuna: CPU kompyuterning "miyasi", buyruqlarni bajaradi.
 *
 *   RAM va SSD farqini tushuntiring.
 */
export function parseQuestions(text: string): { questions: Question[]; errors: string[] } {
  const questions: Question[] = [];
  const errors: string[] = [];
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  blocks.forEach((b, i) => {
    const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
    const q: string[] = [];
    const ref: string[] = [];
    let inRef = false;
    for (const l of lines) {
      const m = l.match(/^(namuna|javob|ref)\s*[:：]\s*(.*)$/i);
      if (m) {
        inRef = true;
        if (m[2]) ref.push(m[2]);
      } else (inRef ? ref : q).push(l);
    }
    const question = q.join("\n").replace(/^\d+\s*[.)]\s*/, "").trim();
    if (!question) return void errors.push(`${i + 1}-blok: savol matni yo'q.`);
    if (question.length > 500) return void errors.push(`${i + 1}-savol 500 belgidan oshmasin.`);
    questions.push({ q: question, ref: ref.join("\n").trim().slice(0, 2000) });
  });
  if (questions.length > 30) errors.push("Savollar 30 tadan oshmasin.");
  return { questions, errors };
}

export const questionsToText = (qs: Question[]) => qs.map((x) => (x.ref ? `${x.q}\nNamuna: ${x.ref}` : x.q)).join("\n\n");
