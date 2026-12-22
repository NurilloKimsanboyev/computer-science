// Nutqni matnga o'girishni yaxshilash (brauzer transkripti xato qiladi: "country" → "counter", "winter" → "Windsor").
//
// 1-yo'l — WHISPER (faqat Telegram Mini App): Telegram ichida brauzerning nutqni tanish xizmati yo'q,
//    shuning uchun javob yuklangan zahoti serverda Whisper bilan matnga o'giriladi. Oddiy brauzerda ishlatilmaydi.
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

/** text === "" — audio tinglandi, lekin nutq yo'q (jim yozuv) */
export type ServerAsr = { text: string };

const flat = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
/** Whisper jim yozuvda o'zidan "to'qib" chiqaradigan iboralar */
const PHANTOM = new Set(["thank you", "thank you very much", "thank you so much", "thanks for watching", "thank you for watching", "you", "bye", "bye bye", "okay", "so", "please subscribe"]);
/** Tutilishlar (um, uh) ham yozilsin — ravonlik bahosi haqiqiy bo'ladi (Whisper prompt uslubga ergashadi) */
const STYLE = "Umm, let me think like, hmm... Okay, here's what I'm, like, thinking.";

/** Jimlik bo'laklari, to'qilgan iboralar va qaytarib aytilgan ko'rsatmani tashlaydi */
export function cleanTranscript(j: any, hint: string): string {
  const segs: any[] = Array.isArray(j?.segments) ? j.segments : [];
  const text = (segs.length
    ? segs.filter((x) => !(Number(x?.no_speech_prob) > 0.6 && Number(x?.avg_logprob) < -0.7)).map((x) => String(x?.text ?? "")).join(" ")
    : String(j?.text ?? "")
  ).replace(/\s+/g, " ").trim();
  const f = flat(text);
  if (!f || PHANTOM.has(f)) return "";
  // jim audioda model berilgan ko'rsatmaning o'zini qaytarishi mumkin
  if (flat(STYLE).includes(f) || (f.split(" ").length > 3 && flat(hint) === f)) return "";
  return text;
}

/** Audio → matn (Whisper). null — xizmat ishlamadi yoki kalit yo'q; keyinroq qayta urinish mumkin. */
export async function transcribeBytes(bytes: Uint8Array, type: string, ext: string, hint: string, timeoutMs = 20_000): Promise<ServerAsr | null> {
  const key = process.env.ASR_API_KEY;
  if (!key) return null;
  if (bytes.byteLength < 2000) return { text: "" };
  const until = Date.now() + timeoutMs;
  for (let attempt = 0; attempt < 2; attempt++) {
    const form = new FormData();
    form.append("file", new Blob([bytes as BlobPart], { type }), `answer.${ext}`);
    form.append("model", MODEL());
    form.append("language", "en");
    form.append("response_format", "verbose_json");
    form.append("temperature", "0");
    // Whisper "prompt" — mavzu lug'ati (224 tokengacha); savol va rasm izohlari eng yaxshi ishora
    form.append("prompt", `${hint.slice(0, 550)} ${STYLE}`.trim());
    try {
      const r = await fetch(`${URL_()}/audio/transcriptions`, { method: "POST", headers: { authorization: `Bearer ${key}` }, body: form, signal: AbortSignal.timeout(Math.max(3000, until - Date.now())) });
      if (r.ok) return { text: cleanTranscript(await r.json(), hint) };
      console.warn("[speaking-asr] server ASR xatosi", r.status, (await r.text().catch(() => "")).slice(0, 200));
      if (r.status !== 429 && r.status < 500) return null; // kalit yoki format xatosi — qayta urinish foydasiz
      const pause = Math.min(6000, Math.max(1000, (Number(r.headers.get("retry-after")) || 1.5) * 1000));
      if (Date.now() + pause + 4000 > until) return null;
      await new Promise((ok) => setTimeout(ok, pause));
    } catch (e) {
      console.warn("[speaking-asr] server ASR ishlamadi", (e as Error)?.message);
      if (Date.now() + 4000 > until) return null;
    }
  }
  return null;
}

/** Saqlangan javobni matnga o'giradi (yuklash paytida o'girilmagan bo'lsa — baholashdan oldin) */
export async function transcribeAudio(audioKey: string, hint: string, timeoutMs = 20_000): Promise<ServerAsr | null> {
  if (!serverAsrEnabled()) return null;
  const a = await getAudio(audioKey);
  return a ? transcribeBytes(a.bytes, a.type, audioKey.split(".").pop() || "webm", hint, timeoutMs) : null;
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
