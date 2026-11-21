import { getStore } from "@/lib/server/store";
import { getStudent, publicStudent } from "@/lib/server/auth";
import { ok, serverError } from "@/lib/server/http";
import { groupIdsOf } from "@/lib/server/membership";

export async function GET() {
  try {
    const s = await getStudent();
    if (!s) return ok({ student: null });
    const ids = s.plan === "self" ? [] : await groupIdsOf(s);
    const groups = (await Promise.all(ids.map((id) => getStore().get("groups", { id })))).filter(Boolean);
    const group = groups.find((g) => g!.id === s.group_id) ?? groups[0] ?? null;
    return ok({ student: { ...publicStudent(s, group), groups: groups.map((g) => ({ id: g!.id, name: g!.name })) } });
  } catch (e) {
    return serverError(e);
  }
}
