// Rasmlarni Wikimedia Commons'dan public/img ga yuklab oladi: npm run images
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "lib/content/hardware/images.json"), "utf8"));
const out = join(root, "public/img");
mkdirSync(out, { recursive: true });

let ok = 0;
let fail = 0;
for (const [id, p] of Object.entries(data)) {
  const file = join(out, `${id}.jpg`);
  if (existsSync(file)) { ok++; continue; }
  try {
    const r = await fetch(p.url, { headers: { "User-Agent": "KompyuterAkademiyasi/1.0 (educational project)" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    ok++;
    console.log("✓", id, "-", p.author, `(${p.license})`);
    await new Promise((s) => setTimeout(s, 600));
  } catch (e) {
    fail++;
    console.log("✗", id, String(e));
  }
}
console.log(`\nTayyor: ${ok} ta, xato: ${fail} ta → public/img`);
