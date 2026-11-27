import { getStore } from "@/lib/server/store";
import { getStaff } from "@/lib/server/auth";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { byOrder, cleanContent, publicContent } from "@/lib/server/contents";

export async function GET(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const key = new URL(req.url).searchParams.get("key");
    const rows = await getStore().list("contents", key ? { eq: { key } } : {});
    return ok({ items: rows.sort(byOrder).map(publicContent) });
  } catch (e) {
    return serverError(e);
  }
}

/** Yangi material: { key, kind: video|note|link, title, body?, url? } — muallif avtomatik (kirgan xodim) */
export async function POST(req: Request) {
  try {
    const staff = await getStaff();
    if (!staff) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const c = cleanContent(await readJson(req, 40_000));
    if (typeof c === "string") return fail(c);
    const row = await getStore().insert("contents", {
      ...c,
      published: c.published ?? true,
      sort: c.sort ?? 0,
      author_id: staff.id,
      author_name: staff.name,
      updated_at: null,
    });
    return ok({ item: publicContent(row) });
  } catch (e) {
    return serverError(e);
  }
}
