#!/usr/bin/env node
// Ingliz tili kursi va Speaking imtihoni uchun inglizcha ovoz fayllari → public/en-audio/<xesh>.mp3 + manifest.json
// So'z, misol gap yoki savol qo'shilganda qayta ishga tushiring: faqat yangi matnlar yoziladi.
//
//   Bir marta:   pip3 install kokoro-onnx numpy   va   brew install ffmpeg
//   Ishlatish:   npm run en:voice            (birinchi safar ~350 MB ovoz modeli .voice-models/ ga yuklanadi)
//   Admin paneldagi o'z savollaringiz uchun: administrator bo'lib kirib /api/speaking/bank ni oching,
//                sahifani bank.json qilib saqlang va:  npm run en:voice -- --bank=bank.json
//   --prune      kerak bo'lmay qolgan fayllarni o'chiradi (--bank bilan birga bering, aks holda o'z savollaringiz ovozi o'chadi)
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import Module from "node:module";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "public/en-audio");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}`));

// loyihaning .ts fayllarini to'g'ridan-to'g'ri o'qish
const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (m, f) => m._compile(ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: "commonjs", target: "es2022", esModuleInterop: true } }).outputText, f);
const resolve = Module._resolveFilename;
Module._resolveFilename = function (r, ...a) { return resolve.call(this, r.startsWith("@/") ? path.join(ROOT, r.slice(2)) : r, ...a); };
const load = (p) => require(path.join(ROOT, p));

const { enKey } = load("lib/english/voiceKey.ts");
const { VUNITS } = load("lib/english/vocab/index.ts");
const { INSTRUCTIONS } = load("lib/speaking/client/steps.ts");
const { EXAMINER_HELLO } = load("lib/speaking/client/speech.ts");
const { DEFAULT_BANK } = load("lib/speaking/bank.ts");

// Yozilishi bir xil, o'qilishi har xil so'zlar: kursdagi ma'nosi bo'yicha talaffuz (live — yashamoq, close — yopmoq …)
const PH = { read: "ɹˈiːd.", live: "lˈɪv.", close: "klˈoʊz.", use: "jˈuːz.", graduate: "ɡɹˈædʒuːˌeɪt.", export: "ɛkspˈɔːɹt.", contrast: "kəntɹˈæst." };

const items = new Map();
const add = (text, exam, extra) => {
  const key = enKey(text, exam);
  if (!items.has(key)) items.set(key, { key, text, voice: exam ? "bf_emma" : "af_heart", speed: exam ? 0.95 : 0.9, ...extra });
};
const addBank = (b) => [...b.p11, ...b.p12.flatMap((x) => x.questions), ...b.p2.flatMap((x) => x.questions), ...b.p3.map((x) => x.topic)].forEach((t) => add(t, true));

[...Object.values(INSTRUCTIONS), EXAMINER_HELLO].forEach((t) => add(t, true));
addBank(DEFAULT_BANK);
const bankFile = arg("bank=")?.slice(7);
if (bankFile) {
  const j = JSON.parse(readFileSync(bankFile, "utf8"));
  addBank(j.bank ?? j);
}
const words = VUNITS.flatMap((u) => u.words);
words.forEach((w) => add(w.w, false, { word: true, ...(PH[w.w] ? { ph: PH[w.w] } : {}) }));
words.forEach((w) => add(w.ex, false));
const seen = new Set();
for (const f of readdirSync(path.join(ROOT, "lib/english/grammar")))
  for (const v of Object.values(load(`lib/english/grammar/${f}`)))
    if (Array.isArray(v) && !seen.has(v) && seen.add(v))
      for (const u of v) for (const b of u?.blocks ?? []) if (b.t === "example") for (const x of b.items) add(x.en, false);

// 3D markaz: AI ustozning tayyor gaplari, o'qish matnlari va oson hikoyalar (klassik kitoblarni brauzer ovozi o'qiydi)
const { READINGS, TOPICS, TEACHER_HELLO } = load("lib/english/hub.ts");
const { BOOKS } = load("lib/english/library.ts");
[TEACHER_HELLO, ...TOPICS.map((t) => t.first), ...READINGS.flatMap((r) => r.p)].forEach((t) => add(t, false));
for (const b of BOOKS.filter((x) => x.lic.startsWith("CC BY")))
  b.ch.forEach((_, i) => JSON.parse(readFileSync(path.join(ROOT, `public/en-books/${b.id}/${i + 1}.json`), "utf8")).p.forEach((t) => typeof t === "string" && add(t, false)));

mkdirSync(OUT, { recursive: true });
const have = () => new Set(readdirSync(OUT).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)));
const list = [...items.values()];
const old = have();
const missing = list.filter((x) => !old.has(x.key));
console.log(`Jami ${list.length} ta matn, yangi: ${missing.length}`);
if (missing.length && !arg("check")) {
  const src = path.join(mkdtempSync(path.join(tmpdir(), "en-voice-")), "items.json");
  writeFileSync(src, JSON.stringify(missing));
  const r = spawnSync("python3", [path.join(ROOT, "scripts/en-voice.py"), src, OUT, path.join(ROOT, ".voice-models")], { stdio: "inherit" });
  if (r.status) process.exit(r.status ?? 1);
}
if (arg("prune")) for (const k of have()) if (!items.has(k)) unlinkSync(path.join(OUT, `${k}.mp3`));
if (!arg("check")) writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify({ keys: [...have()].sort() }));
if (!arg("check")) console.log(`Tayyor: ${have().size} ta fayl. public/en-audio papkasini commit qiling.`);
