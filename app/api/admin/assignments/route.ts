import { getStore } from "@/lib/server/store";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { parseAssignment } from "@/lib/server/assignments";

export async function POST(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 300_000);
    const parsed = await parseAssignment(b);
    if ("error" in parsed) return fail(parsed.error);
    return ok({ assignment: await getStore().insert("assignments", parsed.row) });
  } catch (e) {
    return serverError(e);
  }
}
