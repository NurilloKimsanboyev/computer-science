// Javob audiolari: Supabase Storage ("speaking" yopiq bucket) yoki lokal .data/speaking (faqat ishlab chiqishda).
import { promises as fs } from "fs";
import path from "path";

const BUCKET = "speaking";
const sb = () => {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
};
const headers = (key: string, extra: Record<string, string> = {}) => ({
  apikey: key,
  ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
  ...extra,
});
const localDir = () => path.join(process.cwd(), ".data", "speaking");
const safeKey = (k: string) => /^[a-z0-9-]+\/[0-9]{2}-[a-z0-9]+-[0-9]\.(mp3|m4a|webm|ogg|wav)$/i.test(k);

export const EXT: Record<string, string> = { "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/webm": "webm", "audio/ogg": "ogg", "audio/wav": "wav" };
export const TYPE_OF: Record<string, string> = { mp3: "audio/mpeg", m4a: "audio/mp4", webm: "audio/webm", ogg: "audio/ogg", wav: "audio/wav" };

let bucketReady = false;
async function ensureBucket(c: { url: string; key: string }) {
  if (bucketReady) return;
  const r = await fetch(`${c.url}/storage/v1/bucket`, {
    method: "POST",
    headers: headers(c.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false, file_size_limit: 10 * 1024 * 1024 }),
  });
  // 409/400 "already exists" — joyida
  if (r.ok || r.status === 409 || r.status === 400) bucketReady = true;
}

export async function putAudio(key: string, bytes: Uint8Array, type: string): Promise<void> {
  if (!safeKey(key)) throw new Error("Noto'g'ri fayl nomi");
  const c = sb();
  if (!c) {
    if (process.env.VERCEL) throw new Error("Audio saqlash sozlanmagan (SUPABASE_URL)");
    const f = path.join(localDir(), key);
    await fs.mkdir(path.dirname(f), { recursive: true });
    await fs.writeFile(f, bytes);
    return;
  }
  await ensureBucket(c);
  const up = () =>
    fetch(`${c.url}/storage/v1/object/${BUCKET}/${key}`, {
      method: "POST",
      headers: headers(c.key, { "Content-Type": type, "x-upsert": "true" }),
      body: bytes as BodyInit,
    });
  let r = await up();
  if (r.status === 404 || r.status === 400) {
    bucketReady = false;
    await ensureBucket(c);
    r = await up();
  }
  if (!r.ok) throw new Error(`Audio saqlanmadi (${r.status}): ${(await r.text()).slice(0, 160)}`);
}

export async function getAudio(key: string): Promise<{ bytes: Uint8Array; type: string } | null> {
  if (!safeKey(key)) return null;
  const type = TYPE_OF[key.split(".").pop()!.toLowerCase()] ?? "application/octet-stream";
  const c = sb();
  if (!c) {
    try {
      return { bytes: new Uint8Array(await fs.readFile(path.join(localDir(), key))), type };
    } catch {
      return null;
    }
  }
  const r = await fetch(`${c.url}/storage/v1/object/${BUCKET}/${key}`, { headers: headers(c.key), cache: "no-store" });
  if (!r.ok) return null;
  return { bytes: new Uint8Array(await r.arrayBuffer()), type };
}

export async function deleteAudio(keys: string[]): Promise<void> {
  const ks = keys.filter(safeKey);
  if (!ks.length) return;
  const c = sb();
  if (!c) {
    await Promise.all(ks.map((k) => fs.rm(path.join(localDir(), k), { force: true })));
    return;
  }
  await fetch(`${c.url}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: headers(c.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes: ks }),
  }).catch(() => undefined);
}
