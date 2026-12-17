import crypto from "crypto";
import { getStore, Row } from "./store";

/**
 * Telegram orqali bir bosishda kirish (deep-link usuli).
 *
 *  1. Sayt bir martalik token yaratadi va brauzerga maxfiy "nonce" cookie qo'yadi.
 *  2. Foydalanuvchi t.me/<bot>?start=login_<token> havolasini ochib «Start» ni bosadi.
 *  3. Bot (webhook) tokenni tasdiqlaydi: Telegram ID va ism yoziladi.
 *  4. Brauzer so'rab turadi (poll) — nonce cookie mos kelsa, sessiya ochiladi.
 *
 * Nonce cookie tufayli tasdiqlangan token faqat uni boshlagan brauzerda ishlaydi.
 */

export const TG_TTL_MS = 5 * 60_000;
export const TG_NONCE_COOKIE = "kn_tg";

export const tgToken = () => process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
export const tgBot = () => (process.env.TELEGRAM_BOT_USERNAME || "").trim().replace(/^@/, "");
export const tgEnabled = () => !!tgToken() && !!tgBot();

/** Webhook maxfiy kaliti: alohida berilmasa SESSION_SECRET dan hosil qilinadi */
export function webhookSecret(): string {
  const s = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (s) return s;
  return crypto.createHash("sha256").update("tg-webhook:" + (process.env.SESSION_SECRET || "") + tgToken()).digest("hex").slice(0, 48);
}

/** Saytning ochiq manzili: oxiridagi "/" belgilarisiz (aks holda "//api/..." bo'lib, Vercel yo'naltiradi) */
export function siteOrigin(fallback?: string): string {
  const v = (process.env.SITE_URL || fallback || "").trim();
  try {
    return new URL(v).origin;
  } catch {
    return v.replace(/\/+$/, "");
  }
}

export const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const randomHex = (n: number) => crypto.randomBytes(n).toString("hex");

export async function tgApi(method: string, body: Record<string, unknown>): Promise<any> {
  const token = tgToken();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN berilmagan");
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) throw new Error(`Telegram ${method}: ${d.description ?? r.status}`);
  return d.result;
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

function siteButton(origin: string | undefined, text = "🌐 Saytga qaytish") {
  // Telegram URL tugmalari faqat ochiq (https) manzilni qabul qiladi
  if (!origin || !/^https:\/\//.test(origin)) return undefined;
  return { inline_keyboard: [[{ text, url: origin }]] };
}

export const expired = (row: Row) => Date.now() - new Date(String(row.created_at)).getTime() > TG_TTL_MS;

type TgUser = { id: number; first_name?: string; last_name?: string; username?: string; is_bot?: boolean };
type Update = { update_id: number; message?: { chat: { id: number; type: string }; from?: TgUser; text?: string } };

/** Botga kelgan bitta yangilanishni qayta ishlaydi (webhook ham, lokal polling ham shu yerdan) */
export async function handleUpdate(u: Update): Promise<void> {
  const m = u.message;
  if (!m || !m.from || m.from.is_bot || m.chat.type !== "private") return;
  const text = (m.text ?? "").trim();
  const chat = m.chat.id;
  const login = /^\/start\s+login_([a-f0-9]{32})$/.exec(text);

  if (login) {
    const store = getStore();
    const row = await store.get("tg_logins", { token: login[1] });
    if (!row || row.status !== "pending" || expired(row)) {
      await tgApi("sendMessage", { chat_id: chat, text: "⌛ Bu kirish havolasi eskirgan yoki ishlatilgan.\n\nSaytda «Telegram orqali kirish» tugmasini qaytadan bosing." });
      return;
    }
    const name = [m.from.first_name, m.from.last_name].filter(Boolean).join(" ").trim() || m.from.username || "O'quvchi";
    await store.update("tg_logins", { token: login[1] }, {
      status: "ok",
      tg_id: String(m.from.id),
      tg_name: name.slice(0, 80),
      confirmed_at: new Date().toISOString(),
    });
    // Bir martalik «Saytga kirish» havolasi: telefonda sayt yangi oynada ochilsa ham kirish shu yerda yakunlanadi
    const origin = String(row.origin ?? "") || siteOrigin();
    const { finishCode } = await import("./tgLogin");
    const staff = row.kind === "staff";
    const url = `${origin}/kirish/tasdiq?t=${login[1]}&c=${finishCode(login[1])}`;
    await tgApi("sendMessage", {
      chat_id: chat,
      parse_mode: "HTML",
      text:
        `✅ <b>${esc(name)}</b>, kirish tasdiqlandi!\n\n` +
        `Pastdagi «${staff ? "Panelga kirish" : "Saytga kirish"}» tugmasini bosing. Kompyuterda kirgan bo'lsangiz, brauzerdagi sahifa o'zi yangilanadi.\n\n` +
        `<i>Tugma 10 daqiqa va faqat bir marta ishlaydi. Kirishni siz boshlamagan bo'lsangiz, tugmani bosmang va hech kimga yubormang.</i>`,
      reply_markup: /^https:\/\//.test(url) ? { inline_keyboard: [[{ text: staff ? "🧑‍🏫 Panelga kirish" : "✅ Saytga kirish", url }]] } : siteButton(origin),
    });
    return;
  }

  // O'qituvchining Telegram hisobini bog'lash (administrator bergan bir martalik havola)
  const tinv = /^\/start\s+tinv_([a-f0-9]{32})$/.exec(text);
  if (tinv) {
    const store = getStore();
    const t = await store.get("teachers", { invite_hash: sha(tinv[1]) });
    if (!t || !t.invite_exp || Date.parse(String(t.invite_exp)) < Date.now()) {
      await tgApi("sendMessage", { chat_id: chat, text: "⌛ Bu havola eskirgan yoki ishlatilgan. Administratordan yangisini so'rang." });
      return;
    }
    const tgId = String(m.from.id);
    const other = await store.get("teachers", { tg_id: tgId });
    if (other && other.id !== t.id) {
      await tgApi("sendMessage", { chat_id: chat, text: "Bu Telegram hisobi boshqa o'qituvchiga bog'langan." });
      return;
    }
    await store.update("teachers", { id: t.id }, { tg_id: tgId, invite_hash: null, invite_exp: null, sv: (t.sv ?? 0) + 1 });
    await tgApi("sendMessage", {
      chat_id: chat,
      parse_mode: "HTML",
      text: `✅ <b>${esc(String(t.name))}</b>, Telegram hisobingiz o'qituvchi akkauntiga bog'landi.\n\nEndi /dashboard sahifasida «Telegram orqali kirish» tugmasi bilan kirasiz.`,
      reply_markup: siteButton(siteOrigin() ? siteOrigin() + "/dashboard" : undefined, "🧑‍🏫 Panelni ochish"),
    });
    return;
  }

  // Hisobni botga ulash (Speaking natijalari va boshqa xabarlar shu chatga keladi)
  const link = /^\/start\s+link_([a-f0-9]{32})$/.exec(text);
  if (link) {
    const store = getStore();
    const row = await store.get("tg_links", { token: link[1] });
    if (!row || row.used || Date.now() - new Date(String(row.created_at)).getTime() > 10 * 60_000) {
      await tgApi("sendMessage", { chat_id: chat, text: "⌛ Bu ulash havolasi eskirgan. Saytda «Telegram'ga ulash» tugmasini qaytadan bosing." });
      return;
    }
    await store.update("tg_links", { token: link[1] }, { used: true });
    try {
      // shu Telegram boshqa hisobga ulangan bo'lsa — o'sha hisobdan ajratiladi
      const other = await store.get("students", { tg_id: String(m.from.id) });
      if (other && other.id !== row.student_id) await store.update("students", { id: other.id }, { tg_id: null });
      await store.update("students", { id: row.student_id }, { tg_id: String(m.from.id), tg_username: null });
    } catch (e) {
      await tgApi("sendMessage", { chat_id: chat, text: "Ulab bo'lmadi. Birozdan keyin qayta urinib ko'ring." });
      throw e;
    }
    await tgApi("sendMessage", { chat_id: chat, parse_mode: "HTML", text: "✅ Hisobingiz botga ulandi!\n\n🎤 Speaking imtihoni natijalari (audio, ball, xatolar va namunaviy javoblar) endi shu yerga keladi." });
    return;
  }

  // Administratorni to'lov xabarlariga ulash (Dashboard → Sozlamalar → "To'lov xabarlari")
  const adm = /^\/start\s+admin_([a-f0-9]{16})$/.exec(text);
  if (adm) {
    const { adminCode, linkAdmin } = await import("./notify");
    if (adm[1] !== adminCode()) {
      await tgApi("sendMessage", { chat_id: chat, text: "Bu havola yaroqsiz." });
      return;
    }
    const name = [m.from.first_name, m.from.last_name].filter(Boolean).join(" ").trim() || m.from.username || "Administrator";
    await linkAdmin(chat, name);
    await tgApi("sendMessage", { chat_id: chat, parse_mode: "HTML", text: "✅ <b>To'lov xabarlari ulandi.</b>\n\nO'quvchi «To'lov qildim» deb yozganda xabar shu yerga keladi." });
    return;
  }

  if (text.startsWith("/start")) {
    await tgApi("sendMessage", {
      chat_id: chat,
      parse_mode: "HTML",
      text: "👋 Assalomu alaykum! Bu <b>UniBilim</b> rasmiy boti.\n\nSaytga kirish uchun saytdagi «Telegram orqali kirish» tugmasini bosing — bot sizni bir bosishda tizimga kiritadi.",
      reply_markup: siteButton(siteOrigin(), "🎓 UniBilim'ni ochish"),
    });
    return;
  }

  await tgApi("sendMessage", { chat_id: chat, text: "Men faqat saytga kirishni tasdiqlayman. Saytdagi «Telegram orqali kirish» tugmasidan foydalaning." });
}

/**
 * Lokal ishlab chiqish uchun: webhook localhost'ga kela olmaydi, shuning uchun
 * TELEGRAM_POLLING=1 bo'lsa server yangilanishlarni o'zi so'rab oladi (getUpdates).
 */
const gp = globalThis as unknown as { __tgOffset?: number; __tgBusy?: Promise<void> | null };
export async function pumpUpdates(): Promise<void> {
  if (process.env.TELEGRAM_POLLING !== "1" || !tgToken()) return;
  if (gp.__tgBusy) return gp.__tgBusy;
  gp.__tgBusy = (async () => {
    try {
      const ups: Update[] = await tgApi("getUpdates", { offset: gp.__tgOffset ?? 0, timeout: 0, allowed_updates: ["message"] });
      for (const u of ups) {
        gp.__tgOffset = u.update_id + 1;
        try { await handleUpdate(u); } catch (e) { console.error("[telegram]", e); }
      }
    } catch (e) {
      console.error("[telegram polling]", e);
    } finally {
      gp.__tgBusy = null;
    }
  })();
  return gp.__tgBusy;
}

/**
 * Telegram Mini App (WebApp) initData imzosini tekshiradi:
 * HMAC-SHA256(key = HMAC("WebAppData", bot_token), data = "k=v" qatorlari, kalit bo'yicha tartiblangan).
 * Muddati o'tgan (maxAgeSec dan eski) yoki imzosi noto'g'ri bo'lsa — null.
 */
export function verifyWebAppInitData(initData: string, maxAgeSec = 24 * 3600): { id: string; name: string } | null {
  const token = tgToken();
  if (!token || !initData || initData.length > 4096) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  if (!hash || !/^[a-f0-9]{64}$/.test(hash)) return null;
  p.delete("hash");
  const data = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = crypto.createHmac("sha256", "WebAppData").update(token).digest();
  const calc = crypto.createHmac("sha256", secret).update(data).digest("hex");
  const a = Buffer.from(calc), b = Buffer.from(hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const at = Number(p.get("auth_date"));
  if (!at || Date.now() / 1000 - at > maxAgeSec) return null;
  try {
    const u = JSON.parse(p.get("user") ?? "") as TgUser;
    if (!u?.id || u.is_bot) return null;
    const name = [u.first_name, u.last_name].filter(Boolean).join(" ").trim() || u.username || "O'quvchi";
    return { id: String(u.id), name: name.slice(0, 80) };
  } catch {
    return null;
  }
}
