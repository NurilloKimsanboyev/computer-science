// Yuklangan fayldan oddiy matn olish: .docx (Word), .pdf, .txt.
import { unzipSync, strFromU8 } from "fflate";

const XML_ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unxml = (s: string) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(parseInt(e[1] === "x" || e[1] === "X" ? e.slice(2) : e.slice(1), e[1] === "x" || e[1] === "X" ? 16 : 10)) : XML_ENT[e] ?? m));

/** Word: har bir paragraf (<w:p>) — alohida qator; jadval kataklari ham paragraf sifatida o'qiladi. */
function docxText(buf: Uint8Array): string {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(buf, { filter: (f) => f.name === "word/document.xml" });
  } catch {
    throw new Error("Word fayli ochilmadi. Fayl .docx formatida ekanini tekshiring (eski .doc emas).");
  }
  const xml = files["word/document.xml"];
  if (!xml) throw new Error("Word faylida matn topilmadi.");
  const doc = strFromU8(xml);
  const out: string[] = [];
  for (const p of doc.match(/<w:p[\s>][\s\S]*?<\/w:p>|<w:p\/>/g) ?? []) {
    const t = p
      .replace(/<w:tab\/>/g, " ")
      .replace(/<w:br[^>]*\/>/g, "\n")
      .match(/<w:t(?:\s[^>]*)?>[\s\S]*?<\/w:t>|\n/g);
    out.push((t ?? []).map((x) => (x === "\n" ? "\n" : unxml(x.replace(/<[^>]+>/g, "")))).join(""));
  }
  return out.join("\n");
}

/** PDF: unpdf (pdf.js) bilan; qatorlar sahifadagi joylashuvi bo'yicha tiklanadi. */
async function pdfText(buf: Uint8Array): Promise<string> {
  const { getDocumentProxy } = await import("unpdf");
  let pdf;
  try {
    pdf = await getDocumentProxy(buf);
  } catch {
    throw new Error("PDF fayli ochilmadi (shikastlangan yoki parol bilan himoyalangan).");
  }
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 200); i++) {
    const page = await pdf.getPage(i);
    const c = await page.getTextContent();
    let s = "";
    let lastY: number | null = null;
    for (const it of c.items as any[]) {
      if (typeof it.str !== "string") continue;
      const y = Array.isArray(it.transform) ? Math.round(it.transform[5]) : null;
      if (lastY != null && y != null && Math.abs(y - lastY) > 2 && !s.endsWith("\n")) s += "\n";
      s += it.str;
      if (it.hasEOL) s += "\n";
      if (y != null) lastY = y;
    }
    pages.push(s);
  }
  const text = pages.join("\n");
  if (!text.replace(/\s/g, "")) throw new Error("PDF ichida matn yo'q (skanerlangan rasm bo'lishi mumkin). Word yoki matnli PDF yuboring.");
  return text;
}

export async function extractText(name: string, buf: Uint8Array): Promise<string> {
  const ext = name.toLowerCase().split(".").pop();
  const isZip = buf[0] === 0x50 && buf[1] === 0x4b;
  const isPdf = buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46;
  if (ext === "docx" || (isZip && ext !== "pdf")) return docxText(buf);
  if (ext === "pdf" || isPdf) return pdfText(buf);
  if (ext === "doc") throw new Error("Eski .doc formati o'qilmaydi. Word'da «Save as → .docx» qilib qayta yuklang.");
  if (ext === "txt" || ext === "md") return new TextDecoder().decode(buf);
  throw new Error("Faqat .docx, .pdf yoki .txt fayl yuklang.");
}
