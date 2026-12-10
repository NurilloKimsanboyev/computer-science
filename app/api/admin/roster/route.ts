import { getStore } from "@/lib/server/store";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * Ustoz o'quvchini guruhga qo'shadi. Body: { group_id, student_ids: string[] }
 * O'quvchi avval saytga Telegram orqali kirgan bo'lishi kerak (telefon raqamlari saqlanmaydi).
 */
export async function POST(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 20_000);
    const store = getStore();
    const group = await store.get("groups", { id: String(b?.group_id ?? "") });
    if (!group) return fail("Guruh topilmadi.", 404);
    const ids = [...new Set((Array.isArray(b?.student_ids) ? b.student_ids : []).map(String).filter((x: string) => UUID.test(x)))].slice(0, 200) as string[];
    if (!ids.length) return fail("Qo'shiladigan o'quvchini tanlang.");
    let added = 0, same = 0;
    for (const id of ids) {
      const s = await store.get("students", { id });
      if (!s) continue;
      if (await store.get("roster", { group_id: group.id, student_id: id })) { same++; continue; }
      await store.insert("roster", { group_id: group.id, student_id: id, name: String(s.name ?? "") });
      // guruhga qo'shilgan o'quvchi guruh rejasiga o'tadi; asosiy guruhi bo'lmasa — shu guruh
      await store.update("students", { id }, { plan: "group", group_id: s.group_id ?? group.id, approved: true });
      added++;
    }
    return ok({ added, same });
  } catch (e) {
    return serverError(e);
  }
}

/** Guruhdan olib tashlash: ?id=<roster id> — o'quvchi shu guruh darslari va topshiriqlarini ko'rmay qoladi (hisobi o'chmaydi). */
export async function DELETE(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const id = new URL(req.url).searchParams.get("id") ?? "";
    const store = getStore();
    const r = await store.get("roster", { id });
    if (!r) return ok();
    await store.remove("roster", { id });
    const s = r.student_id ? await store.get("students", { id: r.student_id }) : null;
    if (s) {
      const rest = await store.list("roster", { eq: { student_id: s.id } });
      if (!rest.length) await store.update("students", { id: s.id }, { group_id: null, plan: "self" });
      else if (s.group_id === r.group_id) await store.update("students", { id: s.id }, { group_id: rest[0].group_id });
    }
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
