import { hardware } from "@/lib/hardware";
import { internetLessons, securityLessons } from "@/lib/topics";
import { filesLessons, networkLessons } from "@/lib/topics2";
import { progLessons } from "@/lib/programming";
import { aiLessons } from "@/lib/aiLessons";
import { lockKeyFor, unlockSections } from "@/lib/unlockCatalog";
import { BRAND } from "@/lib/brand";

export type ChatMsg = { role: "user" | "assistant"; content: string };

export const AI_MODEL = () => process.env.AI_MODEL || "claude-haiku-5-5";
export const MAX_MSGS = 20;
export const MAX_MSG_CHARS = 4000;
export const MAX_CODE_CHARS = 6000;

/** Toshkent vaqti bo'yicha bugungi sana (kunlik limit shu kuni yangilanadi). */
export const tashkentDay = (now = Date.now()) => new Date(now + 5 * 3600_000).toISOString().slice(0, 10);

const withText: { base: string; list: { slug: string; title: string; what: string }[] }[] = [
  { base: "/hardware", list: hardware },
  { base: "/internet", list: internetLessons },
  { base: "/security", list: securityLessons },
  { base: "/files", list: filesLessons },
  { base: "/networks", list: networkLessons },
  { base: "/programming", list: progLessons },
  { base: "/ai", list: aiLessons },
];

/** Talaba qaysi darsda turgani haqida AI uchun qisqa ma'lumot (faqat ochiq dars bo'lsa chaqiriladi). */
export function lessonContext(path: string): string {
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
- Qisqa yoz: odatda 3–8 jumla. Kerak bo'lsa kichik misol yoki hayotiy o'xshatish keltir.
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

/** Brauzerdan kelgan suhbatni tekshiradi va tozalaydi. Xato bo'lsa — matn qaytaradi. */
export function cleanMessages(raw: unknown, code: unknown): ChatMsg[] | string {
  if (!Array.isArray(raw) || raw.length === 0) return "Xabar bo'sh.";
  const msgs = raw.slice(-MAX_MSGS);
  const out: ChatMsg[] = [];
  for (const m of msgs) {
    const role = (m as any)?.role;
    const content = (m as any)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return "Noto'g'ri xabar.";
    const c = content.trim().slice(0, MAX_MSG_CHARS);
    if (!c) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += "\n\n" + c;
    else out.push({ role, content: c });
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return "Oxirgi xabar talabadan bo'lishi kerak.";
  if (typeof code === "string" && code.trim()) {
    out[out.length - 1].content += `\n\nMening kodim:\n\`\`\`\n${code.slice(0, MAX_CODE_CHARS)}\n\`\`\``;
  }
  return out;
}

export async function askClaude(system: string, messages: ChatMsg[]): Promise<{ text: string; inTok: number; outTok: number }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error("no key"), { status: 503 });
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 45_000);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: AI_MODEL(), max_tokens: 900, system, messages }),
      signal: ctl.signal,
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j?.error?.message || `AI ${r.status}`), { status: r.status });
    const text = (Array.isArray(j.content) ? j.content : []).filter((b: any) => b?.type === "text").map((b: any) => b.text).join("\n").trim();
    return { text: text || "(javob bo'sh)", inTok: j?.usage?.input_tokens ?? 0, outTok: j?.usage?.output_tokens ?? 0 };
  } finally {
    clearTimeout(t);
  }
}
