// Faqat lokal ishlab chiqish uchun (Supabase sozlanmaganda). Production'da 404.
import { promises as fs } from "fs";
import path from "path";
import { fail, serverError } from "@/lib/server/http";
import { checkLocalSig, localPath, safeKey } from "@/lib/server/studio";
import { STUDIO_MAX_BYTES } from "@/lib/config/studio";

function check(req: Request, op: "put" | "get") {
  if (process.env.VERCEL || process.env.NODE_ENV === "production" || process.env.SUPABASE_URL) return null;
  const q = new URL(req.url).searchParams;
  const key = q.get("key") ?? "";
  if (q.get("op") !== op || !safeKey(key) || !checkLocalSig(op, key, Number(q.get("exp")), q.get("sig") ?? "")) return null;
  return { key, name: q.get("name") || "fayl" };
}

export async function PUT(req: Request) {
  try {
    const c = check(req, "put");
    if (!c) return fail("Topilmadi.", 404);
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length > STUDIO_MAX_BYTES) return fail("Fayl juda katta.", 413);
    await fs.mkdir(path.dirname(localPath(c.key)), { recursive: true });
    await fs.writeFile(localPath(c.key), bytes);
    return new Response(null, { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function GET(req: Request) {
  const c = check(req, "get");
  if (!c) return fail("Topilmadi.", 404);
  try {
    const bytes = await fs.readFile(localPath(c.key));
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(c.name)}` },
    });
  } catch {
    return fail("Topilmadi.", 404);
  }
}
