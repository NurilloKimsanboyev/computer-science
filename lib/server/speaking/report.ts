// Telegram'ga yuboriladigan 2 ta HTML fayl: (1) to'liq tahlil, (2) namunaviy javoblar.
// Telefonda ochilganda o'qishga qulay: bitta ustun, katta shrift, ochiq rang.
import { CRITERIA } from "@/lib/speaking/rubric";
import { MODE_NAMES, PART_NAMES, type AnswerAssessment, type CriterionKey, type Exam, type ExamItem } from "@/lib/speaking/types";
import { toNew } from "@/lib/i18n/translit";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
// o'zbekcha matn yangi alifboda; qo'shtirnoq ichidagi inglizcha iqtiboslar o'zgarmaydi
const uz = (s: unknown) =>
  String(s ?? "")
    .split(/("[^"]*"|“[^”]*”|«[^»]*»)/)
    .map((p, i) => (i % 2 ? esc(p) : esc(toNew(p))))
    .join("");
const KEYS = Object.keys(CRITERIA) as CriterionKey[];

const CSS = `
*{box-sizing:border-box}body{margin:0;background:#f4f6fb;color:#0f172a;font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,sans-serif}
main{max-width:720px;margin:0 auto;padding:16px}
header{background:#1e3a8a;color:#fff;border-radius:16px;padding:18px}
header h1{margin:0 0 4px;font-size:20px}header p{margin:0;opacity:.85;font-size:14px}
.score{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
.score div{background:rgba(255,255,255,.14);border-radius:12px;padding:8px 12px}
.score b{display:block;font-size:22px}.score span{font-size:12px;opacity:.85}
section{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-top:14px}
h2{font-size:17px;margin:0 0 8px}h3{font-size:14px;margin:14px 0 6px;color:#334155}
.q{color:#475569;font-size:14px;margin:0 0 10px}
.pts{float:right;font-weight:700;color:#1e3a8a}
blockquote{margin:8px 0;padding:10px 12px;background:#f8fafc;border-left:3px solid #94a3b8;border-radius:6px;font-style:italic;color:#334155}
.crit{display:grid;gap:8px}.crit>div{background:#f8fafc;border-radius:10px;padding:8px 10px}
.crit .h{display:flex;justify-content:space-between;font-size:14px;font-weight:600}
.bar{height:5px;background:#e2e8f0;border-radius:3px;margin:6px 0;overflow:hidden}.bar i{display:block;height:100%;background:#2563eb}
.crit p{margin:0;font-size:13px;color:#475569}
.m{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.m span{font-size:12px;background:#eef2ff;color:#3730a3;border-radius:99px;padding:2px 9px}
ul{margin:4px 0;padding-left:20px}li{margin:3px 0}
.err{width:100%;border-collapse:collapse;font-size:14px}.err td{border-top:1px solid #e2e8f0;padding:6px 4px;vertical-align:top}
.bad{color:#b91c1c;text-decoration:line-through}.good{color:#15803d;font-weight:600}
.model{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:12px;font-size:15px}
.voc span{display:inline-block;margin:3px 4px 0 0;padding:3px 9px;border-radius:99px;background:#fef3c7;font-size:13px}
.note{font-size:12px;color:#64748b}
`;

const page = (title: string, body: string) =>
  `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head><body><main>${body}</main></body></html>`;

function question(item: ExamItem) {
  if (item.part === "p2" && item.questions?.length) return `<ol class="q">${item.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>`;
  if (item.part === "p3") return `<p class="q"><b>${esc(item.question)}</b></p>`;
  return `<p class="q">${esc(item.question)}</p>`;
}

const when = (e: Exam) => new Intl.DateTimeFormat("uz-UZ", { timeZone: "Asia/Tashkent", dateStyle: "short", timeStyle: "short" }).format(new Date(e.submittedAt || e.createdAt));

function head(e: Exam, sub: string) {
  const A = e.assessment;
  return `<header><h1>🎤 Multilevel Speaking — ${uz(sub)}</h1><p>${esc(e.candidate)} · ${esc(when(e))} · ${uz(MODE_NAMES[e.mode])}</p>${
    A ? `<div class="score"><div><b>${A.total} / ${A.max}</b><span>${uz("umumiy ball")}</span></div><div><b>${esc(A.level)}</b><span>${uz("daraja")}</span></div>${A.max !== 75 ? `<div><b>≈ ${A.scaled75}</b><span>${uz("75 ballik shkalada")}</span></div>` : ""}</div>` : ""
  }</header>`;
}

function answerBlock(item: ExamItem, a?: AnswerAssessment) {
  const L = [`<section><h2>${esc(PART_NAMES[item.part])} · ${item.n}-savol${a ? `<span class="pts">${a.points} / ${a.max}</span>` : ""}</h2>`, question(item)];
  if (a?.metrics) {
    const m = a.metrics;
    L.push(`<div class="m"><span>${m.words} ${uz("so'z")}</span><span>${m.seconds} s</span><span>${m.wpm} ${uz("so'z/daq.")}</span><span>${uz("hajm")} ${Math.round(m.coverage * 100)}%</span><span>${uz("bog'lovchilar")} ${m.linkers}</span></div>`);
  }
  L.push(`<h3>${uz("Javobingiz matni")}</h3><blockquote>${esc(item.transcript || a?.transcript || "—")}</blockquote>`);
  if (a && Object.keys(a.scores).length) {
    L.push(`<h3>${uz("Mezonlar va asoslar")}</h3><div class="crit">${KEYS.filter((k) => a.scores[k] !== undefined)
      .map((k) => `<div><div class="h"><span>${uz(CRITERIA[k].name)}</span><span>${a.scores[k]} / 5</span></div><div class="bar"><i style="width:${((a.scores[k] ?? 0) / 5) * 100}%"></i></div>${a.reasons?.[k] ? `<p>${uz(a.reasons[k])}</p>` : ""}</div>`)
      .join("")}</div>`);
    if (a.caps?.length) L.push(`<p class="note">ℹ️ ${uz(a.caps.join(" "))}</p>`);
  }
  if (a?.comment) L.push(`<h3>${uz("Xulosa")}${a.level ? ` · ${esc(a.level)}` : ""}</h3><p>${uz(a.comment)}</p>`);
  if (a?.strengths?.length) L.push(`<h3>${uz("Yaxshi chiqdi")}</h3><ul>${a.strengths.map((x) => `<li>${uz(x)}</li>`).join("")}</ul>`);
  if (a?.improvements?.length) L.push(`<h3>${uz("Yaxshilash mumkin")}</h3><ul>${a.improvements.map((x) => `<li>${uz(x)}</li>`).join("")}</ul>`);
  if (a?.errors?.length)
    L.push(`<h3>${uz("Xatolar")}</h3><table class="err">${a.errors.map((r) => `<tr><td><span class="bad">${esc(r.wrong)}</span><br><span class="good">${esc(r.correct)}</span>${r.why ? `<br><span class="note">${uz(r.why)}</span>` : ""}</td></tr>`).join("")}</table>`);
  L.push("</section>");
  return L.join("");
}

/** 1-fayl: to'liq tahlil (ball, mezonlar va asoslar, xatolar, umumiy xulosa va reja) */
export function reportHtml(e: Exam, site: string): string {
  const A = e.assessment;
  const parts = [head(e, "tahlil")];
  if (!A && e.ai.status === "error") parts.push(`<section><p>${uz(`AI baholay olmadi: ${e.ai.error ?? ""}`)}</p></section>`);
  const s = A?.summary;
  if (s) {
    parts.push(`<section><h2>${uz("Umumiy xulosa")}</h2><p>${uz(s.text)}</p>${
      s.strengths?.length ? `<h3>${uz("Kuchli tomonlar")}</h3><ul>${s.strengths.map((x) => `<li>${uz(x)}</li>`).join("")}</ul>` : ""
    }${s.weaknesses?.length ? `<h3>${uz("Ustida ishlash kerak")}</h3><ul>${s.weaknesses.map((x) => `<li>${uz(x)}</li>`).join("")}</ul>` : ""}${
      s.plan?.length ? `<h3>${uz("Keyingi 2 hafta uchun reja")}</h3><ol>${s.plan.map((x) => `<li>${uz(x)}</li>`).join("")}</ol>` : ""
    }</section>`);
  }
  for (const item of e.items) parts.push(answerBlock(item, A?.answers.find((x) => x.idx === item.idx)));
  parts.push(`<p class="note">${uz("AI baholashi taxminiy: talaffuz ovozdan emas, nutqni tanib olish ishonchidan baholangan.")}${/^https:\/\//.test(site) ? ` <a href="${esc(site)}/speaking/r/${esc(e.id)}">${uz("Saytda ko'rish")}</a>` : ""}</p>`);
  return page(`Speaking — ${e.candidate}`, parts.join(""));
}

/** 2-fayl: har bir savolga yuqori ball oladigan namunaviy javob va foydali iboralar */
export function modelsHtml(e: Exam): string {
  const A = e.assessment;
  const parts = [head(e, "namunaviy javoblar")];
  for (const item of e.items) {
    const a = A?.answers.find((x) => x.idx === item.idx);
    if (!a?.betterAnswer) continue;
    parts.push(
      `<section><h2>${esc(PART_NAMES[item.part])} · ${item.n}-savol</h2>${question(item)}<div class="model">${esc(a.betterAnswer)}</div>${
        a.vocabulary?.length ? `<h3>${uz("Foydali iboralar")}</h3><div class="voc">${a.vocabulary.map((v) => `<span>${esc(v)}</span>`).join("")}</div>` : ""
      }</section>`,
    );
  }
  parts.push(`<p class="note">${uz("Namunaviy javoblarni ovoz chiqarib o'qing va o'z so'zlaringiz bilan qayta gapirib ko'ring.")}</p>`);
  return page(`Namunaviy javoblar — ${e.candidate}`, parts.join(""));
}
