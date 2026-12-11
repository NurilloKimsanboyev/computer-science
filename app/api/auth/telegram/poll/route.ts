import { cookies } from "next/headers";
import { getStore } from "@/lib/server/store";
import { throttle } from "@/lib/server/auth";
import { completeLogin } from "@/lib/server/tgLogin";
import { fail, ok, serverError } from "@/lib/server/http";
import { expired, pumpUpdates, sha, TG_NONCE_COOKIE } from "@/lib/server/telegram";

/**
 * Brauzer har ~2 soniyada so'raydi. Bot tasdiqlagan bo'lsa va nonce cookie mos kelsa —
 * o'quvchi topiladi (yoki yaratiladi) va sessiya ochiladi. Token bir marta ishlaydi.
 */
export async function POST(req: Request) {
  try {
    const t = new URL(req.url).searchParams.get("t") ?? "";
    if (!/^[a-f0-9]{32}$/.test(t)) return fail("Noto'g'ri so'rov.");
    if (!throttle("tgp:" + t, 200)) return fail("Juda ko'p so'rov.", 429);
    await pumpUpdates(); // faqat lokal (TELEGRAM_POLLING=1)
    const store = getStore();
    const row = await store.get("tg_logins", { token: t });
    if (!row) return ok({ status: "expired" });
    const jar = await cookies();
    const nonce = jar.get(TG_NONCE_COOKIE)?.value ?? "";
    if (!nonce || sha(nonce) !== row.nonce_hash) return fail("Bu kirish boshqa brauzerda boshlangan.", 403);
    if (row.status === "used") return ok({ status: "expired" });
    if (row.status !== "ok") return ok({ status: expired(row) ? "expired" : "pending" });

    jar.set(TG_NONCE_COOKIE, "", { httpOnly: true, path: "/api/auth/telegram", maxAge: 0 });
    const r = await completeLogin(row);
    if (!r.ok) return fail(r.error, r.status);
    return ok({ status: "ok", student: r.student, staff: r.staff });
  } catch (e) {
    return serverError(e);
  }
}
