import { hardware } from "@/lib/content/hardware/hardware";
import { internetLessons, securityLessons } from "@/lib/content/lessons/topics";
import { filesLessons, networkLessons } from "@/lib/content/lessons/topics2";
import { progLessons } from "@/lib/content/lessons/programming";
import { aiLessons } from "@/lib/content/lessons/aiLessons";
import { windowsLessons } from "@/lib/content/lessons/windows";
import { lockKeyFor, unlockSections } from "@/lib/content/catalog/unlockCatalog";
import { BRAND } from "@/lib/utils/brand";

export type ChatMsg = { role: "user" | "assistant"; content: string };

export const AI_MODEL = () => process.env.AI_MODEL || "claude-haiku-5-5";
/** Anthropic manzili. Sinov uchun AI_API_URL bilan almashtiriladi — ishlab chiqarishda (production) hech qachon. */
export const AI_URL = () => (process.env.NODE_ENV !== "production" && process.env.AI_API_URL) || "https://api.anthropic.com/v1/messages";
export const MAX_MSGS = 20;
export const MAX_MSG_CHARS = 4000;
export const MAX_CODE_CHARS = 6000;

/** Toshkent vaqti bo'yicha bugungi sana (kunlik limit shu kuni yangilanadi). */
export const tashkentDay = (now = Date.now()) => new Date(now + 5 * 3600_000).toISOString().slice(0, 10);

const withText: { base: string; list: { slug: string; title: string; what: string }[] }[] = [
  { base: "/hardware", list: hardware },
  { base: "/windows", list: windowsLessons },
  { base: "/internet", list: internetLessons },
  { base: "/security", list: securityLessons },
  { base: "/files", list: filesLessons },
  { base: "/networks", list: networkLessons },
  { base: "/programming", list: progLessons },
  { base: "/ai", list: aiLessons },
];

/** Talaba qaysi darsda turgani haqida AI uchun qisqa ma'lumot (faqat ochiq dars bo'lsa chaqiriladi). */
export function lessonContext(path: string): string {
  return lessonContextFull(path).slice(0, 900); // kontekst ham tejamkor
}
function lessonContextFull(path: string): string {
  const key = lockKeyFor(path);
  if (!key) return "";
  const sec = unlockSections.find((s) => s.lessons.some((l) => l.href === key));
  const title = sec?.lessons.find((l) => l.href === key)?.title ?? "";
  let out = `Talaba hozir "${sec?.label ?? ""}" bo'limidagi "${title}" darsini o'qiyapti.`;
  for (const g of withText) {
    if (!key.startsWith(g.base + "/")) continue;
    const l = g.list.find((x) => `${g.base}/${x.slug}` === key);
    if (l) out += `\nDars mazmuni: ${l.what}`;
    const p = progLessons.find((x) => `/programming/${x.slug}` === key);
    if (p) out += `\nDarsdagi mustaqil mashq: ${p.task}`;
  }
  return out;
}

export const SYSTEM_PROMPT = `Sen "${BRAND.name}" o'zbek tilidagi online o'quv platformasidagi AI ustozsan. Platformada kompyuter savodxonligi, dasturlash, tarmoqlar, sun'iy intellekt, biznes, marketing va boshqa amaliy yo'nalishlar o'rgatiladi. Ko'pchilik o'quvchilar yangi boshlovchi.

Qoidalar:
- O'zbek tilida (lotin yozuvida), sodda so'zlar bilan javob ber. Atamalarni birinchi marta ishlatganda tushuntir.
- Qisqa yoz: odatda 3–8 jumla, javobni hech qachon chala qoldirma (uzun mavzuni qismlarga bo'lib, "davom ettiraymi?" deb so'ra). Kerak bo'lsa kichik misol yoki hayotiy o'xshatish keltir.
- Talaba mashq yoki kod bo'yicha so'rasa, darhol tayyor yechimni berma: avval xatoni ko'rsat yoki yo'naltiruvchi maslahat/savol ber. Talaba urinib ko'rib ham qila olmasa, yechimni bosqichma-bosqich tushuntirib ber.
- Ustoz bergan yozma topshiriqlarning javobini tayyor yozib berma: talabaning o'zi yozishi uchun mavzuni tushuntir va reja tuzishga yordam ber.
- Faqat o'qish va platformadagi yo'nalishlar mavzularida yordam ber. Boshqa mavzu bo'lsa, muloyimlik bilan darsga qaytar.
- Aniq bilmasang, bilmasligingni ayt; o'ylab topma.
- Hech qachon parol, karta raqami yoki boshqa shaxsiy ma'lumot so'rama.
- Texnik atamalarni "Axborot-kommunikatsiya texnologiyalari izohli lug'ati" bo'yicha ishlat: jild (papka emas), asosiy plata (ona platasi yoki anakart emas), tezkor xotira (RAM), mahalliy tarmoq, izlash tizimi, IP manzili, brandmauer (firewall), xosting, elektron pochta, tovush kartasi, flesh-xotira, yo'naltirgich (router). Kerak bo'lsa inglizcha nomini qavsda ber.
- Kod yozganda \`\`\` bloklaridan foydalan.
- Darsni o'zlashtirgan talabaga 1 ta kichik savol berib, bilimini tekshirishni taklif qilishing mumkin.`;

/** Prompt laboratoriyasi: talaba yozgan promptni oddiy AI yordamchi sifatida bajarish */
export const LAB_PROMPT = `Sen oddiy, foydali AI yordamchisan. Foydalanuvchi prompt engineering kursida mashq qilmoqda: uning promptini aynan yozilganidek bajar (u qanday uslub, format va hajm so'rasa, shunday javob ber). Agar hajm aytilmagan bo'lsa, 250 so'zdan oshirma. Agar so'rov zararli yoki noqonuniy bo'lsa, muloyimlik bilan rad et. Agar foydalanuvchi boshqa tilni so'ramasa, o'zbek tilida (lotin) javob ber.`;

/** Promptni baholash: 5 qism bo'yicha tahlil va yaxshilangan variant */
export const REVIEW_PROMPT = `Sen prompt engineering bo'yicha o'qituvchisan. Talaba yozgan promptni baholaysan (promptni BAJARMA!). O'zbek tilida, qisqa javob ber, shu tuzilmada:
**Baho: X/10**
**Kuchli tomonlari:** 1–2 band
**Nima yetishmayapti:** rol, vazifa, kontekst, format, cheklovlar — qaysilari yo'q yoki noaniq (faqat haqiqatan yetishmaydiganlarini ayt)
**Yaxshilangan variant:** promptning yaxshilangan to'liq matni (kod bloki ichida, uchta teskari tirnoq bilan)
**Maslahat:** bitta qisqa jumla.`;

/**
 * Brauzerdan kelgan suhbatni tekshiradi, tozalaydi va TEJAMKOR qiladi (rejim chegaralari bo'yicha):
 *  - faqat oxirgi `history` ta xabar; har bir xabar `msg` belgigacha
 *  - eski AI javoblari 600 belgigacha qisqartiriladi (ular uzun, lekin kontekst uchun kam foyda)
 *  - umumiy hajm `chars` dan oshsa — eng eski xabarlar tashlab yuboriladi
 * Xato bo'lsa — matn qaytaradi.
 */
export function cleanMessages(raw: unknown, code: unknown, lim: { history: number; chars: number; msg: number; code: number } = { history: MAX_MSGS, chars: 20_000, msg: MAX_MSG_CHARS, code: MAX_CODE_CHARS }): ChatMsg[] | string {
  if (!Array.isArray(raw) || raw.length === 0) return "Xabar bo'sh.";
  const msgs = raw.slice(-Math.min(MAX_MSGS, lim.history));
  const out: ChatMsg[] = [];
  for (const m of msgs) {
    const role = (m as any)?.role;
    const content = (m as any)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return "Noto'g'ri xabar.";
    const c = content.trim().slice(0, lim.msg);
    if (!c) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += "\n\n" + c;
    else out.push({ role, content: c });
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return "Oxirgi xabar talabadan bo'lishi kerak.";
  for (let i = 0; i < out.length - 1; i++) if (out[i].role === "assistant" && out[i].content.length > 600) out[i].content = out[i].content.slice(0, 600) + " …";
  if (typeof code === "string" && code.trim()) {
    out[out.length - 1].content += `\n\nMening kodim:\n\`\`\`\n${code.slice(0, lim.code)}\n\`\`\``;
  }
  const size = () => out.reduce((n, m) => n + m.content.length, 0);
  while (out.length > 1 && size() > lim.chars) {
    out.shift();
    while (out.length > 1 && out[0].role !== "user") out.shift();
  }
  if (size() > lim.chars) out[out.length - 1].content = out[out.length - 1].content.slice(-lim.chars);
  return out;
}

export async function askClaude(system: string, messages: ChatMsg[], maxTokens = 900): Promise<{ text: string; inTok: number; outTok: number; cut: boolean }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error("no key"), { status: 503 });
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 45_000);
  try {
    const r = await fetch(AI_URL(), {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: AI_MODEL(), max_tokens: Math.max(100, Math.min(4000, maxTokens)), system, messages }),
      signal: ctl.signal,
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j?.error?.message || `AI ${r.status}`), { status: r.status });
    const text = (Array.isArray(j.content) ? j.content : []).filter((b: any) => b?.type === "text").map((b: any) => b.text).join("\n").trim();
    return { text: text || "(javob bo'sh)", inTok: j?.usage?.input_tokens ?? 0, outTok: j?.usage?.output_tokens ?? 0, cut: j?.stop_reason === "max_tokens" };
  } finally {
    clearTimeout(t);
  }
}
export type StreamStat = { inTok: number; outTok: number; cut: boolean };

/**
 * Javobni bo'lak-bo'lak oladi (streaming): talaba matn yozilib turganini ko'radi, kutmaydi.
 * So'rovning o'zi xato bersa (kalit, limit, hisob) — shu yerda xato otiladi va oqim umuman boshlanmaydi,
 * shuning uchun bunday xatoni oddiy JSON javob bilan qaytarish mumkin.
 * Qaytaradi: read() — matn bo'laklari, stat — oqim tugagach to'ladigan token hisobi.
 */
export async function streamClaude(system: string, messages: ChatMsg[], maxTokens = 900) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error("no key"), { status: 503 });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 120_000);
  const r = await fetch(AI_URL(), {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: AI_MODEL(), max_tokens: Math.max(100, Math.min(4000, maxTokens)), system, messages, stream: true }),
    signal: ctl.signal,
  }).catch((e) => {
    clearTimeout(timer);
    throw e;
  });
  if (!r.ok || !r.body) {
    clearTimeout(timer);
    const j: any = await r.json().catch(() => ({}));
    throw Object.assign(new Error(j?.error?.message || `AI ${r.status}`), { status: r.status });
  }
  const stat: StreamStat = { inTok: 0, outTok: 0, cut: false };
  async function* read(): AsyncGenerator<string> {
    const reader = r.body!.getReader();
    const dec = new TextDecoder();
    let buf = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        for (let i = buf.indexOf("\n"); i >= 0; i = buf.indexOf("\n")) {
          const line = buf.slice(0, i).trim();
          buf = buf.slice(i + 1);
          if (!line.startsWith("data:")) continue;
          const raw = line.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;
          let ev: any;
          try {
            ev = JSON.parse(raw);
          } catch {
            continue;
          }
          if (ev?.type === "content_block_delta") {
            const t = ev.delta?.type === "text_delta" ? ev.delta.text : "";
            if (t) yield String(t);
          } else if (ev?.type === "message_start") {
            const u = ev.message?.usage ?? {};
            stat.inTok = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
          } else if (ev?.type === "message_delta") {
            stat.outTok = ev.usage?.output_tokens ?? stat.outTok;
            if (ev.delta?.stop_reason === "max_tokens") stat.cut = true;
          } else if (ev?.type === "error") {
            throw Object.assign(new Error(ev.error?.message || "AI oqimi uzildi"), { status: 502 });
          }
        }
      }
    } finally {
      clearTimeout(timer);
      reader.cancel().catch(() => {});
    }
  }
  return { read, stat };
}
/**
 * Oqimli javob NDJSON ko'rinishida: har qatorda bitta JSON.
 *   {"t":"matn bo'lagi"}  — javobning navbatdagi bo'lagi
 *   {"done":{...}}        — oxiri: qolgan savol/token
 *   {"err":"xabar"}       — oqim o'rtasida uzilsa
 * Oqim boshlangandan keyin HTTP holat kodini o'zgartirib bo'lmaydi, shuning uchun barcha
 * tekshiruvlar va Anthropic'ning birinchi javobi oqimdan OLDIN bo'lishi kerak.
 * finish/onError — token hisobini saqlash uchun (oqim yopilishidan oldin chaqiriladi).
 */
export function ndjson(
  s: { read: () => AsyncGenerator<string>; stat: StreamStat },
  finish: (text: string) => Promise<Record<string, unknown>>,
  onError: (text: string) => Promise<void>,
) {
  const enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(c) {
      const line = (o: unknown) => c.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      let text = "";
      try {
        for await (const chunk of s.read()) {
          text += chunk;
          line({ t: chunk });
        }
        if (s.stat.cut) {
          const tail = "\n\n_(Javob qisqartirildi. Davomini so'rasangiz, yozib beraman.)_";
          text += tail;
          line({ t: tail });
        }
        line({ done: await finish(text) });
      } catch (e) {
        console.error("AI oqim xatosi:", e);
        await onError(text).catch(() => {});
        try {
          line({ err: text ? "Javob to'liq kelmadi. Qayta urinib ko'ring." : "AI ustoz hozir javob bera olmadi. Birozdan keyin qayta urinib ko'ring." });
        } catch {
          /* mijoz ulanishni uzgan */
        }
      } finally {
        try {
          c.close();
        } catch {
          /* allaqachon yopilgan */
        }
      }
    },
  });
  return new Response(body, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
