// Darsning o'zlashtirish foizi — darsga kirishning o'zi foiz bermaydi.
//  • oddiy dars: dars oxiridagi tekshiruv (test 50% + AI savol-javob va xulosa 50%; AI bo'lmasa — test)
//  • Typing mashqlari: yulduzlar (3 yulduz = 100%)
//  • amaliyot vositalari (kod maydoni, prompt laboratoriyasi, simulyator, o'yinlar) foizga kirmaydi
import { MASTERED, type Progress } from "./progressMerge";
export const MASTERED_PCT = MASTERED;

export const TOOL_PAGES = new Set(["/typing", "/typing/learn", "/typing/test", "/typing/games", "/programming/playground", "/ai/lab", "/builder"]);
export const countable = (href: string) => !TOOL_PAGES.has(href);

export function lessonScore(p: Progress, href: string): number {
  const ty = /^\/typing\/learn\/(.+)$/.exec(href);
  if (ty) return Math.round(((p.typing[ty[1]]?.stars ?? 0) / 3) * 100);
  return p.mastery?.[href]?.p ?? 0;
}
export const isMastered = (p: Progress, href: string) => lessonScore(p, href) >= MASTERED;

/** Darslar ro'yxati bo'yicha o'rtacha o'zlashtirish foizi (faqat hisobga olinadigan darslar) */
export function avgPct(p: Progress, hrefs: string[]): number {
  const list = hrefs.filter(countable);
  if (!list.length) return 0;
  return Math.round(list.reduce((n, h) => n + lessonScore(p, h), 0) / list.length);
}
export const masteredCount = (p: Progress, hrefs: string[]) => hrefs.filter((h) => countable(h) && isMastered(p, h)).length;
export const countableCount = (hrefs: string[]) => hrefs.filter(countable).length;
