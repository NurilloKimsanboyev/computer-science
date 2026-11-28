import { cookies } from "next/headers";
import { getStore } from "@/lib/server/store";
import { getStudent, hashPin, publicStudent, startStudentSession, throttle } from "@/lib/server/auth";
import { fail, ok, serverError } from "@/lib/server/http";
import { expired, pumpUpdates, randomHex, sha, TG_NONCE_COOKIE } from "@/lib/server/telegram";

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

    // bir martalik: darhol "used" deb belgilanadi
    await store.update("tg_logins", { token: t }, { status: "used" });
    jar.set(TG_NONCE_COOKIE, "", { httpOnly: true, path: "/api/auth/telegram", maxAge: 0 });

    const tgId = String(row.tg_id);
    const now = new Date().toISOString();
    let s = await store.get("students", { tg_id: tgId });
    if (!s) {
      const cur = await getStudent();
      if (cur && !cur.tg_id) {
        // tizimdagi o'quvchi o'z hisobiga Telegram'ni bog'laydi
        [s] = await store.update("students", { id: cur.id }, { tg_id: tgId, tg_username: row.tg_username ?? null, last_seen: now });
      } else {
        s = await store.insert("students", {
          name: String(row.tg_name || "O'quvchi").slice(0, 80),
          phone: `tg${tgId}`, // telefon so'ralmaydi; noyoblik uchun Telegram ID
          pin_hash: hashPin(randomHex(16)), // PIN bilan kirib bo'lmaydi
          tg_id: tgId,
          tg_username: row.tg_username ?? null,
          group_id: null,
          approved: true,
          plan: "self",
          paid_until: null,
          sv: 0,
          fail_count: 0,
          lock_level: 0,
          locked_until: null,
          last_seen: now,
        });
      }
    } else {
      const patch: Record<string, unknown> = { last_seen: now };
      if (row.tg_username && row.tg_username !== s.tg_username) patch.tg_username = row.tg_username;
      await store.update("students", { id: s.id }, patch);
    }
    if (!s) return fail("Hisobni ochib bo'lmadi.", 500);
    await startStudentSession(s);
    return ok({ status: "ok", student: publicStudent(s, null) });
  } catch (e) {
    return serverError(e);
  }
}
