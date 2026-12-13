// Speaking natijasini UniBilim Telegram boti orqali yuborish — telefonda qulay bo'lishi uchun 3 ta fayl:
//  1) 📊 To'liq tahlil (HTML) — izohida umumiy ball va daraja
//  2) 🏆 Namunaviy javoblar (HTML)
//  3) 🎧 Barcha javoblar bitta audio faylda (MP3; izohida har bir savol qayerdan boshlanishi)
import { tgEnabled, tgToken } from "../telegram";
import { getAudio } from "./files";
import { modelsHtml, reportHtml } from "./report";
import { MODE_NAMES, PART_NAMES, type Exam } from "@/lib/speaking/types";
import { toNew } from "@/lib/i18n/translit";

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const uz = (s: string) => esc(toNew(s));
const cut = (s: string, max: number) => (s.length <= max ? s : s.replace(/<[^>]+>/g, "").slice(0, max - 1) + "…");
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
const safeName = (s: string) => toNew(s).replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "").slice(0, 40) || "nomzod";

async function tgFile(method: "sendDocument" | "sendAudio" | "sendMediaGroup", fd: FormData) {
  const r = await fetch(`https://api.telegram.org/bot${tgToken()}/${method}`, { method: "POST", body: fd });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) throw new Error(`Telegram ${method}: ${d.description ?? r.status}`);
}

async function sendDoc(chat: string, name: string, html: string, caption: string) {
  const fd = new FormData();
  fd.set("chat_id", chat);
  fd.set("document", new Blob([html], { type: "text/html" }), name);
  fd.set("caption", cut(caption, 1024));
  fd.set("parse_mode", "HTML");
  await tgFile("sendDocument", fd);
}

/** MP3 fayl boshidagi ID3v2 tegini olib tashlaydi (fayllarni ketma-ket ulash uchun) */
function stripId3(b: Uint8Array): Uint8Array {
  if (b.length > 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    const size = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
    return b.subarray(10 + size);
  }
  return b;
}

async function sendAudios(chat: string, e: Exam, base: string) {
  const items = e.items.filter((i) => i.audioUrl);
  if (!items.length) return;
  const files = await Promise.all(items.map(async (i) => ({ item: i, f: await getAudio(i.audioUrl!) })));
  const ok = files.filter((x) => x.f);
  if (!ok.length) return;
  // Hammasi MP3 bo'lsa — bitta fayl (bir xil kodlash: brauzerda 22 kHz mono MP3)
  if (ok.every((x) => x.f!.type === "audio/mpeg")) {
    const parts = ok.map((x) => stripId3(x.f!.bytes));
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let off = 0;
    for (const p of parts) {
      all.set(p, off);
      off += p.length;
    }
    let t = 0;
    const marks = ok.map((x) => {
      const line = `${fmt(t)} — ${PART_NAMES[x.item.part]} · ${x.item.n}`;
      t += x.item.durationSec ?? x.item.speak;
      return line;
    });
    const fd = new FormData();
    fd.set("chat_id", chat);
    fd.set("audio", new Blob([all as BlobPart], { type: "audio/mpeg" }), `${base}_javoblar.mp3`);
    fd.set("title", `Speaking · ${e.candidate}`);
    fd.set("performer", "UniBilim");
    fd.set("duration", String(Math.round(t)));
    fd.set("caption", cut(`🎧 <b>${uz("Javoblaringiz yozuvi")}</b>\n${marks.map(esc).join("\n")}`, 1024));
    fd.set("parse_mode", "HTML");
    await tgFile("sendAudio", fd);
    return;
  }
  // Aks holda — bitta albom (Telegram bitta xabar sifatida ko'rsatadi)
  const fd = new FormData();
  fd.set("chat_id", chat);
  const media = ok.slice(0, 10).map((x, k) => {
    const ext = x.item.audioUrl!.split(".").pop();
    fd.set(`f${k}`, new Blob([x.f!.bytes as BlobPart], { type: x.f!.type }), `${String(k + 1).padStart(2, "0")}_${PART_NAMES[x.item.part].replace(/[ .]/g, "")}_${x.item.n}.${ext}`);
    return { type: "document", media: `attach://f${k}`, ...(k === ok.length - 1 || k === 9 ? { caption: toNew("🎧 Javoblaringiz yozuvi") } : {}) };
  });
  fd.set("media", JSON.stringify(media));
  await tgFile("sendMediaGroup", fd);
}

/** Bitta chatga natija — 3 ta fayl */
export async function deliverExam(chat: string, e: Exam, site: string) {
  const A = e.assessment;
  const date = new Intl.DateTimeFormat("uz-UZ", { timeZone: "Asia/Tashkent", dateStyle: "short" }).format(new Date(e.submittedAt || e.createdAt));
  const base = `${safeName(e.candidate)}_${date.replace(/[^\d]/g, "")}`;
  const H = [`<b>🎤 Multilevel Speaking — ${uz("natija")}</b>`, `${esc(e.candidate)} · ${uz(MODE_NAMES[e.mode])}`];
  if (A) {
    H.push("", `<b>${uz("Umumiy ball")}: ${A.total} / ${A.max}</b> · ${uz("Daraja")}: <b>${esc(A.level)}</b>`);
    if (A.max !== 75) H.push(uz(`75 ballik shkalada ≈ ${A.scaled75}`));
    const top = [...A.answers].filter((a) => a.max).sort((a, b) => a.points / a.max - b.points / b.max)[0];
    const item = top && e.items.find((i) => i.idx === top.idx);
    if (item) H.push(uz(`Eng ko'p ustida ishlash kerak: ${PART_NAMES[item.part]} · ${item.n}-savol (${top.points}/${top.max})`));
  } else if (e.ai.status === "error") H.push("", uz(`AI baholay olmadi: ${e.ai.error ?? ""}`));
  H.push("", uz("📊 Faylda: har bir mezon bo'yicha asos, xatolar va 2 haftalik reja."));
  if (/^https:\/\//.test(site)) H.push(`${uz("Saytda")}: ${esc(site)}/speaking/r/${e.id}`);

  await sendDoc(chat, `${base}_tahlil.html`, reportHtml(e, site), H.join("\n"));
  if (A?.answers.some((a) => a.betterAnswer)) {
    await sendDoc(chat, `${base}_namunaviy_javoblar.html`, modelsHtml(e), `🏆 <b>${uz("Yuqori ball oladigan namunaviy javoblar")}</b>\n${uz("Har bir savolga C1 darajadagi javob va foydali iboralar.")}`);
  }
  await sendAudios(chat, e, base);
}

export const speakingTgEnabled = tgEnabled;
