import { adminGuard, ok, readJson, serverError } from "@/lib/server/http";
import { getSettings, saveSettings } from "@/lib/server/settings";

export async function GET() {
  try {
    const no = await adminGuard();
    if (no) return no;
    return ok({ settings: await getSettings(true), ai_key: !!process.env.ANTHROPIC_API_KEY, ai_model: process.env.AI_MODEL || "claude-haiku-5-5" });
  } catch (e) {
    return serverError(e);
  }
}

export async function PUT(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    return ok({ settings: await saveSettings(await readJson(req, 5000)) });
  } catch (e) {
    return serverError(e);
  }
}
