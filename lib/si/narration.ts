// SI ustoz uchun nutq ssenariysi: dars bloklaridan (va qo'shimcha faktlardan) gapma-gap ketma-ketlik.
import type { SiBlock, SiLesson } from "./types";
import { SI_EXTRAS } from "./extras";
import { expandSI } from "./uzSpeech";

export type Seg = {
  text: string; // ekranda subtitr sifatida ko'rinadigan matn
  block: number | null; // qaysi blok yoritiladi (null — kirish/xulosa)
  item?: number; // infografikaning qaysi bandi
  extra?: boolean; // matnda yo'q qo'shimcha ma'lumot
};

/** Markdown belgilarini olib tashlaydi (nutq va subtitr uchun) */
export function plain(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " (ekrandagi jadvalga qarang) ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^#{1,4}\s+(.*)$/gm, "$1.")
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, "")
    .replace(/\p{Extended_Pictographic}️?/gu, "")
    .replace(/[❌✅]/g, "")
    .replace(/\s*\n+\s*/g, " ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Uzun matnni ~200 belgilik gap guruhlariga bo'ladi */
export function sentences(t: string, max = 200): string[] {
  const parts = t.match(/[^.!?]+[.!?]*["»)]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [t];
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if (cur && (cur + " " + p).length > max) {
      out.push(cur);
      cur = p;
    } else cur = cur ? cur + " " + p : p;
  }
  if (cur) out.push(cur);
  return out;
}

const LEAD: Partial<Record<SiBlock["t"], string>> = {
  analogy: "Keling, hayotiy o'xshatish bilan tushuntiray. ",
  example: "Endi misol bilan ko'ramiz. ",
  fact: "Qiziq fakt: ",
  warn: "Diqqat qiling! ",
};

export function blockSegs(b: SiBlock, i: number): Seg[] {
  if (b.t === "anim") {
    const s: Seg[] = [];
    if (b.spec.title) s.push({ block: i, text: `Infografikaga qarang: ${b.spec.title}.` });
    b.spec.items.forEach((it, k) => {
      const body = b.spec.kind === "compare" ? `${it.label}: ${b.spec.a ?? "A"} — ${it.a ?? ""}, ${b.spec.b ?? "B"} — ${it.b ?? ""}.` : `${it.label}. ${it.text ?? ""}`;
      s.push({ block: i, item: k, text: plain(body) });
    });
    return s;
  }
  if (b.t === "widget") return [{ block: i, text: `Endi o'zingiz sinab ko'ring: ${b.title ?? "interaktiv tajriba"}. Tugmalarni bosib, natija qanday o'zgarishini kuzating.` }];
  const lead = LEAD[b.t] ?? "";
  const title = b.t === "example" && b.title ? plain(b.title) + ". " : "";
  return sentences(lead + title + plain(b.md)).map((text) => ({ block: i, text }));
}

/** Dars (yoki chuqurroq tushuntirish) uchun to'liq ssenariy */
export function buildNarration(lesson: SiLesson, blocks: SiBlock[], mode: "learn" | "remedial"): Seg[] {
  const segs: Seg[] = [];
  if (mode === "learn") {
    segs.push({ block: null, text: `Salom! Men SI ustozman. Bugun «${lesson.title}» mavzusini birga o'rganamiz.` });
    segs.push({ block: null, text: `Dars maqsadi: ${lesson.goal}` });
  } else {
    segs.push({ block: null, text: "Hechqisi yo'q, keling, mavzuni boshqacha, soddaroq tushuntiraman. Diqqat bilan tinglang." });
  }
  const extras = mode === "learn" ? SI_EXTRAS[lesson.id] ?? [] : (SI_EXTRAS[lesson.id] ?? []).slice(0, 1);
  // qo'shimcha faktlar bloklar orasiga teng taqsimlanadi
  const at = new Map<number, string[]>();
  extras.forEach((x, j) => {
    const pos = Math.min(blocks.length - 1, Math.floor(((j + 1) * blocks.length) / (extras.length + 1)));
    at.set(pos, [...(at.get(pos) ?? []), x]);
  });
  blocks.forEach((b, i) => {
    segs.push(...blockSegs(b, i));
    for (const x of at.get(i) ?? []) segs.push(...sentences(x).map((text, k) => ({ block: null, extra: true, text: k === 0 ? `Qo'shimcha ma'lumot: ${text}` : text })));
  });
  segs.push({
    block: null,
    text: mode === "learn" ? "Ajoyib! Endi asosiy atamalarni takrorlaymiz va bilimingizni test bilan tekshiramiz. Omad!" : "Endi yangi savollar bilan qayta tekshiramiz. Ishonaman, bu safar albatta uddalaysiz!",
  });
  return segs.map((x) => ({ ...x, text: expandSI(x.text) }));
}

/** Darsda ko'rsatiladigan bloklar (tushuntirish chuqurligiga qarab) */
export function learnBlocksFor(lesson: SiLesson, depth: "short" | "normal" | "deep"): SiBlock[] {
  const base = depth === "deep" ? [...lesson.blocks, ...lesson.remedial.filter((b) => b.t === "example")] : lesson.blocks;
  return depth === "short" ? base.filter((b) => b.t !== "analogy" && b.t !== "fact") : base;
}

export function termsNarration(lesson: SiLesson): Seg[] {
  return [
    { block: null, text: "Endi asosiy atamalarni takrorlaymiz. Har birini avval o'zingiz eslashga harakat qiling, keyin kartani bosing." },
    ...lesson.terms.map((t) => ({ block: null, text: `${t.term} — ${t.def}` })),
    { block: null, text: "Tayyormisiz? Unda «Bilimni tekshirish» tugmasini bosing!" },
  ].map((x) => ({ ...x, text: expandSI(x.text) }));
}

/** Kursdagi barcha nutq bo'laklari (ovoz yozish uchun, takrorlarsiz) */
export function allNarrationTexts(lessons: SiLesson[]): string[] {
  const out = new Set<string>();
  for (const l of lessons) {
    for (const d of ["short", "normal", "deep"] as const) for (const s of buildNarration(l, learnBlocksFor(l, d), "learn")) out.add(s.text.trim());
    for (const s of buildNarration(l, l.remedial, "remedial")) out.add(s.text.trim());
    for (const s of termsNarration(l)) out.add(s.text.trim());
  }
  return [...out];
}
