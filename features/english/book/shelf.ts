"use client";
// "Mening kitoblarim": foydalanuvchi yuklagan PDF'lar faqat shu brauzerda (IndexedDB) saqlanadi — serverga yuborilmaydi.
import { openPdf, PdfError, PdfText } from "./pdf";
import { langOf, type Lang } from "./sentences";

export type MyBook = { id: string; title: string; author: string; pages: number; size: number; added: number; cover: string; lang: Lang; text: boolean };
export const MAX_MB = 200;
const DB = "ub-books";
let db: Promise<IDBDatabase> | null = null;
function open() {
  db ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("meta", { keyPath: "id" }); r.result.createObjectStore("file"); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { db = null; no(r.error); };
  });
  return db;
}
async function run<T>(mode: IDBTransactionMode, f: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T> {
  const d = await open();
  return new Promise((ok, no) => { const t = d.transaction(["meta", "file"], mode); const r = f(t); t.oncomplete = () => ok(r ? r.result : (undefined as T)); t.onerror = t.onabort = () => no(t.error); });
}
export const isMine = (id: string) => /^my-[0-9a-f]{16}$/.test(id);
export const myBooks = () => run<MyBook[]>("readonly", (t) => t.objectStore("meta").getAll()).then((a) => a.sort((x, y) => y.added - x.added)).catch(() => [] as MyBook[]);
export const myBook = (id: string) => run<MyBook | undefined>("readonly", (t) => t.objectStore("meta").get(id));
export const myFile = (id: string) => run<Blob | undefined>("readonly", (t) => t.objectStore("file").get(id));
export const removeBook = (id: string) => run<void>("readwrite", (t) => { t.objectStore("meta").delete(id); t.objectStore("file").delete(id); });

export async function addPdf(file: File): Promise<MyBook> {
  if (file.size > MAX_MB * 1048576) throw new PdfError(`Fayl juda katta. ${MAX_MB} MB gacha bo'lgan PDF yuklang.`);
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (!new TextDecoder("latin1").decode(head).includes("%PDF-")) throw new PdfError("Bu fayl PDF emas. Kitobning PDF variantini tanlang.");
  const probe = new Uint8Array(await new Blob([file.slice(0, 300_000), file.slice(-300_000), String(file.size)]).arrayBuffer());
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", probe))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
  const id = `my-${hash}`, had = await myBook(id).catch(() => undefined);
  if (had) return had;
  const pdf = await openPdf(file);
  try {
    const info = (await pdf.getMetadata().catch(() => null))?.info ?? {};
    const c = document.createElement("canvas"), pg = await pdf.getPage(1), v = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 300 / v.width });
    c.width = vp.width; c.height = Math.min(vp.height, 460);
    await pg.render({ canvasContext: c.getContext("2d")!, viewport: vp, background: "#ffffff" }).promise;
    // til va matn borligi: kitobning turli joylaridan namuna
    const T = new PdfText(pdf), n = pdf.numPages, at = [...new Set([2, 5, 9, Math.floor(n / 3), Math.floor(n / 2)].map((p) => Math.min(n - 1, p)))];
    const text = (await Promise.all(at.map((p) => T.words(p)))).flat().map((w) => w.t).join(" ");
    const clean = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();
    const name = clean(file.name.replace(/\.pdf$/i, "").replace(/[_]+/g, " ")), meta = clean(info.Title);
    const none = /^\(?(anonymous|unspecified|unknown|author|user|admin|title|none)\)?$/i, who = clean(info.Author);
    const good = meta.length > 2 && !none.test(meta) && !/untitled|microsoft word|\.(docx?|indd|pdf|qxd|tex)\b/i.test(meta);
    const b: MyBook = { id, title: (good ? meta : name).slice(0, 120) || "Kitob", author: none.test(who) ? "" : who.slice(0, 80), pages: n, size: file.size, added: Date.now(), cover: c.toDataURL("image/jpeg", 0.82), lang: langOf(text), text: text.length > 120 };
    try { await run<void>("readwrite", (t) => { t.objectStore("meta").put(b); t.objectStore("file").put(new Blob([file], { type: "application/pdf" }), id); }); }
    catch { throw new PdfError("Brauzerda joy yetmadi yoki maxfiy rejim yoqilgan. Joy bo'shatib, qayta urinib ko'ring."); }
    void navigator.storage?.persist?.().catch(() => {});
    return b;
  } finally { void pdf.destroy(); }
}
