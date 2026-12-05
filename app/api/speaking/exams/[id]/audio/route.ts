import { canSee, getExam, HttpError, viewer } from "@/lib/server/speaking/exams";
import { EXT, getAudio, putAudio } from "@/lib/server/speaking/files";
import { handle, json } from "../../../http";

type P = { params: Promise<{ id: string }> };
const MAX = 8 * 1024 * 1024;

/** Bitta javob audiosini yuklash: PUT ?name=01-p11-1.mp3 (tana — audio fayl) */
export async function PUT(req: Request, { params }: P) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const e = await getExam((await params).id);
    if (!e || !canSee(v, e)) throw new HttpError(404, "Test topilmadi");
    if (e.status !== "recording") throw new HttpError(409, "Test allaqachon yakunlangan.");
    const name = new URL(req.url).searchParams.get("name") ?? "";
    const type = (req.headers.get("content-type") || "").split(";")[0].trim();
    const ext = EXT[type];
    if (!ext || !new RegExp(`^[0-9]{2}-p(11|12|2|3)-[1-3]\\.${ext}$`).test(name)) throw new HttpError(400, "Noto'g'ri fayl.");
    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX) throw new HttpError(413, "Fayl juda katta.");
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (!bytes.length || bytes.length > MAX) throw new HttpError(400, "Fayl bo'sh yoki juda katta.");
    const key = `${e.id}/${name}`;
    await putAudio(key, bytes, type);
    return json({ url: key });
  } catch (e) {
    return handle(e);
  }
}

/** Audio tinglash: GET ?i=0 (faqat egasi va ustoz) */
export async function GET(req: Request, { params }: P) {
  try {
    const v = await viewer();
    if (!v) throw new HttpError(401, "Tizimga kiring.");
    const e = await getExam((await params).id);
    if (!e || !canSee(v, e)) throw new HttpError(404, "Test topilmadi");
    const i = Number(new URL(req.url).searchParams.get("i"));
    const key = e.items[i]?.audioUrl;
    const f = key ? await getAudio(key) : null;
    if (!f) throw new HttpError(404, "Audio topilmadi");
    return new Response(f.bytes as BodyInit, { headers: { "Content-Type": f.type, "Cache-Control": "private, max-age=3600", "Content-Length": String(f.bytes.length) } });
  } catch (e) {
    return handle(e);
  }
}
