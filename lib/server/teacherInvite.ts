import { getStore } from "./store";
import { randomHex, sha, tgBot, tgEnabled } from "./telegram";

/** O'qituvchi uchun bir martalik Telegram bog'lash havolasi (24 soat). Bazada faqat xesh saqlanadi. */
export async function makeTeacherInvite(id: string): Promise<{ url: string; expires: string } | null> {
  if (!tgEnabled()) return null;
  const token = randomHex(16);
  const expires = new Date(Date.now() + 24 * 3600_000).toISOString();
  await getStore().update("teachers", { id }, { invite_hash: sha(token), invite_exp: expires });
  return { url: `https://t.me/${tgBot()}?start=tinv_${token}`, expires };
}
