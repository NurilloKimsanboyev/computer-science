#!/usr/bin/env node
// SI kursi: SI ustoz nutqini haqiqiy o'zbekcha neyron ovoz bilan yozib oladi (Microsoft uz-UZ: Madina / Sardor).
//
// IKKI USUL:
//   A) Hisobsiz, bepul (standart): "edge-tts" dasturi orqali (Microsoft Edge'ning ovozli o'qish xizmati).
//        bir marta o'rnatish:  pip3 install edge-tts
//   B) Rasmiy Azure Speech (kalit bilan): .env.local ga AZURE_SPEECH_KEY va AZURE_SPEECH_REGION yozilsa — avtomatik shu.
//
//   Ixtiyoriy: SI_VOICE=uz-UZ-SardorNeural (erkak ovozi; standart — uz-UZ-MadinaNeural)
//
// Ishlatish:  1) npm run dev (boshqa terminalda)   2) npm run si:voice   (--force — hammasi qaytadan, --prune — eskilarni o'chirish)
// Natija: public/si-audio/<kalit>.mp3 + manifest.json — ularni commit qiling.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, statSync } from "node:fs";
const good = (f) => existsSync(f) && statSync(f).size > 800;
import { join } from "node:path";
import { spawn } from "node:child_process";
import http from "node:http";
import https from "node:https";

// Eski Node versiyalarida ham ishlashi uchun fetch o'rniga http/https
function req(url, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve) => {
    const u = new URL(url);
    const r = (u.protocol === "https:" ? https : http).request(u, { method, headers }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, buf: Buffer.concat(chunks) }));
    });
    r.on("error", (e) => resolve({ ok: false, status: 0, buf: Buffer.from(String(e)) }));
    r.setTimeout(60000, () => r.destroy(new Error("timeout")));
    if (body) r.write(body);
    r.end();
  });
}
import { tmpdir } from "node:os";

const ROOT = process.cwd();
const OUT = join(ROOT, "public", "si-audio");
const FORCE = process.argv.includes("--force");
const PRUNE = process.argv.includes("--prune");
const BASE = process.env.SI_BASE_URL || "http://localhost:3000";

function loadEnv() {
  for (const f of [".env.local", ".env"]) {
    const p = join(ROOT, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}
loadEnv();
const KEY = process.env.AZURE_SPEECH_KEY;
const REGION = process.env.AZURE_SPEECH_REGION || "westeurope";
const VOICE = process.env.SI_VOICE || "uz-UZ-MadinaNeural";
const MODE = KEY ? "azure" : "edge";

function run(cmd, args) {
  return new Promise((res) => {
    let err = "";
    const p = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => res({ code: -1, err: String(e) }));
    p.on("close", (code) => res({ code, err }));
  });
}
let EDGE = ["edge-tts"];
async function findEdge() {
  for (const c of [["edge-tts"], ["python3", "-m", "edge_tts"], ["python", "-m", "edge_tts"]]) {
    const r = await run(c[0], [...c.slice(1), "--help"]);
    if (r.code === 0) return (EDGE = c);
  }
  console.error("❌ edge-tts topilmadi. Terminalda bir marta o'rnating:  pip3 install edge-tts\n   (yoki Azure kalitini .env.local ga yozing)");
  process.exit(1);
}
async function edgeSynth(text, out, tries = 4) {
  const tf = join(tmpdir(), `si-${process.pid}-${Math.random().toString(36).slice(2)}.txt`);
  writeFileSync(tf, text);
  try {
    for (let a = 1; a <= tries; a++) {
      const r = await run(EDGE[0], [...EDGE.slice(1), "--voice", VOICE, "--rate=-4%", "-f", tf, "--write-media", out]);
      if (r.code === 0 && good(out)) return;
      if (a === tries) throw new Error(r.err.trim().split("\n").pop() || `edge-tts xatosi (${r.code})`);
      await new Promise((res) => setTimeout(res, 2000 * a));
    }
  } finally {
    try { unlinkSync(tf); } catch {}
  }
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ssml = (text) =>
  `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="uz-UZ"><voice name="${VOICE}"><prosody rate="-4%">${esc(text)}</prosody></voice></speak>`;

async function synth(text, tries = 5) {
  for (let a = 1; a <= tries; a++) {
    const r = await req(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": KEY,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "unibilim-si-voice",
      },
      body: ssml(text),
    });
    if (r.ok) return r.buf;
    const msg = r.buf.toString();
    if (r.status === 401 || r.status === 403) throw new Error(`Kalit yoki mintaqa noto'g'ri (${r.status}). AZURE_SPEECH_REGION ni tekshiring.`);
    if (a === tries) throw new Error(`Azure javobi ${r.status}: ${msg.slice(0, 200)}`);
    await new Promise((res) => setTimeout(res, (r.status === 429 ? 4000 : 1500) * a));
  }
}

async function main() {
  if (MODE === "edge") await findEdge();
  console.log(`🎙️  Ovoz: ${VOICE} — ${MODE === "azure" ? `Azure (${REGION})` : "edge-tts (hisobsiz)"}`);
  const res = await req(`${BASE}/api/si/narration`);
  if (!res.ok) {
    console.error(`❌ ${BASE}/api/si/narration ochilmadi. Avval boshqa terminalda "npm run dev" ni ishga tushiring.`);
    process.exit(1);
  }
  const { items, chars } = JSON.parse(res.buf.toString("utf8"));
  mkdirSync(OUT, { recursive: true });
  const manPath = join(OUT, "manifest.json");
  const old = existsSync(manPath) ? JSON.parse(readFileSync(manPath, "utf8")) : {};
  const voiceChanged = old.voice && old.voice !== VOICE;
  const todo = items.filter((it) => FORCE || voiceChanged || !good(join(OUT, `${it.key}.mp3`)));
  console.log(`📄 Jami ${items.length} ta gap (${chars} belgi). Yoziladi: ${todo.length} ta.`);

  let done = 0, failed = 0;
  const queue = [...todo];
  const worker = async () => {
    while (queue.length) {
      const it = queue.shift();
      try {
        const file = join(OUT, `${it.key}.mp3`);
        if (MODE === "azure") writeFileSync(file, await synth(it.tts));
        else await edgeSynth(it.tts, file);
        done++;
        if (done % 10 === 0 || done === todo.length) process.stdout.write(`\r   ✅ ${done}/${todo.length}`);
      } catch (e) {
        failed++;
        console.error(`\n   ⚠️  ${it.key}: ${e.message}`);
        if (/Kalit/.test(e.message)) process.exit(1);
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);

  const have = items.filter((it) => good(join(OUT, `${it.key}.mp3`))).map((it) => it.key);
  writeFileSync(manPath, JSON.stringify({ voice: VOICE, updated: new Date().toISOString(), keys: have }));
  if (PRUNE) {
    const keep = new Set(have.map((k) => `${k}.mp3`));
    for (const f of readdirSync(OUT)) if (f.endsWith(".mp3") && !keep.has(f)) unlinkSync(join(OUT, f));
  }
  console.log(`\n🎉 Tayyor: ${have.length}/${items.length} ta gap ovozli. ${failed ? `Xato: ${failed} ta — skriptni qayta ishga tushiring.` : ""}`);
  console.log("   Endi public/si-audio papkasini commit qiling.");
}
main();
