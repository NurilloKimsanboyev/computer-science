import { headers } from "next/headers";
import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { ok, readJson } from "@/lib/server/http";
import { cleanPath, isBot, recordVisit, refHost } from "@/lib/server/visits";

/** Sahifa ochilishi / sahifadan chiqish haqida yengil xabar (statistika uchun). Xatoda ham 200 qaytaradi. */
export async function POST(req: Request) {
  try {
    const h = await headers();
    const ua = h.get("user-agent") ?? "";
    if (isBot(ua) || h.get("purpose") === "prefetch") return ok();
    const b = await readJson(req, 4_000);
    const vid = typeof b?.vid === "string" && /^[a-z0-9-]{8,40}$/i.test(b.vid) ? b.vid : null;
    if (!vid) return ok();
    if (!throttle("visit:" + vid, 300, 60 * 60_000)) return ok();
    const [student, staff] = await Promise.all([getStudent().catch(() => null), getStaff().catch(() => null)]);
    const dec = (x: string | null) => {
      if (!x) return null;
      try {
        return decodeURIComponent(x);
      } catch {
        return x;
      }
    };
    await recordVisit({
      vid,
      kind: b.k === "ping" ? "ping" : "view",
      path: cleanPath(b.p),
      ref: refHost(b.r, h.get("x-forwarded-host") ?? h.get("host")),
      utm: typeof b.u === "string" ? b.u.replace(/[^\w\-.]/g, "").slice(0, 40) || null : null,
      lang: typeof b.l === "string" ? b.l.replace(/[^\w-]/g, "").slice(0, 12) || null : null,
      screen: typeof b.s === "string" && /^\d{2,5}x\d{2,5}$/.test(b.s) ? b.s : null,
      isNew: b.n === 1,
      ua,
      country: h.get("x-vercel-ip-country"),
      city: dec(h.get("x-vercel-ip-city")),
      region: h.get("x-vercel-ip-country-region"),
      studentId: student?.id ?? null,
      staff: !!staff,
    });
  } catch (e) {
    console.error("visit:", e instanceof Error ? e.message : e);
  }
  return ok();
}
