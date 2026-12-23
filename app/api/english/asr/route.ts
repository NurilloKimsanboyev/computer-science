import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, serverError } from "@/lib/server/http";
import { EXT } from "@/lib/server/speaking/files";
import { serverAsrEnabled, transcribeBytes } from "@/lib/server/speaking/asr";

/* Gapirish zonasi va AI ustoz: qisqa ovozli javobni matnga o'girish (Whisper).
   Faqat brauzerda nutqni tanish bo'lmaganda (Telegram Mini App) ishlatiladi. Audio SAQLANMAYDI. */

export const maxDuration = 30;
const MAX = 1_200_000; // ~1 daqiqa

export async function POST(req: Request) {
  try {
    const s = await getStudent();
    const staff = !s ? await getStaff() : null;
    if (!s && !staff) return fail("Mikrofon bilan gapirish uchun tizimga kiring.", 401);
    if (s && !s.approved) return fail("Hisobingiz hali tasdiqlanmagan.", 403);
    if (!serverAsrEnabled()) return fail("Ovozni matnga o'girish hozircha yoqilmagan. Javobni yozib yuboring.", 503);
    if (!throttle("enasr:" + (s?.id ?? "staff"), 40, 10 * 60_000)) return fail("Juda ko'p so'rov. Biroz kuting.", 429);
    const type = (req.headers.get("content-type") || "").split(";")[0].trim();
    const ext = EXT[type];
    if (!ext) return fail("Noto'g'ri audio.");
    if (Number(req.headers.get("content-length") || 0) > MAX) return fail("Yozuv juda uzun: 1 daqiqagacha gapiring.", 413);
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (!bytes.length || bytes.length > MAX) return fail("Yozuv bo'sh yoki juda uzun.");
    const hint = (new URL(req.url).searchParams.get("hint") ?? "").slice(0, 300);
    const r = await transcribeBytes(bytes, type, ext, hint, 15_000);
    if (!r) return fail("Ovozni matnga o'girib bo'lmadi. Qayta urinib ko'ring.", 502);
    return ok({ text: r.text });
  } catch (e) {
    return serverError(e);
  }
}
