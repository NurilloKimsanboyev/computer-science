import { endAdminSession } from "@/lib/server/auth";
import { ok } from "@/lib/server/http";

export async function POST() {
  await endAdminSession();
  return ok();
}
