import crypto from "crypto";
import { getStudent } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";
import { tgBot, tgEnabled } from "@/lib/server/telegram";
import { handle, json } from "../http";

/** Telegram holati: bot yoqilganmi, o'quvchi ulanganmi */
export async function GET() {
  try {
    const s = await getStudent();
    return json({ enabled: tgEnabled(), linked: !!s?.tg_id, bot: tgEnabled() ? tgBot() : null });
  } catch (e) {
    return handle(e);
  }
}

/** Ulash havolasi: t.me/<bot>?start=link_<token> (10 daqiqa amal qiladi) */
export async function POST() {
  try {
    const s = await getStudent();
    if (!s) return json({ error: "Tizimga kiring." }, 401);
    if (!tgEnabled()) return json({ error: "Telegram bot sozlanmagan." }, 503);
    const token = crypto.randomBytes(16).toString("hex");
    await getStore().insert("tg_links", { token, student_id: s.id, used: false, created_at: new Date().toISOString() });
    return json({ link: `https://t.me/${tgBot()}?start=link_${token}` });
  } catch (e) {
    return handle(e);
  }
}
