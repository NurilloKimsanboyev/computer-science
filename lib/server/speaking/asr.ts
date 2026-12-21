// Nutqni matnga o'girishni yaxshilash (brauzer transkripti xato qiladi: "country" → "counter", "winter" → "Windsor").
//
// 1-yo'l — SERVERDA QAYTA TANISH (ixtiyoriy, eng aniq): saqlangan audio Whisper modeliga yuboriladi.
//    OpenAI'ga mos /audio/transcriptions API: standart — Groq (whisper-large-v3-turbo, juda tez va arzon),
//    ASR_API_URL bilan OpenAI yoki boshqa mos xizmatga o'tkaziladi. Kalit bo'lmasa — bu qadam o'tkazib yuboriladi.
//    Savol matni "prompt" sifatida beriladi — model mavzu so'zlarini (seasons, winter, country…) to'g'ri yozadi.
//
// 2-yo'l — AI TUZATISH (har doim, kalit kerak emas): brauzer transkriptidagi kontekstga mutlaqo to'g'ri kelmaydigan,
//    talaffuzi o'xshash so'zlar (counter→country) savol va gap mazmuniga qarab tiklanadi. O'quvchining haqiqiy
//    grammatik va leksik xatolari TEGILMAYDI — aks holda baho noto'g'ri yuqori chiqadi.
import { getAudio } from "./files";

const URL_ = () => (process.env.ASR_API_URL || "https://api.groq.com/openai/v1").replace(/\/$/, "");
const MODEL = () => process.env.ASR_MODEL || "whisper-large-v3-turbo";
export const serverAsrEnabled = () => !!process.env.ASR_API_KEY;

export type ServerAsr = { text: string; confidence: number | null };

/** Bitta javob audiosini Whisper bilan matnga o'giradi. Xato yoki kalit yo'q bo'lsa — null (brauzer matni qoladi). */
export async function transcribeAudio(audioKey: string, hint: string, timeoutMs = 20_000): Promise<ServerAsr | null> {
  const key = process.env.ASR_API_KEY;
  if (!key) return null;
  const a = await getAudio(audioKey);
  if (!a || a.bytes.byteLength < 2000) return null;
  const ext = audioKey.split(".").pop() || "webm";
  const form = new FormData();
  form.append("file", new Blob([a.bytes as BlobPart], { type: a.type }), `answer.${ext}`);
  form.append("model", MODEL());
  form.append("language", "en");
  form.append("response_format", "verbose_json");
  form.append("temperature", "0");
  // Whisper "prompt" — mavzu lug'ati (224 tokengacha); savol va rasm izohlari eng yaxshi ishora
  if (hint) form.append("prompt", hint.slice(0, 600));
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(`${URL_()}/audio/transcriptions`, { method: "POST", headers: { authorization: `Bearer ${key}` }, body: form, signal: ctl.signal });
    if (!r.ok) {
      console.warn("[speaking-asr] server ASR xatosi", r.status, (await r.text().catch(() => "")).slice(0, 200));
      return null;
    }
    const j: any = await r.json();
    const text = String(j?.text ?? "").replace(/\s+/g, " ").trim();
    if (!text) return null;
    // segmentlarning o'rtacha log-ehtimoli → 0..1 ishonch (faqat ma'lumot uchun)
    const segs: any[] = Array.isArray(j?.segments) ? j.segments : [];
    const lp = segs.map((s) => Number(s?.avg_logprob)).filter(Number.isFinite);
    const confidence = lp.length ? Math.round(Math.exp(lp.reduce((x, y) => x + y, 0) / lp.length) * 100) / 100 : null;
    return { text, confidence };
  } catch (e) {
    console.warn("[speaking-asr] server ASR ishlamadi", (e as Error)?.message);
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** AI tuzatish uchun ko'rsatma (Haiku, "low" effort, qisqa javob) */
export const REPAIR_SYSTEM = `You clean up automatic speech-recognition (ASR) transcripts of English answers spoken by Uzbek learners in a speaking exam.
The browser recogniser sometimes replaces a word the candidate said with a different word that SOUNDS similar but makes no sense in context
(e.g. "country" → "counter", "winter" → "Windsor", "my city" → "my Account", "Samarkand" → "some are can"). Your job is to undo ONLY such misrecognitions.

RULES — follow strictly:
1. Fix a word or short phrase only when BOTH are true: (a) it is clearly nonsensical or off-topic in this sentence and question, and
   (b) a phonetically similar word/phrase fits naturally. Use the question, the pictures and the rest of the answer as context.
2. NEVER fix the candidate's own language mistakes: wrong tense ("I go there yesterday"), missing articles or plurals ("four season"),
   wrong prepositions, word order, a real but imprecise word choice ("the middle Asia"), repetitions. These are what the examiner must grade.
   When unsure whether it is a recognition glitch or a learner mistake — leave it unchanged.
3. Do not add, remove or reorder ideas. Do not add punctuation or capitals beyond what is needed for proper nouns. Keep fillers as they are.
4. Report every change in "fixes" as {heard, meant} with the exact original words.
Return ONLY by calling the submit_repair tool.`;

export const REPAIR_TOOL = {
  name: "submit_repair",
  description: "Submit the repaired transcript and the list of fixes.",
  input_schema: {
    type: "object",
    properties: {
      text: { type: "string" },
      fixes: { type: "array", items: { type: "object", properties: { heard: { type: "string" }, meant: { type: "string" } }, required: ["heard", "meant"] } },
    },
    required: ["text", "fixes"],
  },
};

/** AI tuzatgan matn ishonchlimi: so'zlar soni deyarli o'zgarmagan bo'lishi kerak (qayta yozib yuborilmagan) */
export function repairLooksSafe(before: string, after: string, fixes: { heard: string; meant: string }[]): boolean {
  const w = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  const a = w(before), b = w(after);
  if (!b || Math.abs(a - b) > Math.max(3, a * 0.12)) return false;
  return fixes.length <= Math.max(2, Math.ceil(a / 12));
}
