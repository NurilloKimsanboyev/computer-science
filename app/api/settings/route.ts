import { ok, serverError } from "@/lib/server/http";
import { getSettings } from "@/lib/server/settings";

/** Ommaviy qism: narx, karta, aloqa (talaba "Obuna" sahifasida ko'radi). */
export async function GET() {
  try {
    const s = await getSettings();
    return ok({ self_enabled: s.self_enabled, price: s.price, card: s.card, holder: s.holder, trial: s.trial, pro_enabled: s.pro_enabled, pro_price: s.pro_price, pro_schedule: s.pro_schedule, speak_enabled: s.speak_enabled, speak_plans: s.speak_plans, sat_enabled: s.sat_enabled && s.sat_price > 0, sat_price: s.sat_price, ai_enabled: s.ai_enabled && !!process.env.ANTHROPIC_API_KEY });
  } catch (e) {
    return serverError(e);
  }
}
