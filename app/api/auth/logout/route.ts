import { endSessions } from "@/lib/server/auth";
import { ok } from "@/lib/server/http";

export async function POST() {
  await endSessions();
  return ok();
}
