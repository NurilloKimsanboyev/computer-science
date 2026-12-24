import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";

/* Kitobni bulut ovozida o'qish (Azure Speech). O'zbekcha tabiiy ovoz faqat shu xizmatda bor.
   .env: AZURE_SPEECH_KEY, AZURE_SPEECH_REGION (masalan: westeurope). Kalit bo'lmasa — bu ovozlar ro'yxatda ko'rinmaydi.
   Bepul (F0) tarifda oylik chegara tugasa Azure o'zi to'xtatadi — kutilmagan to'lov bo'lmaydi. Matn saqlanmaydi. */

export const runtime = "nodejs";
export const maxDuration = 20;
const VOICES = [
  { key: "uz-UZ-MadinaNeural", name: "Madina", note: "ayol, o'zbekcha", lang: "uz-UZ" },
  { key: "uz-UZ-SardorNeural", name: "Sardor", note: "erkak, o'zbekcha", lang: "uz-UZ" },
  { key: "ru-RU-SvetlanaNeural", name: "Svetlana", note: "ayol, ruscha", lang: "ru-RU" },
  { key: "ru-RU-DmitryNeural", name: "Dmitriy", note: "erkak, ruscha", lang: "ru-RU" },
  { key: "en-US-AvaMultilingualNeural", name: "Ava", note: "ayol, bulut", lang: "en-US" },
  { key: "en-US-AndrewMultilingualNeural", name: "Andrew", note: "erkak, bulut", lang: "en-US" },
];
const conf = () => {
  const key = process.env.AZURE_SPEECH_KEY, region = (process.env.AZURE_SPEECH_REGION || "").trim().toLowerCase();
  return key && /^[a-z0-9]+$/.test(region) ? { key, region } : null;
};
/** Bir foydalanuvchiga kunlik belgi chegarasi (taxminan 1 soat tinglash) */
const DAY = Number(process.env.TTS_DAILY_CHARS) || 50_000;
const used = new Map<string, number>();
const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  try {
    if (!conf()) return ok({ voices: [] });
    const s = await getStudent();
    return ok({ voices: s?.approved || (await getStaff()) ? VOICES : [] });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const c = conf();
    if (!c) return fail("Bulut ovozi yoqilmagan.", 503);
    const s = await getStudent(), staff = !s ? await getStaff() : null;
    if (!s && !staff) return fail("Bu ovoz uchun tizimga kiring.", 401);
    if (s && !s.approved) return fail("Hisobingiz hali tasdiqlanmagan.", 403);
    const b = await readJson(req, 6_000);
    const v = VOICES.find((x) => x.key === b?.voice), text = String(b?.text ?? "").trim();
    if (!v || !text || text.length > 900) return fail("Matn yoki ovoz noto'g'ri.");
    const who = s?.id ?? "staff";
    if (!throttle("entts:" + who, 400, 60 * 60_000)) return fail("Juda ko'p so'rov. Biroz kuting.", 429);
    const day = `${new Date().toISOString().slice(0, 10)}:${who}`, n = (used.get(day) ?? 0) + text.length;
    if (n > DAY) return fail("Bugungi bulut ovozi chegarasi tugadi. Boshqa ovozni tanlang.", 429);
    if (used.size > 5000) used.clear();
    used.set(day, n);
    const r = await fetch(`https://${c.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: { "Ocp-Apim-Subscription-Key": c.key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "unibilim" },
      body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${v.lang}"><voice name="${v.key}">${esc(text)}</voice></speak>`,
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) {
      console.warn("[entts]", r.status);
      return fail(r.status === 429 ? "Bulut ovozining oylik chegarasi tugadi. Boshqa ovozni tanlang." : "Bulut ovozi hozir ishlamadi. Boshqa ovozni tanlang.", 503);
    }
    return new Response(r.body, { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" } });
  } catch (e) {
    return serverError(e);
  }
}
