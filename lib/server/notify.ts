// To'lov xabarlari: administratorga (UniBilim boti orqali) va alohida "Hisobchi" botga.
//
// Sozlash (Vercel → Environment Variables):
//   ACCOUNTANT_BOT_TOKEN  — Hisobchi botning tokeni (BotFather'dan)
//   ADMIN_TG_CHAT_ID      — ixtiyoriy: administrator chat ID (vergul bilan bir nechta)
//   ACCOUNTANT_CHAT_ID    — ixtiyoriy: hisobchi chat ID (vergul bilan bir nechta)
// Chat ID'ni qo'lda topish shart emas: Dashboard → Sozlamalar → "To'lov xabarlari" da
// bitta havolani bosib, botga /start yuborilsa — chat avtomatik ulanadi.
import crypto from "node:crypto";
import { getStore } from "./store";
import { tgApi, tgBot, tgToken, siteOrigin } from "./telegram";
import { fmtSum } from "@/lib/plans";

type NotifyCfg = { admin_chat?: string; admin_name?: string; acct_chat?: string; acct_name?: string };
const ROW = "notify";

export const acctToken = () => process.env.ACCOUNTANT_BOT_TOKEN?.trim() || "";
const secret = () => process.env.SESSION_SECRET || "unibilim";
/** /start uchun ulash kodlari (sir kalitdan hosil qilinadi — tashqaridan taxmin qilib bo'lmaydi) */
export const adminCode = () => crypto.createHash("sha256").update("notify-admin:" + secret() + tgToken()).digest("hex").slice(0, 16);
export const acctCode = () => crypto.createHash("sha256").update("notify-acct:" + secret() + acctToken()).digest("hex").slice(0, 16);

export async function getNotify(): Promise<NotifyCfg> {
  try {
    const r = await getStore().get("settings", { id: ROW });
    return (r?.data && typeof r.data === "object" ? r.data : {}) as NotifyCfg;
  } catch {
    return {};
  }
}
export async function setNotify(patch: Partial<NotifyCfg>) {
  const cur = await getNotify();
  const next = { ...cur, ...patch };
  for (const k of Object.keys(next) as (keyof NotifyCfg)[]) if (next[k] === undefined || next[k] === "") delete next[k];
  await getStore().upsert("settings", { id: ROW, data: next }, ["id"]);
  return next;
}

const envList = (v?: string) => (v || "").split(",").map((x) => x.trim()).filter(Boolean);

/** Hisobchi bot API */
export async function acctApi(method: string, body: Record<string, unknown> = {}): Promise<any> {
  const token = acctToken();
  if (!token) throw new Error("ACCOUNTANT_BOT_TOKEN berilmagan");
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) throw new Error(`Hisobchi bot ${method}: ${d.description ?? r.status}`);
  return d.result;
}

/** Hisobchi botga "/start <kod>" yuborgan chatni topib ulaydi (webhook kerak emas — getUpdates) */
export async function linkAccountant(): Promise<{ ok: boolean; name?: string; error?: string }> {
  if (!acctToken()) return { ok: false, error: "Vercel'da ACCOUNTANT_BOT_TOKEN o'rnatilmagan." };
  let ups: any[] = [];
  try {
    ups = await acctApi("getUpdates", { limit: 100, timeout: 0, allowed_updates: ["message"] });
  } catch (e) {
    const m = String((e as Error).message);
    if (/webhook/i.test(m)) return { ok: false, error: "Hisobchi botda webhook o'rnatilgan. Uni o'chiring (deleteWebhook) yoki chat ID'ni ACCOUNTANT_CHAT_ID ga yozing." };
    return { ok: false, error: m };
  }
  const code = acctCode();
  const hit = [...ups].reverse().find((u) => (u.message?.text ?? "").trim() === `/start ${code}`);
  if (!hit) return { ok: false, error: "Botga havola orqali /start yuborilmagan. Havolani bosing, botda «Start»ni bosing va qayta tekshiring." };
  const chat = hit.message.chat;
  const name = [chat.first_name, chat.last_name].filter(Boolean).join(" ") || chat.title || chat.username || String(chat.id);
  await setNotify({ acct_chat: String(chat.id), acct_name: name });
  // o'qilgan yangilanishlarni tozalash
  await acctApi("getUpdates", { offset: hit.update_id + 1, timeout: 0 }).catch(() => {});
  await acctApi("sendMessage", { chat_id: chat.id, parse_mode: "HTML", text: "✅ <b>Hisobchi bot ulandi.</b>\n\nUniBilim'dagi barcha to'lov xabarlari va ularning tasdiqlanishi shu yerga keladi." }).catch(() => {});
  return { ok: true, name };
}

/** Administratorni asosiy bot orqali ulash (telegram.ts dagi /start admin_<kod> shu yerni chaqiradi) */
export async function linkAdmin(chatId: number, name: string) {
  await setNotify({ admin_chat: String(chatId), admin_name: name });
}

export async function notifyTargets() {
  const cfg = await getNotify();
  const admin = [...new Set([...envList(process.env.ADMIN_TG_CHAT_ID), ...(cfg.admin_chat ? [cfg.admin_chat] : [])])];
  const acct = [...new Set([...envList(process.env.ACCOUNTANT_CHAT_ID), ...(cfg.acct_chat ? [cfg.acct_chat] : [])])];
  return { admin, acct, cfg };
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const when = (iso?: string) =>
  new Date(Date.parse(iso || "") || Date.now()).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const phone = (p: string) => (p && /^\d{12}$/.test(p) ? `+${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 8)} ${p.slice(8, 10)} ${p.slice(10)}` : p || "—");

export type PayInfo = { id: string; kind: string; months: number; amount: number; note: string; created_at?: string; status?: string; admin_note?: string };
export type WhoInfo = { name: string; phone: string; tg_username?: string | null };

export const payLabel = (p: { kind: string; months: number }, trackTitle?: string | null) =>
  p.kind === "track" ? `⭐ Kurs: ${trackTitle ?? "—"}` : p.kind === "pro" ? `💎 Maxsus tarif · ${p.months} oy` : p.kind === "sat" ? `🎓 SAT · ${p.months} oy` : /^speak\d+$/.test(p.kind) ? `🎤 Speaking · kuniga ${p.kind.slice(5)} ta · ${p.months} oy` : `⚡ Obuna · ${p.months} oy`;

async function sendAll(list: string[], via: "admin" | "acct", text: string, withButton: boolean) {
  const origin = siteOrigin();
  const reply_markup = withButton && /^https:\/\//.test(origin) ? { inline_keyboard: [[{ text: "📋 To'lovlarni ochish", url: `${origin}/dashboard?tab=payments` }]] } : undefined;
  const send = via === "admin" ? (b: Record<string, unknown>) => tgApi("sendMessage", b) : (b: Record<string, unknown>) => acctApi("sendMessage", b);
  await Promise.allSettled(list.map((chat_id) => send({ chat_id, parse_mode: "HTML", text, reply_markup, disable_web_page_preview: true })));
}

/** Yangi to'lov xabari: administrator va hisobchiga. Xato bo'lsa ham to'lov saqlanadi (xabar — qo'shimcha). */
export async function notifyNewPayment(p: PayInfo, who: WhoInfo, trackTitle?: string | null) {
  try {
    const { admin, acct } = await notifyTargets();
    const text =
      `💳 <b>Yangi to'lov xabari</b>\n\n` +
      `👤 ${esc(who.name)}${who.tg_username ? ` (@${esc(who.tg_username)})` : ""}\n` +
      `📞 ${esc(phone(who.phone))}\n` +
      `📦 ${esc(payLabel(p, trackTitle))}\n` +
      `💰 <b>${esc(fmtSum(p.amount))}</b>\n` +
      `📝 ${esc(p.note || "—")}\n` +
      `🕒 ${when(p.created_at)}\n\n` +
      `⏳ Holat: tekshirilmoqda · ID: <code>${esc(String(p.id).slice(0, 8))}</code>`;
    const jobs: Promise<unknown>[] = [];
    if (admin.length && tgToken()) jobs.push(sendAll(admin, "admin", text, true));
    if (acct.length && acctToken()) jobs.push(sendAll(acct, "acct", text, false));
    await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 6000))]);
  } catch {
    /* xabar yuborilmasa ham to'lov saqlangan */
  }
}

/** To'lov qarori (tasdiqlandi / rad etildi): hisobchiga va (Telegram ulangan bo'lsa) o'quvchiga */
export async function notifyDecision(p: PayInfo, who: WhoInfo & { tg_id?: string | null }, trackTitle?: string | null, until?: string | null) {
  try {
    const { acct } = await notifyTargets();
    const ok = p.status === "approved";
    const text =
      `${ok ? "✅ <b>To'lov tasdiqlandi</b>" : "❌ <b>To'lov rad etildi</b>"}\n\n` +
      `👤 ${esc(who.name)} · 📞 ${esc(phone(who.phone))}\n` +
      `📦 ${esc(payLabel(p, trackTitle))}\n` +
      `💰 <b>${esc(fmtSum(p.amount))}</b>\n` +
      (until ? `📅 Muddat: ${when(until).slice(0, 10)} gacha\n` : "") +
      (p.admin_note ? `💬 ${esc(p.admin_note)}\n` : "") +
      `🕒 ${when()} · ID: <code>${esc(String(p.id).slice(0, 8))}</code>`;
    const jobs: Promise<unknown>[] = [];
    if (acct.length && acctToken()) jobs.push(sendAll(acct, "acct", text, false));
    if (who.tg_id && tgToken()) {
      const st =
        (ok ? `✅ <b>To'lovingiz tasdiqlandi!</b>\n\n📦 ${esc(payLabel(p, trackTitle))}` + (until ? `\n📅 ${when(until).slice(0, 10)} gacha faol` : "") : `❌ <b>To'lovingiz tasdiqlanmadi.</b>\n\n${esc(p.admin_note || "To'lov topilmadi")}`) +
        `\n\nSavollar bo'lsa, administratorga yozing.`;
      jobs.push(tgApi("sendMessage", { chat_id: who.tg_id, parse_mode: "HTML", text: st }).catch(() => {}));
    }
    await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 6000))]);
  } catch {
    /* e'tiborsiz */
  }
}

export async function acctBotName(): Promise<string | null> {
  if (!acctToken()) return null;
  try {
    const me = await acctApi("getMe");
    return me?.username ?? null;
  } catch {
    return null;
  }
}
export const mainBotName = () => tgBot();
