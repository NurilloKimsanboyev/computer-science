// Server va brauzer ikkalasida ishlatiladi (sof funksiyalar).
type R = Record<string, any>;

/** Topshiriq topshirilgan hisoblanadimi (baholanganligidan qat'i nazar)? */
export const isDone = (_a: R, s?: R | null): boolean => !!s;

export const isGraded = (s?: R | null): boolean => !!s && s.status === "graded";

/** Savollar soni (savol berilmagan bo'lsa, bitta erkin javob maydoni). */
export const answerSlots = (a: R): number => Math.max(1, (a.config?.questions ?? []).length);

export const MAX_EDITS = 10;
export const MAX_ANSWER_CHARS = 4000;
export const MAX_TOTAL_CHARS = 20000;
