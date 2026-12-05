// Speaking natijasini UniBilim Telegram boti orqali yuborish: sarlavha, har bir javob audiosi savoli bilan,
// AI tahlili (ball, xatolar, yuqori natijali namunaviy javob) va umumiy xulosa.
import { tgApi, tgEnabled, tgToken } from "../telegram";
import { getAudio } from "./files";
import { CRITERIA } from "@/lib/speaking/rubric";
import { MODE_NAMES, PART_NAMES, type AnswerAssessment, type CriterionKey, type Exam, type ExamItem } from "@/lib/speaking/types";
import { toNew } from "@/lib/translit";

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
// o'zbekcha matnlar yangi alifboda (sayt bilan bir xil); inglizcha matnlar o'zgarmaydi
const uz = (s: string) => esc(toNew(s));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function cut(s: string, max: number) {
  if (s.length <= max) return s;
  // HTML teglarini yarim qoldirmaslik uchun: oddiy matnga o'tkazib qisqartiramiz
  return s.replace(/<[^>]+>/g, "").slice(0, max - 1) + "…";
}

async function send(chat: string, html: string) {
  for (let i = 0; i < html.length; i += 4000) {
    await tgApi("sendMessage", { chat_id: chat, text: cut(html.slice(i, i + 4000), 4000), parse_mode: "HTML", disable_web_page_preview: true });
  }
}

function caption(item: ExamItem, a?: AnswerAssessment) {
  const L = [`<b>${esc(PART_NAMES[item.part])} · ${item.n}-savol</b>${a ? `  —  ${a.points} / ${a.max} ball` : ""}`];
  if (item.pictures?.length) L.push(item.pictures.length === 2 ? `Rasmlar: A — ${esc(item.pictures[0])}; B — ${esc(item.pictures[1])}` : `Rasm: ${esc(item.pictures[0])}`);
  if (item.part === "p2" && item.questions?.length) item.questions.forEach((q, i) => L.push(`${i + 1}. ${esc(q)}`));
  else if (item.part === "p3") {
    L.push(`<i>${esc(item.question)}</i>`);
    if (item.for?.length) L.push(`FOR: ${esc(item.for.join("; "))}`);
    if (item.against?.length) L.push(`AGAINST: ${esc(item.against.join("; "))}`);
  } else L.push(esc(item.question));
  return cut(L.join("\n"), 1024);
}

function analysis(item: ExamItem, a: AnswerAssessment) {
  const L = [`<b>${esc(PART_NAMES[item.part])} · ${item.n}-savol — tahlil</b>  ${a.points} / ${a.max}${a.level ? ` · ${esc(a.level)}` : ""}`];
  const sc = Object.entries(a.scores).map(([k, v]) => `${toNew(CRITERIA[k as CriterionKey]?.name ?? k)} ${v}/5`);
  if (sc.length) L.push(esc(sc.join(" · ")));
  if (a.transcript) L.push("", `<b>${uz("Javobingiz matni:")}</b>\n<i>${esc(a.transcript)}</i>`);
  if (a.comment) L.push("", uz(a.comment));
  if (a.strengths?.length) L.push("", `<b>${uz("Yaxshi chiqdi:")}</b>`, ...a.strengths.map((s) => `• ${uz(s)}`));
  if (a.improvements?.length) L.push("", `<b>${uz("Yaxshilash mumkin:")}</b>`, ...a.improvements.map((s) => `• ${uz(s)}`));
  if (a.errors?.length) L.push("", `<b>${uz("Xatolar:")}</b>`, ...a.errors.map((e) => `✗ ${esc(e.wrong)} → ✓ ${esc(e.correct)}${e.why ? ` (${uz(e.why)})` : ""}`));
  if (a.betterAnswer) L.push("", `<b>${uz("🏆 Yuqori ball oladigan namunaviy javob:")}</b>`, `<i>${esc(a.betterAnswer)}</i>`);
  if (a.vocabulary?.length) L.push("", `<b>${uz("Foydali iboralar:")}</b> ${esc(a.vocabulary.join(", "))}`);
  return L.join("\n");
}

async function sendAudio(chat: string, e: Exam, item: ExamItem, cap: string) {
  const f = item.audioUrl ? await getAudio(item.audioUrl) : null;
  if (!f) return send(chat, cap);
  const isMp3 = f.type === "audio/mpeg", isM4a = f.type === "audio/mp4";
  const ext = item.audioUrl!.split(".").pop();
  const name = `${String(item.idx + 1).padStart(2, "0")}_${PART_NAMES[item.part].replace(/[ .]/g, "")}_${item.n}.${ext}`;
  const fd = new FormData();
  fd.set("chat_id", chat);
  fd.set("caption", cap);
  fd.set("parse_mode", "HTML");
  const blob = new Blob([f.bytes as BlobPart], { type: f.type });
  let method = "sendDocument";
  if (isMp3 || isM4a) {
    method = "sendAudio";
    fd.set("audio", blob, name);
    fd.set("title", `${PART_NAMES[item.part]} · ${item.n}-savol`);
    fd.set("performer", e.candidate);
    if (item.durationSec) fd.set("duration", String(Math.round(item.durationSec)));
  } else fd.set("document", blob, name);
  const r = await fetch(`https://api.telegram.org/bot${tgToken()}/${method}`, { method: "POST", body: fd });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) throw new Error(`Telegram ${method}: ${d.description ?? r.status}`);
}

/** Bitta chatga to'liq natija */
export async function deliverExam(chat: string, e: Exam, site: string) {
  const A = e.assessment;
  const when = new Intl.DateTimeFormat("uz-UZ", { timeZone: "Asia/Tashkent", dateStyle: "short", timeStyle: "short" }).format(new Date(e.submittedAt || e.createdAt));
  const H = [
    `<b>🎤 Multilevel Speaking — ${uz("test natijasi")}</b>`,
    `${uz("Nomzod")}: ${esc(e.candidate)}`,
    `${uz("Sana")}: ${esc(when)} · ${uz(MODE_NAMES[e.mode])}`,
  ];
  if (A) {
    H.push("", `<b>${uz("Umumiy ball")}: ${A.total} / ${A.max}</b>  ·  ${uz("Daraja")}: <b>${esc(A.level)}</b>`);
    if (A.max !== 75) H.push(uz(`75 ballik shkalada ≈ ${A.scaled75}`));
    H.push(`<i>${uz("AI baholashi taxminiy; talaffuz matn bo'yicha baholangan.")}</i>`);
  } else if (e.ai.status === "error") H.push("", uz(`AI baholay olmadi: ${e.ai.error ?? ""}`));
  if (/^https:\/\//.test(site)) H.push("", `${uz("Saytda ko'rish")}: ${esc(site)}/speaking/r/${e.id}`);
  await send(chat, H.join("\n"));
  for (const item of e.items) {
    const a = A?.answers.find((x) => x.idx === item.idx);
    if (item.audioUrl) {
      await sendAudio(chat, e, item, caption(item, a));
      await sleep(250);
    }
    if (a && (a.comment || a.transcript)) {
      await send(chat, analysis(item, a));
      await sleep(250);
    }
  }
  const s = A?.summary;
  if (s) {
    const L = [`<b>${uz("Umumiy xulosa")}</b>`, uz(s.text)];
    if (s.strengths?.length) L.push("", `<b>${uz("Kuchli tomonlar:")}</b>`, ...s.strengths.map((x) => `• ${uz(x)}`));
    if (s.weaknesses?.length) L.push("", `<b>${uz("Ustida ishlash kerak:")}</b>`, ...s.weaknesses.map((x) => `• ${uz(x)}`));
    if (s.plan?.length) L.push("", `<b>${uz("Keyingi 2 hafta uchun reja:")}</b>`, ...s.plan.map((x, i) => `${i + 1}. ${uz(x)}`));
    await send(chat, L.join("\n"));
  }
}

export const speakingTgEnabled = tgEnabled;
