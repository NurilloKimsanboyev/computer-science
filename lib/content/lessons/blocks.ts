import { cleanLink, parseVideo } from "@/lib/content/hardware/media";
import { cleanAnim, type AnimSpec } from "./anim";

/** Dars bloklari: dashboardda yig'iladi, dars sahifasida ko'rsatiladi. */
export type Block =
  | { t: "text"; md: string }
  | { t: "video"; url: string; caption?: string }
  | { t: "image"; url: string; caption?: string }
  | { t: "callout"; tone: "tip" | "warn" | "fact"; md: string }
  | { t: "quiz"; q: string; options: string[]; answer: number; why?: string }
  | { t: "code"; mode: "js" | "web" | "py"; starter: string }
  | { t: "prompt"; starter: string; task?: string }
  | { t: "task"; md: string }
  | ({ t: "anim" } & AnimSpec);

export const BLOCK_LABEL: Record<Block["t"], string> = {
  text: "📝 Matn",
  video: "🎬 Video",
  image: "🖼️ Rasm",
  callout: "💡 Eslatma",
  quiz: "❓ Test savoli",
  code: "💻 Kod maydoni",
  prompt: "🤖 Prompt laboratoriyasi",
  task: "✍️ Mustaqil mashq",
  anim: "🎞️ Animatsion infografika",
};

export const MAX_BLOCKS = 60;
const s = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/\r/g, "").slice(0, max) : "");

/** Brauzerdan kelgan bloklarni tekshiradi. Xato bo'lsa — matn qaytaradi (qaysi blokda). */
export function cleanBlocks(raw: unknown): Block[] | string {
  if (!Array.isArray(raw)) return "Bloklar ro'yxati noto'g'ri.";
  if (raw.length > MAX_BLOCKS) return `Bitta darsda ko'pi bilan ${MAX_BLOCKS} ta blok.`;
  const out: Block[] = [];
  for (let i = 0; i < raw.length; i++) {
    const b = raw[i] as Record<string, unknown>;
    const n = `${i + 1}-blok`;
    switch (b?.t) {
      case "text":
      case "task": {
        const md = s(b.md, 20000).trim();
        if (!md) return `${n}: matn bo'sh.`;
        out.push({ t: b.t, md });
        break;
      }
      case "callout": {
        const md = s(b.md, 4000).trim();
        if (!md) return `${n}: eslatma bo'sh.`;
        const tone = b.tone === "warn" || b.tone === "fact" ? b.tone : "tip";
        out.push({ t: "callout", tone, md });
        break;
      }
      case "video": {
        const v = parseVideo(b.url);
        if (!v) return `${n}: video havolasi tushunilmadi (YouTube, Vimeo yoki Google Drive).`;
        out.push({ t: "video", url: v.watch, caption: s(b.caption, 300).trim() || undefined });
        break;
      }
      case "image": {
        const u = cleanLink(b.url);
        if (!u || !u.startsWith("https://")) return `${n}: rasm havolasi https:// bilan boshlanishi kerak.`;
        out.push({ t: "image", url: u, caption: s(b.caption, 300).trim() || undefined });
        break;
      }
      case "quiz": {
        const q = s(b.q, 1000).trim();
        const options = Array.isArray(b.options) ? b.options.map((o) => s(o, 300).trim()).filter(Boolean) : [];
        const answer = Number(b.answer);
        if (!q) return `${n}: savol matni bo'sh.`;
        if (options.length < 2 || options.length > 6) return `${n}: 2 tadan 6 tagacha javob varianti bo'lsin.`;
        if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return `${n}: to'g'ri javobni belgilang.`;
        out.push({ t: "quiz", q, options, answer, why: s(b.why, 1000).trim() || undefined });
        break;
      }
      case "code":
        out.push({ t: "code", mode: b.mode === "web" ? "web" : b.mode === "py" ? "py" : "js", starter: s(b.starter, 20000) });
        break;
      case "prompt":
        out.push({ t: "prompt", starter: s(b.starter, 4000), task: s(b.task, 1000).trim() || undefined });
        break;
      case "anim": {
        const a = cleanAnim(b);
        if (typeof a === "string") return `${n}: ${a}`;
        out.push({ t: "anim", ...a });
        break;
      }
      default:
        return `${n}: noma'lum blok turi.`;
    }
  }
  return out;
}

/** AI ustoz va qidiruv uchun darsning oddiy matni */
export const blocksText = (blocks: Block[]) =>
  blocks
    .map((b) => (b.t === "text" || b.t === "task" || b.t === "callout" ? b.md : b.t === "quiz" ? b.q : b.t === "video" || b.t === "image" ? b.caption ?? "" : b.t === "anim" ? [b.title, ...b.items.map((x) => [x.label, x.text, x.a, x.b].filter(Boolean).join(": "))].filter(Boolean).join("\n") : ""))
    .filter(Boolean)
    .join("\n");
