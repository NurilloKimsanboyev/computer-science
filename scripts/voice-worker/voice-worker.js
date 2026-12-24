// Brauzer ichidagi neyron ovoz (Kokoro-82M). Matn hech qayerga yuborilmaydi: hammasi shu qurilmada hisoblanadi.
import * as ort from "onnxruntime-web/wasm";
import { phonemize } from "./kphon.js";
const VOCAB = {";": 1, ":": 2, ",": 3, ".": 4, "!": 5, "?": 6, "—": 9, "…": 10, "\"": 11, "(": 12, ")": 13, "“": 14, "”": 15, " ": 16, "̃": 17, "ʣ": 18, "ʥ": 19, "ʦ": 20, "ʨ": 21, "ᵝ": 22, "ꭧ": 23, "A": 24, "I": 25, "O": 31, "Q": 33, "S": 35, "T": 36, "W": 39, "Y": 41, "ᵊ": 42, "a": 43, "b": 44, "c": 45, "d": 46, "e": 47, "f": 48, "h": 50, "i": 51, "j": 52, "k": 53, "l": 54, "m": 55, "n": 56, "o": 57, "p": 58, "q": 59, "r": 60, "s": 61, "t": 62, "u": 63, "v": 64, "w": 65, "x": 66, "y": 67, "z": 68, "ɑ": 69, "ɐ": 70, "ɒ": 71, "æ": 72, "β": 75, "ɔ": 76, "ɕ": 77, "ç": 78, "ɖ": 80, "ð": 81, "ʤ": 82, "ə": 83, "ɚ": 85, "ɛ": 86, "ɜ": 87, "ɟ": 90, "ɡ": 92, "ɥ": 99, "ɨ": 101, "ɪ": 102, "ʝ": 103, "ɯ": 110, "ɰ": 111, "ŋ": 112, "ɳ": 113, "ɲ": 114, "ɴ": 115, "ø": 116, "ɸ": 118, "θ": 119, "œ": 120, "ɹ": 123, "ɾ": 125, "ɻ": 126, "ʁ": 128, "ɽ": 129, "ʂ": 130, "ʃ": 131, "ʈ": 132, "ʧ": 133, "ʊ": 135, "ʋ": 136, "ʌ": 138, "ɣ": 139, "ɤ": 140, "χ": 142, "ʎ": 143, "ʒ": 147, "ʔ": 148, "ˈ": 156, "ˌ": 157, "ː": 158, "ʰ": 162, "ʲ": 164, "↓": 169, "→": 171, "↗": 172, "↘": 173, "ᵻ": 177};
const KVOCAB = {"$": 0, ";": 1, ":": 2, ",": 3, ".": 4, "!": 5, "?": 6, "¡": 7, "¿": 8, "—": 9, "…": 10, "\"": 15, "«": 12, "»": 13, " ": 16, "A": 17, "B": 18, "C": 19, "D": 20, "E": 21, "F": 22, "G": 23, "H": 24, "I": 25, "J": 26, "K": 27, "L": 28, "M": 29, "N": 30, "O": 31, "P": 32, "Q": 33, "R": 34, "S": 35, "T": 36, "U": 37, "V": 38, "W": 39, "X": 40, "Y": 41, "Z": 42, "a": 43, "b": 44, "c": 45, "d": 46, "e": 47, "f": 48, "g": 49, "h": 50, "i": 51, "j": 52, "k": 53, "l": 54, "m": 55, "n": 56, "o": 57, "p": 58, "q": 59, "r": 60, "s": 61, "t": 62, "u": 63, "v": 64, "w": 65, "x": 66, "y": 67, "z": 68, "ɑ": 69, "ɐ": 70, "ɒ": 71, "æ": 72, "ɓ": 73, "ʙ": 74, "β": 75, "ɔ": 76, "ɕ": 77, "ç": 78, "ɗ": 79, "ɖ": 80, "ð": 81, "ʤ": 82, "ə": 83, "ɘ": 84, "ɚ": 85, "ɛ": 86, "ɜ": 87, "ɝ": 88, "ɞ": 89, "ɟ": 90, "ʄ": 91, "ɡ": 92, "ɠ": 93, "ɢ": 94, "ʛ": 95, "ɦ": 96, "ɧ": 97, "ħ": 98, "ɥ": 99, "ʜ": 100, "ɨ": 101, "ɪ": 102, "ʝ": 103, "ɭ": 104, "ɬ": 105, "ɫ": 106, "ɮ": 107, "ʟ": 108, "ɱ": 109, "ɯ": 110, "ɰ": 111, "ŋ": 112, "ɳ": 113, "ɲ": 114, "ɴ": 115, "ø": 116, "ɵ": 117, "ɸ": 118, "θ": 119, "œ": 120, "ɶ": 121, "ʘ": 122, "ɹ": 123, "ɺ": 124, "ɾ": 125, "ɻ": 126, "ʀ": 127, "ʁ": 128, "ɽ": 129, "ʂ": 130, "ʃ": 131, "ʈ": 132, "ʧ": 133, "ʉ": 134, "ʊ": 135, "ʋ": 136, "ⱱ": 137, "ʌ": 138, "ɣ": 139, "ɤ": 140, "ʍ": 141, "χ": 142, "ʎ": 143, "ʏ": 144, "ʑ": 145, "ʐ": 146, "ʒ": 147, "ʔ": 148, "ʡ": 149, "ʕ": 150, "ʢ": 151, "ǀ": 152, "ǁ": 153, "ǂ": 154, "ǃ": 155, "ˈ": 156, "ˌ": 157, "ː": 158, "ˑ": 159, "ʼ": 160, "ʴ": 161, "ʰ": 162, "ʱ": 163, "ʲ": 164, "ʷ": 165, "ˠ": 166, "ˤ": 167, "˞": 168, "↓": 169, "↑": 170, "→": 171, "↗": 172, "↘": 173, "'": 176, "̩": 175, "ᵻ": 177};
const CACHE = "ub-voice-v1";
let sess = null, starting = null;
const styles = new Map(), dead = new Set();
const say = (m, t) => self.postMessage(m, t ?? []);

/** Model: bir marta yuklanadi, keyin brauzer xotirasidan ochiladi */
async function model(url, size) {
  let c = null;
  try { c = await caches.open(CACHE); const hit = await c.match(url); if (hit) { say({ k: "load", p: 1 }); return await hit.arrayBuffer(); } } catch { /* xotira yopiq (maxfiy rejim) */ }
  const r = await fetch(url, { credentials: "omit" });
  if (!r.ok || !r.body) throw new Error("model " + r.status);
  const total = Number(r.headers.get("content-length")) || size;
  const rd = r.body.getReader(), parts = [];
  let n = 0, last = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); n += value.length;
    if (n - last > 5e5) { last = n; say({ k: "load", p: Math.min(0.99, n / total) }); }
  }
  const b = new Blob(parts);
  if (b.size < 2e7) throw new Error("model to'liq emas");
  try { await c?.put(url, new Response(b, { headers: { "content-length": String(b.size) } })); } catch { /* joy yetmadi — keyingi safar qayta yuklanadi */ }
  return await b.arrayBuffer();
}
let kind = "kokoro";
async function start(o) {
  kind = o.kind;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  ort.env.wasm.wasmPaths = o.base;
  sess = await ort.InferenceSession.create(new Uint8Array(await model(o.model, o.size)), { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
}
async function style(base, v) {
  let s = styles.get(v);
  if (!s) { const r = await fetch(`${base}voices/${v}.bin`); if (!r.ok) throw new Error("ovoz " + r.status); s = new Float32Array(await r.arrayBuffer()); styles.set(v, s); }
  return s;
}
function wav(x, rate) {
  // boshi va oxiridagi ortiqcha jimlikni qisqartirish
  let a = 0, b = x.length - 1;
  while (a < b && Math.abs(x[a]) < 0.004) a++;
  while (b > a && Math.abs(x[b]) < 0.004) b--;
  a = Math.max(0, a - 900); b = Math.min(x.length, b + 2400);
  const n = b - a, o = new ArrayBuffer(44 + n * 2), d = new DataView(o), w = (p, s) => { for (let i = 0; i < s.length; i++) d.setUint8(p + i, s.charCodeAt(i)); };
  w(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[a + i])) * 32767, true);
  return { buf: o, dur: n / rate };
}
async function speak(m, base) {
  const lite = kind === "lite", voc = lite ? KVOCAB : VOCAB;
  const ph = await phonemize(m.text, lite ? "a" : m.voice[0]);
  const ids = [...ph].map((c) => voc[c]).filter((x) => x !== undefined).slice(0, 508);
  if (!ids.length) return { buf: wav(new Float32Array(2400), 24000).buf, dur: 0.1 };
  const st = await style(base, m.voice), off = lite ? 0 : 256 * Math.min(ids.length, 509), [iT, iS, iV] = [sess.inputNames.find((n) => /id|tok/i.test(n)), "style", "speed"];
  const r = await sess.run({ [iT]: new ort.Tensor("int64", BigInt64Array.from([0, ...ids, 0], BigInt), [1, ids.length + 2]), [iS]: new ort.Tensor("float32", st.slice(off, off + 256), [1, 256]), [iV]: new ort.Tensor("float32", new Float32Array([m.speed ?? 1]), [1]) });
  const x = r[sess.outputNames.find((n) => /wave|audio/i.test(n)) ?? sess.outputNames[0]].data;
  return wav(lite ? x.subarray(0, Math.max(2400, x.length - 5000)) : x, 24000);
}
let base = "/tts/", chain = Promise.resolve();
self.onmessage = (e) => {
  const m = e.data;
  if (m.k === "init") {
    base = m.base;
    starting ??= start(m).then(() => say({ k: "ready" }), (x) => { starting = null; say({ k: "fail", e: String(x?.message ?? x) }); });
  } else if (m.k === "drop") m.ids.forEach((i) => dead.add(i));
  else if (m.k === "say")
    chain = chain.then(async () => {
      if (dead.delete(m.id)) return;
      await starting;
      const t = performance.now();
      try { const { buf, dur } = await speak(m, base); say({ k: "clip", id: m.id, buf, dur, ms: performance.now() - t }, [buf]); } catch (x) { say({ k: "err", id: m.id, e: String(x?.message ?? x) }); }
    });
};
